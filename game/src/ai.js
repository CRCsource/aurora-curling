// Aurora Curling — the Ember skip. Reads the house, enforces the 4-rock Free
// Guard Zone rule, adapts accuracy and search depth to CLUB / PRO / MASTER
// tiers, evaluates draws, guards, freezes, takeouts (plus double-takeout lines
// on MASTER), and plans late/hard sweeping using the exact same physics.
'use strict';
AC.AI = (() => {
  const P = AC.Physics;
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; // -1..1

  function evaluate(stones, team, stonesLeft) {
    const sc = P.scoring(stones);
    let value = 0;
    if (sc.team === team) value += 3 + sc.points * 2.25;
    else if (sc.team !== -1) value -= 3 + sc.points * 2.25;
    for (const s of stones) {
      if (s.out) continue;
      const d = AC.dist(s.x, s.y, AC.HOUSE.x, AC.HOUSE.y);
      if (d <= AC.HOUSE.r + AC.STONE_R) {
        value += (s.team === team ? 1 : -1) * (1.7 - d / (AC.HOUSE.r * 1.55));
      } else if (P.isInFreeGuardZone(s)) {
        value += (s.team === team ? 0.38 : -0.22);
      }
    }
    if (stonesLeft <= 1 && sc.team === team && sc.points >= 2) value += 1.6;
    return value;
  }

  function chooseShot(game) {
    const team = game.turn;
    const stones = game.stones;
    const diff = AC.DIFFICULTIES[game.difficulty || 'pro'] || AC.DIFFICULTIES.pro;
    const stonesLeft = game.stonesLeft[team];
    const rocksThrownBefore = AC.STONES_PER_END * 2 - (game.stonesLeft[0] + game.stonesLeft[1]);
    const before = P.cloneStones(stones);
    const sc = P.scoring(stones);
    const oppHouse = stones
      .filter(s => !s.out && s.team !== team && P.isInHouse(s))
      .sort((a, b) => AC.dist(a.x, a.y, AC.HOUSE.x, AC.HOUSE.y) - AC.dist(b.x, b.y, AC.HOUSE.x, AC.HOUSE.y));
    const oppShot = oppHouse[0] || null;
    const calls = [];

    // Expanded tactical draw targets (button, front-4, wings, back-8, top-12).
    const drawTargets = [
      [AC.HOUSE.x, AC.CY],
      [AC.HOUSE.x - 36, AC.CY - 28],
      [AC.HOUSE.x - 36, AC.CY + 28],
      [AC.HOUSE.x + 42, AC.CY - 44],
      [AC.HOUSE.x + 42, AC.CY + 44],
      [AC.HOUSE.x - 78, AC.CY],
    ];
    if (diff.id === 'master') drawTargets.push([AC.HOUSE.x - 108, AC.CY - 20], [AC.HOUSE.x - 108, AC.CY + 20]);
    for (const [tx, ty] of drawTargets) calls.push({ kind: 'draw', tx, ty, arrive: 0 });

    // Guards: protect counting stones or set early FGZ traps.
    if ((sc.team === team && stonesLeft > 1) || rocksThrownBefore < 2) {
      calls.push({ kind: 'guard', tx: AC.HOUSE.x - 210, ty: AC.CY + (Math.random() < 0.5 ? -44 : 44), arrive: 0 });
      calls.push({ kind: 'guard', tx: AC.HOUSE.x - 186, ty: AC.CY, arrive: 0 });
    }

    // Takeouts & freezes against top opponent house stones.
    if (oppShot) {
      calls.push({ kind: 'takeout', tx: oppShot.x, ty: oppShot.y, arrive: 310 });
      calls.push({ kind: 'freeze', tx: oppShot.x - AC.STONE_R * 2 - 2, ty: oppShot.y, arrive: 0 });
      if (oppHouse.length >= 2) {
        const opp2 = oppHouse[1];
        calls.push({ kind: 'takeout', tx: opp2.x, ty: opp2.y, arrive: 300 });
        if (diff.id === 'master' && AC.dist(oppShot.x, oppShot.y, opp2.x, opp2.y) < 95) {
          calls.push({ kind: 'takeout', tx: (oppShot.x + opp2.x) / 2, ty: (oppShot.y + opp2.y) / 2, arrive: 340 });
        }
      }
      calls.push({ kind: 'draw', tx: oppShot.x - 46, ty: oppShot.y + (oppShot.y < AC.CY ? 40 : -40), arrive: 0 });
    }

    const spins = diff.searchStride >= 2 ? [-0.7, 0, 0.7] : [-0.85, -0.45, 0, 0.45, 0.85];
    const angleOffsets = diff.searchStride >= 2 ? [-0.026, 0, 0.026]
      : diff.id === 'master' ? [-0.036, -0.018, -0.008, 0, 0.008, 0.018, 0.036]
      : [-0.035, -0.017, 0, 0.017, 0.035];
    const powerOffsets = diff.searchStride >= 2 ? [-18, 0, 18] : [-26, -12, 0, 12, 26];

    let best = null;
    for (const call of calls) {
      const baseAngle = Math.atan2(call.ty - AC.HACK.y, call.tx - AC.HACK.x);
      const distT = AC.dist(AC.HACK.x, AC.HACK.y, call.tx, call.ty);
      const basePower = Math.sqrt(2 * AC.FRICTION * distT + call.arrive * call.arrive);
      for (const spin of spins) {
        for (const da of angleOffsets) {
          for (const dp of powerOffsets) {
            const angle = baseAngle + da - spin * 0.028;
            const power = AC.clamp(basePower + dp, AC.MIN_SPEED, AC.MAX_SPEED);
            const sim = P.simulate(stones, team, angle, power, spin, null);
            let v = evaluate(sim.stones, team, stonesLeft - 1);
            if (sim.stone.out) v -= 2.5;
            if (rocksThrownBefore < AC.FGZ_ROCKS &&
                P.checkFgzViolation(before, sim.stones, team, rocksThrownBefore).violated) {
              v -= 14;
            }
            if (call.kind === 'takeout' && oppShot &&
                !sim.stones.find(s => s.id === oppShot.id && !s.out && P.isInHouse(s))) {
              v += 1.25;
            }
            v += Math.random() * 0.05;
            if (!best || v > best.v) {
              best = { v, angle, power, spin, kind: call.kind, targetX: call.tx, targetY: call.ty, sweep: 'none' };
            }
          }
        }
      }
    }

    // On MASTER, test a hard-swept variation of the winning line to see if it improves outcome.
    if (diff.id === 'master' && best && (best.kind === 'draw' || best.kind === 'guard')) {
      const sweptSim = P.simulate(stones, team, best.angle, AC.clamp(best.power - 14, AC.MIN_SPEED, AC.MAX_SPEED), best.spin, P.getSweepPlanFull());
      const sv = evaluate(sweptSim.stones, team, stonesLeft - 1) - (sweptSim.stone.out ? 2.5 : 0);
      if (!sweptSim.stone.out && sv > best.v + 0.15) {
        best.power = AC.clamp(best.power - 14, AC.MIN_SPEED, AC.MAX_SPEED);
        best.sweep = 'hard';
      }
    }

    // Human-like delivery variance tuned by difficulty; tighter on hammer's last rock.
    const errScale = stonesLeft <= 1 ? 0.55 : 1;
    best.angle = AC.clamp(best.angle + gauss() * diff.angleErr * errScale, -0.21, 0.21);
    best.power = AC.clamp(best.power + gauss() * diff.powerErr * errScale, AC.MIN_SPEED, AC.MAX_SPEED);
    best.spin = AC.clamp(best.spin + gauss() * diff.spinErr, -1, 1);

    if (best.sweep === 'none') {
      if (best.kind === 'draw' && Math.random() < diff.sweepChance) best.sweep = 'late';
      else if (best.kind === 'guard' && Math.random() < diff.sweepChance * 0.6) best.sweep = 'late';
    }
    best.call = {
      draw: 'Draw to the house',
      guard: 'Guard out front',
      takeout: 'Takeout!',
      freeze: 'Freeze on the shot stone',
    }[best.kind];
    return best;
  }

  return { chooseShot, evaluate };
})();
