// Aurora Curling — screenshot staging (?shot=cover|aim|house|score).
// Every scene is genuine game state rendered by the real canvas renderer:
// dramatic 9-stone houses, vivid glazed brush trails, House Cam loupe,
// called-shot aim preview, and Olympic measurement caliper arcs.
'use strict';
AC.Shots = (() => {
  const P = AC.Physics;

  function stone(game, team, x, y, angle) {
    const s = P.makeStone(team, x, y);
    s.angle = angle === undefined ? Math.random() * 6.28 : angle;
    game.stones.push(s);
    return s;
  }

  function brushTrail(game, x0, y0, x1, y1, amp, powerBase) {
    const now = performance.now();
    const n = 60;
    for (let i = 0; i <= n; i++) {
      const f = i / n;
      const curve = Math.sin(f * Math.PI) * -14;
      const x = AC.lerp(x0, x1, f);
      const y = AC.lerp(y0, y1, f) + curve + Math.sin(f * 26) * (amp || 10.5) * (1 - f * 0.25);
      game.trail.push({
        x, y, t: now - (1 - f) * 1600,
        power: (powerBase || 0.72) + f * 0.28,
        brk: i === 0,
      });
    }
  }

  function sparkCluster(game, x, y, n, color) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.28 + 0.3;
      const d = 10 + (i % 5) * 9;
      game.particles.push({
        x: x + Math.cos(a) * d,
        y: y + Math.sin(a) * d,
        vx: 0, vy: 0,
        r: 1.4 + (i % 3) * 0.9,
        life: 0.72 + (i % 4) * 0.08,
        color: color || '#e6fbff',
      });
    }
  }

  function midEndDramatic(game) {
    game.stones = [];
    game.trail = [];
    game.particles = [];
    game.shockwaves = [];
    game.popups = [];
    game.end = 3;
    game.hammer = 1;
    game.preEndHammer = 1;
    game.turn = 0;
    game.endThrown = 8;
    game.endScores = [[2, 0], [0, 1]];
    game.totals = [2, 1];
    game.stonesLeft = [2, 2];
    game.calledShot = null;
    game.callTarget = null;
    game.showHouseCam = true;
    game.timeScale = 1;
    game.isStaged = true;

    // Crowded 9-stone battle: all x >= 764 so left modals never clip any stone.
    stone(game, 0, AC.HOUSE.x - 16, AC.CY - 22, 0.7);   // AUR shot stone biting button
    stone(game, 1, AC.HOUSE.x + 36, AC.CY + 30, 2.4);   // EMB in 4-foot
    stone(game, 0, AC.HOUSE.x - 68, AC.CY + 58, 4.1);   // AUR in 8-foot
    stone(game, 1, AC.HOUSE.x + 92, AC.CY - 68, 0.3);   // EMB wing
    stone(game, 1, AC.HOUSE.x - 112, AC.CY - 78, 1.3);  // EMB top-12 left
    stone(game, 0, AC.HOUSE.x + 114, AC.CY + 66, 3.6);  // AUR back-12
    stone(game, 1, AC.HOUSE.x - 134, AC.CY + 96, 5.1);  // EMB corner blocker
    stone(game, 0, AC.HOUSE.x - 208, AC.CY - 48, 5.3);  // AUR tight guard (x=826)
    stone(game, 1, AC.HOUSE.x - 246, AC.CY + 56, 3.0);  // EMB front guard (x=788)
  }

  function stageTitle(game) {
    midEndDramatic(game);
    // Keep front guards clearly flanking the polished brush lane for dramatic readability.
    game.stones[7].x = AC.HOUSE.x - 208; game.stones[7].y = AC.CY - 58;
    game.stones[8].x = AC.HOUSE.x - 246; game.stones[8].y = AC.CY + 84;
    game.state = 'title';
    game.isStaged = false;
    brushTrail(game, 560, AC.CY + 66, 916, AC.CY + 24, 10, 0.76);
    game.broom = { visible: true, x: 928, y: AC.CY + 20, angle: -0.09, power: 0.92, team: 0 };
    sparkCluster(game, 924, AC.CY + 22, 14, '#e6fbff');
  }

  function stage(game, name, hooks) {
    if (name === 'cover') {
      stageTitle(game);
      game.isStaged = true;
      hooks.setButtons();
      return;
    }

    if (name === 'aim') {
      game.stones = [];
      game.trail = [];
      game.particles = [];
      game.shockwaves = [];
      game.popups = [];
      game.end = 3;
      game.hammer = 1;
      game.preEndHammer = 1;
      game.turn = 0;
      game.endThrown = 7;
      game.endScores = [[2, 0], [0, 1]];
      game.totals = [2, 1];
      game.stonesLeft = [3, 2];
      game.showHouseCam = false;
      game.timeScale = 1;
      game.isStaged = true;

      // Ember sits #1; Aurora calls a precision curling DRAW cleanly around the centre guard!
      stone(game, 1, AC.HOUSE.x + 14, AC.CY + 24, 2.1);   // EMB #1 shot stone
      stone(game, 0, AC.HOUSE.x - 16, AC.CY - 96, 0.8);   // AUR high 8-ft wing
      stone(game, 1, AC.HOUSE.x + 92, AC.CY - 102, 4.4);  // EMB back-right wing
      stone(game, 0, AC.HOUSE.x - 98, AC.CY + 78, 3.2);   // AUR bottom 12-ft
      stone(game, 1, AC.HOUSE.x - 134, AC.CY - 118, 1.1); // EMB top-12 guard
      stone(game, 0, AC.HOUSE.x - 214, AC.CY + 14, 5.4);  // centre guard blocking straight line
      stone(game, 1, AC.HOUSE.x - 246, AC.CY + 78, 2.8);  // front corner guard
      stone(game, 1, AC.HOUSE.x + 108, AC.CY + 64, 0.5);  // back counter

      game.state = 'aim';
      game.calledShot = 'draw';
      game.callTarget = { x: AC.HOUSE.x + 2, y: AC.CY - 19 };
      // Out-turn draw arcing cleanly around the centre guard into button (swept diverges clearly into back-8).
      game.aim = { angle: -0.082, power: AC.DRAW_SPEED * 1.005, spin: 0.78 };
      brushTrail(game, 512, AC.CY + 132, 876, AC.CY + 114, 10, 0.68);
      game.broom.visible = false;
      hooks.banner('End 3 — Aurora calls DRAW around the guard · Ember has hammer', 60000);
      hooks.setButtons();
      return;
    }

    if (name === 'house') {
      midEndDramatic(game);
      game.state = 'sliding';
      game.turn = 0;
      game.hammer = 1;
      game.stonesLeft = [2, 2];
      game.endThrown = 8;
      // Delivered Aurora stone gliding cleanly into the 4-foot pocket with active broom!
      const s = stone(game, 0, 880, AC.CY + 34, 1.85);
      s.vx = 132;
      s.vy = -18;
      s.spin = 0.62;
      s.moving = true;
      s.swept = 0.94;
      game.active = s;
      game.sweepPower = 0.94;
      game.timeScale = 0.015; // keeps stone poised in frame while broom & spray animate
      game.showHouseCam = true;
      brushTrail(game, 534, AC.CY + 96, 924, AC.CY + 24, 10, 0.78);
      game.broom = { visible: true, x: 932, y: AC.CY + 20, angle: -0.13, power: 0.94, team: 0 };
      sparkCluster(game, 924, AC.CY + 24, 20, '#e8fcff');
      game.shockwaves.push({ x: 880, y: AC.CY + 34, r: 28, maxR: 48, life: 0.45, color: '#7eefff' });
      hooks.banner('Sweeping bends the line — Aurora drawing into the 4-foot!', 60000);
      hooks.setButtons();
      return;
    }

    if (name === 'score') {
      midEndDramatic(game);
      // Add Aurora's winning #2 stone inside Ember's best so Aurora steals 2!
      stone(game, 0, AC.HOUSE.x + 12, AC.CY + 44, 2.9);
      // Shift Ember's 4-foot rock slightly further so Aurora cleanly lies #1 and #2.
      game.stones[1].x = AC.HOUSE.x + 62;
      game.stones[1].y = AC.CY + 48;

      game.endScores = [[2, 0, 2], [0, 1, 0]];
      game.totals = [4, 1];
      game.end = 3;
      game.hammer = 1;
      game.preEndHammer = 1;
      game.turn = 1;
      game.endThrown = 12;
      game.stonesLeft = [0, 0];
      const sc = P.scoring(game.stones);
      game.lastEnd = {
        end: 3, team: 0, points: sc.points, extra: false,
        steal: true, closestDist: sc.ordered.length ? sc.ordered[0].d : Infinity,
      };
      game.endHighlights = ['✓ DRAW!', '⚡ NIGHT STEAL'];
      game.medals = new Set(['called_it', 'steal', 'button_pin']);
      game.state = 'endScore';
      game.isStaged = true;
      game.showHouseCam = false;
      brushTrail(game, 560, AC.CY + 124, 962, AC.CY + 58, 10, 0.74);
      game.broom.visible = false;
      for (const cs of sc.counting) {
        sparkCluster(game, cs.x, cs.y, 14, '#ffd94d');
      }
      hooks.banner('Final Measure — Aurora steals 2! Hammer stays with Ember', 60000);
      hooks.setButtons();
      return;
    }
  }

  return { stage, stageTitle };
})();
