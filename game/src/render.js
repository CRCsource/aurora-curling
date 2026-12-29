// Aurora Curling — Night Sheet renderer.
// Championship pebbled ice, beveled arena boards, vertical-curtain aurora
// borealis reflected onto the sheet, Ailsa Craig granite stones with
// gooseneck handles, 3-layer glazed brush trails, Olympic house cam loupe,
// measurement caliper arcs, broadcast scoreboard, and non-overlapping modals.
'use strict';
AC.Render = (() => {
  const S = AC.SHEET, R = AC.STONE_R;
  let iceCanvas = null, stars = [], glints = [], mountains = [];

  // Deterministic pseudo-random helper so pebbles/sparkles never flicker.
  function hash(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function buildIce() {
    iceCanvas = document.createElement('canvas');
    iceCanvas.width = AC.W; iceCanvas.height = AC.H;
    const c = iceCanvas.getContext('2d');

    // Arctic night sky with faint horizon teal-violet glow.
    const sky = c.createLinearGradient(0, 0, 0, AC.H);
    sky.addColorStop(0, '#040b1c');
    sky.addColorStop(0.22, '#071a36');
    sky.addColorStop(0.55, '#081d38');
    sky.addColorStop(0.84, '#051428');
    sky.addColorStop(1, '#030b16');
    c.fillStyle = sky; c.fillRect(0, 0, AC.W, AC.H);

    // Subtle stadium corner light pools.
    const gL = c.createRadialGradient(140, 120, 10, 140, 120, 420);
    gL.addColorStop(0, 'rgba(20,210,185,0.14)'); gL.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = gL; c.fillRect(0, 0, AC.W, AC.H);
    const gR = c.createRadialGradient(1120, 110, 10, 1120, 110, 440);
    gR.addColorStop(0, 'rgba(130,90,255,0.14)'); gR.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = gR; c.fillRect(0, 0, AC.W, AC.H);

    // Stars (color-varied) + 4-point crisp glints.
    stars = [];
    for (let i = 0; i < 240; i++) {
      const tint = hash(i * 3.1);
      stars.push({
        x: hash(i * 1.3 + 7) * AC.W,
        y: hash(i * 2.7 + 19) * AC.H,
        r: 0.35 + hash(i * 4.9) * 1.25,
        tw: hash(i * 6.3) * 6.28,
        col: tint < 0.25 ? '#b9fff4' : tint < 0.5 ? '#ffe7c4' : '#d8ebff',
      });
    }
    glints = [
      { x: 96, y: 152, s: 7, ph: 0.4 },
      { x: 386, y: 156, s: 6, ph: 1.7 },
      { x: 1188, y: 154, s: 7.5, ph: 2.9 },
      { x: 60, y: 760, s: 6, ph: 3.8 },
      { x: 1216, y: 742, s: 6.5, ph: 5.1 },
      { x: 912, y: 774, s: 5.5, ph: 0.9 },
    ];

    // Distant Nordic alpine ridge silhouette along the very bottom edge.
    mountains = [];
    for (let x = 0; x <= AC.W + 40; x += 40) {
      const h = 14 + Math.sin(x * 0.0085) * 10 + Math.sin(x * 0.023 + 1.2) * 7 + hash(x * 0.13) * 6;
      mountains.push({ x, y: AC.H - h });
    }
    c.beginPath(); c.moveTo(0, AC.H);
    for (const m of mountains) c.lineTo(m.x, m.y);
    c.lineTo(AC.W, AC.H); c.closePath();
    c.fillStyle = 'rgba(4,12,26,0.92)'; c.fill();

    // Beveled rink surround frame with deep shadow and brushed bumper corners.
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.72)'; c.shadowBlur = 36; c.shadowOffsetY = 12;
    const boardG = c.createLinearGradient(0, S.y - 16, 0, S.y + S.h + 16);
    boardG.addColorStop(0, '#2a4c6e');
    boardG.addColorStop(0.5, '#162f4a');
    boardG.addColorStop(1, '#0e2036');
    c.fillStyle = boardG;
    roundRect(c, S.x - 16, S.y - 16, S.w + 32, S.h + 32, 22); c.fill();
    c.restore();

    // Wood-slate inner trim & metallic corner rail accents.
    c.strokeStyle = 'rgba(130,220,245,0.28)'; c.lineWidth = 1.5;
    roundRect(c, S.x - 13, S.y - 13, S.w + 26, S.h + 26, 20); c.stroke();
    c.strokeStyle = 'rgba(10,20,34,0.85)'; c.lineWidth = 4;
    roundRect(c, S.x - 2, S.y - 2, S.w + 4, S.h + 4, 14); c.stroke();

    // Corner metallic bumper caps.
    const capCol = 'rgba(165,215,235,0.42)';
    const corners = [
      [S.x - 11, S.y - 11, 26, 5], [S.x - 11, S.y - 11, 5, 26],
      [S.x + S.w - 15, S.y - 11, 26, 5], [S.x + S.w + 6, S.y - 11, 5, 26],
      [S.x - 11, S.y + S.h + 6, 26, 5], [S.x - 11, S.y + S.h - 15, 5, 26],
      [S.x + S.w - 15, S.y + S.h + 6, 26, 5], [S.x + S.w + 6, S.y + S.h - 15, 5, 26],
    ];
    c.fillStyle = capCol;
    for (const [cx, cy, cw, ch] of corners) roundRect(c, cx, cy, cw, ch, 2), c.fill();

    // Main ice slab gradient.
    const ice = c.createLinearGradient(S.x, S.y, S.x, S.y + S.h);
    ice.addColorStop(0, '#eaf6fa');
    ice.addColorStop(0.28, '#dceff6');
    ice.addColorStop(0.7, '#cfe7f1');
    ice.addColorStop(1, '#c0ddea');
    c.fillStyle = ice;
    roundRect(c, S.x, S.y, S.w, S.h, 12); c.fill();

    c.save();
    roundRect(c, S.x, S.y, S.w, S.h, 12); c.clip();

    // Subtle resurfacing mowing stripes.
    for (let i = 0; i < 14; i++) {
      if (i % 2) continue;
      c.fillStyle = 'rgba(110,175,212,0.065)';
      c.fillRect(S.x + i * S.w / 14, S.y, S.w / 14, S.h);
    }

    // Overhead arena lighting pool highlighting the House & lane.
    const housePool = c.createRadialGradient(AC.HOUSE.x, AC.CY, 20, AC.HOUSE.x, AC.CY, 300);
    housePool.addColorStop(0, 'rgba(255,255,255,0.22)');
    housePool.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = housePool; c.fillRect(S.x, S.y, S.w, S.h);

    const lanePool = c.createLinearGradient(S.x, AC.CY - 95, S.x, AC.CY + 95);
    lanePool.addColorStop(0, 'rgba(255,255,255,0)');
    lanePool.addColorStop(0.5, 'rgba(255,255,255,0.14)');
    lanePool.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = lanePool; c.fillRect(S.x, AC.CY - 95, S.w, 190);

    // Paint the Olympic House and lines before fine pebble sheen.
    drawHouse(c);
    drawLines(c);

    // Multi-scale championship pebbled ice (7,500 droplets + faint skate scratches).
    for (let i = 0; i < 7500; i++) {
      const px = S.x + hash(i * 1.91 + 3) * S.w;
      const py = S.y + hash(i * 2.37 + 11) * S.h;
      const rr = 0.35 + hash(i * 3.73) * 1.35;
      c.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.21)'
                  : i % 3 === 1 ? 'rgba(130,180,210,0.14)'
                  : 'rgba(195,238,250,0.16)';
      c.beginPath(); c.arc(px, py, rr, 0, 6.29); c.fill();
    }
    c.lineWidth = 0.9;
    for (let i = 0; i < 110; i++) {
      const sx = S.x + hash(i * 4.1 + 91) * S.w;
      const sy = S.y + hash(i * 5.7 + 43) * S.h;
      const a = (hash(i * 7.3) - 0.5) * 0.45;
      const l = 28 + hash(i * 8.9) * 110;
      c.strokeStyle = i % 2 ? 'rgba(255,255,255,0.22)' : 'rgba(120,175,205,0.14)';
      c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.cos(a) * l, sy + Math.sin(a) * l); c.stroke();
    }

    // Soft aurora frost vignette around the recessed ice edges.
    const vigTop = c.createLinearGradient(0, S.y, 0, S.y + 34);
    vigTop.addColorStop(0, 'rgba(30,72,108,0.28)'); vigTop.addColorStop(1, 'rgba(30,72,108,0)');
    c.fillStyle = vigTop; c.fillRect(S.x, S.y, S.w, 34);
    const vigBot = c.createLinearGradient(0, S.y + S.h - 34, 0, S.y + S.h);
    vigBot.addColorStop(0, 'rgba(20,54,88,0)'); vigBot.addColorStop(1, 'rgba(20,54,88,0.32)');
    c.fillStyle = vigBot; c.fillRect(S.x, S.y + S.h - 34, S.w, 34);
    const vigL = c.createLinearGradient(S.x, 0, S.x + 28, 0);
    vigL.addColorStop(0, 'rgba(24,62,96,0.24)'); vigL.addColorStop(1, 'rgba(24,62,96,0)');
    c.fillStyle = vigL; c.fillRect(S.x, S.y, 28, S.h);
    const vigR = c.createLinearGradient(S.x + S.w - 28, 0, S.x + S.w, 0);
    vigR.addColorStop(0, 'rgba(24,62,96,0)'); vigR.addColorStop(1, 'rgba(24,62,96,0.24)');
    c.fillStyle = vigR; c.fillRect(S.x + S.w - 28, S.y, 28, S.h);
    c.restore();

    // Crisp illuminated glass-ice edge highlight.
    c.strokeStyle = 'rgba(205,240,252,0.88)'; c.lineWidth = 2;
    roundRect(c, S.x, S.y, S.w, S.h, 12); c.stroke();
  }

  function drawHouse(c) {
    const { x, y, r } = AC.HOUSE;
    // Outer soft halo under the painted 12-ft ring.
    c.beginPath(); c.arc(x, y, r + 4, 0, 6.29);
    c.fillStyle = 'rgba(18,75,112,0.12)'; c.fill();

    // 12-ft (blue), 8-ft (white), 4-ft (coral-red), button (white).
    const rings = [
      { rr: r,          c0: '#1c78a3', c1: '#0e4c6f', stroke: 'rgba(10,48,74,0.48)' },
      { rr: r * 0.66,   c0: '#fbfefe', c1: '#e6f2f6', stroke: 'rgba(20,62,90,0.28)' },
      { rr: r * 0.40,   c0: '#e25634', c1: '#b5381c', stroke: 'rgba(100,26,10,0.42)' },
      { rr: r * 0.155,  c0: '#ffffff', c1: '#e5f1f6', stroke: 'rgba(20,62,90,0.34)' },
    ];
    for (const ring of rings) {
      const g = c.createRadialGradient(x - ring.rr * 0.16, y - ring.rr * 0.18, ring.rr * 0.08, x, y, ring.rr);
      g.addColorStop(0, ring.c0); g.addColorStop(1, ring.c1);
      c.beginPath(); c.arc(x, y, ring.rr, 0, 6.29);
      c.fillStyle = g; c.fill();
      c.strokeStyle = ring.stroke; c.lineWidth = 1.6; c.stroke();
    }

    // Frosted ring markers ("12'", "8'", "4'") subtly tucked along the top tee axis.
    c.save();
    c.font = '800 10px system-ui, "Segoe UI", sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = 'rgba(235,250,255,0.52)'; c.fillText("12'", x, y - r * 0.84);
    c.fillStyle = 'rgba(20,66,98,0.45)';   c.fillText("8'",  x, y - r * 0.53);
    c.fillStyle = 'rgba(255,245,235,0.62)'; c.fillText("4'",  x, y - r * 0.28);
    c.restore();

    // Fine pin center dot.
    c.beginPath(); c.arc(x, y, 4.2, 0, 6.29); c.fillStyle = '#0e4c6f'; c.fill();
    c.beginPath(); c.arc(x, y, 1.8, 0, 6.29); c.fillStyle = '#ffffff'; c.fill();
  }

  function drawLines(c) {
    // Subtle centre & tee lines.
    c.strokeStyle = 'rgba(24,80,118,0.48)'; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(S.x + 6, AC.CY); c.lineTo(S.x + S.w - 6, AC.CY); c.stroke();
    c.beginPath(); c.moveTo(AC.HOUSE.x, S.y + 6); c.lineTo(AC.HOUSE.x, S.y + S.h - 6); c.stroke();

    // Faint courtesy line across house front for reading guards.
    c.save();
    c.setLineDash([5, 6]);
    c.strokeStyle = 'rgba(24,80,118,0.22)'; c.lineWidth = 1.2;
    c.beginPath(); c.moveTo(AC.HOUSE.x - AC.HOUSE.r, S.y + 24); c.lineTo(AC.HOUSE.x - AC.HOUSE.r, S.y + S.h - 24); c.stroke();
    c.restore();

    // Hog lines & back line in broadcast coral with soft white border lines.
    for (const x of [AC.HOG_NEAR, AC.HOG_FAR, AC.BACK]) {
      c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 7;
      c.beginPath(); c.moveTo(x, S.y + 4); c.lineTo(x, S.y + S.h - 4); c.stroke();
      c.strokeStyle = 'rgba(218,74,42,0.82)'; c.lineWidth = 3.8;
      c.beginPath(); c.moveTo(x, S.y + 4); c.lineTo(x, S.y + S.h - 4); c.stroke();
    }

    // Dual rubber Hack footholds flanking the centre line.
    for (const dy of [-22, 8]) {
      c.fillStyle = '#182734';
      roundRect(c, AC.HACK.x - 27, AC.CY + dy, 14, 14, 4); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.22)';
      c.fillRect(AC.HACK.x - 24, AC.CY + dy + 3, 8, 3);
      c.fillRect(AC.HACK.x - 24, AC.CY + dy + 8, 8, 3);
    }
    // Backing bar behind both hacks.
    c.fillStyle = '#25394b';
    roundRect(c, AC.HACK.x - 31, AC.CY - 28, 6, 56, 3); c.fill();

    // All ice labels along bottom edge so top banner margin is 100% overlap-free.
    c.font = '800 11.5px system-ui, "Segoe UI", sans-serif';
    c.fillStyle = 'rgba(24,78,116,0.78)';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('HOG LINE', AC.HOG_NEAR, S.y + S.h - 14);
    c.fillText('HOG LINE', AC.HOG_FAR, S.y + S.h - 14);
    c.fillText('THE HOUSE', AC.HOUSE.x, S.y + S.h - 14);
    c.fillText('BACK', AC.BACK - 24, S.y + S.h - 14);
    c.fillText('HACK', AC.HACK.x - 6, AC.CY + 52);
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r); c.closePath();
  }

  // Animated vertical-curtain aurora borealis + twinkling stars + glints.
  function drawAurora(c, t) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    const curtains = [
      { col: [18, 244, 184], amp: 24, y: 18, h: 122, sp: 0.00018, ph: 0.0, a: 0.28 },
      { col: [40, 206, 255], amp: 30, y: 40, h: 128, sp: 0.00013, ph: 2.2, a: 0.24 },
      { col: [158, 92, 255], amp: 22, y: 10, h: 98,  sp: 0.00021, ph: 4.1, a: 0.22 },
      { col: [255, 86, 178], amp: 14, y: 6,  h: 60,  sp: 0.00025, ph: 1.4, a: 0.11 },
      { col: [20, 236, 184], amp: 18, y: 690, h: 96, sp: 0.00015, ph: 1.1, a: 0.17 },
      { col: [98, 128, 255], amp: 16, y: 716, h: 80, sp: 0.00011, ph: 3.4, a: 0.14 },
    ];
    for (const b of curtains) {
      c.beginPath();
      for (let x = -40; x <= AC.W + 40; x += 28) {
        const y = b.y + Math.sin(x * 0.0038 + t * b.sp * 6.28 + b.ph) * b.amp
                      + Math.sin(x * 0.010 - t * b.sp * 4.2 + b.ph) * b.amp * 0.35;
        x === -40 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      for (let x = AC.W + 40; x >= -40; x -= 28) {
        const y = b.y + b.h + Math.sin(x * 0.0038 + t * b.sp * 6.28 + b.ph) * b.amp;
        c.lineTo(x, y);
      }
      c.closePath();
      const g = c.createLinearGradient(0, b.y - 20, 0, b.y + b.h + 30);
      const [r, gr, bl] = b.col;
      g.addColorStop(0, `rgba(${r},${gr},${bl},0)`);
      g.addColorStop(0.32, `rgba(${r},${gr},${bl},${b.a})`);
      g.addColorStop(0.75, `rgba(${r},${gr},${bl},${(b.a * 0.45).toFixed(3)})`);
      g.addColorStop(1, `rgba(${r},${gr},${bl},0)`);
      c.fillStyle = g; c.fill();
    }

    // Subtle vertical shimmering curtain rays across the top night sky.
    for (let i = 0; i < 22; i++) {
      const rx = ((i * 67 + Math.sin(t * 0.0002 + i) * 34) % (AC.W + 120)) - 60;
      const rw = 16 + (i % 4) * 9;
      const wave = 0.5 + 0.5 * Math.sin(t * 0.0009 + i * 1.4);
      const rg = c.createLinearGradient(rx, 0, rx, 165);
      const cStr = i % 3 === 0 ? '28,244,186' : i % 3 === 1 ? '64,205,255' : '168,100,255';
      rg.addColorStop(0, `rgba(${cStr},0)`);
      rg.addColorStop(0.45, `rgba(${cStr},${(0.055 * wave).toFixed(3)})`);
      rg.addColorStop(1, `rgba(${cStr},0)`);
      c.fillStyle = rg; c.fillRect(rx, 0, rw, 165);
    }
    c.restore();

    // Twinkling stars & crisp 4-point glints (outside the sheet slab).
    for (const st of stars) {
      if (st.x > S.x && st.x < S.x + S.w && st.y > S.y && st.y < S.y + S.h) continue;
      c.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(t * 0.0012 + st.tw));
      c.fillStyle = st.col;
      c.beginPath(); c.arc(st.x, st.y, st.r, 0, 6.29); c.fill();
    }
    for (const gl of glints) {
      const p = 0.45 + 0.55 * Math.abs(Math.sin(t * 0.0018 + gl.ph));
      c.save(); c.translate(gl.x, gl.y); c.globalAlpha = p * 0.85;
      c.fillStyle = '#e6fffb';
      c.beginPath();
      c.moveTo(0, -gl.s); c.quadraticCurveTo(1, -1, gl.s, 0);
      c.quadraticCurveTo(1, 1, 0, gl.s); c.quadraticCurveTo(-1, 1, -gl.s, 0);
      c.quadraticCurveTo(-1, -1, 0, -gl.s);
      c.fill(); c.restore();
    }
    c.globalAlpha = 1;
  }

  // Subtle live aurora sheen gliding across the glossy ice surface.
  function drawIceAuroraReflection(c, t) {
    c.save();
    roundRect(c, S.x, S.y, S.w, S.h, 12); c.clip();
    const shift = Math.sin(t * 0.00022) * 140;
    const g = c.createLinearGradient(S.x + shift, S.y, S.x + S.w * 0.9 + shift, S.y + S.h);
    g.addColorStop(0, 'rgba(18,236,188,0.065)');
    g.addColorStop(0.35, 'rgba(42,190,255,0.05)');
    g.addColorStop(0.65, 'rgba(160,96,255,0.045)');
    g.addColorStop(1, 'rgba(18,236,188,0.06)');
    c.fillStyle = g; c.fillRect(S.x, S.y, S.w, S.h);
    c.restore();
  }

  // Dashed Free Guard Zone boundary overlay when the 4-rock rule is active.
  function drawFgzOverlay(c, game, now) {
    if (game.state === 'title' || game.state === 'endScore' || game.state === 'matchEnd') return;
    if (game.endThrown >= AC.FGZ_ROCKS) return;
    const x0 = AC.HOG_FAR, x1 = AC.HOUSE.x - 10;
    const pulse = 0.55 + 0.25 * Math.sin(now * 0.004);
    c.save();
    c.fillStyle = 'rgba(255,217,77,0.045)';
    c.fillRect(x0, S.y + 4, x1 - x0, S.h - 8);
    c.setLineDash([7, 6]);
    c.strokeStyle = `rgba(218,162,24,${(0.45 * pulse).toFixed(3)})`;
    c.lineWidth = 1.6;
    c.strokeRect(x0 + 2, S.y + 18, x1 - x0 - 4, S.h - 48);
    c.setLineDash([]);
    c.font = '800 10px system-ui, "Segoe UI", sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = 'rgba(155,112,18,0.75)';
    c.fillText(`FGZ PROTECTED (${AC.FGZ_ROCKS - game.endThrown} LEFT)`, (x0 + AC.HOUSE.x - AC.HOUSE.r) / 2 + 12, S.y + 30);
    c.restore();
  }

  // Silky, translucent polished brush trail carved by the curling broom:
  // soft glacial sheen, luminous cyan glint, crisp white centre, and delicate frost flecks.
  function drawTrail(c, trail, now) {
    if (!trail.length) return;
    c.save();
    c.lineCap = 'round'; c.lineJoin = 'round';
    const maxAge = 14000;
    // Pass 1: wide soft glacial wet-ice glaze (blends cleanly under stones).
    for (let i = 1; i < trail.length; i++) {
      const a = trail[i - 1], b = trail[i];
      const age = (now - b.t) / maxAge;
      if (age > 1 || b.brk) continue;
      const fade = Math.pow(1 - age, 0.85);
      const pw = b.power || 0.7;
      c.strokeStyle = `rgba(34,162,198,${(fade * (0.11 + pw * 0.14)).toFixed(3)})`;
      c.lineWidth = 17 + pw * 10;
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
    }
    // Pass 2: luminous aurora-cyan specular ribbon.
    for (let i = 1; i < trail.length; i++) {
      const a = trail[i - 1], b = trail[i];
      const age = (now - b.t) / maxAge;
      if (age > 1 || b.brk) continue;
      const fade = Math.pow(1 - age, 0.85);
      const pw = b.power || 0.7;
      c.strokeStyle = `rgba(112,240,252,${(fade * (0.15 + pw * 0.18)).toFixed(3)})`;
      c.lineWidth = 8.5 + pw * 5.5;
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
    }
    // Pass 3: crisp frosted white core + subtle bristle shimmer flecks.
    for (let i = 1; i < trail.length; i++) {
      const a = trail[i - 1], b = trail[i];
      const age = (now - b.t) / maxAge;
      if (age > 1 || b.brk) continue;
      const fade = Math.pow(1 - age, 0.85);
      const pw = b.power || 0.7;
      c.strokeStyle = `rgba(255,255,255,${(fade * (0.28 + pw * 0.30)).toFixed(3)})`;
      c.lineWidth = 3.2 + pw * 2.2;
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
      if (i % 3 === 0 && fade > 0.22) {
        const side = hash(i * 5.7) < 0.5 ? -1 : 1;
        const dist = 7 + hash(i * 9.3) * 11;
        const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
        const sx = b.x + (-dy / l) * side * dist;
        const sy = b.y + (dx / l) * side * dist;
        c.fillStyle = `rgba(240,255,255,${(fade * 0.62).toFixed(3)})`;
        c.beginPath(); c.arc(sx, sy, 0.9 + hash(i * 2.1) * 1.2, 0, 6.29); c.fill();
      }
    }
    c.restore();
  }

  // Ailsa Craig granite stone with steel striking band, gooseneck handle,
  // motion wake, counting-stone pulsing halo, FGZ shield, and #rank badge.
  function drawStone(c, s, opts) {
    opts = opts || {};
    const team = AC.TEAMS[s.team];
    const spd = AC.Physics.speed(s);

    // Motion wake streaks when sliding fast.
    if (!opts.ghost && spd > 25) {
      const ux = s.vx / spd, uy = s.vy / spd;
      const wLen = Math.min(82, spd * 0.26);
      c.save();
      const wg = c.createLinearGradient(s.x, s.y, s.x - ux * wLen, s.y - uy * wLen);
      wg.addColorStop(0, team.glow); wg.addColorStop(1, 'rgba(255,255,255,0)');
      c.strokeStyle = wg; c.lineWidth = R * 1.5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(s.x - ux * 6, s.y - uy * 6); c.lineTo(s.x - ux * wLen, s.y - uy * wLen); c.stroke();
      c.restore();
    }

    c.save();
    c.translate(s.x, s.y);
    if (opts.ghost) c.globalAlpha = opts.ghostAlpha || 0.52;

    // Grounded contact shadow + subtle AO ring.
    c.beginPath(); c.ellipse(2.5, 5.5, R * 1.02, R * 0.94, 0, 0, 6.29);
    c.fillStyle = 'rgba(8,30,48,0.40)'; c.fill();
    if (!opts.ghost && s.swept > 0.1) {
      c.beginPath(); c.arc(0, 0, R + 5, 0, 6.29);
      c.strokeStyle = `rgba(110,248,255,${(0.45 * s.swept).toFixed(3)})`;
      c.lineWidth = 3.5; c.stroke();
    }

    // Outer granite bevel body.
    const g = c.createRadialGradient(-R * 0.36, -R * 0.42, R * 0.15, 0, 0, R);
    g.addColorStop(0, '#c0d2dc');
    g.addColorStop(0.45, '#6e8694');
    g.addColorStop(0.84, '#364b57');
    g.addColorStop(1, '#1c2b34');
    c.beginPath(); c.arc(0, 0, R, 0, 6.29); c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(12,26,38,0.78)'; c.lineWidth = 1.4; c.stroke();

    // Rotating granite mineral speckles.
    c.save(); c.beginPath(); c.arc(0, 0, R - 1, 0, 6.29); c.clip();
    for (let i = 0; i < 30; i++) {
      const a = (i * 2.39996) + s.angle;
      const d = R * (0.28 + ((i * 37) % 68) / 100);
      c.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.22)' : i % 3 === 1 ? 'rgba(0,0,0,0.24)' : 'rgba(180,220,240,0.16)';
      c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, 1.05, 0, 6.29); c.fill();
    }
    c.restore();

    // Steel striking band + specular highlight arc.
    c.beginPath(); c.arc(0, 0, R * 0.80, 0, 6.29);
    c.strokeStyle = 'rgba(225,245,252,0.42)'; c.lineWidth = 2.6; c.stroke();
    c.beginPath(); c.arc(0, 0, R * 0.80, -2.55, -1.1);
    c.strokeStyle = 'rgba(255,255,255,0.72)'; c.lineWidth = 2.0; c.stroke();

    // Team enamel cap + gooseneck handle + center chrome bolt nut.
    c.rotate(s.angle);
    const hg = c.createRadialGradient(-2.8, -3.5, 1.4, 0, 0, R * 0.62);
    hg.addColorStop(0, team.light);
    hg.addColorStop(0.32, team.color);
    hg.addColorStop(1, team.dark);
    c.beginPath(); c.arc(0, 0, R * 0.62, 0, 6.29); c.fillStyle = hg; c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.88)'; c.lineWidth = 1.5; c.stroke();

    // Gooseneck curling handle grip (offset bar with rounded nose).
    c.fillStyle = 'rgba(0,0,0,0.32)';
    roundRect(c, -R * 0.44, -2.0, R * 0.94, 6.4, 3.2); c.fill();
    c.fillStyle = team.dark;
    roundRect(c, -R * 0.46, -3.4, R * 0.94, 6.8, 3.4); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.62)';
    roundRect(c, -R * 0.42, -2.8, R * 0.82, 2.2, 1.1); c.fill();
    // Chrome center bolt nut.
    c.beginPath(); c.arc(0, 0, 2.7, 0, 6.29);
    c.fillStyle = '#e8f4fa'; c.fill();
    c.strokeStyle = 'rgba(20,40,56,0.6)'; c.lineWidth = 0.8; c.stroke();
    c.restore();

    // Protected Free Guard Zone shield halo.
    if (opts.fgzShield && !opts.ghost) {
      c.save();
      c.setLineDash([4, 4]);
      c.beginPath(); c.arc(s.x, s.y, R + 5.5, 0, 6.29);
      c.strokeStyle = 'rgba(235,180,38,0.92)'; c.lineWidth = 2; c.stroke();
      c.restore();
    }

    // Counting-stone golden pulsing halo + crisp rank badge.
    if (opts.ring && !opts.ghost) {
      const pulse = Math.sin(opts.ring) * 1.8;
      c.save();
      c.beginPath(); c.arc(s.x, s.y, R + 5.5 + pulse, 0, 6.29);
      c.strokeStyle = opts.ringColor || '#ffd94d';
      c.lineWidth = 3.2; c.stroke();
      c.beginPath(); c.arc(s.x, s.y, R + 8.5 + pulse, 0, 6.29);
      c.strokeStyle = 'rgba(255,226,112,0.52)';
      c.lineWidth = 1.6; c.stroke();
      c.restore();
    }
    if (opts.rank && !opts.ghost) {
      c.save();
      const bx = s.x + R * 0.78, by = s.y - R * 0.86;
      c.beginPath(); c.arc(bx, by, 9.5, 0, 6.29);
      c.fillStyle = '#ffd94d'; c.fill();
      c.strokeStyle = '#071a30'; c.lineWidth = 1.6; c.stroke();
      c.font = '900 10px system-ui, "Segoe UI", sans-serif';
      c.fillStyle = '#071a30'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('#' + opts.rank, bx, by + 0.5);
      c.restore();
    }
  }

  // Sleek carbon-fiber curling broom with metallic ferrule & splayed bristles.
  function drawBroom(c, x, y, angle, power, teamColor) {
    c.save();
    c.translate(x, y); c.rotate(angle);
    // Soft ice sheen beneath the working pad.
    const sheen = c.createRadialGradient(2, 0, 2, 2, 0, 34);
    sheen.addColorStop(0, `rgba(180,250,255,${(0.32 + power * 0.25).toFixed(3)})`);
    sheen.addColorStop(1, 'rgba(180,250,255,0)');
    c.fillStyle = sheen; c.beginPath(); c.arc(2, 0, 34, 0, 6.29); c.fill();

    // Ground shadow.
    c.strokeStyle = 'rgba(10,30,48,0.28)'; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-4, 4); c.lineTo(-86, -28); c.stroke();

    // Carbon-fiber shaft with team grip wrap & metallic ferrule.
    c.strokeStyle = '#182430'; c.lineWidth = 5.4;
    c.beginPath(); c.moveTo(-6, 0); c.lineTo(-92, -34); c.stroke();
    c.strokeStyle = 'rgba(175,215,235,0.45)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(-8, -2); c.lineTo(-92, -36); c.stroke();
    // Grip wrap near end.
    c.strokeStyle = teamColor; c.lineWidth = 6.4;
    c.beginPath(); c.moveTo(-72, -26); c.lineTo(-92, -34); c.stroke();
    // Metallic ferrule collar.
    c.strokeStyle = '#d7ecf5'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(-6, 0); c.lineTo(-16, -4); c.stroke();

    // Contoured padded head + stitched seam.
    c.fillStyle = teamColor;
    roundRect(c, -9, -28, 19, 56, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.28)';
    roundRect(c, -7, -26, 7, 52, 4); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.88)'; c.lineWidth = 1.4;
    roundRect(c, -9, -28, 19, 56, 7); c.stroke();
    c.setLineDash([3, 3]); c.strokeStyle = 'rgba(8,26,42,0.55)'; c.lineWidth = 1.1;
    c.beginPath(); c.moveTo(2, -24); c.lineTo(2, 24); c.stroke();
    c.setLineDash([]);

    // Flexing splayed bristles.
    c.strokeStyle = 'rgba(240,252,255,0.92)'; c.lineWidth = 1.6;
    const splay = 4 + power * 10;
    for (let i = -4; i <= 4; i++) {
      c.beginPath(); c.moveTo(9, i * 6);
      c.lineTo(9 + splay + (i % 2) * 3, i * 6 + i * power * 1.6); c.stroke();
    }
    c.restore();
  }

  function text(c, str, x, y, size, color, align, weight) {
    c.font = `${weight || 700} ${size}px system-ui, "Segoe UI", sans-serif`;
    c.fillStyle = color; c.textAlign = align || 'left'; c.textBaseline = 'middle';
    c.fillText(str, x, y);
  }

  function drawHammerIcon(c, x, y, scale, color) {
    c.save(); c.translate(x, y); c.rotate(-0.6); c.scale(scale, scale);
    c.fillStyle = '#c98a4b'; c.fillRect(-2, -2, 4, 17);
    c.fillStyle = color; roundRect(c, -9, -11, 18, 9, 2.5); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.55)'; c.fillRect(-9, -11, 18, 3);
    c.restore();
  }

  // Broadcast-grade Scoreboard (y = 16..132, leaving y = 132..172 open for banner).
  function drawScoreboard(c, game, mouse) {
    const hover = (b) => mouse && mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h;
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowBlur = 22; c.shadowOffsetY = 6;
    const bg = c.createLinearGradient(40, 16, 40, 132);
    bg.addColorStop(0, 'rgba(9,28,54,0.92)'); bg.addColorStop(1, 'rgba(5,17,34,0.94)');
    c.fillStyle = bg;
    roundRect(c, 40, 16, 1200, 116, 16); c.fill();
    c.restore();
    c.strokeStyle = 'rgba(98,230,214,0.38)'; c.lineWidth = 1.4;
    roundRect(c, 40, 16, 1200, 116, 16); c.stroke();

    // Left block: Mini curling crest + Title + End pill + Hammer status.
    const cx = 78, cy = 48;
    c.beginPath(); c.arc(cx, cy, 17, 0, 6.29); c.fillStyle = '#0e4c6f'; c.fill();
    c.beginPath(); c.arc(cx, cy, 11, 0, 6.29); c.fillStyle = '#f2fafc'; c.fill();
    c.beginPath(); c.arc(cx, cy, 6.5, 0, 6.29); c.fillStyle = '#f2623a'; c.fill();
    c.beginPath(); c.arc(cx, cy, 2.8, 0, 6.29); c.fillStyle = '#12d6be'; c.fill();
    c.strokeStyle = 'rgba(130,255,234,0.7)'; c.lineWidth = 1.4;
    c.beginPath(); c.arc(cx, cy, 17, 0, 6.29); c.stroke();

    text(c, 'AURORA CURLING', 105, 43, 21, '#eef9ff', 'left', 900);
    const diffLabel = (AC.DIFFICULTIES[game.difficulty] || AC.DIFFICULTIES.pro).label;
    const modeSub = game.mode === '2p' ? 'NIGHT SHEET · 2 PLAYERS' : `NIGHT SHEET · ${diffLabel} AI`;
    text(c, modeSub, 105, 65, 11, '#7ce8da', 'left', 700);

    // Bold End Pill.
    const endLabel = game.end > AC.ENDS ? `EXTRA END ${game.end - AC.ENDS}` : `END ${Math.min(game.end, AC.ENDS)} / ${AC.ENDS}`;
    c.fillStyle = 'rgba(255,217,77,0.16)';
    roundRect(c, 60, 86, 108, 28, 8); c.fill();
    c.strokeStyle = 'rgba(255,217,77,0.58)'; c.lineWidth = 1.2;
    roundRect(c, 60, 86, 108, 28, 8); c.stroke();
    text(c, endLabel, 114, 100.5, 13.5, '#ffd94d', 'center', 900);

    // Hammer indicator.
    const ht = AC.TEAMS[game.hammer];
    drawHammerIcon(c, 190, 100, 0.92, ht.color);
    text(c, `HAMMER: ${ht.name}`, 206, 100.5, 13, ht.color, 'left', 800);

    // FGZ pill when rule is live.
    if (game.endThrown < AC.FGZ_ROCKS && game.state !== 'title') {
      c.fillStyle = 'rgba(255,217,77,0.12)';
      roundRect(c, 336, 87, 68, 26, 7); c.fill();
      c.strokeStyle = 'rgba(255,217,77,0.45)'; c.lineWidth = 1;
      roundRect(c, 336, 87, 68, 26, 7); c.stroke();
      text(c, 'FGZ ON', 370, 100.5, 11, '#ffe47a', 'center', 800);
    }

    // Center score grid: recessed slate cells.
    const gx = 420, rh = 34, cellTop = 44;
    const cols = Math.max(AC.ENDS, game.endScores[0].length);
    const colW = cols > 4 ? 46 : 54;
    const colStart = gx + 168;
    const totalX = colStart + cols * colW + 42;

    c.strokeStyle = 'rgba(255,255,255,0.08)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(410, 28); c.lineTo(410, 120); c.stroke();

    text(c, 'TEAM', gx + 10, 32, 10.5, '#8fb8d0', 'left', 800);
    for (let i = 0; i < cols; i++) {
      const lbl = i >= AC.ENDS ? 'EX' : String(i + 1);
      const isCur = (i + 1) === game.end;
      if (isCur) {
        c.fillStyle = 'rgba(255,217,77,0.10)';
        roundRect(c, colStart + i * colW - colW / 2 + 4, 22, colW - 8, 96, 8); c.fill();
      }
      text(c, lbl, colStart + i * colW, 32, 12, isCur ? '#ffd94d' : '#96bdd4', 'center', 900);
    }
    text(c, 'TOTAL', totalX, 32, 11, '#ffd94d', 'center', 900);

    for (let t = 0; t < 2; t++) {
      const y = cellTop + 20 + t * rh;
      const team = AC.TEAMS[t];
      const isTurn = game.turn === t && ['aim', 'delivering', 'sliding', 'aiThink', 'settle'].includes(game.state);
      if (isTurn) {
        c.fillStyle = t === 0 ? 'rgba(18,214,190,0.13)' : 'rgba(242,98,58,0.14)';
        roundRect(c, gx - 2, y - 14, totalX + 34 - gx, 29, 8); c.fill();
        c.strokeStyle = t === 0 ? 'rgba(18,214,190,0.42)' : 'rgba(242,98,58,0.42)';
        c.lineWidth = 1;
        roundRect(c, gx - 2, y - 14, totalX + 34 - gx, 29, 8); c.stroke();
      }
      // Mini team stone dot.
      c.beginPath(); c.arc(gx + 14, y, 8.5, 0, 6.29); c.fillStyle = team.color; c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke();
      text(c, team.name + (game.mode === 'ai' && t === 0 ? ' (YOU)' : ''), gx + 30, y + 0.5, 13.5, '#ecf7ff', 'left', 800);
      if (game.hammer === t) drawHammerIcon(c, colStart - colW / 2 - 12, y, 0.72, '#ffd94d');

      for (let i = 0; i < cols; i++) {
        const cxCell = colStart + i * colW;
        const v = game.endScores[t][i];
        c.fillStyle = 'rgba(0,0,0,0.22)';
        roundRect(c, cxCell - colW / 2 + 5, y - 11.5, colW - 10, 23, 5); c.fill();
        text(c, v === undefined ? '·' : String(v), cxCell, y + 0.5, 14.5,
             v > 0 ? '#ffd94d' : '#a9cbe0', 'center', 800);
      }
      text(c, String(game.totals[t]), totalX, y + 0.5, 21, '#ffffff', 'center', 900);
    }

    // Right block: Live House status card + 3 micro utility buttons.
    const sc = AC.Physics.scoring(game.stones);
    const rx = 970;
    c.strokeStyle = 'rgba(255,255,255,0.08)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(954, 28); c.lineTo(954, 120); c.stroke();

    c.fillStyle = 'rgba(255,255,255,0.05)';
    roundRect(c, rx, 26, 250, 48, 10); c.fill();
    c.strokeStyle = sc.team !== -1 ? AC.TEAMS[sc.team].glow : 'rgba(130,200,225,0.22)';
    c.lineWidth = 1.2;
    roundRect(c, rx, 26, 250, 48, 10); c.stroke();

    text(c, 'HOUSE STATUS', rx + 125, 39, 9.5, '#8fb8d0', 'center', 800);
    if (sc.team === -1) {
      text(c, 'OPEN HOUSE', rx + 125, 59, 14, '#c7e0ee', 'center', 800);
    } else {
      const lead = AC.TEAMS[sc.team];
      const stealTag = sc.team !== game.hammer ? ' · STEAL' : '';
      text(c, `SITTING: ${lead.short} +${sc.points}${stealTag}`, rx + 125, 59, 14, lead.color, 'center', 900);
    }

    // Micro utility buttons rendered from game.buttons.
    for (const b of game.buttons) {
      if (!b.micro) continue;
      const isH = hover(b);
      c.fillStyle = b.active ? 'rgba(18,214,190,0.24)' : isH ? 'rgba(65,112,158,0.68)' : 'rgba(255,255,255,0.07)';
      roundRect(c, b.x, b.y, b.w, b.h, 8); c.fill();
      c.strokeStyle = b.active ? '#12d6be' : isH ? 'rgba(255,255,255,0.5)' : 'rgba(140,210,235,0.24)';
      c.lineWidth = 1;
      roundRect(c, b.x, b.y, b.w, b.h, 8); c.stroke();
      text(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + 0.5, 11.5, b.muted ? '#ff9d7e' : '#e4f5ff', 'center', 800);
    }
  }

  // Carved granite stone rack (bottom left).
  function drawPips(c, game) {
    c.save();
    c.fillStyle = 'rgba(6,20,40,0.78)';
    roundRect(c, 42, 678, 286, 86, 14); c.fill();
    c.strokeStyle = 'rgba(100,215,205,0.26)'; c.lineWidth = 1.2;
    roundRect(c, 42, 678, 286, 86, 14); c.stroke();
    text(c, 'STONES LEFT', 60, 692, 9.5, '#88b4cc', 'left', 800);
    for (let t = 0; t < 2; t++) {
      const y = 716 + t * 30, team = AC.TEAMS[t];
      text(c, team.short, 60, y, 13, team.color, 'left', 900);
      for (let i = 0; i < AC.STONES_PER_END; i++) {
        const x = 114 + i * 33;
        c.beginPath(); c.arc(x, y, 10.5, 0, 6.29);
        if (i < game.stonesLeft[t]) {
          const g = c.createRadialGradient(x - 3, y - 3.5, 1.5, x, y, 10.5);
          g.addColorStop(0, '#c8d9e2'); g.addColorStop(0.55, '#59717f'); g.addColorStop(1, '#263945');
          c.fillStyle = g; c.fill();
          c.beginPath(); c.arc(x, y, 6.2, 0, 6.29);
          const cg = c.createRadialGradient(x - 1.8, y - 2, 1, x, y, 6.2);
          cg.addColorStop(0, team.light); cg.addColorStop(0.45, team.color); cg.addColorStop(1, team.dark);
          c.fillStyle = cg; c.fill();
          c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1.1; c.stroke();
        } else {
          c.fillStyle = 'rgba(255,255,255,0.06)'; c.fill();
          c.strokeStyle = 'rgba(255,255,255,0.22)'; c.lineWidth = 1; c.stroke();
        }
      }
    }
    c.restore();
  }

  // Right-side compact tactical/medals status widget.
  function drawTacticalCard(c, game) {
    const x = 954, y = 678, w = 286, h = 86;
    c.save();
    c.fillStyle = 'rgba(6,20,40,0.78)';
    roundRect(c, x, y, w, h, 14); c.fill();
    c.strokeStyle = 'rgba(100,215,205,0.26)'; c.lineWidth = 1.2;
    roundRect(c, x, y, w, h, 14); c.stroke();

    if (game.state === 'aim' && game.calledShot) {
      const def = AC.CALLS.find(cl => cl.id === game.calledShot);
      text(c, 'SKIP CALL ACTIVE', x + 16, y + 19, 9.5, '#8fb8d0', 'left', 800);
      text(c, `${def.key} · ${def.label}`, x + 16, y + 40, 16, def.color, 'left', 900);
      text(c, def.hint, x + 16, y + 63, 11.5, '#cfe3ef', 'left', 600);
    } else {
      text(c, 'MEDALS & KEYS', x + 16, y + 19, 9.5, '#8fb8d0', 'left', 800);
      // Mini medal chips row.
      AC.MEDALS.forEach((m, i) => {
        const mx = x + 28 + i * 42, my = y + 44;
        const got = game.medals && game.medals.has(m.id);
        c.beginPath(); c.arc(mx, my, 13, 0, 6.29);
        c.fillStyle = got ? 'rgba(255,217,77,0.24)' : 'rgba(255,255,255,0.06)'; c.fill();
        c.strokeStyle = got ? '#ffd94d' : 'rgba(255,255,255,0.18)'; c.lineWidth = 1.2; c.stroke();
        text(c, m.icon, mx, my + 0.5, 13, got ? '#ffd94d' : 'rgba(170,200,220,0.38)', 'center', 800);
      });
      text(c, '1-4 call · Z cam · P replay · M mute', x + 16, y + 70, 10.5, '#8fb4cc', 'left', 600);
    }
    c.restore();
  }

  // Olympic Target Ring for active skip-called shot.
  function drawCallTarget(c, game, now) {
    if (!game.callTarget || !game.calledShot) return;
    const def = AC.CALLS.find(cl => cl.id === game.calledShot);
    if (!def) return;
    const { x, y } = game.callTarget;
    c.save();
    c.translate(x, y);
    c.rotate(now * 0.0018);
    c.setLineDash([7, 5]);
    c.strokeStyle = def.color; c.lineWidth = 2.4;
    c.beginPath(); c.arc(0, 0, R + 12, 0, 6.29); c.stroke();
    c.setLineDash([]);
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2);
      c.beginPath(); c.moveTo(R + 14, 0); c.lineTo(R + 22, 0); c.stroke();
    }
    c.restore();
    // Label pill tucked cleanly above target.
    c.save();
    const ly = y - R - 30 < S.y + 18 ? y + R + 30 : y - R - 30;
    c.fillStyle = 'rgba(5,18,36,0.84)';
    roundRect(c, x - 34, ly - 9, 68, 18, 6); c.fill();
    c.strokeStyle = def.color; c.lineWidth = 1;
    roundRect(c, x - 34, ly - 9, 68, 18, 6); c.stroke();
    text(c, def.label, x, ly + 0.5, 9.5, def.color, 'center', 900);
    c.restore();
  }

  // Aim preview: dark-outlined golden unswept line, cyan swept comparison line,
  // impact reticle + coral target deflection path, ghost stone, and cockpit.
  function drawAim(c, game, mouse, now) {
    const aim = game.aim;
    const P = AC.Physics;
    const sim = P.simulate(game.stones, game.turn, aim.angle, aim.power, aim.spin, null);
    const sweptSim = P.simulate(game.stones, game.turn, aim.angle, aim.power, aim.spin, P.getSweepPlanFull());

    // 1) Cyan dashed comparison curve showing what sweeping unlocks.
    c.save();
    c.setLineDash([7, 7]);
    c.strokeStyle = 'rgba(18,220,235,0.68)'; c.lineWidth = 2.6;
    c.beginPath();
    for (let i = 0; i < sweptSim.path.length; i++) {
      const p = sweptSim.path[i];
      i === 0 ? c.moveTo(p.x, p.y) : c.lineTo(p.x, p.y);
    }
    c.stroke();
    c.setLineDash([]);
    // Subtle swept endpoint ring if distinct from unswept endpoint.
    if (!sweptSim.stone.out && AC.dist(sweptSim.stone.x, sweptSim.stone.y, sim.stone.x, sim.stone.y) > 10) {
      c.beginPath(); c.arc(sweptSim.stone.x, sweptSim.stone.y, R - 2, 0, 6.29);
      c.strokeStyle = 'rgba(72,240,255,0.88)'; c.lineWidth = 2.2; c.stroke();
      const sx = sweptSim.stone.x;
      const sy = sweptSim.stone.y < AC.CY ? sweptSim.stone.y + R + 13 : sweptSim.stone.y - R - 13;
      c.fillStyle = 'rgba(5,20,38,0.86)';
      roundRect(c, sx - 22, sy - 8, 44, 16, 5); c.fill();
      c.strokeStyle = 'rgba(72,240,255,0.85)'; c.lineWidth = 1;
      roundRect(c, sx - 22, sy - 8, 44, 16, 5); c.stroke();
      text(c, 'SWEPT', sx, sy + 0.5, 8.8, '#84f6ff', 'center', 900);
    }

    // 2) Unswept physics dots with subtle dark rim for high readability on ice.
    for (let i = 2; i < sim.path.length; i += 2) {
      const p = sim.path[i], f = i / sim.path.length;
      const rr = 4.2 - f * 1.5;
      c.beginPath(); c.arc(p.x, p.y, rr + 1.1, 0, 6.29);
      c.fillStyle = `rgba(12,34,54,${(0.45 - f * 0.22).toFixed(3)})`; c.fill();
      c.beginPath(); c.arc(p.x, p.y, rr, 0, 6.29);
      c.fillStyle = `rgba(255,217,77,${(0.95 - f * 0.35).toFixed(3)})`; c.fill();
    }

    // 3) Collision reticle & predicted struck-stone deflection path.
    if (sim.hit && sim.targetPath && sim.targetPath.length > 1) {
      c.setLineDash([5, 4]);
      c.strokeStyle = 'rgba(242,98,58,0.88)'; c.lineWidth = 2.6;
      c.beginPath();
      for (let i = 0; i < sim.targetPath.length; i++) {
        const tp = sim.targetPath[i];
        i === 0 ? c.moveTo(tp.x, tp.y) : c.lineTo(tp.x, tp.y);
      }
      c.stroke();
      c.setLineDash([]);
      // Impact starburst reticle.
      c.beginPath(); c.arc(sim.hit.x, sim.hit.y, 10, 0, 6.29);
      c.strokeStyle = '#ff6b42'; c.lineWidth = 2.4; c.stroke();
      c.beginPath(); c.arc(sim.hit.x, sim.hit.y, 3.5, 0, 6.29);
      c.fillStyle = '#fff'; c.fill();
      if (sim.targetEnd && !sim.targetEnd.out) {
        drawStone(c, { ...sim.targetEnd, angle: 0.4 }, { ghost: true, ghostAlpha: 0.45 });
      } else if (sim.targetEnd && sim.targetEnd.out) {
        text(c, '✕ OUT', AC.clamp(sim.targetEnd.x, 120, 1185), AC.clamp(sim.targetEnd.y, 200, 625), 14, '#d83a1a', 'center', 900);
      }
    }

    // 4) Delivered ghost resting stone.
    if (!sim.stone.out) {
      drawStone(c, { ...sim.stone, angle: 0.6 }, { ghost: true, ghostAlpha: 0.62 });
    } else {
      text(c, '✕ OUT', AC.clamp(sim.stone.x, 120, 1185), AC.clamp(sim.stone.y, 200, 625), 16, '#d83a1a', 'center', 900);
    }
    c.restore();

    // Active stone poised in the hack.
    drawStone(c, { team: game.turn, x: AC.HACK.x, y: AC.CY, angle: aim.spin * 0.9, vx: 0, vy: 0 }, {});

    // Bottom-center Delivery Cockpit.
    const mx = 344, my = 678, mw = 594, mh = 86;
    c.save();
    c.fillStyle = 'rgba(6,20,40,0.88)';
    roundRect(c, mx, my, mw, mh, 14); c.fill();
    c.strokeStyle = 'rgba(100,218,208,0.34)'; c.lineWidth = 1.3;
    roundRect(c, mx, my, mw, mh, 14); c.stroke();

    // Top row inside cockpit: Called Shot pills (drawn from game.buttons).
    for (const b of game.buttons) {
      if (!b.callBtn) continue;
      const isH = mouse && mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h;
      const sel = game.calledShot === b.callId;
      c.fillStyle = sel ? b.color : isH ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.06)';
      roundRect(c, b.x, b.y, b.w, b.h, 7); c.fill();
      c.strokeStyle = sel ? '#fff' : b.color; c.lineWidth = sel ? 1.6 : 1;
      roundRect(c, b.x, b.y, b.w, b.h, 7); c.stroke();
      text(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + 0.5, 10.5, sel ? '#051526' : '#eaf6ff', 'center', 900);
    }

    // Legend chip right of call pills.
    text(c, '● UNSWEPT   -- SWEPT', mx + mw - 14, my + 17, 9.5, '#9fd8ec', 'right', 700);

    // Power meter.
    const px = mx + 64, pw = mw - 208, py = my + 38;
    text(c, 'POWER', mx + 14, py + 7, 11.5, '#9fc6dd', 'left', 800);
    const frac = (aim.power - AC.MIN_SPEED) / (AC.MAX_SPEED - AC.MIN_SPEED);
    const drawFrac = (AC.DRAW_SPEED - AC.MIN_SPEED) / (AC.MAX_SPEED - AC.MIN_SPEED);
    c.fillStyle = 'rgba(255,255,255,0.14)'; roundRect(c, px, py, pw, 13, 6); c.fill();
    const pg = c.createLinearGradient(px, 0, px + pw, 0);
    pg.addColorStop(0, '#12d6be'); pg.addColorStop(0.55, '#ffd94d'); pg.addColorStop(1, '#f2623a');
    c.fillStyle = pg; roundRect(c, px, py, pw * frac, 13, 6); c.fill();
    const dx = px + pw * drawFrac;
    c.strokeStyle = '#fff'; c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(dx, py - 3); c.lineTo(dx, py + 16); c.stroke();
    text(c, 'DRAW', dx, py - 8, 8.5, '#ffffff', 'center', 800);
    text(c, aim.power > AC.DRAW_SPEED * 1.22 ? 'TAKEOUT WT'
          : aim.power > AC.DRAW_SPEED * 1.06 ? 'HIT WT'
          : aim.power > AC.DRAW_SPEED * 0.90 ? 'DRAW WT' : 'GUARD WT',
         mx + mw - 14, py + 7, 11.5, '#ffd94d', 'right', 900);

    // Curl meter.
    const cy = my + 61;
    text(c, 'CURL', mx + 14, cy + 6, 11.5, '#9fc6dd', 'left', 800);
    c.fillStyle = 'rgba(255,255,255,0.14)'; roundRect(c, px, cy, pw, 12, 6); c.fill();
    const mid = px + pw / 2;
    c.fillStyle = aim.spin === 0 ? '#9fc6dd' : '#b794ff';
    roundRect(c, Math.min(mid, mid + aim.spin * pw / 2), cy, Math.abs(aim.spin) * pw / 2, 12, 6); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(mid, cy - 3); c.lineTo(mid, cy + 15); c.stroke();
    text(c, '◀ A', px + 6, cy + 6, 9.5, '#d7ebf7', 'left', 800);
    text(c, 'D ▶', px + pw - 6, cy + 6, 9.5, '#d7ebf7', 'right', 800);
    text(c, aim.spin === 0 ? 'STRAIGHT' : (aim.spin > 0 ? 'CURLS DOWN ↷' : 'CURLS UP ↶'),
         mx + mw - 14, cy + 6, 11, '#d9c6ff', 'right', 800);
    c.restore();

    // Subtle helper line below bottom bars.
    const team = AC.TEAMS[game.turn];
    text(c, `${team.name} to throw · ${game.stonesLeft[game.turn]} stone${game.stonesLeft[game.turn] === 1 ? '' : 's'} left · Mouse aim · Wheel/↑↓ power · A/D curl · Click/Space deliver`,
         640, 782, 11.5, '#9ec4da', 'center', 700);
  }

  // Olympic Broadcast circular House Cam Loupe (auto shown during sliding).
  function drawHouseZoom(c, game, now) {
    if (!game.showHouseCam || game.state !== 'sliding' || !game.active) return;
    if (game.active.x < 640) return;
    if (game.stones.some(s => !s.out && s !== game.active && s.x < 340)) return;

    const lx = 178, ly = 286, lr = 80;
    const zoom = 0.72; // frames entire 4-ft + 8-ft + inner 12-ft house clearly
    const sc = AC.Physics.scoring(game.stones);
    const rankMap = new Map();
    sc.counting.forEach((s, i) => rankMap.set(s.id, i + 1));

    c.save();
    // Outer glow & shadow.
    c.shadowColor = 'rgba(0,0,0,0.6)'; c.shadowBlur = 22; c.shadowOffsetY = 6;
    c.beginPath(); c.arc(lx, ly, lr + 5, 0, 6.29);
    c.fillStyle = '#071b33'; c.fill();
    c.restore();

    // Clipped zoomed view of the House.
    c.save();
    c.beginPath(); c.arc(lx, ly, lr, 0, 6.29); c.clip();
    c.fillStyle = '#d3ebf5'; c.fillRect(lx - lr, ly - lr, lr * 2, lr * 2);
    c.translate(lx, ly); c.scale(zoom, zoom); c.translate(-AC.HOUSE.x, -AC.HOUSE.y);

    // Subtle lines & house inside loupe.
    drawHouse(c);
    c.strokeStyle = 'rgba(24,80,118,0.45)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(AC.HOUSE.x - 220, AC.CY); c.lineTo(AC.HOUSE.x + 220, AC.CY); c.stroke();
    c.beginPath(); c.moveTo(AC.HOUSE.x, AC.HOUSE.y - 220); c.lineTo(AC.HOUSE.x, AC.HOUSE.y + 220); c.stroke();
    c.strokeStyle = 'rgba(218,74,42,0.75)'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(AC.BACK, AC.HOUSE.y - 220); c.lineTo(AC.BACK, AC.HOUSE.y + 220); c.stroke();

    drawTrail(c, game.trail, now);
    for (const s of game.stones) {
      if (s.out) continue;
      if (AC.dist(s.x, s.y, AC.HOUSE.x, AC.HOUSE.y) > 220) continue;
      const rk = rankMap.get(s.id);
      drawStone(c, s, rk ? { ring: now * 0.005, ringColor: '#ffd94d', rank: rk } : {});
    }
    if (game.broom.visible) {
      drawBroom(c, game.broom.x, game.broom.y, game.broom.angle, game.broom.power, AC.TEAMS[game.broom.team].color);
    }
    c.restore();

    // Brushed cyan-gold bezel.
    const bz = c.createLinearGradient(lx - lr, ly - lr, lx + lr, ly + lr);
    bz.addColorStop(0, '#5ef2e6'); bz.addColorStop(0.5, '#ffd94d'); bz.addColorStop(1, '#2690c2');
    c.strokeStyle = bz; c.lineWidth = 3.2;
    c.beginPath(); c.arc(lx, ly, lr + 1.5, 0, 6.29); c.stroke();
    c.strokeStyle = 'rgba(5,18,34,0.85)'; c.lineWidth = 1.4;
    c.beginPath(); c.arc(lx, ly, lr - 1.5, 0, 6.29); c.stroke();

    // Live badge pill above loupe (zero overlap with hack or border).
    c.fillStyle = 'rgba(5,18,36,0.9)';
    roundRect(c, lx - 64, ly - lr - 22, 128, 19, 8); c.fill();
    c.strokeStyle = 'rgba(94,242,230,0.65)'; c.lineWidth = 1;
    roundRect(c, lx - 64, ly - lr - 22, 128, 19, 8); c.stroke();
    const blink = 0.5 + 0.5 * Math.sin(now * 0.008);
    c.fillStyle = `rgba(255,78,64,${(0.55 + blink * 0.45).toFixed(3)})`;
    c.beginPath(); c.arc(lx - 49, ly - lr - 12.5, 3.6, 0, 6.29); c.fill();
    text(c, 'LIVE · HOUSE CAM', lx + 6, ly - lr - 12, 9.5, '#eaf8ff', 'center', 900);
  }

  // Olympic Measurement Caliper Arcs on the House during endScore.
  function drawMeasurementCalipers(c, game) {
    if (game.state !== 'endScore') return;
    const sc = AC.Physics.scoring(game.stones);
    if (!sc.ordered || !sc.ordered.length) return;
    const { x, y } = AC.HOUSE;
    c.save();

    // Coral dashed cutoff arc at opponent's best stone.
    if (Number.isFinite(sc.oppBestDist) && sc.oppBest) {
      c.setLineDash([6, 5]);
      c.strokeStyle = 'rgba(242,98,58,0.88)'; c.lineWidth = 2.2;
      c.beginPath(); c.arc(x, y, sc.oppBestDist, 0, 6.29); c.stroke();
      c.setLineDash([]);
    }

    // Golden caliper rays + arcs to each counting stone (labels rendered AFTER stones).
    sc.counting.forEach((s) => {
      const d = AC.dist(s.x, s.y, x, y);
      const a = Math.atan2(s.y - y, s.x - x);
      c.strokeStyle = 'rgba(255,217,77,0.92)'; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(x, y); c.lineTo(s.x, s.y); c.stroke();
      c.setLineDash([4, 4]);
      c.strokeStyle = 'rgba(255,217,77,0.60)'; c.lineWidth = 1.6;
      c.beginPath(); c.arc(x, y, d, a - 0.5, a + 0.5); c.stroke();
      c.setLineDash([]);
    });
    c.restore();
  }

  // Crisp pill readouts drawn ABOVE stones so no stone ever covers a measurement!
  function drawMeasurementLabels(c, game) {
    if (game.state !== 'endScore') return;
    const sc = AC.Physics.scoring(game.stones);
    if (!sc.ordered || !sc.ordered.length) return;
    const { x, y } = AC.HOUSE;
    c.save();
    // Opponent best cutoff tag positioned cleanly along top-left arc outside stones.
    if (Number.isFinite(sc.oppBestDist) && sc.oppBest) {
      const tx = x + Math.cos(-0.62) * (sc.oppBestDist + 2);
      const ty = y + Math.sin(-0.62) * (sc.oppBestDist + 2);
      c.fillStyle = 'rgba(28,10,8,0.90)';
      roundRect(c, tx - 30, ty - 9, 60, 18, 5); c.fill();
      c.strokeStyle = '#f2623a'; c.lineWidth = 1.1;
      roundRect(c, tx - 30, ty - 9, 60, 18, 5); c.stroke();
      text(c, 'OPP ' + (sc.oppBestDist / AC.PX_PER_METER).toFixed(2) + 'm', tx, ty + 0.5, 9, '#ffb894', 'center', 800);
    }
    // Compact caliper pill tucked cleanly beside each counting stone (always unobstructed).
    sc.counting.forEach((s, i) => {
      const d = AC.dist(s.x, s.y, x, y);
      const lx = i === 0 ? s.x - 42 : s.x + 2;
      const ly = i === 0 ? s.y - 26 : s.y + 32;
      c.fillStyle = 'rgba(5,18,36,0.92)';
      roundRect(c, lx - 28, ly - 9, 56, 18, 5); c.fill();
      c.strokeStyle = '#ffd94d'; c.lineWidth = 1.1;
      roundRect(c, lx - 28, ly - 9, 56, 18, 5); c.stroke();
      text(c, `#${i + 1} ${(d / AC.PX_PER_METER).toFixed(2)}m`, lx, ly + 0.5, 9, '#ffe98a', 'center', 900);
    });
    c.restore();
  }

  function panel(c, x, y, w, h) {
    c.save();
    c.shadowColor = 'rgba(0,0,0,0.62)'; c.shadowBlur = 32; c.shadowOffsetY = 12;
    const g = c.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, 'rgba(8,26,50,0.93)'); g.addColorStop(1, 'rgba(4,14,30,0.95)');
    c.fillStyle = g;
    roundRect(c, x, y, w, h, 20); c.fill();
    c.restore();
    const border = c.createLinearGradient(x, y, x + w, y + h);
    border.addColorStop(0, 'rgba(94,242,230,0.58)');
    border.addColorStop(0.5, 'rgba(255,217,77,0.34)');
    border.addColorStop(1, 'rgba(130,180,255,0.45)');
    c.strokeStyle = border; c.lineWidth = 1.6;
    roundRect(c, x, y, w, h, 20); c.stroke();
  }

  function button(c, b, hover) {
    c.save();
    const g = c.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
    if (b.primary) {
      g.addColorStop(0, hover ? '#24f0d8' : '#12d6be');
      g.addColorStop(1, hover ? '#0a9688' : '#066d64');
    } else if (b.pill) {
      if (b.active) {
        g.addColorStop(0, '#ffd94d'); g.addColorStop(1, '#d9a41a');
      } else {
        g.addColorStop(0, hover ? 'rgba(65,112,162,0.88)' : 'rgba(26,54,88,0.85)');
        g.addColorStop(1, 'rgba(14,32,56,0.92)');
      }
    } else {
      g.addColorStop(0, hover ? 'rgba(72,126,180,0.95)' : 'rgba(38,76,116,0.95)');
      g.addColorStop(1, 'rgba(18,42,70,0.96)');
    }
    c.fillStyle = g; roundRect(c, b.x, b.y, b.w, b.h, b.pill ? 9 : 13); c.fill();
    c.strokeStyle = b.active ? '#ffffff' : b.primary ? 'rgba(210,255,248,0.8)' : 'rgba(255,255,255,0.44)';
    c.lineWidth = b.active ? 1.8 : 1.3;
    roundRect(c, b.x, b.y, b.w, b.h, b.pill ? 9 : 13); c.stroke();
    text(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + 0.5, b.pill ? 13 : 17.5,
         b.active ? '#06182c' : '#ffffff', 'center', 900);
    c.restore();
  }

  // Left-aligned Title card (x: 68..522, y: 192..618), leaving House & bottom HOG LINE clear!
  function drawTitle(c, game, mouse) {
    panel(c, 68, 192, 454, 426);
    // Decorative crest emblem above title.
    const cx = 295, cy = 230;
    c.beginPath(); c.arc(cx, cy, 19, 0, 6.29); c.fillStyle = '#0e4c6f'; c.fill();
    c.beginPath(); c.arc(cx, cy, 12.8, 0, 6.29); c.fillStyle = '#f2fafc'; c.fill();
    c.beginPath(); c.arc(cx, cy, 7.6, 0, 6.29); c.fillStyle = '#f2623a'; c.fill();
    c.beginPath(); c.arc(cx, cy, 3.2, 0, 6.29); c.fillStyle = '#12d6be'; c.fill();
    c.strokeStyle = 'rgba(255,217,77,0.75)'; c.lineWidth = 1.6;
    c.beginPath(); c.arc(cx, cy, 19, 0, 6.29); c.stroke();

    text(c, 'AURORA', 295, 280, 50, '#f0fbff', 'center', 900);
    text(c, 'CURLING', 295, 329, 50, '#12d6be', 'center', 900);
    text(c, '· NIGHT SHEET · V2 ·', 295, 364, 13, '#ffd94d', 'center', 800);
    text(c, '4-rock Free Guard Zone · Called Shots · House Cam', 295, 388, 12.5, '#a8cce0', 'center', 600);
    text(c, 'AI DIFFICULTY', 295, 412, 10, '#80b6d0', 'center', 800);

    for (const b of game.buttons) {
      if (b.micro) continue;
      button(c, b, mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h);
    }
    text(c, 'Mouse aim · Wheel / ↑↓ power · A/D curl · Click deliver · Scrub / S sweep', 295, 588, 11.1, '#8cb2ca', 'center', 600);
    text(c, '1-4 called shots · Z house cam · P instant replay · H help', 295, 605, 10.4, '#6d9ab4', 'center', 600);
  }

  // Left-aligned End Complete summary panel (x: 72..540, y: 192..614), leaving ALL stones,
  // Olympic Measurement Calipers, and bottom HOG LINE 100% unobstructed!
  function drawEndPanel(c, game) {
    const r = game.lastEnd;
    panel(c, 72, 192, 468, 422);
    text(c, r.extra ? 'EXTRA END COMPLETE' : `END ${r.end} COMPLETE`, 306, 232, 14, '#7de6d8', 'center', 800);

    if (r.team === -1) {
      text(c, 'BLANK END', 306, 282, 44, '#eaf7ff', 'center', 900);
      text(c, 'No stones counting — hammer stays put.', 306, 322, 14, '#c7dcea', 'center', 600);
    } else {
      const team = AC.TEAMS[r.team];
      text(c, `${team.name} +${r.points}`, 306, 282, 48, team.color, 'center', 900);
      if (r.steal) {
        c.fillStyle = 'rgba(255,217,77,0.18)';
        roundRect(c, 224, 316, 164, 24, 7); c.fill();
        c.strokeStyle = '#ffd94d'; c.lineWidth = 1.2;
        roundRect(c, 224, 316, 164, 24, 7); c.stroke();
        text(c, '⚡ STEAL WITHOUT HAMMER', 306, 328.5, 10.5, '#ffe47a', 'center', 900);
      } else {
        text(c, r.points === 1 ? 'One stone counting closest to the pin.'
                               : `${r.points} counting stones inside the opponent's best.`,
             306, 328, 13.5, '#c7dcea', 'center', 600);
      }
    }

    // Divider.
    c.strokeStyle = 'rgba(255,255,255,0.12)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(106, 356); c.lineTo(506, 356); c.stroke();

    // Score & closest measurement readout.
    text(c, `AURORA  ${game.totals[0]}  —  ${game.totals[1]}  EMBER`, 306, 384, 22, '#ffffff', 'center', 900);
    if (r.closestDist !== undefined && Number.isFinite(r.closestDist)) {
      text(c, `Shot stone distance to pin: ${(r.closestDist / AC.PX_PER_METER).toFixed(2)} m`, 306, 415, 13, '#a9d2e8', 'center', 700);
    }

    // Hammer handoff badge (icon cleanly separated from text).
    const ht = AC.TEAMS[game.hammer];
    c.fillStyle = 'rgba(255,255,255,0.06)';
    roundRect(c, 112, 440, 388, 40, 10); c.fill();
    c.strokeStyle = ht.glow; c.lineWidth = 1.2;
    roundRect(c, 112, 440, 388, 40, 10); c.stroke();
    drawHammerIcon(c, 144, 460, 0.96, ht.color);
    text(c, `Hammer next end: ${ht.name}${r.team === -1 || r.steal ? ' (keeps hammer)' : ''}`, 170, 460.5, 13.5, '#ffd94d', 'left', 800);

    // Optional highlight line (called shots / medals earned this end).
    const hi = (game.endHighlights && game.endHighlights.length)
      ? game.endHighlights.slice(-2).join('  ·  ')
      : 'Caliper arcs show exact distance to the pin';
    text(c, hi, 306, 510, 12, '#8edfd2', 'center', 700);

    text(c, 'Click or press Space to play next end', 306, 560, 13.5, '#a8cbe0', 'center', 700);
    text(c, 'Press P to replay the final stone', 306, 584, 11.5, '#78a2bc', 'center', 600);
  }

  // Match End Trophy Panel with 1–3 Star rating, stats, and unlocked medals.
  function drawMatchEnd(c, game, mouse) {
    panel(c, 286, 198, 708, 434);
    const w = AC.TEAMS[game.winner];
    const playerWon = game.mode === '2p' || game.winner === 0;
    text(c, 'MATCH COMPLETE', 640, 232, 13, '#7de6d8', 'center', 800);
    text(c, `${w.name} WINS`, 640, 274, 48, w.color, 'center', 900);
    text(c, `AURORA  ${game.totals[0]}  —  ${game.totals[1]}  EMBER`, 640, 320, 22, '#ffffff', 'center', 900);

    // 1–3 Star Rating (based on win, score margin / medals / called shots).
    const margin = game.totals[0] - game.totals[1];
    const starsEarned = !playerWon ? 1 : (margin >= 3 || game.medals.size >= 4 || game.stats.calledMade >= 2 ? 3 : 2);
    for (let i = 0; i < 3; i++) {
      const sx = 640 + (i - 1) * 44, sy = 360;
      text(c, '★', sx, sy, 32, i < starsEarned ? '#ffd94d' : 'rgba(255,255,255,0.18)', 'center', 900);
    }

    // Match stats strip.
    const closestStr = Number.isFinite(game.stats.closestPinPx)
      ? (game.stats.closestPinPx / AC.PX_PER_METER).toFixed(2) + 'm' : '—';
    const statsText = `CALLED ${game.stats.calledMade}/${game.stats.calledAttempts}   ·   TAKEOUTS ${game.stats.takeouts}   ·   STEALS ${game.stats.steals}   ·   BEST PIN ${closestStr}`;
    text(c, statsText, 640, 402, 12, '#b6d8eb', 'center', 700);

    // Unlocked medal chips.
    text(c, 'MEDALS', 640, 434, 10, '#80b6d0', 'center', 800);
    AC.MEDALS.forEach((m, i) => {
      const mx = 342 + i * 102, my = 452, mw = 92, mh = 54;
      const got = game.medals && game.medals.has(m.id);
      c.fillStyle = got ? 'rgba(255,217,77,0.16)' : 'rgba(255,255,255,0.04)';
      roundRect(c, mx, my, mw, mh, 9); c.fill();
      c.strokeStyle = got ? '#ffd94d' : 'rgba(255,255,255,0.16)'; c.lineWidth = 1.2;
      roundRect(c, mx, my, mw, mh, 9); c.stroke();
      text(c, m.icon, mx + mw / 2, my + 20, 18, got ? '#ffd94d' : 'rgba(180,200,220,0.3)', 'center', 800);
      text(c, m.name, mx + mw / 2, my + 42, 8.8, got ? '#fff2b2' : 'rgba(180,200,220,0.45)', 'center', 800);
    });

    for (const b of game.buttons) {
      if (b.micro) continue;
      button(c, b, mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h);
    }
  }

  // Banner neatly positioned INSIDE the gap between Scoreboard (132) & Sheet (172).
  function drawBanner(c, game) {
    if (!game.banner || performance.now() > game.banner.until) return;
    const a = AC.clamp((game.banner.until - performance.now()) / 500, 0, 1);
    c.save(); c.globalAlpha = a;
    c.font = '800 15.5px system-ui, "Segoe UI", sans-serif';
    const w = Math.min(920, c.measureText(game.banner.text).width + 44);
    const by = 152, bh = 30;
    c.fillStyle = 'rgba(5,19,38,0.94)';
    roundRect(c, 640 - w / 2, by - bh / 2, w, bh, 11); c.fill();
    c.strokeStyle = 'rgba(255,217,77,0.68)'; c.lineWidth = 1.3;
    roundRect(c, 640 - w / 2, by - bh / 2, w, bh, 11); c.stroke();
    text(c, game.banner.text, 640, by + 0.5, 15.5, '#ffe896', 'center', 800);
    c.restore();
  }

  function drawHelp(c) {
    panel(c, 286, 188, 708, 452);
    text(c, 'HOW TO PLAY — AURORA CURLING V2', 640, 228, 24, '#eefaff', 'center', 900);
    const lines = [
      ['Aim',     'Move mouse — gold dots = unswept line, cyan dashes = swept line.'],
      ['Power',   'Mouse wheel or ↑ / ↓. White tick marks exact draw weight to pin.'],
      ['Curl',    'A / D (or Q / E) sets handle spin. Stone breaks late as it slows.'],
      ['Calls',   'Press 1-4 (or click cockpit pills) for Draw / Guard / Takeout / Freeze.'],
      ['Deliver', 'Click or Space to slide from the hack. Must cross the far hog line.'],
      ['Sweep',   'Scrub mouse in front of stone (or hold S) to reduce friction & curl.'],
      ['FGZ',     'First 4 stones of each end protect opponent guards before the house.'],
      ['Score',   'Closest team scores one per stone inside opponent best. Hammer passes.'],
      ['Extras',  'Z toggles House Cam · P replays last shot · M mute · R restart · Esc title.'],
    ];
    lines.forEach(([k, v], i) => {
      text(c, k, 326, 276 + i * 36, 14.5, '#12d6be', 'left', 900);
      text(c, v, 412, 276 + i * 36, 14.5, '#d8ebf5', 'left', 600);
    });
    text(c, 'Click anywhere or press H / Esc to close', 640, 610, 12.5, '#8cb2ca', 'center', 700);
  }

  function drawShockwavesAndPopups(c, game) {
    for (const sw of game.shockwaves || []) {
      c.save();
      c.globalAlpha = AC.clamp(sw.life, 0, 1) * 0.8;
      c.strokeStyle = sw.color || '#ffffff';
      c.lineWidth = 1.5 + sw.life * 3;
      c.beginPath(); c.arc(sw.x, sw.y, sw.r, 0, 6.29); c.stroke();
      c.restore();
    }
    for (const pp of game.popups || []) {
      c.save();
      c.globalAlpha = AC.clamp(pp.life * 1.4, 0, 1);
      c.font = '900 17px system-ui, "Segoe UI", sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 4; c.strokeStyle = 'rgba(4,16,32,0.88)';
      c.strokeText(pp.text, pp.x, pp.y);
      c.fillStyle = pp.color || '#ffd94d';
      c.fillText(pp.text, pp.x, pp.y);
      c.restore();
    }
  }

  function drawSweepHud(c, game) {
    const mx = 344, my = 678, mw = 594, mh = 86;
    c.save();
    c.fillStyle = 'rgba(6,20,40,0.88)';
    roundRect(c, mx, my, mw, mh, 14); c.fill();
    c.strokeStyle = 'rgba(110,238,255,0.38)'; c.lineWidth = 1.3;
    roundRect(c, mx, my, mw, mh, 14); c.stroke();

    const human = game.mode === '2p' || game.turn === 0;
    const spd = game.active ? AC.Physics.speed(game.active) / AC.PX_PER_METER : 0;
    text(c, human ? 'SWEEP ACTIVE — SCRUB MOUSE AHEAD OR HOLD S' : 'EMBER AI IS SWEEPING…',
         mx + mw / 2, my + 24, 13, '#ffe896', 'center', 900);
    // Glowing sweep intensity bar.
    const bx = mx + 36, bw = mw - 166, by = my + 44;
    c.fillStyle = 'rgba(255,255,255,0.12)'; roundRect(c, bx, by, bw, 16, 8); c.fill();
    const sg = c.createLinearGradient(bx, 0, bx + bw, 0);
    sg.addColorStop(0, '#12d6be'); sg.addColorStop(0.55, '#68f0ff'); sg.addColorStop(1, '#ffffff');
    c.fillStyle = sg; roundRect(c, bx, by, bw * AC.clamp(game.sweepPower, 0, 1), 16, 8); c.fill();
    c.strokeStyle = 'rgba(150,245,255,0.45)'; c.lineWidth = 1;
    roundRect(c, bx, by, bw, 16, 8); c.stroke();

    text(c, `${spd.toFixed(2)} m/s`, mx + mw - 36, by + 8, 16, '#84f6ff', 'right', 900);
    text(c, game.slowMoTimer > 0 ? 'SLOW-MOTION IMPACT' : `SWEEP ${Math.round(game.sweepPower * 100)}%`,
         mx + mw / 2, my + 72, 10.5, game.slowMoTimer > 0 ? '#ffd94d' : '#9ad0e6', 'center', 800);
    c.restore();
  }

  function drawReplayHud(c, game) {
    const mx = 344, my = 678, mw = 594, mh = 86;
    c.save();
    c.fillStyle = 'rgba(6,20,40,0.90)';
    roundRect(c, mx, my, mw, mh, 14); c.fill();
    c.strokeStyle = 'rgba(255,217,77,0.55)'; c.lineWidth = 1.4;
    roundRect(c, mx, my, mw, mh, 14); c.stroke();
    text(c, '↺  INSTANT REPLAY — LAST DELIVERY', mx + mw / 2, my + 24, 13.5, '#ffd94d', 'center', 900);
    const total = Math.max(1, game.replayFrames.length - 1);
    const frac = AC.clamp(game.replayIdx / total, 0, 1);
    const bx = mx + 44, bw = mw - 88, by = my + 45;
    c.fillStyle = 'rgba(255,255,255,0.14)'; roundRect(c, bx, by, bw, 12, 6); c.fill();
    c.fillStyle = '#ffd94d'; roundRect(c, bx, by, bw * frac, 12, 6); c.fill();
    text(c, 'Click, Space, P, or Esc to return', mx + mw / 2, my + 71, 11.5, '#b8d7e8', 'center', 700);
    c.restore();
  }

  function draw(c, game, mouse, now) {
    if (!iceCanvas) buildIce();
    c.drawImage(iceCanvas, 0, 0);
    drawAurora(c, now);

    // Subtle micro screen-shake on hard granite collisions.
    const sh = game.shake || 0;
    const sx = sh > 0.2 ? (Math.sin(now * 0.13) * sh) : 0;
    const sy = sh > 0.2 ? (Math.cos(now * 0.17) * sh * 0.8) : 0;
    c.save();
    c.translate(sx, sy);

    drawIceAuroraReflection(c, now);
    drawFgzOverlay(c, game, now);
    drawTrail(c, game.trail, now);

    if (game.state === 'aim') drawCallTarget(c, game, now);

    // Determine counting stones, rank badges, and FGZ-protected opponent guards.
    const sc = AC.Physics.scoring(game.stones);
    const rankMap = new Map();
    if (game.state !== 'title') {
      sc.counting.forEach((s, i) => rankMap.set(s.id, i + 1));
    }

    // Measurement caliper arcs drawn under stones during endScore.
    drawMeasurementCalipers(c, game);

    const sorted = [...game.stones].filter(s => !s.out)
      .sort((a, b) => (AC.Physics.speed(a) > 0) - (AC.Physics.speed(b) > 0));
    for (const s of sorted) {
      const rk = rankMap.get(s.id);
      const isFgz = game.state !== 'title' && game.state !== 'endScore' && game.state !== 'matchEnd'
        && game.endThrown < AC.FGZ_ROCKS && s.team !== game.turn && AC.Physics.isInFreeGuardZone(s);
      drawStone(c, s, {
        ring: rk ? now * 0.005 : 0,
        ringColor: rk === 1 ? '#ffd94d' : AC.TEAMS[s.team].light,
        rank: rk || 0,
        fgzShield: isFgz,
      });
    }

    drawMeasurementLabels(c, game);

    // Ice spray particles.
    for (const p of game.particles) {
      c.globalAlpha = AC.clamp(p.life, 0, 1);
      c.fillStyle = p.color;
      c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.29); c.fill();
    }
    c.globalAlpha = 1;

    if (game.state === 'aim') drawAim(c, game, mouse, now);
    if (game.broom.visible) {
      drawBroom(c, game.broom.x, game.broom.y, game.broom.angle, game.broom.power,
                AC.TEAMS[game.broom.team].color);
    }

    // Delivering slide-out animation ghost stone behind the hack.
    if (game.state === 'delivering' && game.deliverAnim) {
      const da = game.deliverAnim;
      const p = AC.clamp(da.t / da.dur, 0, 1);
      const ease = 1 - Math.pow(1 - p, 2);
      const x = AC.lerp(AC.HACK.x - 34, AC.HACK.x, ease);
      drawStone(c, { team: game.turn, x, y: AC.CY, angle: da.spin * 0.9 * (1 + ease * 0.3), vx: 0, vy: 0 }, {});
    }

    drawShockwavesAndPopups(c, game);
    c.restore();

    // Unshaken UI chrome & broadcast overlays.
    drawHouseZoom(c, game, now);
    drawScoreboard(c, game, mouse);
    drawPips(c, game);
    drawTacticalCard(c, game);

    if (game.state === 'sliding') {
      drawSweepHud(c, game);
    } else if (game.state === 'replay') {
      drawReplayHud(c, game);
    } else if (game.state === 'aiThink') {
      const mx = 344, my = 678, mw = 594, mh = 86;
      c.save();
      c.fillStyle = 'rgba(6,20,40,0.82)'; roundRect(c, mx, my, mw, mh, 14); c.fill();
      c.strokeStyle = 'rgba(242,98,58,0.42)'; c.lineWidth = 1.2; roundRect(c, mx, my, mw, mh, 14); c.stroke();
      text(c, `EMBER (${(AC.DIFFICULTIES[game.difficulty] || AC.DIFFICULTIES.pro).label}) IS READING THE HOUSE…`,
           mx + mw / 2, my + mh / 2, 14, '#ffb088', 'center', 800);
      c.restore();
    } else if (game.state === 'delivering') {
      const mx = 344, my = 678, mw = 594, mh = 86;
      c.save();
      c.fillStyle = 'rgba(6,20,40,0.82)'; roundRect(c, mx, my, mw, mh, 14); c.fill();
      c.strokeStyle = 'rgba(18,214,190,0.42)'; c.lineWidth = 1.2; roundRect(c, mx, my, mw, mh, 14); c.stroke();
      text(c, `${AC.TEAMS[game.turn].name} RELEASING FROM THE HACK…`,
           mx + mw / 2, my + mh / 2, 14, AC.TEAMS[game.turn].light, 'center', 800);
      c.restore();
    }

    drawBanner(c, game);
    if (game.state === 'title') drawTitle(c, game, mouse);
    if (game.state === 'endScore') drawEndPanel(c, game);
    if (game.state === 'matchEnd') drawMatchEnd(c, game, mouse);
    if (game.showHelp) drawHelp(c);
  }

  return { draw, drawStone, roundRect, text };
})();
