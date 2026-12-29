// Aurora Curling — screenshot staging (?shot=cover|aim|house|score). Each
// scene is real game state rendered by the real renderer: stones placed on
// the sheet, a brush trail swept along a stone's line, scoreboard live.
'use strict';
AC.Shots = (() => {
  const P = AC.Physics;
  function stone(game, team, x, y, angle) {
    const s = P.makeStone(team, x, y);
    s.angle = angle === undefined ? Math.random() * 6.28 : angle;
    game.stones.push(s);
    return s;
  }
  // A swept brush trail: the broom's scrubbing path in front of a sliding
  // stone, recorded exactly as live sweeping records it.
  function brushTrail(game, x0, y0, x1, y1, amp) {
    const now = performance.now();
    const n = 46;
    for (let i = 0; i <= n; i++) {
      const f = i / n;
      const x = AC.lerp(x0, x1, f);
      const y = AC.lerp(y0, y1, f) + Math.sin(f * 30) * (amp || 26) * (1 - f * 0.35);
      game.trail.push({ x, y, t: now - (1 - f) * 2600, power: 0.55 + f * 0.45, brk: i === 0 });
    }
  }
  function midEnd(game) {
    game.stones = []; game.trail = []; game.particles = [];
    game.end = 3; game.hammer = 1; game.turn = 0;
    game.endScores = [[2, 0], [0, 1]]; game.totals = [2, 1];
    game.stonesLeft = [3, 2];
    game.thrownInEnd = 7; game.called = null;
    game.medals = ['calledIt', 'steal'];
    game.stats = { called: 3, calledMade: 2, takeouts: 1, pins: 0, steals: 1, bigEnds: 0, bestPin: 42 };
    // A believable house: Aurora shot stone, Ember biting, guards out front.
    stone(game, 0, AC.HOUSE.x - 18, AC.CY - 26, 0.7);
    stone(game, 1, AC.HOUSE.x + 44, AC.CY + 38, 2.4);
    stone(game, 0, AC.HOUSE.x - 96, AC.CY + 66, 4.1);
    stone(game, 1, AC.HOUSE.x - 128, AC.CY - 88, 1.2);
    stone(game, 0, AC.HOUSE.x - 228, AC.CY - 44, 5.3);   // guard
    stone(game, 1, AC.HOUSE.x - 262, AC.CY + 58, 3.0);   // guard
    stone(game, 1, AC.HOUSE.x + 96, AC.CY - 74, 0.2);
  }
  function stageTitle(game) {
    midEnd(game);
    game.thrownInEnd = 2;
    game.state = 'title';
    brushTrail(game, 560, AC.CY + 92, 918, AC.CY + 58, 13);
    game.broom = { visible: true, x: 930, y: AC.CY + 52, angle: 0.12, power: 0.9, team: 0 };
  }
  function stage(game, name, hooks) {
    if (name === 'cover') { stageTitle(game); game.difficulty = 'master'; hooks.setButtons(); return; }
    if (name === 'aim') {
      midEnd(game);
      game.state = 'aim'; game.turn = 0; game.hammer = 1;
      game.thrownInEnd = 2; // free guard zone still live, guards shielded
      game.called = { kind: 'draw', tx: AC.HOUSE.x - 26, ty: AC.CY + 62, targetId: null };
      game.aim = { angle: 0.045, power: AC.DRAW_SPEED * 0.99, spin: 0.2 };
      brushTrail(game, 520, AC.CY - 118, 880, AC.CY - 96, 16);
      game.broom.visible = false;
      hooks.banner('Called DRAW — Aurora to throw 🔨', 60000);
      hooks.setButtons(); return;
    }
    if (name === 'house') {
      midEnd(game);
      game.state = 'sliding'; game.turn = 0; game.hammer = 1;
      // The delivered stone, still sliding into the house, broom working.
      const s = stone(game, 0, 824, AC.CY + 40, 1.9);
      s.vx = 132; s.vy = -16; s.spin = 0.6; s.moving = true;
      game.active = s; game.stonesLeft = [2, 2]; game.sweepPower = 0.95; game.timeScale = 0.35; AC.Input.state.keys.add('s');
      brushTrail(game, 600, AC.CY + 96, 876, AC.CY + 34, 13);
      game.broom = { visible: true, x: 938, y: AC.CY + 14, angle: -0.1, power: 0.95, team: 0 };
      hooks.banner('Sweeping bends the line — Aurora drawing for two!', 60000);
      hooks.setButtons(); return;
    }
    if (name === 'score') {
      midEnd(game);
      stone(game, 0, AC.HOUSE.x + 8, AC.CY + 52, 2.9);
      game.endScores = [[2, 0, 2], [0, 1, 0]]; game.totals = [4, 1];
      game.end = 3; game.hammer = 1; game.turn = 1;
      game.stonesLeft = [0, 0];
      game.lastEnd = { end: 3, team: 0, points: 2, extra: false, steal: true };
      game.state = 'endScore';
      brushTrail(game, 560, AC.CY + 168, 952, AC.CY + 96, 15);
      game.broom.visible = false;
      hooks.setButtons(); return;
    }
  }
  return { stage, stageTitle };
})();
