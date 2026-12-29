// Aurora Curling — match state machine: title, aim, delivery, sweeping,
// end scoring with hammer passing to the team that did not score, extra
// ends on a tie, and the match result. Four ends, six stones per team.
'use strict';
(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const P = AC.Physics;
  const statusEl = document.getElementById('status');

  const game = {
    state: 'title', mode: 'ai', showHelp: false, difficulty: 'pro',
    stones: [], trail: [], particles: [], popups: [],
    end: 1, hammer: 0, turn: 1, stonesLeft: [6, 6],
    endScores: [[], []], totals: [0, 0], lastEnd: null, winner: -1,
    aim: { angle: 0, power: AC.DRAW_SPEED, spin: 0.45 },
    active: null, sweepPower: 0, broom: { visible: false, x: 0, y: 0, angle: 0, power: 0, team: 0 },
    banner: null, buttons: [], aiTimer: 0, aiShot: null, settleTimer: 0,
    timeScale: 1, thrown: 0, thrownInEnd: 0,
    called: null, houseCam: true, stars: 0,
    stats: { called: 0, calledMade: 0, takeouts: 0, pins: 0, steals: 0, bigEnds: 0, bestPin: null },
    medals: [],
    replay: { frames: [], idx: 0, prevState: null, recordTimer: 0 },
    sheetBefore: null,
  };
  // Medal cabinet: earned by Aurora (the player in AI mode) during a match.
  const MEDALS = [
    ['pin', 'PIN DROP', 'Stop within a stone of the button'],
    ['cleanHit', 'CLEAN HIT', 'Take out two opponent stones'],
    ['calledIt', 'CALLED IT', 'Make a called shot'],
    ['bigEnd', 'BIG END', 'Score three or more in an end'],
    ['steal', 'NIGHT STEAL', 'Score without the hammer'],
    ['crown', 'AURORA CROWN', 'Win the match'],
  ];
  AC.MEDALS = MEDALS;
  AC.game = game;

  function banner(text, ms) { game.banner = { text, until: performance.now() + (ms || 2600) }; }
  function announce(text) { statusEl.textContent = text; }
  AC.banner = banner;

  function popup(text, x, y, color) {
    game.popups.push({ text, x, y, color: color || '#ffd94d', t: performance.now() });
  }
  AC.popup = popup;

  function awardMedal(key) {
    if (game.medals.includes(key)) return;
    game.medals.push(key);
    const m = MEDALS.find(([k]) => k === key);
    popup(`🏅 ${m[1]}`, 640, 214, '#ffd94d');
    AC.Audio.medal();
  }

  function setButtons() {
    if (game.state === 'title') {
      game.buttons = [
        { id: 'play-ai', label: '▶  PLAY vs EMBER AI', x: 196, y: 462, w: 300, h: 50, primary: true },
        { id: 'play-2p', label: '2 PLAYERS (SAME KEYBOARD)', x: 196, y: 522, w: 300, h: 44 },
      ];
      // Difficulty picker row under the play buttons.
      ['club', 'pro', 'master'].forEach((d, i) => {
        game.buttons.push({ id: 'diff-' + d, small: true,
          label: (game.difficulty === d ? '● ' : '') + AC.DIFFICULTIES[d].label,
          x: 196 + i * 104, y: 576, w: 92, h: 36, primary: game.difficulty === d });
      });
    }
    else if (game.state === 'matchEnd') game.buttons = [
      { id: 'again', label: '▶  REMATCH', x: 490, y: 540, w: 300, h: 50, primary: true },
    ];
    else if (game.state === 'aim') {
      // Called-shot pills above the power meter (keys 1-4 do the same).
      game.buttons = ['draw', 'guard', 'takeout', 'freeze'].map((kind, i) => ({
        id: 'call-' + kind, small: true,
        label: `${i + 1} ${kind.toUpperCase()}`,
        x: 430 + i * 108, y: 640, w: 100, h: 30,
        primary: !!(game.called && game.called.kind === kind),
      }));
    }
    else game.buttons = [];
  }

  function startMatch(mode) {
    game.mode = mode;
    game.end = 1; game.hammer = 0; // Aurora holds hammer in the first end
    game.endScores = [[], []]; game.totals = [0, 0]; game.winner = -1;
    game.trail = []; game.particles = []; game.popups = [];
    game.stats = { called: 0, calledMade: 0, takeouts: 0, pins: 0, steals: 0, bigEnds: 0, bestPin: null };
    game.medals = []; game.stars = 0; game.replay.frames = [];
    startEnd();
    banner('End 1 — Aurora has the hammer 🔨', 3000);
  }

  function startEnd() {
    game.stones = [];
    game.stonesLeft = [AC.STONES_PER_END, AC.STONES_PER_END];
    game.turn = 1 - game.hammer; // non-hammer throws first
    game.thrownInEnd = 0;
    game.active = null; game.sweepPower = 0; game.broom.visible = false;
    beginTurn();
  }

  function isHumanTurn() { return game.mode === '2p' || game.turn === 0; }

  function beginTurn() {
    game.called = null;
    game.aim = { angle: 0, power: AC.DRAW_SPEED, spin: game.turn === 0 ? 0.45 : -0.45 };
    if (isHumanTurn()) {
      game.state = 'aim';
      announce(`${AC.TEAMS[game.turn].name} to throw. Aim with the mouse, click to deliver.`);
    } else {
      game.state = 'aiThink';
      game.aiTimer = 0.9 + Math.random() * 0.7;
      game.aiShot = null;
    }
    setButtons();
  }

  // --- called shots ---------------------------------------------------------
  // The skip calls draw / guard / takeout / freeze (keys 1-4 or the pills):
  // a target ring goes on the ice and the aim is preset by searching the real
  // physics for the line that finishes nearest the call. The player can still
  // fine-tune angle, power and curl before delivering.
  function callShot(kind) {
    if (game.state !== 'aim') return;
    const sc = P.scoring(game.stones);
    const oppShot = sc.team !== -1 && sc.team !== game.turn ? sc.shot : null;
    let tx, ty, arrive = 0;
    if (kind === 'draw') { tx = AC.HOUSE.x - 12; ty = AC.CY + (oppShot && oppShot.y < AC.CY ? 34 : -34); }
    else if (kind === 'guard') {
      tx = AC.HOUSE.x - 222;
      ty = AC.CY + (sc.shot && sc.shot.team === game.turn ? (sc.shot.y < AC.CY ? -52 : 52) : 0);
    } else if (kind === 'takeout') {
      tx = oppShot ? oppShot.x : AC.HOUSE.x; ty = oppShot ? oppShot.y : AC.CY; arrive = 310;
    } else { // freeze: stop touching the front of the shot stone
      tx = (oppShot ? oppShot.x : AC.HOUSE.x) - AC.STONE_R * 2 - 3;
      ty = oppShot ? oppShot.y : AC.CY;
    }
    let best = null;
    for (const spin of [-0.8, -0.45, 0, 0.45, 0.8]) {
      const baseAngle = Math.atan2(ty - AC.HACK.y, tx - AC.HACK.x);
      const basePower = Math.sqrt(2 * AC.FRICTION * AC.dist(AC.HACK.x, AC.HACK.y, tx, ty) + arrive * arrive);
      for (const da of [-0.03, -0.015, 0, 0.015, 0.03]) for (const dp of [-22, -10, 0, 10, 22]) {
        const angle = baseAngle + da - spin * 0.028;
        const power = AC.clamp(basePower + dp, AC.MIN_SPEED, AC.MAX_SPEED);
        const sim = P.simulate(game.stones, game.turn, angle, power, spin, null);
        let v = -AC.dist(sim.stone.x, sim.stone.y, tx, ty);
        if (sim.stone.out) v -= 220;
        if (kind === 'takeout' && oppShot &&
            !sim.stones.find(s => s.id === oppShot.id && !s.out)) v += 260;
        if (game.thrownInEnd < AC.FGZ_STONES &&
            P.fgzRemoved(game.stones, sim.stones, game.turn).length) v -= 400;
        if (!best || v > best.v) best = { v, angle, power, spin };
      }
    }
    game.aim = { angle: best.angle, power: best.power, spin: best.spin };
    game.called = { kind, tx, ty, targetId: oppShot ? oppShot.id : null };
    game.stats.called++;
    AC.Audio.ui();
    banner(`Called: ${kind.toUpperCase()} — fine-tune, then deliver`, 1800);
    setButtons();
  }
  AC.callShot = callShot;

  function deliver(angle, power, spin) {
    const s = P.makeStone(game.turn, AC.HACK.x, AC.HACK.y);
    s.vx = Math.cos(angle) * power; s.vy = Math.sin(angle) * power;
    s.spin = spin; s.deliveredBy = game.turn;
    game.sheetBefore = P.snapshot(game.stones);
    game.stones.push(s);
    game.active = s;
    game.stonesLeft[game.turn]--;
    game.thrown++;
    game.thrownInEnd++;
    game.replay.frames = [];
    game.replay.recordTimer = 0;
    game.state = 'sliding';
    game.sweepPower = 0;
    game.trail.push({ x: s.x, y: s.y, t: performance.now(), power: 0, brk: true });
    AC.Audio.unlock(); AC.Audio.release();
    setButtons();
  }
  AC.deliver = deliver;

  function spray(x, y, n, color, spread) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, v = 30 + Math.random() * (spread || 120);
      game.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 26,
        r: 1 + Math.random() * 2.4, life: 0.5 + Math.random() * 0.6, color: color || '#eaf7ff' });
    }
  }
  AC.spray = spray;

  function finishStone() {
    const s = game.active;
    game.active = null; game.broom.visible = false; game.sweepPower = 0;
    AC.Audio.setRumble(0, false);
    // Free guard zone: during the first four deliveries, removing a protected
    // opponent guard restores the sheet and takes the shooter off.
    const removed = s && game.thrownInEnd <= AC.FGZ_STONES && game.sheetBefore
      ? P.fgzRemoved(game.sheetBefore, game.stones, s.team) : [];
    if (removed.length) {
      game.stones = game.sheetBefore;
      banner('FGZ violation — guard restored, shooter removed', 3000);
      popup('FREE GUARD ZONE', AC.HOUSE.x - 250, AC.CY - 120, '#ff9a7a');
      AC.Audio.fgzWarn();
      game.state = 'settle';
      game.settleTimer = 1.0;
      return;
    }
    // Hog-line rule: a stone that stops short of the far hog line without
    // touching another stone is removed from play.
    if (s && !s.out && !s.touched && s.x + AC.STONE_R < AC.HOG_FAR) {
      s.out = true;
      banner('Short of the hog line — stone removed', 2400);
      spray(s.x, s.y, 14, '#ffd94d', 80);
    } else if (s && s.out) {
      banner('Through the house and out the back', 2000);
    } else if (s) {
      const sc = P.scoring(game.stones);
      if (sc.shot === s) banner(`${AC.TEAMS[s.team].name} sits shot stone 🎯`, 2200);
    }
    if (s) judgeDelivery(s);
    game.state = 'settle';
    game.settleTimer = 0.85;
  }

  // Stats, medals and called-shot verdicts for the stone that just stopped.
  function judgeDelivery(s) {
    const before = game.sheetBefore || [];
    const tookOut = before.filter(b => b.team !== s.team && !b.out &&
      AC.dist(b.x, b.y, AC.HOUSE.x, AC.HOUSE.y) <= AC.HOUSE.r + AC.STONE_R &&
      (game.stones.find(t => t.id === b.id) || { out: true }).out);
    if (s.team === 0 && tookOut.length) {
      game.stats.takeouts += tookOut.length;
      popup(tookOut.length > 1 ? 'DOUBLE TAKEOUT!' : 'TAKEOUT!', s.x, s.y - 44, '#7ee8fa');
      if (game.stats.takeouts >= 2) awardMedal('cleanHit');
    }
    if (s.team === 0 && !s.out) {
      const d = AC.dist(s.x, s.y, AC.HOUSE.x, AC.HOUSE.y);
      if (game.stats.bestPin === null || d < game.stats.bestPin) game.stats.bestPin = d;
      if (d <= AC.STONE_R * 1.6) {
        game.stats.pins++;
        popup('PIN DROP! 🎯', s.x, s.y - 46, '#ffd94d');
        awardMedal('pin');
      }
    }
    const call = game.called;
    if (!call || s.team !== game.turn) return;
    let made = false;
    if (call.kind === 'draw') made = !s.out &&
      AC.dist(s.x, s.y, AC.HOUSE.x, AC.HOUSE.y) <= AC.HOUSE.r * 0.72;
    else if (call.kind === 'guard') made = AC.inFreeGuardZone(s);
    else if (call.kind === 'takeout') made = tookOut.length > 0 ||
      (call.targetId && (game.stones.find(t => t.id === call.targetId) || { out: true }).out);
    else if (call.kind === 'freeze') {
      const target = game.stones.find(t => t.id === call.targetId);
      made = !s.out && (target
        ? AC.dist(s.x, s.y, target.x, target.y) <= AC.STONE_R * 2 + 14
        : AC.dist(s.x, s.y, call.tx, call.ty) <= 46);
    }
    if (made) {
      game.stats.calledMade++;
      popup(`✓ ${call.kind.toUpperCase()} CALLED AND MADE`, s.x, s.y - 70, '#8ff5d2');
      AC.Audio.calledMade();
      if (s.team === 0) awardMedal('calledIt');
    }
  }

  function nextTurnOrEnd() {
    if (game.stonesLeft[0] <= 0 && game.stonesLeft[1] <= 0) { scoreEnd(); return; }
    game.turn = 1 - game.turn;
    // If a team is somehow out of stones, the other keeps throwing.
    if (game.stonesLeft[game.turn] <= 0) game.turn = 1 - game.turn;
    beginTurn();
  }

  function scoreEnd() {
    const sc = P.scoring(game.stones);
    const endNo = game.end;
    game.endScores[0][endNo - 1] = sc.team === 0 ? sc.points : 0;
    game.endScores[1][endNo - 1] = sc.team === 1 ? sc.points : 0;
    game.totals[0] += game.endScores[0][endNo - 1];
    game.totals[1] += game.endScores[1][endNo - 1];
    const steal = sc.team !== -1 && sc.team !== game.hammer;
    game.lastEnd = { end: endNo, team: sc.team, points: sc.points, extra: endNo > AC.ENDS, steal };
    if (steal && sc.team === 0) { game.stats.steals++; awardMedal('steal'); }
    if (sc.team === 0 && sc.points >= 3) { game.stats.bigEnds++; awardMedal('bigEnd'); }
    // Hammer passes to the team that did NOT score; a blank end keeps it.
    if (sc.team !== -1) game.hammer = 1 - sc.team;
    const matchOver = endNo >= AC.ENDS && game.totals[0] !== game.totals[1];
    if (sc.team === -1) AC.Audio.blank(); else AC.Audio.score(sc.points);
    if (sc.counting.length) for (const s of sc.counting) spray(s.x, s.y, 16, '#ffd94d', 90);
    announce(sc.team === -1 ? `End ${endNo} blank.`
      : `${AC.TEAMS[sc.team].name} scores ${sc.points} in end ${endNo}.`);
    if (matchOver) {
      game.winner = game.totals[0] > game.totals[1] ? 0 : 1;
      if (game.winner === 0) awardMedal('crown');
      // Star rating: win, win big, and a cabinet of three or more medals.
      game.stars = game.winner === 0
        ? 1 + (game.totals[0] - game.totals[1] >= 3 ? 1 : 0) + (game.medals.length >= 3 ? 1 : 0)
        : 0;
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
      ? `Extra end — ${AC.TEAMS[game.hammer].name} has the hammer 🔨`
      : `End ${game.end} — ${AC.TEAMS[game.hammer].name} has the hammer 🔨`, 3000);
  }
  AC.continueAfterEnd = continueAfterEnd;
  AC.startMatch = startMatch;

  // --- sweeping -------------------------------------------------------------
  // Human: scrub the mouse (fast movement near the stone) while holding the
  // button, or hold S for an auto-broom. AI: follows its planned sweep call.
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
    } else if (game.aiShot && game.aiShot.sweep === 'late' && v < AC.DRAW_SPEED * 0.5 && s.x > AC.HOG_NEAR && s.x < AC.HOUSE.x - 170) {
      const t = performance.now() * 0.02;
      broomX = s.x + ux * 52 + -uy * Math.sin(t) * 30;
      broomY = s.y + uy * 52 + ux * Math.sin(t) * 30;
      power = 0.85;
    }
    if (broomX === null) { game.broom.visible = false; return null; }
    game.sweepPower = Math.max(game.sweepPower, power);
    game.broom = { visible: true, x: broomX, y: broomY,
                   angle: Math.atan2(uy, ux), power: game.sweepPower, team: game.turn };
    // Record the polished brush trail + spray a little ice.
    const last = game.trail[game.trail.length - 1];
    if (!last || AC.dist(last.x, last.y, broomX, broomY) > 7)
      game.trail.push({ x: broomX, y: broomY, t: performance.now(), power: game.sweepPower });
    if (game.trail.length > 900) game.trail.splice(0, game.trail.length - 900);
    if (Math.random() < 0.55) spray(broomX + ux * 16, broomY + uy * 16, 2, '#dff4ff', 60);
    if (Math.random() < 0.3) AC.Audio.sweepTick();
    return { active: true, stone: s, x: broomX, y: broomY, power: game.sweepPower };
  }

  // --- instant replay ---------------------------------------------------------
  // Every delivery is sampled while it slides; P plays the last one back.
  function recordFrame() {
    const r = game.replay;
    if (r.frames.length > 420) return;
    r.frames.push({
      stones: game.stones.map(s => ({ team: s.team, x: s.x, y: s.y, vx: 0, vy: 0, angle: s.angle, out: s.out, id: s.id })),
      broom: { ...game.broom },
      trail: game.trail.slice(-70),
    });
  }
  function startReplay() {
    const r = game.replay;
    if (r.frames.length < 8 || ['sliding', 'aiThink', 'title', 'replay'].includes(game.state)) return;
    r.prevState = game.state;
    r.idx = 0;
    game.state = 'replay';
    game.buttons = [];
    AC.Audio.replay();
  }
  function exitReplay() {
    if (game.state !== 'replay') return;
    game.state = game.replay.prevState || 'aim';
    setButtons();
  }
  AC.startReplay = startReplay;
  AC.exitReplay = exitReplay;

  // --- main loop --------------------------------------------------------------
  let lastT = performance.now(), accumulator = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    let dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    const input = AC.Input.state;
    input.mouseSpeed *= Math.pow(0.0018, dt); // decay scrub speed fast
    dt *= game.timeScale;

    if (game.state === 'replay') {
      game.replay.idx += dt * 18; // frames were sampled at ~18 fps
      if (game.replay.idx >= game.replay.frames.length) exitReplay();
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
      let sweep = game.state === 'sliding' ? updateSweep(dt, input) : null;
      while (accumulator >= stepDt) {
        accumulator -= stepDt;
        P.step(game.stones, stepDt, sweep, (strength, x, y) => {
          AC.Audio.clack(strength);
          spray(x, y, Math.round(4 + strength * 16), '#ffffff', 70 + strength * 130);
        });
      }
      const fastest = Math.max(0, ...game.stones.filter(s => !s.out).map(s => P.speed(s)));
      AC.Audio.setRumble(game.state === 'sliding' ? fastest : 0, game.sweepPower > 0.1);
      if (game.state === 'sliding') {
        game.replay.recordTimer -= dt;
        if (game.replay.recordTimer <= 0) { game.replay.recordTimer = 0.055; recordFrame(); }
      }
      if (game.state === 'sliding' && fastest <= 0) finishStone();
      if (game.state === 'settle') {
        game.settleTimer -= dt;
        if (game.settleTimer <= 0) nextTurnOrEnd();
      }
    }

    // Particles.
    for (const p of game.particles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 130 * dt; p.life -= dt * 1.4;
    }
    game.particles = game.particles.filter(p => p.life > 0);
    // Prune old trail and popups.
    const cutoff = now - 9000;
    while (game.trail.length && game.trail[0].t < cutoff) game.trail.shift();
    game.popups = game.popups.filter(p => now - p.t < 2400);

    AC.Render.draw(ctx, game, input.mouse, now);
  }

  AC.Input.init(canvas, game, {
    onButton(id) {
      AC.Audio.unlock(); AC.Audio.ui();
      if (id === 'play-ai') startMatch('ai');
      else if (id === 'play-2p') startMatch('2p');
      else if (id === 'again') startMatch(game.mode);
      else if (id.startsWith('diff-')) { game.difficulty = id.slice(5); setButtons(); }
      else if (id.startsWith('call-')) callShot(id.slice(5));
    },
    onCall(kind) { callShot(kind); },
    onReplay() { startReplay(); },
    onReplayExit() { exitReplay(); },
    onDeliver() { if (game.state === 'aim') deliver(game.aim.angle, game.aim.power, game.aim.spin); },
    onContinue() { if (game.state === 'endScore') continueAfterEnd(); },
    onRestart() { if (game.state !== 'title') startMatch(game.mode); },
    onTitle() {
      game.state = 'title'; AC.Shots.stageTitle(game); setButtons();
    },
  });

  // Title backdrop: a staged mid-end sheet so the cover shows the game itself.
  AC.Shots.stageTitle(game);
  setButtons();
  // Screenshot staging (?shot=cover|aim|house|score) — real game state.
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot) AC.Shots.stage(game, shot, { startMatch, deliver, banner, setButtons });
  requestAnimationFrame(frame);

  // Test hooks (also handy for curious skips in the console).
  window.__game = game;
  window.__AC = AC;
})();
