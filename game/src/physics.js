// Aurora Curling — stone physics: ice friction, spin curl that grows as the
// stone slows, sweeping that cuts friction and straightens the line, and
// elastic granite-on-granite collisions. Pure functions so the AI and the
// aim preview can simulate the exact same ice the player throws on.
'use strict';
AC.Physics = (() => {
  const R = AC.STONE_R;
  function makeStone(team, x, y) {
    return { team, x, y, vx: 0, vy: 0, spin: 0, angle: Math.random() * 6.28,
             moving: false, out: false, touched: false, id: Math.random().toString(36).slice(2, 8) };
  }
  function speed(s) { return Math.hypot(s.vx, s.vy); }

  // Advance every stone by dt. sweep = {active, x, y, power 0..1} broom state;
  // only the delivered stone (sweep.stone) benefits, and only while the broom
  // works the ice just in front of it. onClack(strength, x, y) is optional.
  function step(stones, dt, sweep, onClack) {
    for (const s of stones) {
      if (s.out) continue;
      let v = speed(s);
      if (v <= 0) { s.moving = false; continue; }
      s.moving = true;
      const ux = s.vx / v, uy = s.vy / v;
      let fric = AC.FRICTION, curlMul = 1;
      if (sweep && sweep.active && sweep.stone === s && sweep.power > 0.03) {
        const ahead = (sweep.x - s.x) * ux + (sweep.y - s.y) * uy;
        const side = Math.abs((sweep.x - s.x) * -uy + (sweep.y - s.y) * ux);
        if (ahead > -30 && ahead < 150 && side < 95) {
          const k = sweep.power;
          fric *= AC.lerp(1, AC.SWEEP_FRICTION, k);
          curlMul = AC.lerp(1, AC.SWEEP_CURL, k);
          s.swept = k;
        } else s.swept = 0;
      } else s.swept = 0;
      // Curl: lateral acceleration perpendicular to travel, weak at release
      // speed, strongest as the stone dies — the classic late break.
      const late = AC.clamp(1.18 - v / (AC.DRAW_SPEED * 1.05), 0.12, 1);
      const ca = s.spin * AC.CURL * late * curlMul;
      s.vx += (-uy * ca) * dt;
      s.vy += (ux * ca) * dt;
      v = speed(s);
      const nv = Math.max(0, v - fric * dt);
      if (nv <= 1.2) { s.vx = 0; s.vy = 0; s.moving = false; }
      else { const f = nv / v; s.vx *= f; s.vy *= f; }
      s.x += s.vx * dt; s.y += s.vy * dt;
      s.angle += s.spin * dt * 1.6;
      // Out of play: past the back line, or touching a side line.
      if (s.x - R > AC.BACK + 26 || s.y < AC.SHEET.y + 4 || s.y > AC.SHEET.y + AC.SHEET.h - 4 || s.x < AC.SHEET.x - 10) {
        s.out = true; s.vx = 0; s.vy = 0; s.moving = false;
      }
    }
    // Collisions: equal masses, exchange the normal component with restitution.
    for (let i = 0; i < stones.length; i++) for (let j = i + 1; j < stones.length; j++) {
      const a = stones[i], b = stones[j];
      if (a.out || b.out) continue;
      const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy, min = R * 2;
      if (d2 >= min * min || d2 === 0) continue;
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, overlap = min - d;
      a.x -= nx * overlap / 2; a.y -= ny * overlap / 2;
      b.x += nx * overlap / 2; b.y += ny * overlap / 2;
      const rvn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (rvn < 0) {
        const imp = -(1 + AC.RESTITUTION) * rvn / 2;
        a.vx -= imp * nx; a.vy -= imp * ny;
        b.vx += imp * nx; b.vy += imp * ny;
        a.touched = b.touched = true;
        // A struck stone picks up a whisper of the striker's spin.
        b.spin = AC.clamp(b.spin + a.spin * 0.25, -1, 1);
        if (onClack) onClack(AC.clamp(-rvn / 420, 0, 1), (a.x + b.x) / 2, (a.y + b.y) / 2);
      }
    }
  }

  function cloneStones(stones) {
    return stones.filter(s => !s.out).map(s => ({ ...s, vx: 0, vy: 0, moving: false }));
  }

  // Full sheet snapshot (ids kept) so a free-guard-zone violation can restore
  // the exact position from before the delivery, shooter removed.
  function snapshot(stones) {
    return stones.map(s => ({ ...s, vx: 0, vy: 0, moving: false, swept: 0 }));
  }

  // Protected opponent guards that were in the free guard zone before the
  // delivery and are out of play after it. Knocking one into the house is
  // legal; removing it during the protected deliveries is not.
  function fgzRemoved(before, after, team) {
    const afterById = new Map(after.map(s => [s.id, s]));
    return before.filter(s => s.team !== team && AC.inFreeGuardZone(s) &&
      (!afterById.has(s.id) || afterById.get(s.id).out));
  }

  // Simulate one delivery on a clone of the sheet. Returns the resting stones,
  // the delivered stone, and sampled path points (for the aim preview).
  function simulate(stones, team, angle, power, spin, sweepPlan) {
    const sim = cloneStones(stones);
    const s = makeStone(team, AC.HACK.x, AC.HACK.y);
    s.vx = Math.cos(angle) * power; s.vy = Math.sin(angle) * power; s.spin = spin;
    sim.push(s);
    const path = [{ x: s.x, y: s.y }];
    const dt = 1 / 60;
    for (let i = 0; i < 60 * 14; i++) {
      let sweep = null;
      if (sweepPlan && sweepPlan(s, i * dt)) {
        const v = speed(s) || 1;
        sweep = { active: true, stone: s, power: 1, x: s.x + s.vx / v * 55, y: s.y + s.vy / v * 55 };
      }
      step(sim, dt, sweep, null);
      if (i % 4 === 0) path.push({ x: s.x, y: s.y });
      if (!sim.some(t => speed(t) > 0)) break;
    }
    path.push({ x: s.x, y: s.y });
    return { stones: sim, stone: s, path };
  }

  // Who is counting right now, and by how much. Only stones in the house
  // (touching the outer ring) can score; the closest stone's team scores one
  // per stone nearer the button than the opponent's best.
  function scoring(stones) {
    const inHouse = stones.filter(s => !s.out &&
      AC.dist(s.x, s.y, AC.HOUSE.x, AC.HOUSE.y) <= AC.HOUSE.r + R)
      .map(s => ({ s, d: AC.dist(s.x, s.y, AC.HOUSE.x, AC.HOUSE.y) }))
      .sort((a, b) => a.d - b.d);
    if (!inHouse.length) return { team: -1, points: 0, counting: [], shot: null };
    const team = inHouse[0].s.team;
    const oppBest = (inHouse.find(e => e.s.team !== team) || { d: Infinity }).d;
    const counting = inHouse.filter(e => e.s.team === team && e.d < oppBest).map(e => e.s);
    return { team, points: counting.length, counting, shot: inHouse[0].s };
  }

  return { makeStone, speed, step, simulate, scoring, cloneStones, snapshot, fgzRemoved };
})();
