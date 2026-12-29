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
    state: 'title', mode: 'ai', showHelp: false,
    stones: [], trail: [], particles: [],
    end: 1, hammer: 0, turn: 1, stonesLeft: [6, 6],
    endScores: [[], []], totals: [0, 0], lastEnd: null, winner: -1,
    aim: { angle: 0, power: AC.DRAW_SPEED, spin: 0.45 },
    active: null, sweepPower: 0, broom: { visible: false, x: 0, y: 0, angle: 0, power: 0, team: 0 },
    banner: null, buttons: [], aiTimer: 0, aiShot: null, settleTimer: 0,
    timeScale: 1, thrown: 0,
  };
  AC.game = game;

  function banner(text, ms) { game.banner = { text, until: performance.now() + (ms || 2600) }; }
  function announce(text) { statusEl.textContent = text; }
  AC.banner = banner;

  function setButtons() {
    if (game.state === 'title') game.buttons = [
      { id: 'play-ai', label: '▶  PLAY vs EMBER AI', x: 196, y: 486, w: 300, h: 52, primary: true },
      { id: 'play-2p', label: '2 PLAYERS (SAME KEYBOARD)', x: 196, y: 550, w: 300, h: 46 },
    ];
    else if (game.state === 'matchEnd') game.buttons = [
      { id: 'again', label: '▶  REMATCH', x: 490, y: 472, w: 300, h: 52, primary: true },
    ];
    else game.buttons = [];
  }

  function startMatch(mode) {
    game.mode = mode;
    game.end = 1; game.hammer = 0; // Aurora holds hammer in the first end
    game.endScores = [[], []]; game.totals = [0, 0]; game.winner = -1;
    game.trail = []; game.particles = [];
    startEnd();
    banner('End 1 — Aurora has the hammer 🔨', 3000);
  }

  function startEnd() {
    game.stones = [];
    game.stonesLeft = [AC.STONES_PER_END, AC.STONES_PER_END];
    game.turn = 1 - game.hammer; // non-hammer throws first
    game.active = null; game.sweepPower = 0; game.broom.visible = false;
    beginTurn();
  }

  function isHumanTurn() { return game.mode === '2p' || game.turn === 0; }

  function beginTurn() {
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

  function deliver(angle, power, spin) {
    const s = P.makeStone(game.turn, AC.HACK.x, AC.HACK.y);
    s.vx = Math.cos(angle) * power; s.vy = Math.sin(angle) * power;
    s.spin = spin; s.deliveredBy = game.turn;
    game.stones.push(s);
    game.active = s;
    game.stonesLeft[game.turn]--;
    game.thrown++;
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
    game.state = 'settle';
    game.settleTimer = 0.85;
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
    game.lastEnd = { end: endNo, team: sc.team, points: sc.points, extra: endNo > AC.ENDS };
    // Hammer passes to the team that did NOT score; a blank end keeps it.
    if (sc.team !== -1) game.hammer = 1 - sc.team;
    const matchOver = endNo >= AC.ENDS && game.totals[0] !== game.totals[1];
    if (sc.team === -1) AC.Audio.blank(); else AC.Audio.score(sc.points);
    if (sc.counting.length) for (const s of sc.counting) spray(s.x, s.y, 16, '#ffd94d', 90);
    announce(sc.team === -1 ? `End ${endNo} blank.`
      : `${AC.TEAMS[sc.team].name} scores ${sc.points} in end ${endNo}.`);
    if (matchOver) {
      game.winner = game.totals[0] > game.totals[1] ? 0 : 1;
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

  // --- main loop --------------------------------------------------------------
  let lastT = performance.now(), accumulator = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    let dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    const input = AC.Input.state;
    input.mouseSpeed *= Math.pow(0.0018, dt); // decay scrub speed fast
    dt *= game.timeScale;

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
    // Prune old trail.
    const cutoff = now - 9000;
    while (game.trail.length && game.trail[0].t < cutoff) game.trail.shift();

    AC.Render.draw(ctx, game, input.mouse, now);
  }

  AC.Input.init(canvas, game, {
    onButton(id) {
      AC.Audio.unlock(); AC.Audio.ui();
      if (id === 'play-ai') startMatch('ai');
      else if (id === 'play-2p') startMatch('2p');
      else if (id === 'again') startMatch(game.mode);
    },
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
