'use strict';
AC.Shots = (() => {
  const P = AC.Physics;
  function stone(game, team, x, y, angle) {
    const s = P.makeStone(team, x, y);
    s.angle = angle === undefined ? Math.random() * 6.28 : angle;
    game.stones.push(s);
    return s;
  }
  function brushTrail(game, x0, y0, x1, y1, amp) {
    const now = performance.now();
    const n = 52;
    for (let i = 0; i <= n; i++) {
      const f = i / n;
      const x = AC.lerp(x0, x1, f);
      const y = AC.lerp(y0, y1, f) + Math.sin(f * 30) * (amp || 26) * (1 - f * 0.35);
      game.trail.push({ x, y, t: now - (1 - f) * 2400, power: 0.55 + f * 0.45, brk: i === 0 });
    }
  }
  function confetti(game, x, y, n) {
    const cols = ['#ffd94d', '#0fbfae', '#f0643c', '#7ee8fa', '#ff8fab', '#b78cff'];
    for (let i = 0; i < n; i++) {
      game.particles.push({
        x: x + (Math.random() - 0.5) * 420, y: y + (Math.random() - 0.5) * 190,
        vx: (Math.random() - 0.5) * 70, vy: -30 - Math.random() * 90,
        r: 3 + Math.random() * 3.5, life: 1.5 + Math.random(),
        color: cols[(Math.random() * cols.length) | 0],
        confetti: true, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 10,
      });
    }
  }
  function midEnd(game) {
    game.stones = []; game.trail = []; game.particles = []; game.rings = []; game.popups = [];
    game.end = 3; game.hammer = 1; game.turn = 0;
    game.endScores = [[2, 0], [0, 1]]; game.totals = [2, 1];
    game.stonesLeft = [3, 2];
    game.thrownInEnd = 7; game.called = null; game.objective = null;
    game.medals = ['calledIt', 'steal'];
    game.stats = { called: 3, calledMade: 2, takeouts: 1, pins: 0, steals: 1, bigEnds: 0, bestPin: 42 };
    game.cam = { x: 640, y: 416, zoom: 1 };
    game.timeScale = 1; game.slowmoUntil = 0; game.excite = 0.35;
    stone(game, 0, AC.HOUSE.x - 18, AC.CY - 26, 0.7);
    stone(game, 1, AC.HOUSE.x + 44, AC.CY + 38, 2.4);
    stone(game, 0, AC.HOUSE.x - 96, AC.CY + 66, 4.1);
    stone(game, 1, AC.HOUSE.x - 128, AC.CY - 88, 1.2);
    stone(game, 0, AC.HOUSE.x - 228, AC.CY - 44, 5.3);
    stone(game, 1, AC.HOUSE.x - 262, AC.CY + 58, 3.0);
    stone(game, 1, AC.HOUSE.x + 96, AC.CY - 74, 0.2);
    stone(game, 0, AC.HOUSE.x + 18, AC.CY + 104, 2.9);
  }
  function stageTitle(game) {
    midEnd(game);
    game.thrownInEnd = 2;
    game.state = 'title';
    brushTrail(game, 520, AC.CY + 96, 924, AC.CY + 54, 14);
    game.broom = { visible: true, x: 936, y: AC.CY + 48, angle: 0.1, power: 0.92, team: 0 };
  }
  function stage(game, name, hooks) {
    if (name === 'cover') {
      stageTitle(game);
      game.mode = 'champ';
      game.champRound = 1;
      game.oppName = AC.OPPONENTS[1].name; game.oppShort = AC.OPPONENTS[1].short;
      game.difficulty = 'pro';
      game.progress.unlocked = Math.max(game.progress.unlocked, 1);
      game.progress.challengeStars = { draw: 3, takeout: 2, ...(game.progress.challengeStars || {}) };
      game.excite = 1;
      confetti(game, 900, 300, 46);
      hooks.banner('🏆 AURORA CUP — Championship semi-final, live!', 60000);
      hooks.setButtons();
      return;
    }
    if (name === 'aim') {
      midEnd(game);
      game.mode = 'champ';
      game.champRound = 2;
      game.oppName = AC.OPPONENTS[2].name; game.oppShort = AC.OPPONENTS[2].short;
      game.difficulty = 'master';
      game.state = 'aim'; game.turn = 0; game.hammer = 1;
      game.thrownInEnd = 2;
      game.objective = '🏆 THE FINAL vs AURORA MASTERS — Called DRAW, Aurora to throw 🔨';
      game.called = { kind: 'draw', tx: AC.HOUSE.x - 24, ty: AC.CY + 64, targetId: null };
      game.aim = { angle: 0.045, power: AC.DRAW_SPEED * 0.99, spin: 0.2 };
      brushTrail(game, 500, AC.CY - 122, 884, AC.CY - 98, 17);
      game.broom.visible = false;
      hooks.setButtons();
      return;
    }
    if (name === 'house') {
      midEnd(game);
      game.mode = 'champ';
      game.champRound = 1;
      game.oppName = AC.OPPONENTS[1].name; game.oppShort = AC.OPPONENTS[1].short;
      game.difficulty = 'pro';
      game.state = 'sliding'; game.turn = 0; game.hammer = 1;
      game.thrownInEnd = 8;
      const s = stone(game, 0, 830, AC.CY + 42, 1.9);
      s.vx = 138; s.vy = -17; s.spin = 0.6; s.moving = true;
      game.active = s; game.lastStone = s;
      game.stonesLeft = [2, 2]; game.sweepPower = 0.96;
      game.slowmoUntil = performance.now() + 60000;
      game.excite = 0.9;
      game.cam = { x: 728, y: 416, zoom: 1.16 };
      AC.Input.state.keys.add('s');
      brushTrail(game, 560, AC.CY + 104, 884, AC.CY + 36, 14);
      game.broom = { visible: true, x: 944, y: AC.CY + 16, angle: -0.1, power: 0.96, team: 0 };
      game.rings.push({ x: 918, y: AC.CY + 30, t: performance.now() - 180, color: '#ffd94d' });
      confetti(game, 1020, 300, 22);
      hooks.banner('Sweeping bends the line — Aurora drawing for two!', 60000);
      hooks.setButtons();
      return;
    }
    if (name === 'score') {
      midEnd(game);
      game.mode = 'challenge';
      game.challenge = AC.CHALLENGES[0];
      game.challengeIndex = 0;
      game.oppName = 'EMBER'; game.oppShort = 'EMB';
      const winner = stone(game, 0, AC.HOUSE.x + 6, AC.CY + 14, 2.9);
      game.lastStone = winner;
      game.endScores = [[2, 0, 1, 3], [0, 2, 0, 0]];
      game.totals = [6, 2];
      game.end = 4; game.hammer = 1; game.turn = 0;
      game.stonesLeft = [0, 0];
      game.thrownInEnd = 7;
      game.challengeResult = {
        stars: 3,
        title: '★★★ PERFECT SHOT!',
        detail: 'Draw to the Button finished 0.19m out — challenge complete!',
      };
      game.state = 'challengeEnd';
      game.excite = 1;
      brushTrail(game, 540, AC.CY + 172, 962, AC.CY + 84, 16);
      game.broom = { visible: true, x: 974, y: AC.CY + 76, angle: -0.16, power: 0.8, team: 0 };
      confetti(game, AC.HOUSE.x, 320, 80);
      hooks.banner('🎯 Skill Challenge complete — ★★★', 60000);
      hooks.setButtons();
      return;
    }
  }
  return { stage, stageTitle };
})();
