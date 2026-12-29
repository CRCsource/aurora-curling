// Aurora Curling — the Ember skip. It reads the house (who is counting, where
// the guards sit, whether it holds hammer), picks a call — draw, guard,
// freeze or takeout — then searches angle/power/spin by simulating the real
// physics, exactly as the player's aim preview does. A little human error is
// added to the chosen delivery, less with the last stone of the end.
'use strict';
AC.AI = (() => {
  const P = AC.Physics;
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; // -1..1

  function evaluate(stones, team, stonesLeft) {
    const sc = P.scoring(stones);
    let value = 0;
    if (sc.team === team) value += 3 + sc.points * 2.2;
    else if (sc.team !== -1) value -= 3 + sc.points * 2.2;
    for (const s of stones) {
      if (s.out) continue;
      const d = AC.dist(s.x, s.y, AC.HOUSE.x, AC.HOUSE.y);
      if (d <= AC.HOUSE.r + AC.STONE_R) value += (s.team === team ? 1 : -1) * (1.6 - d / (AC.HOUSE.r * 1.6));
      else if (s.x > AC.HOG_FAR - 40 && s.x < AC.HOUSE.x - 60 && Math.abs(s.y - AC.CY) < 120)
        value += (s.team === team ? 0.35 : -0.2); // a guard in front of the house
    }
    if (stonesLeft <= 1 && sc.team === team && sc.points >= 2) value += 1.5; // protect a big end
    return value;
  }

  // Decide a delivery. Returns {angle, power, spin, call, sweep} where sweep
  // is 'none' | 'late' | 'hard' — the AI sweepers' plan for the stone.
  function chooseShot(game) {
    const team = game.turn, stones = game.stones;
    const tier = AC.DIFFICULTIES[game.difficulty] || AC.DIFFICULTIES.pro;
    const stonesLeft = game.stonesLeft[team];
    const sc = P.scoring(stones);
    const oppShot = sc.team !== -1 && sc.team !== team ? sc.shot : null;
    const calls = [];
    // Candidate targets: button draws at a few depths, guards, takeouts.
    const drawTargets = [
      [AC.HOUSE.x, AC.CY], [AC.HOUSE.x - 34, AC.CY - 30], [AC.HOUSE.x - 34, AC.CY + 30],
      [AC.HOUSE.x + 40, AC.CY - 44], [AC.HOUSE.x + 40, AC.CY + 44], [AC.HOUSE.x - 78, AC.CY],
    ];
    for (const [tx, ty] of drawTargets) calls.push({ kind: 'draw', tx, ty, arrive: 0 });
    if (sc.team === team && stonesLeft > 1) {
      calls.push({ kind: 'guard', tx: AC.HOUSE.x - 215, ty: AC.CY + (Math.random() < 0.5 ? -46 : 46), arrive: 0 });
      calls.push({ kind: 'guard', tx: AC.HOUSE.x - 185, ty: AC.CY, arrive: 0 });
    }
    if (oppShot) {
      calls.push({ kind: 'takeout', tx: oppShot.x, ty: oppShot.y, arrive: 300 });
      calls.push({ kind: 'freeze', tx: oppShot.x - AC.STONE_R * 2 - 2, ty: oppShot.y, arrive: 0 });
      calls.push({ kind: 'draw', tx: oppShot.x - 46, ty: oppShot.y + (oppShot.y < AC.CY ? 40 : -40), arrive: 0 });
      // A master skip also eyes the second opponent stone for a double.
      if (game.difficulty === 'master') {
        const second = stones.filter(s => !s.out && s.team !== team && s.id !== oppShot.id &&
          AC.dist(s.x, s.y, AC.HOUSE.x, AC.HOUSE.y) <= AC.HOUSE.r + AC.STONE_R)
          .sort((a, b) => AC.dist(a.x, a.y, AC.HOUSE.x, AC.HOUSE.y) -
                          AC.dist(b.x, b.y, AC.HOUSE.x, AC.HOUSE.y))[0];
        if (second) calls.push({ kind: 'takeout', tx: second.x, ty: second.y, arrive: 340 });
      }
    }
    // During the protected deliveries, removing a guard is a foul: the sheet
    // is restored and the shooter taken off, so those lines score terribly.
    const fgzLive = (game.thrownInEnd || 0) < AC.FGZ_STONES;
    let best = null;
    for (const call of calls) {
      for (const spin of tier.spins) {
        // Search angle/power around the straight-line guess for this target.
        const baseAngle = Math.atan2(call.ty - AC.HACK.y, call.tx - AC.HACK.x);
        const distT = AC.dist(AC.HACK.x, AC.HACK.y, call.tx, call.ty);
        const basePower = Math.sqrt(2 * AC.FRICTION * distT + call.arrive * call.arrive);
        for (const da of tier.angles) {
          for (const dp of tier.powers) {
            const angle = baseAngle + da - spin * 0.028; // allow for the curl
            const power = AC.clamp(basePower + dp, AC.MIN_SPEED, AC.MAX_SPEED);
            const sim = P.simulate(stones, team, angle, power, spin, null);
            let v = evaluate(sim.stones, team, stonesLeft - 1);
            if (sim.stone.out) v -= 2.5;
            if (fgzLive && P.fgzRemoved(stones, sim.stones, team).length) v -= 25;
            if (call.kind === 'takeout' && oppShot && !sim.stones.find(s => s.id === oppShot.id && !s.out &&
                AC.dist(s.x, s.y, AC.HOUSE.x, AC.HOUSE.y) <= AC.HOUSE.r)) v += 1.2;
            v += Math.random() * 0.05;
            if (!best || v > best.v) best = { v, angle, power, spin, kind: call.kind };
          }
        }
      }
    }
    // Human error by tier: tighter with hammer's last stone, looser early.
    const err = stonesLeft <= 1 ? 0.55 : 1;
    best.angle += gauss() * tier.errAngle * err;
    best.power = AC.clamp(best.power + gauss() * tier.errPower * err, AC.MIN_SPEED, AC.MAX_SPEED);
    best.spin = AC.clamp(best.spin + gauss() * tier.errSpin, -1, 1);
    best.sweep = best.kind === 'draw' && Math.random() < tier.sweepChance ? 'late'
               : best.kind === 'guard' && Math.random() < tier.sweepChance * 0.55 ? 'late' : 'none';
    best.call = { draw: 'Draw to the house', guard: 'Guard out front', takeout: 'Takeout!',
                  freeze: 'Freeze on the shot stone' }[best.kind];
    return best;
  }
  return { chooseShot, evaluate };
})();
