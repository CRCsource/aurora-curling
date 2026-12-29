// Aurora Curling — match state machine: title, difficulty tiers, called shots,
// delivery slide-out animation, sweeping, 4-rock Free Guard Zone enforcement,
// dynamic impact slow-mo, instant replay, end scoring with hammer passing &
// steal detection, medals, extra ends on a tie, and match result.
'use strict';
(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const P = AC.Physics;
  const statusEl = document.getElementById('status');

  const game = {
    state: 'title', mode: 'ai', difficulty: 'pro', showHelp: false,
    stones: [], trail: [], particles: [], shockwaves: [], popups: [],
    end: 1, hammer: 0, preEndHammer: 0, turn: 1, stonesLeft: [6, 6],
    endThrown: 0, preShotStones: null, preShotThrown: 0,
    endScores: [[], []], totals: [0, 0], lastEnd: null, winner: -1,
    aim: { angle: 0, power: AC.DRAW_SPEED, spin: 0.45 },
    calledShot: null, callTarget: null, deliverAnim: null,
    active: null, sweepPower: 0,
    broom: { visible: false, x: 0, y: 0, angle: 0, power: 0, team: 0 },
    banner: null, buttons: [], aiTimer: 0, aiShot: null, settleTimer: 0,
    timeScale: 1, slowMoTimer: 0, shake: 0, thrown: 0,
    replayFrames: [], replayIdx: 0, replayTick: 0, returnState: null,
    showHouseCam: true, isStaged: false,
    stats: { shots: 0, calledAttempts: 0, calledMade: 0, takeouts: 0, steals: 0, closestPinPx: Infinity, bestEnd: 0 },
    medals: new Set(), endHighlights: [],
  };
  AC.game = game;

  function banner(text, ms) { game.banner = { text, until: performance.now() + (ms || 2600) }; }
  function announce(text) { statusEl.textContent = text; }
  AC.banner = banner;

  function resetStats() {
    game.stats = { shots: 0, calledAttempts: 0, calledMade: 0, takeouts: 0, steals: 0, closestPinPx: Infinity, bestEnd: 0 };
    game.medals = new Set();
    game.endHighlights = [];
  }

  function unlockMedal(id, label) {
    if (game.medals.has(id)) return;
    game.medals.add(id);
    const m = AC.MEDALS.find(x => x.id === id);
    const tag = label || (m ? `${m.icon} ${m.name}` : id);
    game.endHighlights.push(tag);
  }

  function addShockwave(x, y, maxR, color) {
    game.shockwaves.push({ x, y, r: 8, maxR: maxR || 56, life: 1, color: color || '#ffffff' });
  }

  function addPopup(x, y, text, color) {
    game.popups.push({ x, y, text, color: color || '#ffd94d', life: 1.0, vy: -38 });
  }

  function setButtons() {
    const micro = [
      { id: 'btn-replay', label: '↺ REPLAY', x: 970, y: 84, w: 102, h: 32, micro: true, active: game.state === 'replay' },
      { id: 'btn-mute',   label: AC.Audio.muted ? 'MUTED' : 'SOUND', x: 1080, y: 84, w: 94, h: 32, micro: true, muted: AC.Audio.muted },
      { id: 'btn-help',   label: '?', x: 1182, y: 84, w: 42, h: 32, micro: true, active: game.showHelp },
    ];
    let main = [];
    if (game.state === 'title') {
      main = [
        { id: 'diff-club',   label: 'CLUB',   x: 112, y: 424, w: 114, h: 31, pill: true, active: game.difficulty === 'club' },
        { id: 'diff-pro',    label: 'PRO',    x: 238, y: 424, w: 114, h: 31, pill: true, active: game.difficulty === 'pro' },
        { id: 'diff-master', label: 'MASTER', x: 364, y: 424, w: 114, h: 31, pill: true, active: game.difficulty === 'master' },
        { id: 'play-ai', label: '▶  PLAY vs EMBER AI', x: 112, y: 466, w: 366, h: 50, primary: true },
        { id: 'play-2p', label: '2 PLAYERS (SAME KEYBOARD)', x: 112, y: 525, w: 366, h: 42 },
      ];
    } else if (game.state === 'aim') {
      const specs = [
        { id: 'call-draw',    callId: 'draw',    label: '1 DRAW',    x: 358, w: 94,  color: '#22e3c8' },
        { id: 'call-guard',   callId: 'guard',   label: '2 GUARD',   x: 458, w: 94,  color: '#ffd94d' },
        { id: 'call-takeout', callId: 'takeout', label: '3 TAKEOUT', x: 558, w: 102, color: '#ff7852' },
        { id: 'call-freeze',  callId: 'freeze',  label: '4 FREEZE',  x: 666, w: 94,  color: '#b794ff' },
      ];
      main = specs.map(sp => ({
        id: sp.id, callId: sp.callId, label: sp.label,
        x: sp.x, y: 685, w: sp.w, h: 20, color: sp.color, callBtn: true,
      }));
    } else if (game.state === 'matchEnd') {
      main = [
        { id: 'again',     label: '▶  REMATCH', x: 392, y: 534, w: 236, h: 52, primary: true },
        { id: 'btn-title', label: 'TITLE MENU', x: 652, y: 534, w: 236, h: 52 },
      ];
    }
    game.buttons = main.concat(micro);
  }

  function startMatch(mode) {
    game.isStaged = false;
    game.mode = mode;
    game.timeScale = 1;
    game.slowMoTimer = 0;
    game.end = 1;
    game.hammer = 0; // Aurora holds hammer in end 1
    game.preEndHammer = 0;
    game.endScores = [[], []];
    game.totals = [0, 0];
    game.winner = -1;
    game.trail = [];
    game.particles = [];
    game.shockwaves = [];
    game.popups = [];
    game.replayFrames = [];
    resetStats();
    startEnd();
    banner('End 1 — Aurora has hammer · 4-rock FGZ active', 3000);
  }

  function startEnd() {
    game.stones = [];
    game.stonesLeft = [AC.STONES_PER_END, AC.STONES_PER_END];
    game.endThrown = 0;
    game.preEndHammer = game.hammer;
    game.endHighlights = [];
    game.turn = 1 - game.hammer; // non-hammer throws first
    game.active = null;
    game.deliverAnim = null;
    game.sweepPower = 0;
    game.broom.visible = false;
    game.calledShot = null;
    game.callTarget = null;
    beginTurn();
  }

  function isHumanTurn() { return game.mode === '2p' || game.turn === 0; }

  function beginTurn() {
    game.calledShot = null;
    game.callTarget = null;
    game.aim = { angle: 0, power: AC.DRAW_SPEED, spin: game.turn === 0 ? 0.45 : -0.45 };
    if (isHumanTurn()) {
      game.state = 'aim';
      announce(`${AC.TEAMS[game.turn].name} to throw. Aim with mouse, 1-4 called shots, click to deliver.`);
    } else {
      game.state = 'aiThink';
      game.aiTimer = 0.72 + Math.random() * 0.55;
      game.aiShot = null;
    }
    setButtons();
  }

  // Pick a skip-called tactical shot & preset sensible aim toward target.
  function selectCalledShot(callId) {
    if (game.state !== 'aim') return;
    if (game.calledShot === callId) {
      game.calledShot = null;
      game.callTarget = null;
      return;
    }
    game.calledShot = callId;
    const opp = game.stones
      .filter(s => !s.out && s.team !== game.turn && P.isInHouse(s))
      .sort((a, b) => AC.dist(a.x, a.y, AC.HOUSE.x, AC.HOUSE.y) - AC.dist(b.x, b.y, AC.HOUSE.x, AC.HOUSE.y))[0];

    let tx = AC.HOUSE.x, ty = AC.CY, arrive = 0;
    if (callId === 'draw') {
      tx = AC.HOUSE.x; ty = AC.CY; arrive = 0;
    } else if (callId === 'guard') {
      tx = AC.HOUSE.x - 196; ty = AC.CY; arrive = 0;
    } else if (callId === 'takeout') {
      tx = opp ? opp.x : AC.HOUSE.x;
      ty = opp ? opp.y : AC.CY;
      arrive = 315;
    } else if (callId === 'freeze') {
      tx = opp ? opp.x - AC.STONE_R * 2 - 2 : AC.HOUSE.x - 36;
      ty = opp ? opp.y : AC.CY;
      arrive = 0;
    }
    game.callTarget = { x: tx, y: ty };
    const distT = AC.dist(AC.HACK.x, AC.HACK.y, tx, ty);
    const spin = game.aim.spin;
    game.aim.angle = AC.clamp(Math.atan2(ty - AC.HACK.y, tx - AC.HACK.x) - spin * 0.025, -0.21, 0.21);
    game.aim.power = AC.clamp(Math.sqrt(2 * AC.FRICTION * distT + arrive * arrive), AC.MIN_SPEED, AC.MAX_SPEED);
    banner(`Called shot: ${callId.toUpperCase()} — fine-tune aim & deliver!`, 1800);
    AC.Audio.ui();
  }

  function snapshotFrame() {
    if (game.replayFrames.length > 260) game.replayFrames.shift();
    game.replayFrames.push({
      stones: game.stones.filter(s => !s.out).map(s => ({
        id: s.id, team: s.team, x: s.x, y: s.y, vx: s.vx, vy: s.vy, angle: s.angle, swept: s.swept || 0,
      })),
      broom: { ...game.broom },
      trail: game.trail.slice(-110).map(p => ({ ...p })),
      particles: game.particles.slice(-40).map(p => ({ ...p })),
    });
  }

  function launchStone(angle, power, spin) {
    const s = P.makeStone(game.turn, AC.HACK.x, AC.HACK.y);
    s.vx = Math.cos(angle) * power;
    s.vy = Math.sin(angle) * power;
    s.spin = spin;
    s.deliveredBy = game.turn;
    s.shotCall = game.calledShot;
    s.shotTarget = game.callTarget ? { ...game.callTarget } : null;
    game.stones.push(s);
    game.active = s;
    game.stonesLeft[game.turn]--;
    game.endThrown++;
    game.thrown++;
    game.stats.shots++;
    game.state = 'sliding';
    game.sweepPower = 0;
    game.trail.push({ x: s.x, y: s.y, t: performance.now(), power: 0, brk: true });
    AC.Audio.unlock();
    AC.Audio.release();
    setButtons();
  }

  // Starts the 0.22s delivery slide-out from behind the hack (or instant release).
  function deliver(angle, power, spin, instant) {
    game.preShotStones = P.cloneStones(game.stones);
    game.preShotThrown = game.endThrown;
    game.replayFrames = [];
    game.replayTick = 0;
    if (game.calledShot && isHumanTurn()) game.stats.calledAttempts++;
    if (instant) {
      launchStone(angle, power, spin);
      return;
    }
    game.deliverAnim = { angle, power, spin, t: 0, dur: 0.22 };
    game.state = 'delivering';
    setButtons();
  }
  AC.deliver = deliver;

  function spray(x, y, n, color, spread) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, v = 30 + Math.random() * (spread || 120);
      game.particles.push({
        x, y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 26,
        r: 1 + Math.random() * 2.4,
        life: 0.5 + Math.random() * 0.65,
        color: color || '#eaf7ff',
      });
    }
  }
  AC.spray = spray;

  function evaluateCalledShot(s, before, after) {
    if (!s || !s.shotCall || s.out) return false;
    if (s.shotCall === 'draw') {
      return AC.dist(s.x, s.y, AC.HOUSE.x, AC.HOUSE.y) <= AC.HOUSE.r * 0.42 + AC.STONE_R;
    }
    if (s.shotCall === 'guard') {
      return P.isInFreeGuardZone(s);
    }
    if (s.shotCall === 'takeout') {
      const oppBefore = before.filter(b => !b.out && b.team !== s.team && P.isInHouse(b)).length;
      const oppAfter = after.filter(a => !a.out && a.team !== s.team && P.isInHouse(a)).length;
      return oppAfter < oppBefore;
    }
    if (s.shotCall === 'freeze') {
      return after.some(o => !o.out && o.id !== s.id && o.team !== s.team &&
        AC.dist(o.x, o.y, s.x, s.y) <= AC.STONE_R * 2.65);
    }
    return false;
  }

  function finishStone() {
    const s = game.active;
    game.active = null;
    game.broom.visible = false;
    game.sweepPower = 0;
    game.slowMoTimer = 0;
    if (!game.isStaged) game.timeScale = 1;
    AC.Audio.setRumble(0, false);

    // 1) 4-rock Free Guard Zone enforcement.
    const fgz = P.checkFgzViolation(game.preShotStones || [], game.stones, game.turn, game.preShotThrown);
    if (fgz.violated) {
      game.stones = P.cloneStones(game.preShotStones);
      AC.Audio.fgzWarn();
      banner('FGZ VIOLATION — opponent guard restored, shooter removed', 2900);
      addShockwave(fgz.guard.x, fgz.guard.y, 70, '#ffd94d');
      addPopup(fgz.guard.x, fgz.guard.y - 24, 'GUARD RESTORED', '#ffd94d');
      spray(fgz.guard.x, fgz.guard.y, 18, '#ffd94d', 100);
      game.state = 'settle';
      game.settleTimer = 1.05;
      return;
    }

    // 2) Hog-line rule: stops short without touching another stone -> removed.
    if (s && !s.out && !s.touched && s.x + AC.STONE_R < AC.HOG_FAR) {
      s.out = true;
      banner('Short of the hog line — stone removed', 2400);
      spray(s.x, s.y, 14, '#ffd94d', 80);
      addPopup(s.x, s.y - 22, 'HOG VIOLATION', '#ff9d7e');
    } else if (s && s.out) {
      banner('Through the house and out the back', 2000);
    } else if (s) {
      // Check pin proximity, clean takeouts, and called-shot completion.
      const dPin = AC.dist(s.x, s.y, AC.HOUSE.x, AC.HOUSE.y);
      if (s.team === 0 && dPin < game.stats.closestPinPx) game.stats.closestPinPx = dPin;
      if (s.team === 0 && dPin <= 0.25 * AC.PX_PER_METER) {
        unlockMedal('button_pin');
        addPopup(s.x, s.y - 28, 'PIN DROP!', '#22e3c8');
      }
      const oppBefore = (game.preShotStones || []).filter(b => !b.out && b.team !== s.team && P.isInHouse(b)).length;
      const oppAfter = game.stones.filter(a => !a.out && a.team !== s.team && P.isInHouse(a)).length;
      if (s.team === 0 && oppAfter < oppBefore) {
        game.stats.takeouts += (oppBefore - oppAfter);
        unlockMedal('cold_takeout');
      }
      const madeCall = evaluateCalledShot(s, game.preShotStones || [], game.stones);
      if (madeCall) {
        if (s.team === 0) {
          game.stats.calledMade++;
          unlockMedal('called_it');
        }
        AC.Audio.calledMade();
        addPopup(s.x, s.y - 24, `✓ ${s.shotCall.toUpperCase()}!`, '#ffd94d');
        addShockwave(s.x, s.y, 58, '#22e3c8');
        banner(`Nice call — ${s.shotCall.toUpperCase()} executed!`, 2400);
      } else {
        const sc = P.scoring(game.stones);
        if (sc.shot === s) banner(`${AC.TEAMS[s.team].name} sits shot stone ◎`, 2200);
      }
    }
    game.state = 'settle';
    game.settleTimer = 0.82;
  }

  function nextTurnOrEnd() {
    if (game.stonesLeft[0] <= 0 && game.stonesLeft[1] <= 0) { scoreEnd(); return; }
    game.turn = 1 - game.turn;
    if (game.stonesLeft[game.turn] <= 0) game.turn = 1 - game.turn;
    beginTurn();
  }

  function scoreEnd() {
    const sc = P.scoring(game.stones);
    const endNo = game.end;
    const isSteal = sc.team !== -1 && sc.team !== game.preEndHammer;
    game.endScores[0][endNo - 1] = sc.team === 0 ? sc.points : 0;
    game.endScores[1][endNo - 1] = sc.team === 1 ? sc.points : 0;
    game.totals[0] += game.endScores[0][endNo - 1];
    game.totals[1] += game.endScores[1][endNo - 1];
    const closestDist = sc.ordered.length ? sc.ordered[0].d : Infinity;
    game.lastEnd = { end: endNo, team: sc.team, points: sc.points, extra: endNo > AC.ENDS, steal: isSteal, closestDist };

    if (sc.team === 0) {
      if (sc.points > game.stats.bestEnd) game.stats.bestEnd = sc.points;
      if (sc.points >= 3) unlockMedal('big_end');
      if (isSteal) { game.stats.steals++; unlockMedal('steal'); }
    }

    // Hammer passes to the team that did NOT score; blank end keeps hammer.
    if (sc.team !== -1) game.hammer = 1 - sc.team;
    const matchOver = endNo >= AC.ENDS && game.totals[0] !== game.totals[1];

    if (sc.team === -1) AC.Audio.blank();
    else if (isSteal) AC.Audio.steal();
    else AC.Audio.score(sc.points);

    if (sc.counting.length) {
      for (const s of sc.counting) {
        spray(s.x, s.y, 18, '#ffd94d', 98);
        addShockwave(s.x, s.y, 52, AC.TEAMS[s.team].light);
      }
    }
    announce(sc.team === -1 ? `End ${endNo} blank.`
      : `${AC.TEAMS[sc.team].name} scores ${sc.points} in end ${endNo}${isSteal ? ' (steal!)' : ''}.`);

    if (matchOver) {
      game.winner = game.totals[0] > game.totals[1] ? 0 : 1;
      if (game.winner === 0 || game.mode === '2p') unlockMedal('champion');
      game.state = 'matchEnd';
      AC.Audio.win();
      setButtons();
    } else {
      game.state = 'endScore';
      setButtons();
    }
  }

  function continueAfterEnd() {
    game.end++;
    game.trail = game.trail.slice(-40);
    startEnd();
    banner(game.end > AC.ENDS
      ? `Extra end — ${AC.TEAMS[game.hammer].name} has hammer`
      : `End ${game.end} — ${AC.TEAMS[game.hammer].name} has hammer`, 2900);
  }
  AC.continueAfterEnd = continueAfterEnd;
  AC.startMatch = startMatch;

  function startReplay() {
    if (!game.replayFrames.length) { banner('Deliver a stone first to watch Instant Replay', 1800); return; }
    if (game.state === 'replay') return;
    game.returnState = game.state;
    game.state = 'replay';
    game.replayIdx = 0;
    game.broom.visible = false;
    setButtons();
  }

  function stopReplay() {
    if (game.state !== 'replay') return;
    game.state = game.returnState || 'aim';
    game.returnState = null;
    setButtons();
  }

  // --- sweeping -------------------------------------------------------------
  function updateSweep(dt, input) {
    const s = game.active;
    game.sweepPower = Math.max(0, game.sweepPower - dt * 1.7);
    if (!s || P.speed(s) <= 0) { game.broom.visible = false; return null; }
    const v = P.speed(s), ux = s.vx / v, uy = s.vy / v;
    let broomX = null, broomY = null, power = 0;

    if (isHumanTurn()) {
      if (input.keys.has('s')) {
        const t = performance.now() * 0.02;
        broomX = s.x + ux * 52 + -uy * Math.sin(t) * 30;
        broomY = s.y + uy * 52 + ux * Math.sin(t) * 30;
        power = 0.92;
      } else if (input.mouse.down || input.mouseSpeed > 260) {
        const near = AC.dist(input.mouse.x, input.mouse.y, s.x, s.y) < 240;
        if (near && input.mouseSpeed > 130) {
          broomX = input.mouse.x; broomY = input.mouse.y;
          power = AC.clamp((input.mouseSpeed - 130) / 900, 0.15, 1);
        }
      }
    } else if (game.aiShot && game.aiShot.sweep !== 'none' && s.x > AC.HOG_NEAR && s.x < AC.HOUSE.x - 165) {
      const wantHard = game.aiShot.sweep === 'hard' && v > 40;
      const wantLate = game.aiShot.sweep === 'late' && v < AC.DRAW_SPEED * 0.52;
      if (wantHard || wantLate) {
        const t = performance.now() * 0.02;
        broomX = s.x + ux * 52 + -uy * Math.sin(t) * 28;
        broomY = s.y + uy * 52 + ux * Math.sin(t) * 28;
        power = wantHard ? 0.95 : 0.85;
      }
    }

    if (broomX === null) { game.broom.visible = false; return null; }
    game.sweepPower = Math.max(game.sweepPower, power);
    game.broom = {
      visible: true, x: broomX, y: broomY,
      angle: Math.atan2(uy, ux), power: game.sweepPower, team: game.turn,
    };
    const last = game.trail[game.trail.length - 1];
    if (!last || AC.dist(last.x, last.y, broomX, broomY) > 7) {
      game.trail.push({ x: broomX, y: broomY, t: performance.now(), power: game.sweepPower });
    }
    if (game.trail.length > 900) game.trail.splice(0, game.trail.length - 900);
    if (Math.random() < 0.65) spray(broomX + ux * 16, broomY + uy * 16, 2, '#dff8ff', 68);
    if (Math.random() < 0.3) AC.Audio.sweepTick();
    return { active: true, stone: s, x: broomX, y: broomY, power: game.sweepPower };
  }

  // --- main loop --------------------------------------------------------------
  let lastT = performance.now(), accumulator = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    let dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    const input = AC.Input.state;
    input.mouseSpeed *= Math.pow(0.0018, dt);

    // Dynamic impact slow-motion decay (never modifies staged screenshot timeScale).
    if (!game.isStaged && game.slowMoTimer > 0) {
      game.slowMoTimer -= dt;
      if (game.slowMoTimer <= 0) game.timeScale = 1;
    }
    dt *= game.timeScale;
    game.shake = Math.max(0, game.shake - dt * 16);

    if (game.state === 'delivering' && game.deliverAnim) {
      game.deliverAnim.t += dt;
      if (game.deliverAnim.t >= game.deliverAnim.dur) {
        const da = game.deliverAnim;
        game.deliverAnim = null;
        launchStone(da.angle, da.power, da.spin);
      }
    }

    if (game.state === 'aiThink') {
      game.aiTimer -= dt;
      if (!game.aiShot) game.aiShot = AC.AI.chooseShot(game);
      if (game.aiTimer <= 0) {
        banner(`Ember: ${game.aiShot.call}`, 2100);
        deliver(game.aiShot.angle, game.aiShot.power, game.aiShot.spin);
      }
    }

    if (game.state === 'sliding' || game.state === 'settle' || game.state === 'title' ||
        game.state === 'endScore' || game.state === 'matchEnd') {
      accumulator += dt;
      const stepDt = 1 / 120;
      const sweep = game.state === 'sliding'
        ? (game.isStaged ? { active: true, stone: game.active, x: game.broom.x, y: game.broom.y, power: game.sweepPower } : updateSweep(dt, input))
        : null;
      while (accumulator >= stepDt) {
        accumulator -= stepDt;
        P.step(game.stones, stepDt, sweep, (strength, x, y) => {
          AC.Audio.clack(strength);
          spray(x, y, Math.round(6 + strength * 18), '#ffffff', 80 + strength * 140);
          addShockwave(x, y, 36 + strength * 42, strength > 0.45 ? '#ffd94d' : '#a8f0ff');
          if (game.state === 'sliding') {
            game.shake = Math.min(7, game.shake + strength * 5.2);
            if (!game.isStaged && strength > 0.42 && x > AC.HOG_FAR - 30) {
              game.slowMoTimer = 0.42;
              game.timeScale = 0.30;
              AC.Audio.slowMo();
            }
          }
        });
      }
      if (game.state === 'sliding') {
        game.replayTick++;
        if (game.replayTick % 2 === 0) snapshotFrame();
      }
      const fastest = Math.max(0, ...game.stones.filter(s => !s.out).map(s => P.speed(s)));
      AC.Audio.setRumble(game.state === 'sliding' ? fastest : 0, game.sweepPower > 0.1);
      if (game.state === 'sliding' && fastest <= 0) finishStone();
      if (game.state === 'settle') {
        game.settleTimer -= dt;
        if (game.settleTimer <= 0) nextTurnOrEnd();
      }
    }

    // Particles, shockwaves, floating popups.
    for (const p of game.particles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 125 * dt; p.life -= dt * 1.35;
    }
    game.particles = game.particles.filter(p => p.life > 0);
    for (const sw of game.shockwaves) {
      sw.r = AC.lerp(sw.r, sw.maxR, Math.min(1, dt * 8));
      sw.life -= dt * 2.1;
    }
    game.shockwaves = game.shockwaves.filter(sw => sw.life > 0);
    for (const pp of game.popups) {
      pp.y += pp.vy * dt;
      pp.life -= dt * 0.9;
    }
    game.popups = game.popups.filter(pp => pp.life > 0);

    // Prune very old trail points.
    const cutoff = now - 14000;
    while (game.trail.length && game.trail[0].t < cutoff) game.trail.shift();

    // Advance replay frame or draw live sheet.
    if (game.state === 'replay' && game.replayFrames.length) {
      const f = game.replayFrames[Math.min(game.replayIdx, game.replayFrames.length - 1)];
      const saved = { stones: game.stones, broom: game.broom, trail: game.trail, particles: game.particles };
      game.stones = f.stones;
      game.broom = f.broom;
      game.trail = f.trail;
      game.particles = f.particles;
      AC.Render.draw(ctx, game, input.mouse, now);
      game.stones = saved.stones;
      game.broom = saved.broom;
      game.trail = saved.trail;
      game.particles = saved.particles;
      game.replayIdx++;
      if (game.replayIdx >= game.replayFrames.length) stopReplay();
    } else {
      AC.Render.draw(ctx, game, input.mouse, now);
    }
  }

  AC.Input.init(canvas, game, {
    onButton(id) {
      AC.Audio.unlock();
      AC.Audio.ui();
      if (id === 'play-ai') startMatch('ai');
      else if (id === 'play-2p') startMatch('2p');
      else if (id === 'again') startMatch(game.mode);
      else if (id === 'btn-title') {
        game.state = 'title';
        game.isStaged = false;
        game.timeScale = 1;
        AC.Shots.stageTitle(game);
        setButtons();
      } else if (id === 'diff-club' || id === 'diff-pro' || id === 'diff-master') {
        game.difficulty = id.slice(5);
        setButtons();
      } else if (id.startsWith('call-')) {
        selectCalledShot(id.slice(5));
      } else if (id === 'btn-replay') {
        if (game.state === 'replay') stopReplay(); else startReplay();
      } else if (id === 'btn-mute') {
        AC.Audio.toggleMute();
        setButtons();
      } else if (id === 'btn-help') {
        game.showHelp = !game.showHelp;
        setButtons();
      }
    },
    onDeliver() { if (game.state === 'aim') deliver(game.aim.angle, game.aim.power, game.aim.spin); },
    onContinue() { if (game.state === 'endScore') continueAfterEnd(); },
    onCall(id) { selectCalledShot(id); },
    onReplay() { startReplay(); },
    onStopReplay() { stopReplay(); },
    onToggleMute() { AC.Audio.toggleMute(); setButtons(); },
    onRestart() { if (game.state !== 'title') startMatch(game.mode); },
    onTitle() {
      game.state = 'title';
      game.isStaged = false;
      game.timeScale = 1;
      AC.Shots.stageTitle(game);
      setButtons();
    },
  });

  // Title backdrop: a dramatic staged mid-end sheet showing the live game itself.
  AC.Shots.stageTitle(game);
  setButtons();
  // Screenshot staging (?shot=cover|aim|house|score) — real game state.
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot) AC.Shots.stage(game, shot, { startMatch, deliver, banner, setButtons });
  requestAnimationFrame(frame);

  // Test hooks.
  window.__game = game;
  window.__AC = AC;
})();
