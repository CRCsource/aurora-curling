// Aurora Curling — rendering. A pre-rendered pebbled-ice sheet under animated
// aurora ribbons, granite stones with team handles, a broom that leaves a
// polished brush trail, and a scoreboard in the sport's own spirit: ends,
// hammer and score always on screen.
'use strict';
AC.Render = (() => {
  const S = AC.SHEET, R = AC.STONE_R;
  let iceCanvas = null, stars = [];

  function buildIce() {
    iceCanvas = document.createElement('canvas');
    iceCanvas.width = AC.W; iceCanvas.height = AC.H;
    const c = iceCanvas.getContext('2d');
    // Night sky / arena surround.
    const sky = c.createLinearGradient(0, 0, 0, AC.H);
    sky.addColorStop(0, '#07142c'); sky.addColorStop(0.55, '#0a1e3a'); sky.addColorStop(1, '#06101f');
    c.fillStyle = sky; c.fillRect(0, 0, AC.W, AC.H);
    stars = [];
    for (let i = 0; i < 190; i++) stars.push({ x: Math.random() * AC.W, y: Math.random() * AC.H, r: Math.random() * 1.3 + 0.3, tw: Math.random() * 6.28 });
    // Sheet slab with a soft drop shadow and wooden-ish surround boards.
    c.save();
    c.shadowColor = 'rgba(0,0,0,.65)'; c.shadowBlur = 34; c.shadowOffsetY = 12;
    c.fillStyle = '#12314f';
    roundRect(c, S.x - 16, S.y - 16, S.w + 32, S.h + 32, 22); c.fill();
    c.restore();
    const ice = c.createLinearGradient(S.x, S.y, S.x, S.y + S.h);
    ice.addColorStop(0, '#e8f4f8'); ice.addColorStop(0.5, '#d7ecf4'); ice.addColorStop(1, '#c9e2ee');
    c.fillStyle = ice;
    roundRect(c, S.x, S.y, S.w, S.h, 12); c.fill();
    c.save();
    roundRect(c, S.x, S.y, S.w, S.h, 12); c.clip();
    // Pebbled ice: thousands of tiny frozen droplets + faint skate scratches.
    for (let i = 0; i < 5200; i++) {
      const x = S.x + Math.random() * S.w, y = S.y + Math.random() * S.h;
      c.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.20)' : 'rgba(140,185,210,.16)';
      c.beginPath(); c.arc(x, y, Math.random() * 1.5 + 0.4, 0, 6.29); c.fill();
    }
    c.strokeStyle = 'rgba(160,200,225,.20)'; c.lineWidth = 1;
    for (let i = 0; i < 90; i++) {
      const x = S.x + Math.random() * S.w, y = S.y + Math.random() * S.h, a = Math.random() * 6.28, l = 24 + Math.random() * 90;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l * 0.24); c.stroke();
    }
    // Faint aurora sheen reflected in the ice.
    const sheen = c.createLinearGradient(S.x, S.y, S.x + S.w, S.y + S.h);
    sheen.addColorStop(0, 'rgba(20,220,190,.10)'); sheen.addColorStop(0.5, 'rgba(120,90,255,.05)');
    sheen.addColorStop(1, 'rgba(20,220,190,.10)');
    c.fillStyle = sheen; c.fillRect(S.x, S.y, S.w, S.h);
    // Soft mowing stripes down the sheet, like a freshly pebbled rink.
    for (let i = 0; i < 12; i++) {
      if (i % 2) continue;
      c.fillStyle = 'rgba(120,180,215,.07)';
      c.fillRect(S.x + i * S.w / 12, S.y, S.w / 12, S.h);
    }
    drawHouse(c);
    drawLines(c);
    c.restore();
    // Sheet edge highlight.
    c.strokeStyle = 'rgba(190,230,245,.85)'; c.lineWidth = 2;
    roundRect(c, S.x, S.y, S.w, S.h, 12); c.stroke();
  }

  function drawHouse(c) {
    const { x, y, r } = AC.HOUSE;
    const rings = [
      [r, '#14658c'], [r * 0.66, '#f4fafc'], [r * 0.40, '#d84f30'], [r * 0.155, '#f4fafc'],
    ];
    for (const [rr, col] of rings) {
      c.beginPath(); c.arc(x, y, rr, 0, 6.29); c.fillStyle = col; c.fill();
      c.strokeStyle = 'rgba(20,60,90,.35)'; c.lineWidth = 1.5; c.stroke();
    }
    // Pebbled texture over the painted rings too.
    for (let i = 0; i < 700; i++) {
      const a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * r;
      c.fillStyle = 'rgba(255,255,255,.13)';
      c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.1, 0, 6.29); c.fill();
    }
    c.beginPath(); c.arc(x, y, 4, 0, 6.29); c.fillStyle = '#14658c'; c.fill();
  }

  function drawLines(c) {
    c.strokeStyle = 'rgba(30,90,130,.55)'; c.lineWidth = 2;
    // Centre line + tee line.
    c.beginPath(); c.moveTo(S.x + 6, AC.CY); c.lineTo(S.x + S.w - 6, AC.CY); c.stroke();
    c.beginPath(); c.moveTo(AC.HOUSE.x, S.y + 6); c.lineTo(AC.HOUSE.x, S.y + S.h - 6); c.stroke();
    // Hog lines (must cross the far one) and back line, in coral.
    c.strokeStyle = 'rgba(216,79,48,.75)'; c.lineWidth = 4;
    for (const x of [AC.HOG_NEAR, AC.HOG_FAR, AC.BACK]) {
      c.beginPath(); c.moveTo(x, S.y + 4); c.lineTo(x, S.y + S.h - 4); c.stroke();
    }
    // Hack: the rubber foothold the delivery starts from.
    c.fillStyle = '#20303e';
    roundRect(c, AC.HACK.x - 26, AC.CY - 30, 13, 60, 5); c.fill();
    c.fillStyle = 'rgba(255,255,255,.25)';
    for (let i = 0; i < 4; i++) c.fillRect(AC.HACK.x - 23, AC.CY - 24 + i * 14, 7, 4);
    c.font = '700 13px system-ui, sans-serif'; c.fillStyle = 'rgba(30,90,130,.8)'; c.textAlign = 'center';
    c.fillText('HOG LINE', AC.HOG_FAR, S.y + 22);
    c.fillText('THE HOUSE', AC.HOUSE.x, S.y + S.h - 14);
    c.fillText('HACK', AC.HACK.x - 4, AC.CY + 62);
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }

  function drawAurora(c, t) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    const bands = [
      { col: 'rgba(30,230,180,', amp: 26, y: 58, w: 90, sp: 0.00016, ph: 0 },
      { col: 'rgba(90,140,255,', amp: 34, y: 96, w: 120, sp: 0.00011, ph: 2.1 },
      { col: 'rgba(190,90,255,', amp: 22, y: 40, w: 64, sp: 0.0002, ph: 4.2 },
      { col: 'rgba(30,230,180,', amp: 18, y: 716, w: 64, sp: 0.00013, ph: 1.2, a: 0.38 },
    ];
    for (const b of bands) {
      c.beginPath();
      for (let x = -40; x <= AC.W + 40; x += 26) {
        const y = b.y + Math.sin(x * 0.004 + t * b.sp * 6.28 + b.ph) * b.amp
                + Math.sin(x * 0.011 - t * b.sp * 4 + b.ph) * b.amp * 0.4;
        x === -40 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      for (let x = AC.W + 40; x >= -40; x -= 26) {
        const y = b.y + b.w + Math.sin(x * 0.004 + t * b.sp * 6.28 + b.ph) * b.amp;
        c.lineTo(x, y);
      }
      c.closePath();
      const g = c.createLinearGradient(0, b.y - 30, 0, b.y + b.w + 40);
      g.addColorStop(0, b.col + '0)'); g.addColorStop(0.35, b.col + (0.30 * (b.a || 1)).toFixed(3) + ')');
      g.addColorStop(1, b.col + '0)');
      c.fillStyle = g; c.fill();
    }
    c.restore();
    for (const st of stars) {
      c.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(t * 0.001 + st.tw));
      c.fillStyle = '#cfe8ff'; c.beginPath(); c.arc(st.x, st.y, st.r, 0, 6.29); c.fill();
    }
    c.globalAlpha = 1;
  }

  function drawStone(c, s, opts) {
    opts = opts || {};
    const team = AC.TEAMS[s.team];
    c.save();
    c.translate(s.x, s.y);
    if (opts.ghost) c.globalAlpha = 0.55;
    // Shadow + granite body.
    c.beginPath(); c.ellipse(3, 6, R, R * 0.92, 0, 0, 6.29);
    c.fillStyle = 'rgba(10,40,60,.35)'; c.fill();
    const g = c.createRadialGradient(-R * 0.4, -R * 0.45, R * 0.2, 0, 0, R);
    g.addColorStop(0, '#9fb4c0'); g.addColorStop(0.55, '#5d7482'); g.addColorStop(1, '#33454f');
    c.beginPath(); c.arc(0, 0, R, 0, 6.29); c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(15,35,50,.7)'; c.lineWidth = 1.4; c.stroke();
    // Speckled granite + polished running band.
    c.save(); c.beginPath(); c.arc(0, 0, R, 0, 6.29); c.clip();
    for (let i = 0; i < 26; i++) {
      const a = (i * 2.399) + s.angle, d = R * (0.25 + ((i * 37) % 70) / 100);
      c.fillStyle = i % 3 ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.20)';
      c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, 1.2, 0, 6.29); c.fill();
    }
    c.restore();
    c.beginPath(); c.arc(0, 0, R * 0.8, 0, 6.29);
    c.strokeStyle = 'rgba(230,245,250,.35)'; c.lineWidth = 2.4; c.stroke();
    // Team handle: coloured cap + grip, rotating with the stone's spin.
    c.rotate(s.angle);
    const hg = c.createRadialGradient(-3, -4, 2, 0, 0, R * 0.62);
    hg.addColorStop(0, '#ffffff'); hg.addColorStop(0.25, team.color); hg.addColorStop(1, team.dark);
    c.beginPath(); c.arc(0, 0, R * 0.62, 0, 6.29); c.fillStyle = hg; c.fill();
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = team.dark;
    roundRect(c, -R * 0.52, -3.4, R * 1.04, 6.8, 3.4); c.fill();
    c.fillStyle = 'rgba(255,255,255,.55)';
    roundRect(c, -R * 0.52, -3.4, R * 1.04, 2.4, 1.2); c.fill();
    c.restore();
    if (opts.ring) {
      c.beginPath(); c.arc(s.x, s.y, R + 6 + Math.sin(opts.ring) * 2, 0, 6.29);
      c.strokeStyle = opts.ringColor || '#ffd94d'; c.lineWidth = 3; c.stroke();
    }
  }

  // The polished brush trail: overlapping translucent streaks where the broom
  // has worked, with sparkle flecks. This is the visible sweeping evidence.
  function drawTrail(c, trail, now) {
    if (!trail.length) return;
    c.save();
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (let i = 1; i < trail.length; i++) {
      const a = trail[i - 1], b = trail[i];
      const age = (now - b.t) / 7000;
      if (age > 1 || b.brk) continue;
      const alpha = (1 - age) * 0.20 * (0.4 + b.power * 0.6);
      c.strokeStyle = `rgba(255,255,255,${alpha})`;
      c.lineWidth = 19 + b.power * 13;
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
      c.strokeStyle = `rgba(170,235,255,${alpha * 0.8})`;
      c.lineWidth = 8 + b.power * 6;
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
    }
    c.restore();
  }

  function drawBroom(c, x, y, angle, power, teamColor) {
    c.save();
    c.translate(x, y); c.rotate(angle);
    // Handle shaft trailing behind the head.
    c.strokeStyle = '#7a4a28'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-6, 0); c.lineTo(-86, -34); c.stroke();
    c.strokeStyle = 'rgba(255,220,170,.5)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(-6, -2); c.lineTo(-86, -36); c.stroke();
    // Brush head: pad + bristles that splay with sweeping power.
    c.fillStyle = teamColor;
    roundRect(c, -9, -27, 18, 54, 7); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.4;
    roundRect(c, -9, -27, 18, 54, 7); c.stroke();
    c.strokeStyle = 'rgba(240,250,255,.85)'; c.lineWidth = 1.5;
    const splay = 4 + power * 9;
    for (let i = -4; i <= 4; i++) {
      c.beginPath(); c.moveTo(8, i * 6);
      c.lineTo(8 + splay + (i % 2) * 3, i * 6 + i * power * 1.6); c.stroke();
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
    c.fillStyle = '#c98a4b'; c.fillRect(-2, -2, 4, 17);           // handle
    c.fillStyle = color; roundRect(c, -9, -11, 18, 9, 2.5); c.fill(); // head
    c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-9, -11, 18, 3);
    c.restore();
  }

  function drawScoreboard(c, game) {
    // Top bar panel.
    c.save();
    c.fillStyle = 'rgba(6,20,38,.82)';
    roundRect(c, 40, 26, 1200, 122, 16); c.fill();
    c.strokeStyle = 'rgba(110,220,205,.35)'; c.lineWidth = 1.5;
    roundRect(c, 40, 26, 1200, 122, 16); c.stroke();
    text(c, 'AURORA CURLING', 66, 58, 25, '#eaf7ff', 'left', 800);
    text(c, 'NIGHT SHEET · ' + (game.mode === '2p' ? '2 PLAYERS' : 'YOU vs EMBER AI'), 66, 88, 13, '#8fd8ce', 'left', 600);
    // End + hammer status, big and unmissable.
    const endLabel = game.end > AC.ENDS ? `EXTRA END ${game.end - AC.ENDS}` : `END ${Math.min(game.end, AC.ENDS)} / ${AC.ENDS}`;
    text(c, endLabel, 66, 122, 19, '#ffd94d', 'left', 800);
    const hammerTeam = AC.TEAMS[game.hammer];
    drawHammerIcon(c, 252, 120, 1.05, hammerTeam.color);
    text(c, `HAMMER: ${hammerTeam.name}`, 270, 122, 16, hammerTeam.color, 'left', 800);
    // Score grid: one column per end + total.
    const gx = 516, gw = 58, gy = 44, rh = 34;
    const cols = Math.max(AC.ENDS, game.endScores[0].length);
    text(c, 'END', gx + 8, gy - 2, 12, '#9fc6dd', 'left', 700);
    for (let i = 0; i < cols; i++)
      text(c, String(i + 1), gx + 196 + i * gw, gy - 2, 14, i + 1 === game.end ? '#ffd94d' : '#9fc6dd', 'center', 800);
    text(c, 'TOTAL', gx + 196 + cols * gw + 22, gy - 2, 13, '#ffd94d', 'center', 800);
    for (let t = 0; t < 2; t++) {
      const y = gy + 26 + t * rh, team = AC.TEAMS[t];
      const isTurn = game.turn === t && ['aim','sliding','aiThink','settle'].includes(game.state);
      if (isTurn) { c.fillStyle = 'rgba(255,217,77,.13)'; roundRect(c, gx - 6, y - 15, 228 + cols * gw + 52, 30, 8); c.fill(); }
      c.beginPath(); c.arc(gx + 12, y, 9, 0, 6.29); c.fillStyle = team.color; c.fill();
      c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.stroke();
      text(c, team.name + (game.mode === 'ai' && t === 0 ? ' (YOU)' : ''), gx + 30, y, 16, '#eaf7ff', 'left', 800);
      if (game.hammer === t) drawHammerIcon(c, gx + 172, y, 0.85, '#ffd94d');
      for (let i = 0; i < cols; i++) {
        const v = game.endScores[t][i];
        text(c, v === undefined ? '·' : String(v), gx + 196 + i * gw, y, 17,
             v > 0 ? '#ffd94d' : '#c7dcea', 'center', 800);
      }
      text(c, String(game.totals[t]), gx + 196 + cols * gw + 22, y, 22, '#ffffff', 'center', 900);
    }
    // Stones remaining pips for the current end.
    text(c, 'STONES LEFT', 66, 0, 1, 'rgba(0,0,0,0)', 'left'); // (label drawn below with pips)
    c.restore();
  }

  function drawPips(c, game) {
    for (let t = 0; t < 2; t++) {
      const y = 700 + t * 34, team = AC.TEAMS[t];
      text(c, team.short, 58, y, 14, team.color, 'left', 800);
      for (let i = 0; i < AC.STONES_PER_END; i++) {
        const x = 108 + i * 30;
        c.beginPath(); c.arc(x, y, 10, 0, 6.29);
        if (i < game.stonesLeft[t]) {
          const g = c.createRadialGradient(x - 3, y - 4, 2, x, y, 10);
          g.addColorStop(0, '#fff'); g.addColorStop(0.3, team.color); g.addColorStop(1, team.dark);
          c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.2; c.stroke();
        } else {
          c.fillStyle = 'rgba(255,255,255,.08)'; c.fill();
          c.strokeStyle = 'rgba(255,255,255,.25)'; c.stroke();
        }
      }
    }
  }

  function drawAim(c, game) {
    const aim = game.aim;
    // Predicted path (simulated on the real physics, collisions included).
    const sim = AC.Physics.simulate(game.stones, game.turn, aim.angle, aim.power, aim.spin, null);
    c.save();
    for (let i = 2; i < sim.path.length; i += 2) {
      const p = sim.path[i], f = i / sim.path.length;
      c.beginPath(); c.arc(p.x, p.y, 3.6 - f * 1.6, 0, 6.29);
      c.fillStyle = `rgba(255,217,77,${0.85 - f * 0.45})`; c.fill();
    }
    // Resting ghost where the stone would stop.
    if (!sim.stone.out) drawStone(c, { ...sim.stone, angle: 0.6 }, { ghost: true });
    else {
      text(c, '✕ OUT', AC.clamp(sim.stone.x, 120, 1180), AC.clamp(sim.stone.y, 210, 630), 17, '#ff7a5c', 'center', 900);
    }
    c.restore();
    drawStone(c, { team: game.turn, x: AC.HACK.x, y: AC.CY, angle: aim.spin * 0.9 }, {});
    // Power + curl meters (bottom centre).
    const mx = 430, my = 712, mw = 420;
    c.save();
    c.fillStyle = 'rgba(6,20,38,.82)'; roundRect(c, mx - 18, my - 34, mw + 36, 76, 14); c.fill();
    c.strokeStyle = 'rgba(110,220,205,.3)'; roundRect(c, mx - 18, my - 34, mw + 36, 76, 14); c.stroke();
    text(c, 'POWER', mx, my - 16, 13, '#9fc6dd', 'left', 800);
    const frac = (aim.power - AC.MIN_SPEED) / (AC.MAX_SPEED - AC.MIN_SPEED);
    const drawFrac = (AC.DRAW_SPEED - AC.MIN_SPEED) / (AC.MAX_SPEED - AC.MIN_SPEED);
    c.fillStyle = 'rgba(255,255,255,.14)'; roundRect(c, mx + 66, my - 24, mw - 66, 15, 7); c.fill();
    const pg = c.createLinearGradient(mx + 66, 0, mx + mw, 0);
    pg.addColorStop(0, '#0fbfae'); pg.addColorStop(0.55, '#ffd94d'); pg.addColorStop(1, '#f0643c');
    c.fillStyle = pg; roundRect(c, mx + 66, my - 24, (mw - 66) * frac, 15, 7); c.fill();
    // Draw-weight tick: the power that just reaches the button.
    const dx = mx + 66 + (mw - 66) * drawFrac;
    c.strokeStyle = '#fff'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(dx, my - 29); c.lineTo(dx, my - 4); c.stroke();
    text(c, 'DRAW', dx, my + 6, 10.5, '#fff', 'center', 800);
    text(c, aim.power > AC.DRAW_SPEED * 1.22 ? 'TAKEOUT WEIGHT' : aim.power > AC.DRAW_SPEED * 1.06 ? 'HIT WEIGHT'
         : aim.power > AC.DRAW_SPEED * 0.9 ? 'DRAW WEIGHT' : 'GUARD WEIGHT',
         mx + mw, my - 16, 13, '#ffd94d', 'right', 800);
    // Curl dial.
    text(c, 'CURL', mx, my + 26, 13, '#9fc6dd', 'left', 800);
    const cx0 = mx + 66, cw = mw - 66 - 128;
    c.fillStyle = 'rgba(255,255,255,.14)'; roundRect(c, cx0, my + 19, cw, 13, 6); c.fill();
    c.fillStyle = aim.spin === 0 ? '#9fc6dd' : '#b78cff';
    const mid = cx0 + cw / 2;
    roundRect(c, Math.min(mid, mid + aim.spin * cw / 2), my + 19, Math.abs(aim.spin) * cw / 2, 13, 6); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(mid, my + 15); c.lineTo(mid, my + 36); c.stroke();
    text(c, '◀ A', cx0 + 4, my + 26, 11, '#c7dcea', 'left', 700);
    text(c, 'D ▶', cx0 + cw - 4, my + 26, 11, '#c7dcea', 'right', 700);
    text(c, aim.spin === 0 ? 'STRAIGHT' : (aim.spin > 0 ? 'CURLS DOWN ↷' : 'CURLS UP ↶'),
         mx + mw, my + 26, 12, '#d9c6ff', 'right', 800);
    c.restore();
  }

  function panel(c, x, y, w, h) {
    c.save();
    c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 30; c.shadowOffsetY = 10;
    c.fillStyle = 'rgba(7,22,42,.90)';
    roundRect(c, x, y, w, h, 20); c.fill();
    c.restore();
    c.strokeStyle = 'rgba(110,220,205,.45)'; c.lineWidth = 1.6;
    roundRect(c, x, y, w, h, 20); c.stroke();
  }

  function button(c, b, hover) {
    c.save();
    const g = c.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
    if (b.primary) { g.addColorStop(0, hover ? '#17d8c4' : '#0fbfae'); g.addColorStop(1, '#07776d'); }
    else { g.addColorStop(0, hover ? 'rgba(70,120,170,.95)' : 'rgba(38,74,112,.95)'); g.addColorStop(1, 'rgba(22,48,78,.95)'); }
    c.fillStyle = g; roundRect(c, b.x, b.y, b.w, b.h, 13); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 1.4;
    roundRect(c, b.x, b.y, b.w, b.h, 13); c.stroke();
    text(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 19, '#ffffff', 'center', 800);
    c.restore();
  }

  function drawTitle(c, game, mouse) {
    panel(c, 86, 216, 520, 430);
    text(c, 'AURORA', 346, 278, 58, '#eaf7ff', 'center', 900);
    text(c, 'CURLING', 346, 334, 58, '#0fbfae', 'center', 900);
    text(c, '· NIGHT SHEET ·', 346, 374, 16, '#ffd94d', 'center', 800);
    text(c, 'Four ends under the northern lights. Draw to the button,', 346, 410, 15.5, '#c7dcea', 'center', 600);
    text(c, 'guard the house, sweep to bend the line — last stone', 346, 434, 15.5, '#c7dcea', 'center', 600);
    text(c, 'wins the hammer, closest stone takes the end.', 346, 458, 15.5, '#c7dcea', 'center', 600);
    for (const b of game.buttons) button(c, b, mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h);
    text(c, 'Mouse aim · wheel / ↑↓ power · A/D curl · click deliver · sweep with mouse or S', 346, 626, 12.5, '#8fb4cc', 'center', 600);
  }

  function drawEndPanel(c, game) {
    const r = game.lastEnd;
    panel(c, 322, 244, 484, 292);
    text(c, r.extra ? 'EXTRA END' : `END ${r.end} COMPLETE`, 564, 292, 20, '#8fd8ce', 'center', 800);
    if (r.team === -1) {
      text(c, 'BLANK END', 564, 346, 44, '#eaf7ff', 'center', 900);
      text(c, 'No stone in the house — hammer stays put.', 564, 388, 16, '#c7dcea', 'center', 600);
    } else {
      const team = AC.TEAMS[r.team];
      text(c, `${team.name} +${r.points}`, 564, 346, 48, team.color, 'center', 900);
      text(c, r.points === 1 ? 'One counting stone, closest to the button.'
                             : `${r.points} counting stones inside the opponent's best.`,
           564, 388, 16, '#c7dcea', 'center', 600);
    }
    text(c, `Score  AURORA ${game.totals[0]} — ${game.totals[1]} EMBER`, 564, 430, 20, '#ffffff', 'center', 800);
    const ht = AC.TEAMS[game.hammer];
    drawHammerIcon(c, 436, 466, 1, ht.color);
    text(c, `Hammer next end: ${ht.name}`, 564, 468, 16, '#ffd94d', 'center', 800);
    text(c, 'Click or press Space to continue', 564, 508, 14, '#8fb4cc', 'center', 600);
  }

  function drawMatchEnd(c, game, mouse) {
    panel(c, 340, 226, 600, 348);
    const w = AC.TEAMS[game.winner];
    text(c, 'MATCH RESULT', 640, 282, 18, '#8fd8ce', 'center', 800);
    text(c, `${w.name} WINS`, 640, 340, 54, w.color, 'center', 900);
    text(c, `AURORA ${game.totals[0]} — ${game.totals[1]} EMBER`, 640, 398, 26, '#ffffff', 'center', 800);
    text(c, game.mode === 'ai'
      ? (game.winner === 0 ? 'The aurora favours the patient skip. Well played!'
                           : 'Ember takes the night sheet. Run it back?')
      : 'Good game, both skips.', 640, 440, 16, '#c7dcea', 'center', 600);
    for (const b of game.buttons) button(c, b, mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h);
  }

  function drawBanner(c, game) {
    if (!game.banner || performance.now() > game.banner.until) return;
    const a = AC.clamp((game.banner.until - performance.now()) / 500, 0, 1);
    c.save(); c.globalAlpha = a;
    c.font = '800 21px system-ui, sans-serif';
    const w = c.measureText(game.banner.text).width + 44;
    c.fillStyle = 'rgba(6,20,38,.85)';
    roundRect(c, 640 - w / 2, 158, w, 40, 12); c.fill();
    c.strokeStyle = 'rgba(255,217,77,.5)'; roundRect(c, 640 - w / 2, 158, w, 40, 12); c.stroke();
    text(c, game.banner.text, 640, 179, 21, '#ffe9a8', 'center', 800);
    c.restore();
  }

  function drawHelp(c) {
    panel(c, 300, 196, 680, 420);
    text(c, 'HOW TO PLAY', 640, 240, 28, '#eaf7ff', 'center', 900);
    const lines = [
      ['Aim', 'Move the mouse — the dotted line previews the real physics.'],
      ['Power', 'Mouse wheel or ↑ / ↓. The white tick is draw weight to the button.'],
      ['Curl', 'A / D (or Q / E) sets spin. The stone breaks late, as it slows.'],
      ['Deliver', 'Click or press Space. Stones must cross the far hog line.'],
      ['Sweep', 'While it slides: hold mouse and scrub fast in front of the stone,'],
      ['', 'or hold S. Sweeping cuts friction and straightens the curl —'],
      ['', 'watch the polished brush trail bend the line.'],
      ['Score', 'Closest stone to the button scores, one per stone inside the'],
      ['', "opponent's best. The team that scores gives up the hammer."],
      ['Match', '4 ends, 6 stones each per end. Tied? An extra end decides it.'],
    ];
    lines.forEach(([k, v], i) => {
      text(c, k, 356, 292 + i * 30, 16, '#0fbfae', 'left', 800);
      text(c, v, 452, 292 + i * 30, 16, '#d7e8f2', 'left', 600);
    });
    text(c, 'H help · M mute · R restart match · Esc title', 640, 592, 14, '#8fb4cc', 'center', 600);
  }

  function draw(c, game, mouse, now) {
    if (!iceCanvas) buildIce();
    c.drawImage(iceCanvas, 0, 0);
    drawAurora(c, now);
    // Brush trail under the stones.
    drawTrail(c, game.trail, now);
    // Counting stones get a golden ring so the score is readable at a glance.
    const sc = AC.Physics.scoring(game.stones);
    const counting = new Set(sc.counting.map(s => s.id));
    const sorted = [...game.stones].filter(s => !s.out)
      .sort((a, b) => (AC.Physics.speed(a) > 0) - (AC.Physics.speed(b) > 0));
    for (const s of sorted)
      drawStone(c, s, counting.has(s.id) && game.state !== 'title'
        ? { ring: now * 0.004, ringColor: AC.TEAMS[s.team].color } : {});
    // Ice spray particles.
    for (const p of game.particles) {
      c.globalAlpha = AC.clamp(p.life, 0, 1);
      c.fillStyle = p.color;
      c.beginPath(); c.arc(p.x, p.y, p.r, 0, 6.29); c.fill();
    }
    c.globalAlpha = 1;
    if (game.state === 'aim') drawAim(c, game);
    if (game.broom.visible)
      drawBroom(c, game.broom.x, game.broom.y, game.broom.angle, game.broom.power,
                AC.TEAMS[game.broom.team].color);
    drawScoreboard(c, game);
    drawPips(c, game);
    // Bottom-right hint / sweep meter.
    if (game.state === 'sliding') {
      const human = game.mode === '2p' || game.turn === 0;
      text(c, human ? 'SWEEP! Scrub the mouse in front of the stone — or hold S'
                    : 'Ember is sweeping…',
           640, 770, 16, '#ffe9a8', 'center', 800);
      if (game.sweepPower > 0.03) {
        c.fillStyle = 'rgba(255,255,255,.15)'; roundRect(c, 520, 736, 240, 12, 6); c.fill();
        c.fillStyle = '#7ee8fa'; roundRect(c, 520, 736, 240 * game.sweepPower, 12, 6); c.fill();
        text(c, 'SWEEP', 640, 722, 11, '#9fc6dd', 'center', 800);
      }
    } else if (game.state === 'aim') {
      const team = AC.TEAMS[game.turn];
      text(c, `${team.name} to throw — ${game.stonesLeft[game.turn]} stone${game.stonesLeft[game.turn] === 1 ? '' : 's'} left this end`,
           640, 770, 15, '#c7dcea', 'center', 700);
    } else if (game.state === 'aiThink') {
      text(c, 'Ember skip is reading the house…', 640, 770, 15, '#f0a58c', 'center', 700);
    }
    drawBanner(c, game);
    if (game.state === 'title') drawTitle(c, game, mouse);
    if (game.state === 'endScore') drawEndPanel(c, game);
    if (game.state === 'matchEnd') drawMatchEnd(c, game, mouse);
    if (game.showHelp) drawHelp(c);
    if (AC.Audio.muted) text(c, 'MUTED (M)', 1216, 770, 13, '#8fb4cc', 'right', 700);
  }

  return { draw, drawStone, roundRect, text };
})();
