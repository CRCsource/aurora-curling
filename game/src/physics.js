// Aurora Curling — stone physics: ice friction, spin curl that grows as the
// stone slows, sweeping that cuts friction and straightens the line, elastic
// granite-on-granite collisions, and Free Guard Zone legality checks.
// Pure functions so the AI and the aim preview simulate the exact same ice.
'use strict';
AC.Physics = (() => {
  const R = AC.STONE_R;

  function makeStone(team, x, y) {
    return { team, x, y, vx: 0, vy: 0, spin: 0, angle: Math.random() * 6.28,
             moving: false, out: false, touched: false, swept: 0,
             id: Math.random().toString(36).slice(2, 8) };
  }

  function speed(s) { return Math.hypot(s.vx, s.vy); }

  function isInHouse(s) {
    return !!s && !s.out && AC.dist(s.x, s.y, AC.HOUSE.x, AC.HOUSE.y) <= AC.HOUSE.r + R;
  }

  function isInFreeGuardZone(s) {
    return !!s && !s.out && s.x >= AC.HOG_FAR - R && s.x < AC.HOUSE.x && !isInHouse(s);
  }

  // 4-rock Free Guard Zone rule: while fewer than AC.FGZ_ROCKS stones have been
  // played in the end, an opponent guard resting in the FGZ may not be removed.
  function checkFgzViolation(beforeStones, afterStones, throwingTeam, rocksThrownBefore) {
    if (rocksThrownBefore >= AC.FGZ_ROCKS) return { violated: false, guard: null };
    const afterById = new Map();
    for (const s of afterStones) afterById.set(s.id, s);
    for (const b of beforeStones) {
      if (b.out || b.team === throwingTeam) continue;
      if (!isInFreeGuardZone(b)) continue;
      const a = afterById.get(b.id);
      if (!a || a.out) return { violated: true, guard: b };
    }
    return { violated: false, guard: null };
  }

  // Advance every stone by dt. sweep = {active, stone, x, y, power 0..1}.
  // onClack(strength, x, y, a, b) is optional.
  function step(stones, dt, sweep, onClack) {
    for (const s of stones) {
      if (s.out) continue;
      let v = speed(s);
      if (v <= 0) { s.moving = false; s.swept = 0; continue; }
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
      // Curl: lateral acceleration perpendicular to travel, strongest late.
      const late = AC.clamp(1.18 - v / (AC.DRAW_SPEED * 1.05), 0.12, 1);
      const ca = s.spin * AC.CURL * late * curlMul;
      s.vx += (-uy * ca) * dt;
      s.vy += (ux * ca) * dt;
      v = speed(s);
      const nv = Math.max(0, v - fric * dt);
      if (nv <= 1.2) { s.vx = 0; s.vy = 0; s.moving = false; s.swept = 0; }
      else { const f = nv / v; s.vx *= f; s.vy *= f; }
      s.x += s.vx * dt; s.y += s.vy * dt;
      s.angle += s.spin * dt * 1.6;
      // Out of play: past the back line, or touching a side line.
      if (s.x - R > AC.BACK + 26 || s.y < AC.SHEET.y + 4 || s.y > AC.SHEET.y + AC.SHEET.h - 4 || s.x < AC.SHEET.x - 10) {
        s.out = true; s.vx = 0; s.vy = 0; s.moving = false; s.swept = 0;
      }
    }
    // Collisions: equal masses, exchange normal component with restitution.
    for (let i = 0; i < stones.length; i++) for (let j = i + 1; j < stones.length; j++) {
      const a = stones[i], b = stones[j];
      if (a.out || b.out) continue;
      if (a.vx === 0 && a.vy === 0 && b.vx === 0 && b.vy === 0) continue;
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
        b.spin = AC.clamp(b.spin + a.spin * 0.25, -1, 1);
        if (onClack) onClack(AC.clamp(-rvn / 420, 0, 1), (a.x + b.x) / 2, (a.y + b.y) / 2, a, b);
      }
    }
  }

  function cloneStones(stones) {
    return stones.filter(s => !s.out).map(s => ({ ...s, vx: 0, vy: 0, moving: false, swept: 0 }));
  }

  // Full-line sweeping helper used by the Aim HUD's swept-vs-unswept preview.
  function getSweepPlanFull() {
    return (s) => s.x > AC.HOG_NEAR + 20 && speed(s) > 10;
  }

  // Simulate one delivery on a clone of the sheet. Tracks the first collision
  // of the delivered stone so the aim preview can display the impact reticle
  // and the struck stone's predicted deflection path.
  function simulate(stones, team, angle, power, spin, sweepPlan) {
    const sim = cloneStones(stones);
    const s = makeStone(team, AC.HACK.x, AC.HACK.y);
    s.vx = Math.cos(angle) * power; s.vy = Math.sin(angle) * power; s.spin = spin;
    sim.push(s);
    const path = [{ x: s.x, y: s.y }];
    let hit = null, targetStone = null, targetPath = [];
    const dt = 1 / 60;
    const onSimClack = (strength, mx, my, a, b) => {
      if (hit) return;
      if (a === s || b === s) {
        const other = a === s ? b : a;
        hit = { x: mx, y: my, targetId: other.id, strength };
        targetStone = other;
        targetPath.push({ x: other.x, y: other.y });
      }
    };
    for (let i = 0; i < 60 * 14; i++) {
      let sweep = null;
      if (sweepPlan && sweepPlan(s, i * dt)) {
        const v = speed(s) || 1;
        sweep = { active: true, stone: s, power: 1, x: s.x + s.vx / v * 55, y: s.y + s.vy / v * 55 };
      }
      step(sim, dt, sweep, onSimClack);
      if (i % 4 === 0) {
        path.push({ x: s.x, y: s.y });
        if (targetStone && !targetStone.out) targetPath.push({ x: targetStone.x, y: targetStone.y });
      }
      if (!sim.some(t => speed(t) > 0)) break;
    }
    path.push({ x: s.x, y: s.y });
    if (targetStone) targetPath.push({ x: targetStone.x, y: targetStone.y });
    return {
      stones: sim,
      stone: s,
      path,
      hit,
      targetPath,
      targetEnd: targetStone ? { ...targetStone } : null,
    };
  }

  // Who is counting right now, and by how much. Returns ordered distances and
  // oppBestDist so the renderer can draw Olympic measurement caliper arcs.
  function scoring(stones) {
    const ordered = stones.filter(s => isInHouse(s))
      .map(s => ({ s, d: AC.dist(s.x, s.y, AC.HOUSE.x, AC.HOUSE.y) }))
      .sort((a, b) => a.d - b.d);
    if (!ordered.length) return { team: -1, points: 0, counting: [], shot: null, oppBestDist: Infinity, oppBest: null, ordered: [] };
    const team = ordered[0].s.team;
    const oppEntry = ordered.find(e => e.s.team !== team) || null;
    const oppBestDist = oppEntry ? oppEntry.d : Infinity;
    const counting = ordered.filter(e => e.s.team === team && e.d < oppBestDist).map(e => e.s);
    return {
      team,
      points: counting.length,
      counting,
      shot: ordered[0].s,
      oppBestDist,
      oppBest: oppEntry ? oppEntry.s : null,
      ordered,
    };
  }

  return {
    makeStone,
    speed,
    isInHouse,
    isInFreeGuardZone,
    checkFgzViolation,
    getSweepPlanFull,
    step,
    simulate,
    scoring,
    cloneStones,
  };
})();
