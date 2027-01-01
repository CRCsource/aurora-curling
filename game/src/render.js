'use strict';
AC.Render = (() => {
  const S = AC.SHEET, R = AC.STONE_R, RV = R * 1.18;
  let iceCanvas = null, stars = [], crowd = [];
  const CROWD_COLS = ['#274b6e', '#1d5c63', '#5c4038', '#33506e', '#486581', '#3d4a6b', '#54455e', '#2c5c50', '#5e5138', '#40586b'];
  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function text(c, str, x, y, size, color, align, weight) {
    c.font = `${weight || 700} ${size}px system-ui, "Segoe UI", sans-serif`;
    c.fillStyle = color; c.textAlign = align || 'left'; c.textBaseline = 'middle';
    c.fillText(str, x, y);
  }
  function drawAuroraReflection(c) {
    c.save();
    c.globalCompositeOperation = 'overlay';
    const streaks = [
      ['rgba(20,220,190,', 150, 300], ['rgba(70,150,255,', 420, 380],
      ['rgba(150,90,255,', 700, 320], ['rgba(20,220,190,', 950, 360],
    ];
    for (const [col, x0, len] of streaks) {
      for (let i = 0; i < 22; i++) {
        const x = x0 + i * 9 + Math.sin(i * 1.7) * 14;
        const g = c.createLinearGradient(x, S.y, x, S.y + S.h);
        g.addColorStop(0, col + '0)');
        g.addColorStop(0.42, col + (0.16 + 0.18 * Math.sin(i * 2.3) ** 2).toFixed(3) + ')');
        g.addColorStop(1, col + '0)');
        c.fillStyle = g;
        c.fillRect(x, S.y + 20, 5, len + Math.sin(i * 3.1) * 60);
      }
    }
    c.restore();
  }
  function drawGlassSheen(c) {
    c.save();
    const g = c.createLinearGradient(S.x, S.y, S.x + S.w * 0.75, S.y + S.h);
    g.addColorStop(0, 'rgba(255,255,255,.34)');
    g.addColorStop(0.24, 'rgba(255,255,255,.05)');
    g.addColorStop(0.42, 'rgba(255,255,255,.2)');
    g.addColorStop(0.6, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(S.x, S.y);
    c.lineTo(S.x + S.w * 0.62, S.y);
    c.lineTo(S.x + S.w * 0.3, S.y + S.h);
    c.lineTo(S.x, S.y + S.h);
    c.closePath();
    c.fill();
    c.restore();
  }
  function buildIce() {
    iceCanvas = document.createElement('canvas');
    iceCanvas.width = AC.W; iceCanvas.height = AC.H;
    const c = iceCanvas.getContext('2d');
    const sky = c.createLinearGradient(0, 0, 0, AC.H);
    sky.addColorStop(0, '#030914'); sky.addColorStop(0.4, '#071630'); sky.addColorStop(0.75, '#051222'); sky.addColorStop(1, '#020710');
    c.fillStyle = sky; c.fillRect(0, 0, AC.W, AC.H);
    stars = [];
    for (let i = 0; i < 170; i++) stars.push({ x: Math.random() * AC.W, y: Math.random() * 150, r: Math.random() * 1.2 + 0.3, tw: Math.random() * 6.28 });
    drawStandsBase(c);
    c.save();
    c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = 40; c.shadowOffsetY = 14;
    c.fillStyle = '#0d2a4a';
    roundRect(c, S.x - 14, S.y - 14, S.w + 28, S.h + 28, 20); c.fill();
    c.restore();
    const ice = c.createLinearGradient(S.x, S.y, S.x + S.w, S.y + S.h);
    ice.addColorStop(0, '#c9e4f2'); ice.addColorStop(0.3, '#eef8fc'); ice.addColorStop(0.58, '#d9edf7');
    ice.addColorStop(0.82, '#f2fafd'); ice.addColorStop(1, '#c4dfef');
    c.fillStyle = ice;
    roundRect(c, S.x, S.y, S.w, S.h, 12); c.fill();
    c.save();
    roundRect(c, S.x, S.y, S.w, S.h, 12); c.clip();
    const pool = c.createRadialGradient(AC.HOUSE.x, AC.CY, 30, AC.HOUSE.x, AC.CY, 460);
    pool.addColorStop(0, 'rgba(255,255,255,.5)'); pool.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = pool; c.fillRect(S.x, S.y, S.w, S.h);
    const pool2 = c.createRadialGradient(300, AC.CY, 20, 300, AC.CY, 380);
    pool2.addColorStop(0, 'rgba(255,255,255,.34)'); pool2.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = pool2; c.fillRect(S.x, S.y, S.w, S.h);
    drawAuroraReflection(c);
    drawGlassSheen(c);
    for (let i = 0; i < 3400; i++) {
      const x = S.x + Math.random() * S.w, y = S.y + Math.random() * S.h;
      c.fillStyle = Math.random() < 0.55 ? 'rgba(255,255,255,.2)' : 'rgba(90,155,195,.14)';
      c.beginPath(); c.arc(x, y, Math.random() * 1.3 + 0.4, 0, 6.29); c.fill();
    }
    for (let i = 0; i < 90; i++) {
      const x = S.x + Math.random() * S.w, y = S.y + Math.random() * S.h;
      const a = (Math.random() - 0.5) * 0.5, l = 40 + Math.random() * 170;
      c.strokeStyle = 'rgba(255,255,255,.16)';
      c.lineWidth = 1;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l * 0.22); c.stroke();
    }
    c.save();
    c.globalAlpha = 0.07;
    c.strokeStyle = '#0b5e8c'; c.lineWidth = 4;
    c.beginPath(); c.arc(452, AC.CY, 84, 0, 6.29); c.stroke();
    text(c, 'AURORA CUP', 452, AC.CY, 25, '#0b5e8c', 'center', 900);
    c.restore();
    drawHouse(c);
    drawLines(c);
    const vig = c.createLinearGradient(0, S.y, 0, S.y + S.h);
    vig.addColorStop(0, 'rgba(20,70,120,.20)'); vig.addColorStop(0.18, 'rgba(20,70,120,0)');
    vig.addColorStop(0.82, 'rgba(20,70,120,0)'); vig.addColorStop(1, 'rgba(20,70,120,.22)');
    c.fillStyle = vig; c.fillRect(S.x, S.y, S.w, S.h);
    c.restore();
    c.strokeStyle = 'rgba(210,240,255,.95)'; c.lineWidth = 2.5;
    roundRect(c, S.x, S.y, S.w, S.h, 12); c.stroke();
    drawBoards(c);
    crowd = [];
    const addCrowd = (x0, y0, x1, y1, n) => {
      for (let i = 0; i < n; i++)
        crowd.push({ x: x0 + Math.random() * (x1 - x0), y: y0 + Math.random() * (y1 - y0),
          r: 2.6 + Math.random() * 2.2, col: CROWD_COLS[(Math.random() * CROWD_COLS.length) | 0],
          ph: Math.random() * 6.28, skin: ['#f2c9a0', '#c98d64', '#8a5a3b', '#ffe0bd'][(Math.random() * 4) | 0] });
    };
    addCrowd(46, 118, 1234, 144, 430);
    addCrowd(8, 190, 38, 644, 110);
    addCrowd(1242, 190, 1272, 644, 110);
  }
  function drawStandsBase(c) {
    const tier = (x, y, w, h) => {
      const g = c.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, '#16345e'); g.addColorStop(1, '#0a1e3c');
      c.fillStyle = g; c.fillRect(x, y, w, h);
      c.strokeStyle = 'rgba(126,232,250,.18)'; c.lineWidth = 1;
      for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x, y + h * i / 4); c.lineTo(x + w, y + h * i / 4); c.stroke(); }
    };
    tier(38, 112, 1204, 40);
    tier(0, 172, 46, 488);
    tier(1234, 172, 46, 488);
    tier(38, 682, 1204, 30);
    c.fillStyle = 'rgba(255,217,77,.85)';
    c.fillRect(38, 112, 1204, 3);
    c.fillRect(0, 172, 3, 488);
    c.fillRect(1277, 172, 3, 488);
  }
  function drawBoards(c) {
    for (const y of [150, 662]) {
      const g = c.createLinearGradient(38, y, 1242, y);
      g.addColorStop(0, '#07263e'); g.addColorStop(0.5, '#0a3a56'); g.addColorStop(1, '#07263e');
      c.fillStyle = g; c.fillRect(38, y, 1204, 20);
      c.fillStyle = 'rgba(126,232,250,.55)'; c.fillRect(38, y, 1204, 1.6);
      c.fillStyle = 'rgba(126,232,250,.25)'; c.fillRect(38, y + 18.4, 1204, 1.6);
      for (let i = 0; i < 4; i++)
        text(c, 'A U R O R A   C U P', 190 + i * 300, y + 10.5, 12.5,
          i % 2 ? 'rgba(190,235,250,.75)' : 'rgba(255,217,77,.85)', 'center', 800);
    }
  }
  function drawHouse(c) {
    const { x, y, r } = AC.HOUSE;
    c.save();
    c.beginPath(); c.arc(x + 5, y + 8, r + 4, 0, 6.29);
    c.fillStyle = 'rgba(15,60,95,.28)'; c.fill();
    const rings = [[r, '#0a4d7e', '#1283c4'], [r * 0.66, '#eef6fa', '#ffffff'],
      [r * 0.40, '#c9331c', '#ef5a36'], [r * 0.155, '#eef6fa', '#ffffff']];
    for (const [rr, deep, lite] of rings) {
      const g = c.createRadialGradient(x - rr * 0.42, y - rr * 0.48, rr * 0.12, x, y, rr);
      g.addColorStop(0, lite); g.addColorStop(0.55, deep); g.addColorStop(1, deep);
      c.beginPath(); c.arc(x, y, rr, 0, 6.29); c.fillStyle = g; c.fill();
      c.strokeStyle = 'rgba(8,42,70,.55)'; c.lineWidth = 2; c.stroke();
      c.beginPath(); c.arc(x, y, rr - 3, Math.PI * 0.15, Math.PI * 0.72);
      c.strokeStyle = 'rgba(4,30,52,.28)'; c.lineWidth = 5; c.lineCap = 'round'; c.stroke();
    }
    c.beginPath(); c.arc(x, y, r * 0.88, Math.PI * 1.08, Math.PI * 1.58);
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 7; c.lineCap = 'round'; c.stroke();
    for (let i = 0; i < 380; i++) {
      const a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * r;
      c.fillStyle = 'rgba(255,255,255,.13)';
      c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.1, 0, 6.29); c.fill();
    }
    c.beginPath(); c.arc(x, y, 5, 0, 6.29); c.fillStyle = '#0d5f96'; c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.stroke();
    c.restore();
  }
  function drawLines(c) {
    c.strokeStyle = 'rgba(15,80,125,.65)'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(S.x + 6, AC.CY); c.lineTo(S.x + S.w - 6, AC.CY); c.stroke();
    c.beginPath(); c.moveTo(AC.HOUSE.x, S.y + 6); c.lineTo(AC.HOUSE.x, S.y + S.h - 6); c.stroke();
    c.strokeStyle = 'rgba(224,68,38,.9)'; c.lineWidth = 5;
    for (const x of [AC.HOG_NEAR, AC.HOG_FAR, AC.BACK]) {
      c.beginPath(); c.moveTo(x, S.y + 4); c.lineTo(x, S.y + S.h - 4); c.stroke();
    }
    c.fillStyle = '#16262f';
    roundRect(c, AC.HACK.x - 28, AC.CY - 34, 15, 68, 5); c.fill();
    c.fillStyle = '#3d5a6b';
    roundRect(c, AC.HACK.x - 28, AC.CY - 34, 15, 10, 5); c.fill();
    c.fillStyle = 'rgba(255,255,255,.4)';
    for (let i = 0; i < 4; i++) c.fillRect(AC.HACK.x - 24, AC.CY - 20 + i * 14, 8, 4);
    text(c, 'HOG LINE', AC.HOG_FAR, S.y + 22, 12.5, 'rgba(160,45,20,.8)', 'center', 800);
    text(c, 'HACK', AC.HACK.x - 4, AC.CY + 62, 12, 'rgba(15,80,125,.65)', 'center', 800);
  }
  function drawAurora(c, t, excite) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    const bands = [
      { col: 'rgba(30,240,185,', amp: 22, y: 6, w: 92, sp: 0.00016, ph: 0, a: 0.34 },
      { col: 'rgba(70,150,255,', amp: 28, y: 34, w: 110, sp: 0.00011, ph: 2.1, a: 0.28 },
      { col: 'rgba(170,90,255,', amp: 16, y: -14, w: 64, sp: 0.0002, ph: 4.2, a: 0.24 },
    ];
    for (const b of bands) {
      for (let layer = 0; layer < 3; layer++) {
        c.beginPath();
        for (let x = -40; x <= AC.W + 40; x += 22) {
          const sway = Math.sin(x * 0.004 + t * b.sp * 6.28 + b.ph) * b.amp
            + Math.sin(x * 0.013 - t * b.sp * 4.4 + b.ph) * b.amp * 0.45;
          const y = b.y + layer * 13 + sway;
          x === -40 ? c.moveTo(x, y) : c.lineTo(x, y);
        }
        for (let x = AC.W + 40; x >= -40; x -= 22) {
          const sway = Math.sin(x * 0.004 + t * b.sp * 6.28 + b.ph) * b.amp;
          c.lineTo(x, b.y + b.w - layer * 16 + sway);
        }
        c.closePath();
        const g = c.createLinearGradient(0, b.y - 34, 0, b.y + b.w + 44);
        const peak = (b.a * (1 - layer * 0.26)).toFixed(3);
        g.addColorStop(0, b.col + '0)'); g.addColorStop(0.32, b.col + peak + ')'); g.addColorStop(1, b.col + '0)');
        c.fillStyle = g; c.fill();
      }
      c.save();
      c.globalAlpha = 0.16;
      c.strokeStyle = b.col + '0.9)';
      c.lineWidth = 1.4;
      for (let x = 0; x <= AC.W; x += 34) {
        const sway = Math.sin(x * 0.004 + t * b.sp * 6.28 + b.ph) * b.amp;
        c.beginPath();
        c.moveTo(x, b.y + 6 + sway);
        c.lineTo(x + Math.sin(t * 0.001 + x) * 7, b.y + b.w * 0.82 + sway);
        c.stroke();
      }
      c.restore();
    }
    c.restore();
    for (const st of stars) {
      c.globalAlpha = 0.3 + 0.55 * Math.abs(Math.sin(t * 0.001 + st.tw));
      c.fillStyle = '#dff0ff'; c.beginPath(); c.arc(st.x, st.y, st.r, 0, 6.29); c.fill();
    }
    c.globalAlpha = 1;
  }
  function drawFloodlights(c, t) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (const [x, y] of [[180, 120], [640, 104], [1100, 120]]) {
      const g = c.createRadialGradient(x, y, 2, x, y, 300);
      g.addColorStop(0, 'rgba(255,252,230,.16)'); g.addColorStop(1, 'rgba(255,252,230,0)');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, 300, 0, 6.29); c.fill();
    }
    c.restore();
  }
  function drawCrowd(c, t, excite) {
    const bounce = 0.35 + excite * 3.4;
    c.save();
    c.globalAlpha = 0.82;
    for (const p of crowd) {
      const y = p.y - Math.abs(Math.sin(t * 0.004 + p.ph)) * bounce;
      c.fillStyle = p.col;
      c.beginPath(); c.arc(p.x, y + p.r * 0.95, p.r * 0.92, 0, 6.29); c.fill();
      c.fillStyle = p.skin;
      c.globalAlpha = 0.55;
      c.beginPath(); c.arc(p.x, y, p.r * 0.54, 0, 6.29); c.fill();
      c.globalAlpha = 0.82;
    }
    c.restore();
  }
  function drawStone(c, s, opts) {
    opts = opts || {};
    const team = AC.TEAMS[s.team];
    c.save();
    c.translate(s.x, s.y);
    if (opts.ghost) c.globalAlpha = 0.55;
    const refl = c.createRadialGradient(0, RV * 0.9, 2, 0, RV * 0.9, RV * 1.5);
    refl.addColorStop(0, team.glow); refl.addColorStop(1, 'rgba(255,255,255,0)');
    c.save();
    c.globalAlpha *= 0.34;
    c.fillStyle = refl;
    c.beginPath(); c.ellipse(0, RV * 0.95, RV * 1.35, RV * 0.62, 0, 0, 6.29); c.fill();
    c.restore();
    c.beginPath(); c.ellipse(4, 8, RV * 1.0, RV * 0.88, 0, 0, 6.29);
    c.fillStyle = 'rgba(8,38,62,.4)'; c.fill();
    const g = c.createRadialGradient(-RV * 0.45, -RV * 0.52, RV * 0.14, 0, 0, RV);
    g.addColorStop(0, '#d7e4ec'); g.addColorStop(0.34, '#8ba3b4');
    g.addColorStop(0.72, '#4c6577'); g.addColorStop(0.92, '#2c4252'); g.addColorStop(1, '#1d303e');
    c.beginPath(); c.arc(0, 0, RV, 0, 6.29); c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(10,30,45,.9)'; c.lineWidth = 1.8; c.stroke();
    c.save();
    c.beginPath(); c.arc(0, 0, RV, 0, 6.29); c.clip();
    for (let i = 0; i < 60; i++) {
      const a = i * 2.399 + s.angle, d = RV * (0.16 + ((i * 37) % 80) / 100);
      c.fillStyle = i % 3 ? 'rgba(255,255,255,.2)' : 'rgba(6,20,32,.3)';
      c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, i % 5 ? 1.2 : 1.9, 0, 6.29); c.fill();
    }
    const sheen = c.createLinearGradient(-RV, -RV, RV, RV);
    sheen.addColorStop(0, 'rgba(255,255,255,.36)'); sheen.addColorStop(0.42, 'rgba(255,255,255,0)');
    sheen.addColorStop(1, 'rgba(0,20,40,.26)');
    c.fillStyle = sheen; c.fillRect(-RV, -RV, RV * 2, RV * 2);
    c.beginPath(); c.arc(0, 0, RV * 0.97, Math.PI * 1.05, Math.PI * 1.62);
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.6; c.lineCap = 'round'; c.stroke();
    c.restore();
    c.beginPath(); c.arc(0, 0, RV * 0.8, 0, 6.29);
    c.strokeStyle = 'rgba(16,42,60,.55)'; c.lineWidth = 2.2; c.stroke();
    c.rotate(s.angle);
    const hg = c.createRadialGradient(-4, -6, 2, 0, 0, RV * 0.58);
    hg.addColorStop(0, '#ffffff'); hg.addColorStop(0.3, team.color); hg.addColorStop(1, team.dark);
    c.save();
    c.shadowColor = 'rgba(4,24,40,.55)'; c.shadowBlur = 5; c.shadowOffsetY = 3;
    c.beginPath(); c.arc(0, 0, RV * 0.58, 0, 6.29); c.fillStyle = hg; c.fill();
    c.restore();
    c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = 'rgba(10,30,45,.85)';
    c.beginPath(); c.arc(-RV * 0.34, 0, 3.4, 0, 6.29); c.fill();
    c.beginPath(); c.arc(RV * 0.34, 0, 3.4, 0, 6.29); c.fill();
    const bar = c.createLinearGradient(0, -6, 0, 6);
    bar.addColorStop(0, '#f4fbff'); bar.addColorStop(0.38, team.color); bar.addColorStop(1, team.dark);
    c.save();
    c.shadowColor = 'rgba(4,24,40,.6)'; c.shadowBlur = 4; c.shadowOffsetY = 2.5;
    c.fillStyle = bar;
    roundRect(c, -RV * 0.5, -5, RV, 10, 5); c.fill();
    c.restore();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.2;
    roundRect(c, -RV * 0.5, -5, RV, 10, 5); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.9)';
    c.beginPath(); c.arc(0, 0, 2.6, 0, 6.29); c.fill();
    c.fillStyle = 'rgba(255,255,255,.95)';
    c.beginPath(); c.ellipse(-RV * 0.4, -RV * 0.46, 4.6, 2.7, -0.7, 0, 6.29); c.fill();
    c.restore();
    if (opts.ring) {
      c.save();
      c.shadowColor = opts.ringColor || '#ffd94d'; c.shadowBlur = 14;
      c.beginPath(); c.arc(s.x, s.y, RV + 7 + Math.sin(opts.ring) * 2.4, 0, 6.29);
      c.strokeStyle = opts.ringColor || '#ffd94d'; c.lineWidth = 3.6; c.stroke();
      c.restore();
    }
  }
  function drawSpeedStreaks(c, stones) {
    c.save();
    c.lineCap = 'round';
    for (const s of stones) {
      const v = AC.Physics.speed(s);
      if (v < 150) continue;
      const ux = s.vx / v, uy = s.vy / v;
      const len = Math.min(150, v * 0.34);
      for (let i = -2; i <= 2; i++) {
        const off = i * 9;
        const x0 = s.x - ux * RV * 0.9 - uy * off;
        const y0 = s.y - uy * RV * 0.9 + ux * off;
        const g = c.createLinearGradient(x0, y0, x0 - ux * len, y0 - uy * len);
        g.addColorStop(0, `rgba(255,255,255,${0.34 * (1 - Math.abs(i) / 3)})`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        c.strokeStyle = g;
        c.lineWidth = 3.2 - Math.abs(i) * 0.7;
        c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 - ux * len, y0 - uy * len); c.stroke();
      }
      if (s.swept > 0.05) {
        const g = c.createRadialGradient(s.x, s.y, 4, s.x, s.y, RV * 2.6);
        g.addColorStop(0, `rgba(126,232,250,${0.4 * s.swept})`);
        g.addColorStop(1, 'rgba(126,232,250,0)');
        c.fillStyle = g;
        c.beginPath(); c.arc(s.x, s.y, RV * 2.6, 0, 6.29); c.fill();
      }
    }
    c.restore();
  }
  function drawTrail(c, trail, now) {
    if (!trail.length) return;
    c.save();
    c.lineCap = 'round'; c.lineJoin = 'round';
    const passes = [
      [24, (a) => `rgba(90,200,240,${a * 0.42})`],
      [15, (a) => `rgba(200,242,255,${a * 0.75})`],
      [7, (a) => `rgba(255,255,255,${a})`],
    ];
    for (const [width, col] of passes) {
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1], b = trail[i];
        const age = (now - b.t) / 9000;
        if (age > 1 || b.brk) continue;
        const alpha = (1 - age) * 0.4 * (0.3 + b.power * 0.7);
        c.strokeStyle = col(alpha);
        c.lineWidth = width * (0.5 + b.power * 0.6);
        c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
      }
    }
    for (let i = 2; i < trail.length; i += 2) {
      const b = trail[i], age = (now - b.t) / 9000;
      if (age > 1 || b.brk) continue;
      c.fillStyle = `rgba(255,255,255,${(1 - age) * 0.85})`;
      c.beginPath();
      c.arc(b.x + Math.sin(i * 7.3) * 8, b.y + Math.cos(i * 5.1) * 8, 1.5, 0, 6.29);
      c.fill();
    }
    c.restore();
  }
  function drawBroom(c, x, y, angle, power, teamColor) {
    c.save();
    c.translate(x, y); c.rotate(angle);
    c.strokeStyle = 'rgba(8,38,62,.3)'; c.lineWidth = 8; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-2, 9); c.lineTo(-94, -50); c.stroke();
    const shaft = c.createLinearGradient(-94, -50, 0, 0);
    shaft.addColorStop(0, '#5a3a1e'); shaft.addColorStop(0.6, '#9a6836'); shaft.addColorStop(1, '#c08b4a');
    c.strokeStyle = shaft; c.lineWidth = 6;
    c.beginPath(); c.moveTo(-4, 0); c.lineTo(-94, -54); c.stroke();
    c.strokeStyle = 'rgba(255,232,190,.7)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-4, -2.4); c.lineTo(-92, -55); c.stroke();
    c.fillStyle = '#2a1c10';
    c.beginPath(); c.arc(-94, -54, 5, 0, 6.29); c.fill();
    c.save();
    c.shadowColor = 'rgba(4,24,40,.5)'; c.shadowBlur = 7; c.shadowOffsetY = 4;
    const pad = c.createLinearGradient(-13, 0, 13, 0);
    pad.addColorStop(0, '#12222f'); pad.addColorStop(0.45, teamColor); pad.addColorStop(1, '#12222f');
    c.fillStyle = pad;
    roundRect(c, -13, -34, 26, 68, 9); c.fill();
    c.restore();
    c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = 1.8;
    roundRect(c, -13, -34, 26, 68, 9); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.28)';
    roundRect(c, -10, -31, 7, 62, 4); c.fill();
    c.strokeStyle = 'rgba(245,252,255,.95)'; c.lineWidth = 1.7;
    const splay = 6 + power * 13;
    for (let i = -6; i <= 6; i++) {
      c.beginPath(); c.moveTo(12, i * 5);
      c.lineTo(12 + splay + (i % 2) * 4, i * 5 + i * power * 1.8); c.stroke();
    }
    c.restore();
  }
  function drawHammerIcon(c, x, y, scale, color) {
    c.save(); c.translate(x, y); c.rotate(-0.6); c.scale(scale, scale);
    c.fillStyle = '#c98a4b'; c.fillRect(-2, -2, 4, 17);
    c.fillStyle = color; roundRect(c, -9, -11, 18, 9, 2.5); c.fill();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-9, -11, 18, 3);
    c.restore();
  }
  function modeLabel(game) {
    if (game.mode === 'champ') {
      const opp = AC.OPPONENTS[game.champRound] || AC.OPPONENTS[2];
      return `🏆 CHAMPIONSHIP R${game.champRound + 1}/3 vs ${opp.name}`;
    }
    if (game.mode === 'challenge' && game.challenge) return `🎯 SKILL CHALLENGE · ${game.challenge.name}`;
    if (game.mode === 'daily') return `📅 DAILY CHALLENGE · ${game.dailyKey || ''}`;
    if (game.mode === '2p') return '2 PLAYERS · SAME KEYBOARD';
    return `YOU vs ${game.oppName || 'EMBER'} AI · ${AC.DIFFICULTIES[game.difficulty].label}`;
  }
  function drawScoreboard(c, game, now) {
    c.save();
    const grad = c.createLinearGradient(0, 14, 0, 110);
    grad.addColorStop(0, 'rgba(8,28,54,.94)'); grad.addColorStop(1, 'rgba(5,16,34,.94)');
    c.fillStyle = grad;
    roundRect(c, 38, 14, 1204, 96, 15); c.fill();
    c.strokeStyle = 'rgba(110,220,205,.5)'; c.lineWidth = 1.6;
    roundRect(c, 38, 14, 1204, 96, 15); c.stroke();
    c.fillStyle = '#0fbfae'; c.fillRect(38, 14, 8, 96);
    c.fillStyle = '#f0643c'; c.fillRect(1234, 14, 8, 96);
    text(c, 'AURORA CURLING', 62, 41, 29, '#f2faff', 'left', 900);
    text(c, modeLabel(game), 62, 68, 13.5, '#8fd8ce', 'left', 800);
    const inChallenge = game.mode === 'challenge' || game.mode === 'daily';
    const endLabel = inChallenge ? (game.mode === 'daily' ? 'DAILY SHEET' : `CHALLENGE ${(game.challengeIndex || 0) + 1}/4`)
      : game.end > AC.ENDS ? `EXTRA END ${game.end - AC.ENDS}` : `END ${Math.min(game.end, AC.ENDS)} / ${AC.ENDS}`;
    text(c, endLabel, 62, 92, 18, '#ffd94d', 'left', 900);
    const hammerTeam = AC.TEAMS[game.hammer];
    const hammerX = inChallenge ? 216 : 196;
    drawHammerIcon(c, hammerX, 90, 1.05, hammerTeam.color);
    text(c, `HAMMER: ${game.hammer === 0 ? 'AURORA' : (game.oppShort || 'EMBER')}`, hammerX + 18, 92, 15, hammerTeam.color, 'left', 900);
    const sc = AC.Physics.scoring(game.stones);
    if (sc.team !== -1) {
      const steal = sc.team !== game.hammer;
      text(c, `SITTING: ${AC.TEAMS[sc.team].short} +${sc.points}${steal ? ' · STEAL' : ''}`,
        368, 92, 14, steal ? '#ffd94d' : '#9fc6dd', 'left', 900);
    }
    if (game.thrownInEnd < AC.FGZ_STONES && ['aim', 'aiThink', 'sliding', 'title'].includes(game.state))
      text(c, `🛡 FGZ · ${AC.FGZ_STONES - game.thrownInEnd} LEFT`, 545, 68, 12.5, '#ffd94d', 'right', 800);
    const gx = 560, gw = 52, gy = 32, rh = 30;
    const cols = Math.max(AC.ENDS, game.endScores[0].length);
    text(c, 'END', gx + 8, gy, 12, '#9fc6dd', 'left', 800);
    for (let i = 0; i < cols; i++)
      text(c, String(i + 1), gx + 178 + i * gw, gy, 14, i + 1 === game.end && !inChallenge ? '#ffd94d' : '#9fc6dd', 'center', 900);
    text(c, 'TOTAL', gx + 178 + cols * gw + 26, gy, 13, '#ffd94d', 'center', 900);
    const names = ['AURORA' + (game.mode !== '2p' ? ' (YOU)' : ''), game.oppName || 'EMBER'];
    for (let t = 0; t < 2; t++) {
      const y = gy + 26 + t * rh, team = AC.TEAMS[t];
      const isTurn = game.turn === t && ['aim', 'sliding', 'aiThink', 'settle'].includes(game.state);
      if (isTurn) { c.fillStyle = 'rgba(255,217,77,.16)'; roundRect(c, gx - 6, y - 14, 214 + cols * gw + 58, 28, 8); c.fill(); }
      c.beginPath(); c.arc(gx + 12, y, 10, 0, 6.29); c.fillStyle = team.color; c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 1.8; c.stroke();
      text(c, names[t], gx + 30, y, names[t].length > 12 ? 13.5 : 16, '#eaf7ff', 'left', 900);
      if (game.hammer === t) drawHammerIcon(c, gx + 158, y, 0.85, '#ffd94d');
      for (let i = 0; i < cols; i++) {
        const v = game.endScores[t][i];
        text(c, v === undefined ? '·' : String(v), gx + 178 + i * gw, y, 17, v > 0 ? '#ffd94d' : '#c7dcea', 'center', 900);
      }
      text(c, String(game.totals[t]), gx + 178 + cols * gw + 26, y, 23, '#ffffff', 'center', 900);
    }
    c.restore();
  }
  function drawPips(c, game) {
    if (['title', 'challenges'].includes(game.state) || game.tutorial) return;
    for (let t = 0; t < 2; t++) {
      const y = 706 + t * 36, team = AC.TEAMS[t];
      c.fillStyle = 'rgba(6,20,38,.72)';
      roundRect(c, 46, y - 15, 252, 30, 9); c.fill();
      text(c, team.short, 58, y, 14, team.color, 'left', 900);
      const total = Math.max(AC.STONES_PER_END, game.stonesLeft[t]);
      for (let i = 0; i < total; i++) {
        const x = 112 + i * 30;
        c.beginPath(); c.arc(x, y, 10.5, 0, 6.29);
        if (i < game.stonesLeft[t]) {
          const g = c.createRadialGradient(x - 3, y - 4, 2, x, y, 10.5);
          g.addColorStop(0, '#fff'); g.addColorStop(0.3, team.color); g.addColorStop(1, team.dark);
          c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.3; c.stroke();
        } else {
          c.fillStyle = 'rgba(255,255,255,.08)'; c.fill();
          c.strokeStyle = 'rgba(255,255,255,.28)'; c.stroke();
        }
      }
    }
  }
  function drawFgz(c, game, now) {
    if (game.thrownInEnd >= AC.FGZ_STONES) return;
    if (!['aim', 'aiThink', 'sliding', 'title', 'challenges'].includes(game.state)) return;
    c.save();
    c.beginPath(); roundRect(c, S.x, S.y, S.w, S.h, 12); c.clip();
    c.fillStyle = 'rgba(255,205,40,.14)';
    c.fillRect(AC.HOG_FAR, S.y, AC.HOUSE.x - AC.HOUSE.r - AC.HOG_FAR, S.h);
    c.strokeStyle = 'rgba(255,180,30,.75)'; c.lineWidth = 2.6; c.setLineDash([10, 7]);
    c.beginPath();
    c.moveTo(AC.HOG_FAR, S.y + 6); c.lineTo(AC.HOG_FAR, S.y + S.h - 6);
    c.moveTo(AC.HOUSE.x - AC.HOUSE.r, S.y + 6); c.lineTo(AC.HOUSE.x - AC.HOUSE.r, S.y + S.h - 6);
    c.stroke(); c.setLineDash([]);
    c.restore();
    text(c, '🛡 FREE GUARD ZONE',
      (AC.HOG_FAR + AC.HOUSE.x - AC.HOUSE.r) / 2, S.y + S.h - 18, 12, 'rgba(140,95,5,.85)', 'center', 800);
    for (const s of game.stones) {
      if (s.team === game.turn || !AC.inFreeGuardZone(s)) continue;
      c.save();
      c.strokeStyle = 'rgba(255,180,30,.95)'; c.lineWidth = 2.8; c.setLineDash([6, 5]);
      c.lineDashOffset = -now * 0.02;
      c.beginPath(); c.arc(s.x, s.y, RV + 8, 0, 6.29); c.stroke();
      c.restore();
    }
  }
  function drawRankBadges(c, game) {
    const sc = AC.Physics.scoring(game.stones);
    sc.counting.forEach((s, i) => {
      const x = s.x + RV * 0.82, y = s.y - RV * 0.82;
      c.save();
      c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 5;
      c.beginPath(); c.arc(x, y, 12, 0, 6.29);
      c.fillStyle = '#ffd94d'; c.fill();
      c.shadowBlur = 0;
      c.strokeStyle = 'rgba(90,60,0,.85)'; c.lineWidth = 1.5; c.stroke();
      text(c, '#' + (i + 1), x, y + 0.5, 11.5, '#4a3400', 'center', 900);
      c.restore();
    });
  }
  function drawHouseCam(c, game) {
    if (game.houseCam === false || game.state !== 'sliding') return;
    if (!game.active || game.active.x < 560) return;
    const cx = 150, cy = 300, r = 88, scale = 0.5;
    c.save();
    c.shadowColor = 'rgba(0,0,0,.65)'; c.shadowBlur = 24; c.shadowOffsetY = 8;
    c.beginPath(); c.arc(cx, cy, r, 0, 6.29);
    c.fillStyle = '#dceef6'; c.fill();
    c.shadowBlur = 0; c.shadowOffsetY = 0;
    c.clip();
    c.translate(cx, cy); c.scale(scale, scale); c.translate(-AC.HOUSE.x, -AC.HOUSE.y);
    drawHouse(c);
    for (const s of game.stones) if (!s.out) drawStone(c, s, {});
    c.restore();
    c.save();
    c.beginPath(); c.arc(cx, cy, r, 0, 6.29);
    c.strokeStyle = '#7ee8fa'; c.lineWidth = 3.4; c.stroke();
    c.beginPath(); c.arc(cx, cy, r + 6, 0, 6.29);
    c.strokeStyle = 'rgba(255,217,77,.7)'; c.lineWidth = 1.8; c.stroke();
    c.fillStyle = 'rgba(6,20,38,.9)';
    roundRect(c, cx - 64, cy - r - 18, 128, 25, 8); c.fill();
    text(c, '● LIVE · HOUSE CAM', cx, cy - r - 5, 12, '#ff9a7a', 'center', 900);
    c.restore();
  }
  function drawMeasurement(c, game) {
    if (!['endScore', 'matchEnd', 'challengeEnd'].includes(game.state)) return;
    const sc = AC.Physics.scoring(game.stones);
    if (sc.team === -1) return;
    const inHouse = game.stones.filter(s => !s.out && AC.dist(s.x, s.y, AC.HOUSE.x, AC.HOUSE.y) <= AC.HOUSE.r + R)
      .map(s => ({ s, d: AC.dist(s.x, s.y, AC.HOUSE.x, AC.HOUSE.y) }))
      .sort((a, b) => a.d - b.d);
    const oppBest = inHouse.find(e => e.s.team !== sc.team);
    c.save();
    if (oppBest) {
      c.strokeStyle = 'rgba(240,100,60,.9)'; c.lineWidth = 2.6; c.setLineDash([8, 6]);
      c.beginPath(); c.arc(AC.HOUSE.x, AC.HOUSE.y, oppBest.d, 0, 6.29); c.stroke();
      c.setLineDash([]);
      text(c, `OPP ${AC.metres(oppBest.d)}m`, oppBest.s.x + 48, oppBest.s.y + RV + 13, 13, '#c2431f', 'center', 900);
    }
    sc.counting.forEach((s, i) => {
      const d = AC.dist(s.x, s.y, AC.HOUSE.x, AC.HOUSE.y);
      c.strokeStyle = 'rgba(255,190,60,.95)'; c.lineWidth = 2.4;
      c.beginPath(); c.arc(AC.HOUSE.x, AC.HOUSE.y, d, 0, 6.29); c.stroke();
      const label = `#${i + 1} ${AC.metres(d)}m`;
      c.font = '800 13px system-ui, sans-serif';
      const w = c.measureText(label).width + 16;
      const lx = s.x + (i % 2 ? 40 : -40);
      c.fillStyle = 'rgba(6,20,38,.88)';
      roundRect(c, lx - w / 2, s.y - RV - 32, w, 22, 7); c.fill();
      text(c, label, lx, s.y - RV - 20.5, 13, '#ffd94d', 'center', 800);
    });
    c.restore();
  }
  function drawPopups(c, game, now) {
    for (const p of game.popups) {
      const age = (now - p.t) / 2400;
      if (age > 1) continue;
      c.save();
      c.globalAlpha = age < 0.75 ? 1 : 1 - (age - 0.75) / 0.25;
      c.font = '900 23px system-ui, sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 5; c.strokeStyle = 'rgba(6,20,38,.88)';
      const y = p.y - age * 44;
      c.strokeText(p.text, p.x, y);
      c.fillStyle = p.color;
      c.fillText(p.text, p.x, y);
      c.restore();
    }
  }
  function panel(c, x, y, w, h) {
    c.save();
    c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 32; c.shadowOffsetY = 10;
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, 'rgba(10,34,64,.94)'); g.addColorStop(1, 'rgba(6,20,42,.94)');
    c.fillStyle = g;
    roundRect(c, x, y, w, h, 20); c.fill();
    c.restore();
    c.strokeStyle = 'rgba(110,220,205,.5)'; c.lineWidth = 1.6;
    roundRect(c, x, y, w, h, 20); c.stroke();
  }
  function button(c, b, hover) {
    c.save();
    c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 10; c.shadowOffsetY = 4;
    const g = c.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
    if (b.primary) { g.addColorStop(0, hover ? '#1ee6d0' : '#0fbfae'); g.addColorStop(1, '#07776d'); }
    else if (b.gold) { g.addColorStop(0, hover ? '#ffe066' : '#ffd94d'); g.addColorStop(1, '#d9a514'); }
    else { g.addColorStop(0, hover ? 'rgba(80,135,185,.97)' : 'rgba(42,82,124,.97)'); g.addColorStop(1, 'rgba(24,52,84,.97)'); }
    c.fillStyle = g; roundRect(c, b.x, b.y, b.w, b.h, 13); c.fill();
    c.shadowBlur = 0; c.shadowOffsetY = 0;
    c.strokeStyle = hover ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.45)'; c.lineWidth = hover ? 2 : 1.3;
    roundRect(c, b.x, b.y, b.w, b.h, 13); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.16)';
    roundRect(c, b.x + 3, b.y + 3, b.w - 6, b.h * 0.4, 10); c.fill();
    text(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + (b.sub ? -8 : 1),
      b.hero ? 23 : b.small ? 13.5 : 17, b.gold ? '#3a2a00' : '#ffffff', 'center', 900);
    if (b.sub) text(c, b.sub, b.x + b.w / 2, b.y + b.h - 11, 11.5, b.gold ? 'rgba(58,42,0,.8)' : 'rgba(220,245,255,.85)', 'center', 700);
    c.restore();
  }
  function drawButtons(c, game, mouse, filter) {
    for (const b of game.buttons) {
      if (filter && !filter(b)) continue;
      button(c, b, mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h);
    }
  }
  function projectedLabel(game, sim) {
    if (sim.stone.out) return 'PROJECTED · OUT';
    const d = AC.dist(sim.stone.x, sim.stone.y, AC.HOUSE.x, AC.HOUSE.y);
    const sc = AC.Physics.scoring(sim.stones);
    if (sc.shot && sc.shot.team === game.turn && d <= AC.HOUSE.r + R)
      return `PROJECTED · SHOT STONE · ${AC.metres(d)}m`;
    if (d <= AC.HOUSE.r + R) return `PROJECTED · IN THE HOUSE · ${AC.metres(d)}m`;
    if (AC.inFreeGuardZone(sim.stone)) return 'PROJECTED · GUARD UP 🛡';
    if (sim.stone.x + R < AC.HOG_FAR) return 'PROJECTED · SHORT OF HOG';
    return 'PROJECTED · IN PLAY';
  }
  function drawAim(c, game, mouse) {
    const aim = game.aim;
    const sim = AC.Physics.simulate(game.stones, game.turn, aim.angle, aim.power, aim.spin, null);
    game.projected = projectedLabel(game, sim);
    c.save();
    c.lineCap = 'round';
    c.beginPath();
    sim.path.forEach((p, i) => i === 0 ? c.moveTo(p.x, p.y) : c.lineTo(p.x, p.y));
    c.strokeStyle = 'rgba(255,190,60,.28)'; c.lineWidth = 7; c.stroke();
    const flow = (performance.now() * 0.045) % 4;
    for (let i = 2; i < sim.path.length; i += 2) {
      const p = sim.path[i], f = i / sim.path.length;
      const pulse = 0.72 + 0.28 * Math.sin(flow * 1.57 - i * 0.55);
      c.beginPath(); c.arc(p.x, p.y, (4.4 - f * 1.7) * pulse, 0, 6.29);
      c.fillStyle = `rgba(255,205,70,${0.95 - f * 0.4})`; c.fill();
      c.strokeStyle = 'rgba(120,80,0,.4)'; c.lineWidth = 0.8; c.stroke();
    }
    if (!sim.stone.out) {
      drawStone(c, { ...sim.stone, angle: 0.6 }, { ghost: true });
      const ringR = RV + 6 + Math.sin(performance.now() * 0.006) * 2.5;
      c.beginPath(); c.arc(sim.stone.x, sim.stone.y, ringR, 0, 6.29);
      c.strokeStyle = 'rgba(255,190,60,.9)'; c.lineWidth = 2.6; c.stroke();
    } else text(c, '✕ OUT', AC.clamp(sim.stone.x, 120, 1180), AC.clamp(sim.stone.y, 210, 630), 18, '#ff7a5c', 'center', 900);
    const swept = AC.Physics.simulate(game.stones, game.turn, aim.angle, aim.power, aim.spin, () => true);
    c.strokeStyle = 'rgba(20,150,205,.85)'; c.lineWidth = 2.8; c.setLineDash([8, 7]);
    c.beginPath();
    swept.path.forEach((p, i) => i === 0 ? c.moveTo(p.x, p.y) : c.lineTo(p.x, p.y));
    c.stroke(); c.setLineDash([]);
    if (!swept.stone.out && AC.dist(swept.stone.x, swept.stone.y, sim.stone.x, sim.stone.y) > 26) {
      c.beginPath(); c.arc(swept.stone.x, swept.stone.y, RV, 0, 6.29);
      c.strokeStyle = 'rgba(20,150,205,.95)'; c.lineWidth = 2.8; c.stroke();
      text(c, 'SWEPT', swept.stone.x, swept.stone.y - RV - 14, 12.5, '#0f6f96', 'center', 900);
    }
    c.restore();
    if (game.called) {
      const t = performance.now() * 0.005;
      c.save();
      c.shadowColor = '#ff5c8a'; c.shadowBlur = 12;
      c.strokeStyle = '#ff5c8a'; c.lineWidth = 3.4;
      c.beginPath(); c.arc(game.called.tx, game.called.ty, 26 + Math.sin(t) * 4, 0, 6.29); c.stroke();
      c.beginPath(); c.arc(game.called.tx, game.called.ty, 13 + Math.cos(t) * 2, 0, 6.29); c.stroke();
      c.shadowBlur = 0;
      c.beginPath(); c.arc(game.called.tx, game.called.ty, 5, 0, 6.29);
      c.fillStyle = '#ff5c8a'; c.fill();
      text(c, game.called.kind.toUpperCase(), game.called.tx, game.called.ty - 44, 15, '#d6336c', 'center', 900);
      c.restore();
    }
    drawStone(c, { team: game.turn, x: AC.HACK.x, y: AC.CY, angle: aim.spin * 0.9 }, {});
  }
  function drawAimHud(c, game, mouse) {
    drawButtons(c, game, mouse, b => b.id.startsWith('call-') || b.id === 'deliver');
    const aim = game.aim;
    const mx = 430, my = 716, mw = 420;
    c.save();
    c.fillStyle = 'rgba(6,20,38,.86)'; roundRect(c, mx - 18, my - 36, mw + 36, 80, 14); c.fill();
    c.strokeStyle = 'rgba(110,220,205,.35)'; roundRect(c, mx - 18, my - 36, mw + 36, 80, 14); c.stroke();
    text(c, 'POWER', mx, my - 17, 13, '#9fc6dd', 'left', 900);
    const frac = (aim.power - AC.MIN_SPEED) / (AC.MAX_SPEED - AC.MIN_SPEED);
    const drawFrac = (AC.DRAW_SPEED - AC.MIN_SPEED) / (AC.MAX_SPEED - AC.MIN_SPEED);
    c.fillStyle = 'rgba(255,255,255,.15)'; roundRect(c, mx + 66, my - 25, mw - 66, 16, 8); c.fill();
    const pg = c.createLinearGradient(mx + 66, 0, mx + mw, 0);
    pg.addColorStop(0, '#0fbfae'); pg.addColorStop(0.55, '#ffd94d'); pg.addColorStop(1, '#f0643c');
    c.fillStyle = pg; roundRect(c, mx + 66, my - 25, Math.max(8, (mw - 66) * frac), 16, 8); c.fill();
    const dx = mx + 66 + (mw - 66) * drawFrac;
    c.strokeStyle = '#fff'; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(dx, my - 30); c.lineTo(dx, my - 4); c.stroke();
    text(c, 'DRAW', dx, my + 7, 10.5, '#fff', 'center', 900);
    text(c, aim.power > AC.DRAW_SPEED * 1.22 ? 'TAKEOUT WEIGHT' : aim.power > AC.DRAW_SPEED * 1.06 ? 'HIT WEIGHT'
      : aim.power > AC.DRAW_SPEED * 0.9 ? 'DRAW WEIGHT' : 'GUARD WEIGHT',
      mx + mw, my - 17, 13, '#ffd94d', 'right', 900);
    text(c, 'CURL', mx, my + 27, 13, '#9fc6dd', 'left', 900);
    const cx0 = mx + 66, cw = mw - 66 - 128;
    c.fillStyle = 'rgba(255,255,255,.15)'; roundRect(c, cx0, my + 20, cw, 14, 7); c.fill();
    c.fillStyle = aim.spin === 0 ? '#9fc6dd' : '#b78cff';
    const mid = cx0 + cw / 2;
    if (Math.abs(aim.spin) > 0.01)
      { roundRect(c, Math.min(mid, mid + aim.spin * cw / 2), my + 20, Math.abs(aim.spin) * cw / 2, 14, 7); c.fill(); }
    c.strokeStyle = '#fff'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(mid, my + 16); c.lineTo(mid, my + 38); c.stroke();
    text(c, '◀ A', cx0 + 4, my + 27, 11, '#c7dcea', 'left', 800);
    text(c, 'D ▶', cx0 + cw - 4, my + 27, 11, '#c7dcea', 'right', 800);
    text(c, aim.spin === 0 ? 'STRAIGHT' : (aim.spin > 0 ? 'CURLS DOWN ↷' : 'CURLS UP ↶'),
      mx + mw, my + 27, 12, '#d9c6ff', 'right', 900);
    c.restore();
    if (game.projected) {
      c.save();
      c.font = '900 14px system-ui, sans-serif';
      const w = c.measureText(game.projected).width + 36;
      c.fillStyle = 'rgba(6,20,38,.88)';
      roundRect(c, 640 - w / 2, 196, w, 32, 16); c.fill();
      c.strokeStyle = 'rgba(255,205,70,.75)'; c.lineWidth = 1.5;
      roundRect(c, 640 - w / 2, 196, w, 32, 16); c.stroke();
      text(c, game.projected, 640, 213, 14, '#ffe9a8', 'center', 900);
      c.restore();
    }
  }
  function drawTitleHud(c, game, mouse) {
    c.save();
    const shade = c.createLinearGradient(0, 640, 0, 800);
    shade.addColorStop(0, 'rgba(3,10,24,0)'); shade.addColorStop(0.35, 'rgba(3,10,24,.72)');
    shade.addColorStop(1, 'rgba(3,10,24,.94)');
    c.fillStyle = shade; c.fillRect(0, 640, AC.W, 160);
    const prog = game.progress || { unlocked: 0, trophies: 0 };
    const ladder = AC.OPPONENTS.map((o, i) => {
      const mark = i < prog.unlocked ? '✓' : i === prog.unlocked ? '▶' : '🔒';
      return `${mark} ${o.name}`;
    }).join('  →  ');
    text(c, `🏆 CUP LADDER  ${ladder}${prog.trophies ? `   ·   TROPHIES ×${prog.trophies}` : ''}`,
      640, 688, 13.5, 'rgba(255,217,77,.92)', 'center', 800);
    c.restore();
    drawButtons(c, game, mouse);
  }
  function drawHeroTitle(c, game, now) {
    if (game.state !== 'title' || game.tutorial) return;
    c.save();
    c.shadowColor = 'rgba(3,20,38,.65)'; c.shadowBlur = 18; c.shadowOffsetY = 3;
    text(c, 'AURORA', 84, 238, 54, '#0a2c44', 'left', 900);
    text(c, 'CURLING', 84, 288, 54, '#0a7a68', 'left', 900);
    c.shadowBlur = 8;
    text(c, 'Draw. Sweep. Steal the end.', 86, 326, 17, '#14506e', 'left', 800);
    c.restore();
  }
  function drawChallengesHud(c, game, mouse) {
    panel(c, 56, 188, 520, 462);
    text(c, '🎯 SKILL CHALLENGES', 316, 224, 27, '#eaf7ff', 'center', 900);
    text(c, 'One stone. One call. Earn up to ★★★ on each.', 316, 254, 15, '#9fc6dd', 'center', 700);
    drawButtons(c, game, mouse);
    const total = AC.CHALLENGES.reduce((sum, ch) => sum + ((game.progress.challengeStars || {})[ch.id] || 0), 0);
    text(c, `TOTAL STARS  ${'★'.repeat(total)}${'☆'.repeat(12 - total)}  ${total}/12`, 316, 626, 16, '#ffd94d', 'center', 900);
  }
  function drawEndPanel(c, game) {
    const r = game.lastEnd;
    panel(c, 60, 202, 430, 300);
    text(c, r.extra ? 'EXTRA END' : `END ${r.end} COMPLETE`, 275, 240, 19, '#8fd8ce', 'center', 900);
    if (r.team === -1) {
      text(c, 'BLANK END', 275, 296, 44, '#eaf7ff', 'center', 900);
      text(c, 'No stone in the house — hammer stays put.', 275, 340, 15.5, '#c7dcea', 'center', 600);
    } else {
      const team = AC.TEAMS[r.team];
      text(c, `${r.team === 1 && game.oppName ? game.oppName : team.name} +${r.points}`, 275, 296, 46, team.color, 'center', 900);
      text(c, r.steal ? 'A steal — scored without the hammer! 🎉'
        : r.points === 1 ? 'One counting stone, closest to the button.'
          : `${r.points} counting stones inside the opponent's best.`,
        275, 340, 15.5, r.steal ? '#ffd94d' : '#c7dcea', 'center', 700);
    }
    text(c, `AURORA ${game.totals[0]} — ${game.totals[1]} ${game.oppName || 'EMBER'}`, 275, 384, 21, '#ffffff', 'center', 900);
    const ht = AC.TEAMS[game.hammer];
    drawHammerIcon(c, 150, 424, 1, ht.color);
    text(c, `Hammer next end: ${game.hammer === 1 && game.oppName ? game.oppName : ht.name}`, 285, 426, 16, '#ffd94d', 'center', 900);
    text(c, 'Click or press Space to continue', 275, 468, 14, '#8fb4cc', 'center', 600);
  }
  function drawMatchEnd(c, game, mouse) {
    panel(c, 56, 188, 560, 462);
    const w = AC.TEAMS[game.winner];
    const champ = game.mode === 'champ';
    const opp = AC.OPPONENTS[game.champRound];
    text(c, champ ? `🏆 CHAMPIONSHIP · ROUND ${game.champRound + 1}/3` : 'MATCH RESULT', 336, 226, 17, '#8fd8ce', 'center', 900);
    const winnerName = game.winner === 1 && game.oppName ? game.oppName : w.name;
    text(c, `${winnerName} WINS`, 336, 276, winnerName.length > 12 ? 40 : 50, w.color, 'center', 900);
    text(c, `AURORA ${game.totals[0]} — ${game.totals[1]} ${game.oppName || 'EMBER'}`, 336, 322, 25, '#ffffff', 'center', 900);
    if (game.winner === 0) {
      const stars = '★'.repeat(game.stars) + '☆'.repeat(3 - game.stars);
      text(c, stars, 336, 360, 36, '#ffd94d', 'center', 900);
    }
    const line = champ
      ? (game.winner === 0
        ? (game.champRound >= 2 ? '🏆 AURORA CUP CHAMPIONS! The crowd goes wild!'
          : `Through to round ${game.champRound + 2} — ${AC.OPPONENTS[game.champRound + 1].name} await.`)
        : `${opp.name} hold the sheet. Regroup and run it back.`)
      : (game.mode !== '2p'
        ? (game.winner === 0 ? 'The aurora favours the patient skip. Well played!' : 'Ember takes the night sheet. Run it back?')
        : 'Good game, both skips.');
    text(c, line, 336, 398, 15.5, '#c7dcea', 'center', 700);
    const st = game.stats;
    text(c, `CALLED ${st.calledMade}/${st.called} · TAKEOUTS ${st.takeouts} · STEALS ${st.steals}` +
      (st.bestPin !== null ? ` · BEST PIN ${AC.metres(st.bestPin)}m` : ''),
      336, 432, 14.5, '#9fc6dd', 'center', 800);
    const earned = AC.MEDALS.filter(([k]) => game.medals.includes(k));
    text(c, earned.length ? '🏅 ' + earned.map(([, name]) => name).join('  ·  ') : 'No medals this match — call a shot!',
      336, 462, 14.5, '#ffd94d', 'center', 800);
    drawButtons(c, game, mouse);
  }
  function drawChallengeEnd(c, game, mouse) {
    const r = game.challengeResult || { stars: 0, title: '', detail: '' };
    c.save();
    c.fillStyle = 'rgba(6,20,38,.92)';
    roundRect(c, 38, 684, 1204, 104, 16); c.fill();
    c.strokeStyle = 'rgba(255,217,77,.6)'; c.lineWidth = 1.6;
    roundRect(c, 38, 684, 1204, 104, 16); c.stroke();
    text(c, r.title, 64, 716, 27, r.stars > 0 ? '#ffd94d' : '#eaf7ff', 'left', 900);
    text(c, '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars), 64, 756, 34, '#ffd94d', 'left', 900);
    text(c, r.detail, 250, 756, 16, '#c7dcea', 'left', 700);
    c.restore();
    drawButtons(c, game, mouse);
  }
  function drawObjective(c, game) {
    if (!game.objective || ['title', 'challenges', 'challengeEnd'].includes(game.state)) return;
    c.save();
    c.font = '800 15px system-ui, sans-serif';
    const w = Math.min(980, c.measureText(game.objective).width + 48);
    c.fillStyle = 'rgba(6,20,38,.85)';
    roundRect(c, 640 - w / 2, 116, w, 34, 11); c.fill();
    c.strokeStyle = 'rgba(255,92,138,.65)'; c.lineWidth = 1.4;
    roundRect(c, 640 - w / 2, 116, w, 34, 11); c.stroke();
    text(c, game.objective, 640, 134, 15, '#ffd0de', 'center', 800);
    c.restore();
  }
  function drawBanner(c, game) {
    if (!game.banner || performance.now() > game.banner.until) return;
    const a = AC.clamp((game.banner.until - performance.now()) / 500, 0, 1);
    c.save(); c.globalAlpha = a;
    c.font = '800 21px system-ui, sans-serif';
    const w = c.measureText(game.banner.text).width + 48;
    c.fillStyle = 'rgba(6,20,38,.88)';
    roundRect(c, 640 - w / 2, 154, w, 42, 12); c.fill();
    c.strokeStyle = 'rgba(255,217,77,.55)'; roundRect(c, 640 - w / 2, 154, w, 42, 12); c.stroke();
    text(c, game.banner.text, 640, 176, 21, '#ffe9a8', 'center', 800);
    c.restore();
  }
  function drawTutorial(c, game, mouse, now) {
    const tut = game.tutorial;
    const step = AC.TUTORIAL[tut.step];
    if (step.spot) {
      c.save();
      c.strokeStyle = '#ffd94d'; c.lineWidth = 4;
      c.shadowColor = '#ffd94d'; c.shadowBlur = 16;
      c.beginPath();
      c.arc(step.spot[0], step.spot[1], step.spot[2] + Math.sin(now * 0.006) * 5, 0, 6.29);
      c.stroke();
      c.restore();
    }
    c.save();
    c.fillStyle = 'rgba(6,20,38,.94)';
    roundRect(c, 140, 668, 1000, 120, 18); c.fill();
    c.strokeStyle = 'rgba(255,217,77,.65)'; c.lineWidth = 1.6;
    roundRect(c, 140, 668, 1000, 120, 18); c.stroke();
    text(c, `TUTORIAL ${tut.step + 1}/${AC.TUTORIAL.length} · ${step.title}`, 172, 694, 19, '#ffd94d', 'left', 900);
    step.lines.forEach((line, i) => text(c, line, 172, 724 + i * 24, 16, '#d7e8f2', 'left', 600));
    c.restore();
    drawButtons(c, game, mouse);
  }
  function drawHelp(c) {
    panel(c, 250, 164, 780, 492);
    text(c, 'HOW TO PLAY', 640, 202, 29, '#eaf7ff', 'center', 900);
    const lines = [
      ['Modes', 'Championship (3 opponents), vs AI, 2 players, 4 skill'],
      ['', 'challenges and a date-seeded Daily Challenge.'],
      ['Aim', 'Mouse or touch-drag — the dotted line previews real physics.'],
      ['Power', 'Wheel / ↑ ↓ / drag distance. White tick = draw weight.'],
      ['Curl', 'A / D sets spin. The stone breaks late, as it slows.'],
      ['Deliver', 'Click, Space, or the DELIVER button. Cross the hog line!'],
      ['Sweep', 'Scrub mouse/finger in front of the stone, or hold S /'],
      ['', 'SWEEP. Sweeping cuts friction, straightens curl, and'],
      ['', 'leaves a glowing brush trail.'],
      ['Score', 'Closest to the button scores; hammer passes to the'],
      ['', 'team that did not score. Blank ends keep the hammer.'],
      ['FGZ', 'First 4 stones: gold-zone guards cannot be removed.'],
      ['Call it', 'Keys 1-4 call draw / guard / takeout / freeze.'],
      ['Camera', 'Follow-cam zooms to the house (C). Z house cam, P replay.'],
      ['Match', '4 ends, 6 stones each. Tied? Extra end decides it.'],
    ];
    lines.forEach(([k, v], i) => {
      text(c, k, 306, 242 + i * 26, 15.5, '#0fbfae', 'left', 900);
      text(c, v, 420, 242 + i * 26, 15.5, '#d7e8f2', 'left', 600);
    });
    text(c, 'H help · T tutorial · M mute · R restart · Esc title', 640, 630, 14, '#8fb4cc', 'center', 600);
  }
  function draw(c, game, mouse, now) {
    if (!iceCanvas) buildIce();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
    const excite = game.excite || 0;
    c.fillStyle = '#040b1e';
    c.fillRect(0, 0, AC.W, AC.H);
    const cam = game.cam || { x: 640, y: 416, zoom: 1 };
    const replaying = game.state === 'replay' && game.replay.frames.length;
    const frame = replaying
      ? game.replay.frames[Math.min(game.replay.frames.length - 1, Math.floor(game.replay.idx))]
      : null;
    c.save();
    const shake = game.shakeUntil && now < game.shakeUntil
      ? (game.shakeUntil - now) / 260 * (game.shakeAmp || 4) : 0;
    c.translate(640 + (Math.random() - 0.5) * shake * 2, 416 + (Math.random() - 0.5) * shake * 2);
    c.scale(cam.zoom, cam.zoom);
    c.translate(-cam.x, -cam.y);
    c.drawImage(iceCanvas, 0, 0);
    drawAurora(c, now, excite);
    drawCrowd(c, now, excite);
    drawFloodlights(c, now);
    drawFgz(c, game, now);
    drawTrail(c, frame ? frame.trail : game.trail, now);
    const shownStones = frame ? frame.stones : game.stones;
    const sc = AC.Physics.scoring(shownStones);
    const counting = new Set(sc.counting.map(s => s.id));
    const sorted = [...shownStones].filter(s => !s.out)
      .sort((a, b) => (AC.Physics.speed(a) > 0) - (AC.Physics.speed(b) > 0));
    drawSpeedStreaks(c, sorted);
    for (const s of sorted)
      drawStone(c, s, counting.has(s.id) ? { ring: now * 0.004, ringColor: AC.TEAMS[s.team].color } : {});
    if (!frame) { drawRankBadges(c, game); drawMeasurement(c, game); }
    for (const ring of game.rings || []) {
      const age = (now - ring.t) / 650;
      if (age > 1) continue;
      c.save();
      c.globalAlpha = (1 - age) * 0.85;
      c.strokeStyle = ring.color; c.lineWidth = 3.5 * (1 - age) + 0.8;
      c.beginPath(); c.arc(ring.x, ring.y, 14 + age * 74, 0, 6.29); c.stroke();
      c.restore();
    }
    for (const p of game.particles) {
      c.globalAlpha = AC.clamp(p.life, 0, 1);
      c.fillStyle = p.color;
      if (p.confetti) {
        c.save();
        c.translate(p.x, p.y); c.rotate(p.rot || 0);
        c.fillRect(-p.r, -p.r * 0.55, p.r * 2, p.r * 1.1);
        c.restore();
      } else {
        c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.29); c.fill();
      }
    }
    c.globalAlpha = 1;
    if (game.state === 'aim' && !game.tutorial) drawAim(c, game, mouse);
    const broom = frame ? frame.broom : game.broom;
    if (broom.visible) drawBroom(c, broom.x, broom.y, broom.angle, broom.power, AC.TEAMS[broom.team].color);
    drawPopups(c, game, now);
    c.restore();
    if (cam.zoom > 1.02) {
      c.fillStyle = 'rgba(4,12,26,.94)';
      c.fillRect(0, 684, AC.W, 116);
      c.fillStyle = 'rgba(255,217,77,.7)';
      c.fillRect(0, 684, AC.W, 2);
    }
    if (!frame) drawHouseCam(c, game);
    drawScoreboard(c, game, now);
    drawHeroTitle(c, game, now);
    drawObjective(c, game);
    drawPips(c, game);
    if (game.state === 'title' && !game.tutorial) drawTitleHud(c, game, mouse);
    if (game.state === 'challenges') drawChallengesHud(c, game, mouse);
    if (game.state === 'aim' && !game.tutorial) drawAimHud(c, game, mouse);
    if (game.state === 'sliding') drawButtons(c, game, mouse, b => b.id === 'sweep-hold');
    if (game.state !== 'title' && game.state !== 'challenges' && !game.tutorial)
      text(c, `🏅 ${game.medals.length}/${AC.MEDALS.length}` +
        (game.replay.frames.length >= 8 && game.state !== 'replay' ? '   ·   P REPLAY' : ''),
        1224, 774, 14, '#ffd94d', 'right', 900);
    if (frame) {
      const frac = game.replay.idx / Math.max(1, game.replay.frames.length - 1);
      c.fillStyle = 'rgba(6,20,38,.9)'; roundRect(c, 440, 720, 400, 48, 12); c.fill();
      c.strokeStyle = 'rgba(126,232,250,.65)'; roundRect(c, 440, 720, 400, 48, 12); c.stroke();
      text(c, '↺ REPLAY — click or P to exit', 640, 738, 15, '#7ee8fa', 'center', 900);
      c.fillStyle = 'rgba(255,255,255,.18)'; roundRect(c, 470, 754, 340, 6, 3); c.fill();
      c.fillStyle = '#7ee8fa'; roundRect(c, 470, 754, 340 * AC.clamp(frac, 0, 1), 6, 3); c.fill();
    }
    if (game.slowmoUntil && now < game.slowmoUntil && game.state === 'sliding')
      text(c, '◉ SLOW-MO IMPACT', 640, 704, 15, '#7ee8fa', 'center', 900);
    if (game.state === 'sliding' && !game.tutorial) {
      const human = game.mode === '2p' || game.turn === 0;
      text(c, human ? 'SWEEP! Scrub in front of the stone — or hold S / SWEEP' : `${game.oppName || 'Ember'} is sweeping…`,
        640, 774, 16, '#ffe9a8', 'center', 900);
      if (game.sweepPower > 0.03) {
        c.fillStyle = 'rgba(255,255,255,.16)'; roundRect(c, 520, 738, 240, 12, 6); c.fill();
        const g = c.createLinearGradient(520, 0, 760, 0);
        g.addColorStop(0, '#0fbfae'); g.addColorStop(1, '#7ee8fa');
        c.fillStyle = g; roundRect(c, 520, 738, 240 * game.sweepPower, 12, 6); c.fill();
        text(c, 'SWEEP POWER', 640, 726, 11, '#9fc6dd', 'center', 900);
      }
    } else if (game.state === 'aim' && !game.tutorial) {
      const team = AC.TEAMS[game.turn];
      text(c, `${game.turn === 1 && game.oppName ? game.oppName : team.name} to throw — ${game.stonesLeft[game.turn]} stone${game.stonesLeft[game.turn] === 1 ? '' : 's'} left`,
        640, 774, 15, '#c7dcea', 'center', 800);
    } else if (game.state === 'aiThink') {
      text(c, `${game.oppName || 'Ember'} skip is reading the house…`, 640, 774, 15, '#f0a58c', 'center', 800);
    }
    drawBanner(c, game);
    if (game.state === 'endScore') drawEndPanel(c, game);
    if (game.state === 'matchEnd') drawMatchEnd(c, game, mouse);
    if (game.state === 'challengeEnd') drawChallengeEnd(c, game, mouse);
    if (game.tutorial) drawTutorial(c, game, mouse, now);
    if (game.showHelp) drawHelp(c);
    if (AC.Audio.muted) text(c, 'MUTED (M)', 1080, 774, 13, '#8fb4cc', 'right', 800);
  }
  return { draw, drawStone, roundRect, text };
})();
