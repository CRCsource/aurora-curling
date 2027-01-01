'use strict';
(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const P = AC.Physics;
  const statusEl = document.getElementById('status');
  const game = {
    state: 'title', mode: 'ai', showHelp: false, difficulty: 'pro', oppName: 'EMBER', oppShort: 'EMB',
    stones: [], trail: [], particles: [], popups: [], rings: [],
    end: 1, hammer: 0, turn: 1, stonesLeft: [6, 6],
    endScores: [[], []], totals: [0, 0], lastEnd: null, winner: -1,
    aim: { angle: 0, power: AC.DRAW_SPEED, spin: 0.45 },
    active: null, lastStone: null, sweepPower: 0, sweepHold: false,
    broom: { visible: false, x: 0, y: 0, angle: 0, power: 0, team: 0 },
    banner: null, buttons: [], aiTimer: 0, aiShot: null, settleTimer: 0,
    timeScale: 1, thrown: 0, thrownInEnd: 0,
    called: null, houseCam: true, camFollow: true, stars: 0,
    cam: { x: 640, y: 416, zoom: 1 }, excite: 0, slowmoUntil: 0,
    champRound: 0, challenge: null, challengeIndex: 0, challengeResult: null,
    challengeTargetId: null, dailyKey: null, objective: null, tutorial: null,
    stats: { called: 0, calledMade: 0, takeouts: 0, pins: 0, steals: 0, bigEnds: 0, bestPin: null },
    medals: [],
    replay: { frames: [], idx: 0, prevState: null, recordTimer: 0 },
    sheetBefore: null,
    progress: { unlocked: 0, trophies: 0, challengeStars: {}, daily: {} },
  };
  const MEDALS = [
    ['pin', 'PIN DROP', 'Stop within a stone of the button'],
    ['cleanHit', 'CLEAN HIT', 'Take out two opponent stones'],
    ['calledIt', 'CALLED IT', 'Make a called shot'],
    ['bigEnd', 'BIG END', 'Score three or more in an end'],
    ['steal', 'NIGHT STEAL', 'Score without the hammer'],
    ['crown', 'AURORA CROWN', 'Win the match'],
  ];
  AC.MEDALS = MEDALS;
  AC.game = game;
  function loadProgress() {
    try {
      const raw = localStorage.getItem('aurora-cup-v4');
      if (raw) {
        const saved = JSON.parse(raw);
        game.progress = { ...game.progress, ...saved,
          challengeStars: saved.challengeStars || {}, daily: saved.daily || {} };
      }
    } catch (e) { /* storage unavailable */ }
  }
  function saveProgress() {
    try { localStorage.setItem('aurora-cup-v4', JSON.stringify(game.progress)); } catch (e) { /* storage unavailable */ }
  }
  loadProgress();
  AC.progress = game.progress;
  AC.saveProgress = saveProgress;
  function banner(text, ms) { game.banner = { text, until: performance.now() + (ms || 2600) }; }
  function announce(text) { statusEl.textContent = text; }
  AC.banner = banner;
  function popup(text, x, y, color) {
    game.popups.push({ text, x, y, color: color || '#ffd94d', t: performance.now() });
  }
  AC.popup = popup;
  function awardMedal(key) {
    if (game.medals.includes(key)) return;
    game.medals.push(key);
    const m = MEDALS.find(([k]) => k === key);
    popup(`🏅 ${m[1]}`, 640, 214, '#ffd94d');
    AC.Audio.medal();
  }
  function celebrate(x, y, big) {
    game.excite = 1;
    AC.Audio.cheer(big);
    const cols = ['#ffd94d', '#2fe6c8', '#7ee8fa', '#eaf7ff', '#f0643c'];
    const n = big ? 90 : 42;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const v = 130 + Math.random() * 260;
      game.particles.push({ x: x + (Math.random() - 0.5) * 160, y,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        r: 3 + Math.random() * 3.5, life: 1.1 + Math.random() * 0.9,
        color: cols[(Math.random() * cols.length) | 0],
        confetti: true, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 12 });
    }
  }
  AC.celebrate = celebrate;
  function setButtons() {
    if (game.tutorial) {
      const last = game.tutorial.step >= AC.TUTORIAL.length - 1;
      game.buttons = [
        { id: 'tut-next', label: last ? 'START PLAYING ✓' : 'NEXT ▶', x: 950, y: 688, w: 164, h: 44, primary: true },
        { id: 'tut-skip', label: 'SKIP TUTORIAL', x: 950, y: 740, w: 164, h: 36, small: true },
      ];
      return;
    }
    if (game.state === 'title') {
      const startRound = game.progress.unlocked >= 3 ? 0 : game.progress.unlocked;
      const opp = AC.OPPONENTS[startRound];
      game.buttons = [
        { id: 'play-ai', label: '▶  PLAY', sub: 'quick match vs Ember AI · Enter',
          x: 56, y: 704, w: 300, h: 54, primary: true, hero: true },
        { id: 'championship', label: `🏆 CHAMPIONSHIP · R${startRound + 1}`,
          sub: `vs ${opp.name} — ${opp.title}`, x: 368, y: 704, w: 348, h: 54, gold: true },
        { id: 'challenges', label: '🎯 SKILL CHALLENGES', sub: 'four one-stone tests ★★★',
          x: 728, y: 704, w: 246, h: 54 },
        { id: 'daily', label: '📅 DAILY', sub: AC.todayKey(), x: 986, y: 704, w: 238, h: 54 },
        { id: 'play-2p', label: '2 PLAYERS', x: 56, y: 766, w: 180, h: 28, small: true },
        { id: 'tutorial', label: '🎓 TUTORIAL', x: 246, y: 766, w: 180, h: 28, small: true },
      ];
      ['club', 'pro', 'master'].forEach((d, i) => {
        game.buttons.push({ id: 'diff-' + d, small: true,
          label: (game.difficulty === d ? '● ' : '') + AC.DIFFICULTIES[d].label,
          x: 620 + i * 118, y: 766, w: 108, h: 28, primary: game.difficulty === d });
      });
      game.buttons.push({ id: 'help', label: 'HOW TO PLAY (H)', x: 986, y: 766, w: 238, h: 28, small: true });
    }
    else if (game.state === 'challenges') {
      game.buttons = AC.CHALLENGES.map((ch, i) => {
        const stars = game.progress.challengeStars[ch.id] || 0;
        return { id: 'chal-' + i, label: `${i + 1}. ${ch.name}   ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`,
          sub: ch.goal, x: 86, y: 266 + i * 76, w: 460, h: 64, primary: i === 0 };
      });
      game.buttons.push({ id: 'back-title', label: '← BACK TO TITLE', x: 86, y: 570, w: 460, h: 38, small: true });
    }
    else if (game.state === 'matchEnd') {
      const champ = game.mode === 'champ';
      const won = game.winner === 0;
      const main = champ && won && game.champRound < 2
        ? { id: 'next-opp', label: `▶ NEXT: ${AC.OPPONENTS[game.champRound + 1].name}`, primary: true }
        : champ && !won
          ? { id: 'retry-opp', label: '↻ RETRY THIS ROUND', primary: true }
          : { id: 'again', label: champ ? '🏆 PLAY THE CUP AGAIN' : '▶ REMATCH', primary: true };
      game.buttons = [
        { ...main, x: 86, y: 512, w: 300, h: 50 },
        { id: 'title-btn', label: 'TITLE SCREEN', x: 398, y: 512, w: 188, h: 50 },
      ];
    }
    else if (game.state === 'challengeEnd') {
      game.buttons = [{ id: 'chal-retry', label: '↻ RETRY', x: 816, y: 712, w: 176, h: 48, primary: true }];
      if (game.mode === 'challenge' && game.challengeIndex < AC.CHALLENGES.length - 1)
        game.buttons.push({ id: 'chal-next', label: 'NEXT CHALLENGE ▶', x: 1004, y: 712, w: 220, h: 48, gold: true });
      else
        game.buttons.push({ id: 'title-btn', label: 'TITLE SCREEN', x: 1004, y: 712, w: 220, h: 48 });
    }
    else if (game.state === 'aim') {
      game.buttons = ['draw', 'guard', 'takeout', 'freeze'].map((kind, i) => ({
        id: 'call-' + kind, small: true,
        label: `${i + 1} ${kind.toUpperCase()}`,
        x: 430 + i * 108, y: 636, w: 100, h: 30,
        primary: !!(game.called && game.called.kind === kind),
      }));
      game.buttons.push({ id: 'deliver', label: 'DELIVER ▶', sub: 'click / Space / tap',
        x: 1046, y: 700, w: 178, h: 56, primary: true });
    }
    else if (game.state === 'sliding') {
      game.buttons = [{ id: 'sweep-hold', label: '🧹 HOLD TO SWEEP', sub: 'or hold S',
        x: 1046, y: 700, w: 178, h: 56, gold: true }];
    }
    else game.buttons = [];
  }
  AC.setButtons = setButtons;
  function resetCommon() {
    game.trail = []; game.particles = []; game.popups = []; game.rings = [];
    game.stats = { called: 0, calledMade: 0, takeouts: 0, pins: 0, steals: 0, bigEnds: 0, bestPin: null };
    game.medals = []; game.stars = 0; game.replay.frames = [];
    game.cam = { x: 640, y: 416, zoom: 1 };
    game.excite = 0; game.slowmoUntil = 0; game.tutorial = null; game.showHelp = false;
    game.objective = null; game.challengeResult = null; game.lastStone = null;
  }
  function startMatch(mode) {
    game.mode = mode;
    game.challenge = null; game.dailyKey = null;
    if (mode === 'champ') {
      const opp = AC.OPPONENTS[game.champRound];
      game.difficulty = opp.difficulty;
      game.oppName = opp.name;
      game.oppShort = opp.short;
    } else { game.oppName = 'EMBER'; game.oppShort = 'EMB'; }
    game.end = 1; game.hammer = 0;
    game.endScores = [[], []]; game.totals = [0, 0]; game.winner = -1;
    resetCommon();
    startEnd();
    banner(mode === 'champ'
      ? `🏆 Round ${game.champRound + 1} vs ${game.oppName} — Aurora has the hammer 🔨`
      : 'End 1 — Aurora has the hammer 🔨', 3200);
    announce(`Match started. ${game.oppName} to throw first.`);
  }
  function startChampionship(round) {
    game.champRound = AC.clamp(round, 0, 2);
    startMatch('champ');
  }
  function startEnd() {
    game.stones = [];
    game.stonesLeft = [AC.STONES_PER_END, AC.STONES_PER_END];
    game.turn = 1 - game.hammer;
    game.thrownInEnd = 0;
    game.active = null; game.sweepPower = 0; game.broom.visible = false;
    beginTurn();
  }
  function isHumanTurn() { return game.mode === '2p' || game.turn === 0; }
  function beginTurn() {
    if (game.mode !== 'challenge' && game.mode !== 'daily') game.called = null;
    game.aim = { angle: 0, power: AC.DRAW_SPEED, spin: game.turn === 0 ? 0.45 : -0.45 };
    if (isHumanTurn()) {
      game.state = 'aim';
      announce(`${game.turn === 1 ? game.oppName : 'AURORA'} to throw. Aim with the mouse or drag, then deliver.`);
      if (!game.called && game.mode !== 'challenge' && game.mode !== 'daily') {
        const sc = P.scoring(game.stones);
        const oppCounting = sc.team !== -1 && sc.team !== game.turn;
        callShot(oppCounting && game.thrownInEnd >= AC.FGZ_STONES ? 'takeout' : 'draw', true);
      }
    } else {
      game.state = 'aiThink';
      game.aiTimer = 0.9 + Math.random() * 0.7;
      game.aiShot = null;
    }
    setButtons();
  }
  function searchAim(tx, ty, arrive, kind, targetId) {
    let best = null;
    for (const spin of [-0.8, -0.45, 0, 0.45, 0.8]) {
      const baseAngle = Math.atan2(ty - AC.HACK.y, tx - AC.HACK.x);
      const basePower = Math.sqrt(2 * AC.FRICTION * AC.dist(AC.HACK.x, AC.HACK.y, tx, ty) + arrive * arrive);
      for (const da of [-0.03, -0.015, 0, 0.015, 0.03]) for (const dp of [-22, -10, 0, 10, 22]) {
        const angle = baseAngle + da - spin * 0.028;
        const power = AC.clamp(basePower + dp, AC.MIN_SPEED, AC.MAX_SPEED);
        const sim = P.simulate(game.stones, game.turn, angle, power, spin, null);
        let v = -AC.dist(sim.stone.x, sim.stone.y, tx, ty);
        if (sim.stone.out) v -= 220;
        if (kind === 'takeout' && targetId &&
            !sim.stones.find(s => s.id === targetId && !s.out)) v += 260;
        if (game.thrownInEnd < AC.FGZ_STONES &&
            P.fgzRemoved(game.stones, sim.stones, game.turn).length) v -= 400;
        if (!best || v > best.v) best = { v, angle, power, spin };
      }
    }
    return best;
  }
  function callShot(kind, silent) {
    if (game.state !== 'aim') return;
    const sc = P.scoring(game.stones);
    const oppShot = sc.team !== -1 && sc.team !== game.turn ? sc.shot : null;
    let tx, ty, arrive = 0;
    if (kind === 'draw') { tx = AC.HOUSE.x - 12; ty = AC.CY + (oppShot && oppShot.y < AC.CY ? 34 : -34); }
    else if (kind === 'guard') {
      tx = AC.HOUSE.x - 222;
      ty = AC.CY + (sc.shot && sc.shot.team === game.turn ? (sc.shot.y < AC.CY ? -52 : 52) : 0);
    } else if (kind === 'takeout') {
      tx = oppShot ? oppShot.x : AC.HOUSE.x; ty = oppShot ? oppShot.y : AC.CY; arrive = 310;
    } else {
      tx = (oppShot ? oppShot.x : AC.HOUSE.x) - AC.STONE_R * 2 - 3;
      ty = oppShot ? oppShot.y : AC.CY;
    }
    const best = searchAim(tx, ty, arrive, kind, oppShot ? oppShot.id : null);
    game.aim = { angle: best.angle, power: best.power, spin: best.spin };
    game.called = { kind, tx, ty, targetId: oppShot ? oppShot.id : null };
    if (!silent) {
      game.stats.called++;
      AC.Audio.ui();
      banner(`Called: ${kind.toUpperCase()} — fine-tune, then deliver`, 1800);
    }
    setButtons();
  }
  AC.callShot = callShot;
  function placeStone(team, x, y, angle) {
    const s = P.makeStone(team, x, y);
    if (angle !== undefined) s.angle = angle;
    game.stones.push(s);
    return s;
  }
  function startChallenge(index) {
    const ch = AC.CHALLENGES[AC.clamp(index, 0, AC.CHALLENGES.length - 1)];
    game.mode = 'challenge';
    game.challenge = ch;
    game.challengeIndex = AC.CHALLENGES.indexOf(ch);
    game.dailyKey = null;
    game.oppName = 'EMBER'; game.oppShort = 'EMB';
    resetCommon();
    game.stones = [];
    game.end = 4; game.turn = 0;
    game.endScores = [[2, 0, 1], [0, 2, 0]];
    game.totals = [3, 2];
    game.stonesLeft = [ch.stones, 0];
    game.objective = `🎯 ${ch.name} — ${ch.goal}`;
    let tx, ty, arrive = 0;
    if (ch.id === 'draw') {
      game.hammer = 1; game.thrownInEnd = 6;
      const target = placeStone(1, AC.HOUSE.x - 30, AC.CY - 18, 2.2);
      game.challengeTargetId = target.id;
      placeStone(1, AC.HOUSE.x - 232, AC.CY + 54, 0.8);
      placeStone(0, AC.HOUSE.x + 72, AC.CY + 66, 4.0);
      tx = AC.HOUSE.x + 8; ty = AC.CY + 30;
    } else if (ch.id === 'takeout') {
      game.hammer = 0; game.thrownInEnd = 8;
      const target = placeStone(1, AC.HOUSE.x - 14, AC.CY + 10, 1.4);
      game.challengeTargetId = target.id;
      placeStone(1, AC.HOUSE.x + 60, AC.CY - 54, 3.1);
      placeStone(0, AC.HOUSE.x - 240, AC.CY - 46, 5.2);
      tx = target.x; ty = target.y; arrive = 310;
    } else if (ch.id === 'guard') {
      game.hammer = 0; game.thrownInEnd = 2;
      const own = placeStone(0, AC.HOUSE.x - 20, AC.CY - 16, 0.6);
      game.challengeTargetId = own.id;
      placeStone(1, AC.HOUSE.x + 54, AC.CY + 46, 2.7);
      placeStone(1, AC.HOUSE.x - 120, AC.CY + 96, 1.1);
      tx = AC.HOUSE.x - 222; ty = AC.CY - 16;
    } else {
      game.hammer = 1; game.thrownInEnd = 7;
      const target = placeStone(1, AC.HOUSE.x + 6, AC.CY - 8, 3.6);
      game.challengeTargetId = target.id;
      placeStone(0, AC.HOUSE.x - 94, AC.CY + 72, 2.0);
      placeStone(1, AC.HOUSE.x - 248, AC.CY + 50, 0.4);
      tx = target.x - AC.STONE_R * 2 - 3; ty = target.y;
    }
    game.called = { kind: ch.kind, tx, ty, targetId: game.challengeTargetId };
    beginTurn();
    const best = searchAim(tx, ty, arrive, ch.kind, game.challengeTargetId);
    game.aim = { angle: best.angle, power: best.power, spin: best.spin };
    setButtons();
    banner(`🎯 ${ch.name} — one stone, make it count!`, 3000);
    announce(`Skill challenge ${ch.name}. ${ch.goal}`);
  }
  function startDaily(key) {
    const dateKey = key || AC.todayKey();
    const rand = AC.rng(AC.hashSeed('aurora-daily-' + dateKey));
    const jit = (n) => (rand() - 0.5) * 2 * n;
    game.mode = 'daily';
    game.challenge = null;
    game.dailyKey = dateKey;
    game.oppName = 'EMBER'; game.oppShort = 'EMB';
    resetCommon();
    game.stones = [];
    game.end = 4; game.turn = 0; game.hammer = 0;
    game.endScores = [[1, 0, 2], [0, 2, 0]];
    game.totals = [3, 2];
    game.stonesLeft = [3, 0];
    game.thrownInEnd = 5;
    game.objective = `📅 DAILY ${dateKey} — 3 stones vs Ember's preset house. Score 3+ counting for ★★★.`;
    const shot = placeStone(1, AC.HOUSE.x + jit(46), AC.CY + jit(52), rand() * 6.28);
    game.challengeTargetId = shot.id;
    placeStone(1, AC.HOUSE.x - 74 + jit(24), AC.CY + (rand() < 0.5 ? -88 : 88) + jit(18), rand() * 6.28);
    placeStone(1, AC.HOUSE.x - 228 + jit(26), AC.CY + jit(58), rand() * 6.28);
    placeStone(0, AC.HOUSE.x + 84 + jit(20), AC.CY + (rand() < 0.5 ? -70 : 70) + jit(16), rand() * 6.28);
    game.called = null;
    beginTurn();
    banner(`📅 Daily Challenge ${dateKey} — 3 stones, hammer yours 🔨`, 3200);
    announce(`Daily challenge for ${dateKey}. Three stones to outscore the preset house.`);
  }
  function finishChallenge() {
    const s = game.lastStone;
    const sc = P.scoring(game.stones);
    let stars = 0, detail = '';
    if (game.mode === 'daily') {
      const points = sc.team === 0 ? sc.points : 0;
      stars = points >= 3 ? 3 : points === 2 ? 2 : points === 1 ? 1 : 0;
      detail = points > 0
        ? `Aurora counts ${points} on the ${game.dailyKey} sheet. Best today: ★${Math.max(stars, game.progress.daily[game.dailyKey] || 0)}`
        : `Ember holds the ${game.dailyKey} sheet. Sweep harder and retry!`;
      game.totals = [3 + points, 2 + (sc.team === 1 ? sc.points : 0)];
      game.endScores[0][3] = points;
      game.endScores[1][3] = sc.team === 1 ? sc.points : 0;
      game.progress.daily[game.dailyKey] = Math.max(stars, game.progress.daily[game.dailyKey] || 0);
    } else {
      const ch = game.challenge;
      const target = game.stones.find(t => t.id === game.challengeTargetId);
      if (ch.id === 'draw') {
        const d = s && !s.out ? AC.dist(s.x, s.y, AC.HOUSE.x, AC.HOUSE.y) : Infinity;
        stars = d <= 30 ? 3 : d <= 62 ? 2 : d <= AC.HOUSE.r ? 1 : 0;
        detail = s && !s.out ? `Finished ${AC.metres(d)}m from the button.` : 'Through the house — ease off the weight.';
      } else if (ch.id === 'takeout') {
        const removed = !target || target.out ||
          AC.dist(target.x, target.y, AC.HOUSE.x, AC.HOUSE.y) > AC.HOUSE.r + AC.STONE_R;
        const shooterIn = !!(s && !s.out && AC.dist(s.x, s.y, AC.HOUSE.x, AC.HOUSE.y) <= AC.HOUSE.r + AC.STONE_R);
        stars = removed && shooterIn ? 3 : removed ? 2 : (shooterIn && sc.team === 0 ? 1 : 0);
        detail = removed ? (shooterIn ? 'Shot stone gone, shooter stays — textbook!' : 'Removed it, but the shooter rolled out.')
          : 'Ember still sits in the house. More weight, thinner line.';
      } else if (ch.id === 'guard') {
        const inZone = !!(s && AC.inFreeGuardZone(s));
        const centred = !!(s && Math.abs(s.y - (AC.CY - 16)) <= 36 && s.x > AC.HOG_FAR + 24 && s.x < AC.HOUSE.x - 186);
        stars = inZone && centred ? 3 : inZone ? 2 : (s && !s.out && s.x > AC.HOG_FAR && s.x < AC.HOUSE.x ? 1 : 0);
        detail = stars === 3 ? 'Centre guard parked — your shot stone is shielded.'
          : inZone ? 'Guard is up, a touch off the centre line.' : 'That is not guarding anything. Guard weight!';
      } else {
        const gap = s && target && !s.out ? AC.dist(s.x, s.y, target.x, target.y) - AC.STONE_R * 2 : Infinity;
        stars = gap <= 9 ? 3 : gap <= 32 ? 2 : gap <= 72 ? 1 : 0;
        detail = gap === Infinity ? 'No freeze there — draw weight, dead line.'
          : `Gap to the shot stone: ${AC.metres(Math.max(0, gap))}m.`;
      }
      game.progress.challengeStars[ch.id] = Math.max(stars, game.progress.challengeStars[ch.id] || 0);
      if (stars > 0) {
        game.totals[0] += stars;
        game.endScores[0][3] = stars;
      }
    }
    saveProgress();
    game.stars = stars;
    game.challengeResult = {
      stars,
      title: stars === 3 ? '★★★ PERFECT SHOT!' : stars === 2 ? '★★ GREAT STONE!'
        : stars === 1 ? '★ ON THE BOARD' : 'NO STARS — RUN IT BACK',
      detail,
    };
    game.state = 'challengeEnd';
    game.objective = null;
    if (stars >= 2) celebrate(AC.HOUSE.x, AC.CY - 60, stars === 3);
    else if (stars === 1) { game.excite = 0.7; AC.Audio.score(1); }
    else AC.Audio.blank();
    announce(`${game.challengeResult.title} ${detail}`);
    setButtons();
  }
  AC.startChallenge = startChallenge;
  AC.startDaily = startDaily;
  AC.startChampionship = startChampionship;
  function deliver(angle, power, spin) {
    const s = P.makeStone(game.turn, AC.HACK.x, AC.HACK.y);
    s.vx = Math.cos(angle) * power; s.vy = Math.sin(angle) * power;
    s.spin = spin; s.deliveredBy = game.turn;
    game.sheetBefore = P.snapshot(game.stones);
    game.stones.push(s);
    game.active = s;
    game.lastStone = s;
    game.stonesLeft[game.turn]--;
    game.thrown++;
    game.thrownInEnd++;
    game.replay.frames = [];
    game.replay.recordTimer = 0;
    game.state = 'sliding';
    game.sweepPower = 0;
    game.trail.push({ x: s.x, y: s.y, t: performance.now(), power: 0, brk: true });
    spray(s.x - Math.cos(angle) * 18, s.y - Math.sin(angle) * 18, 22, '#eaf7ff', 130);
    game.rings.push({ x: s.x, y: s.y, t: performance.now(), color: AC.TEAMS[game.turn].color });
    AC.Audio.unlock(); AC.Audio.release();
    setButtons();
  }
  AC.deliver = deliver;
  function spray(x, y, n, color, spread) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, v = 30 + Math.random() * (spread || 120);
      game.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 26,
        r: 1 + Math.random() * 2.6, life: 0.5 + Math.random() * 0.6, color: color || '#eaf7ff' });
    }
  }
  AC.spray = spray;
  function finishStone() {
    const s = game.active;
    game.active = null; game.broom.visible = false; game.sweepPower = 0;
    AC.Audio.setRumble(0, false);
    const removed = s && game.thrownInEnd <= AC.FGZ_STONES && game.sheetBefore
      ? P.fgzRemoved(game.sheetBefore, game.stones, s.team) : [];
    if (removed.length) {
      game.stones = game.sheetBefore;
      game.lastStone = null;
      banner('FGZ violation — guard restored, shooter removed', 3000);
      popup('FREE GUARD ZONE', AC.HOUSE.x - 250, AC.CY - 120, '#ff9a7a');
      AC.Audio.fgzWarn();
      game.state = 'settle';
      game.settleTimer = 1.0;
      setButtons();
      return;
    }
    if (s && !s.out && !s.touched && s.x + AC.STONE_R < AC.HOG_FAR) {
      s.out = true;
      banner('Short of the hog line — stone removed', 2400);
      spray(s.x, s.y, 16, '#ffd94d', 90);
    } else if (s && s.out) {
      banner('Through the house and out the back', 2000);
    } else if (s) {
      const sc = P.scoring(game.stones);
      if (sc.shot === s) banner(`${s.team === 1 ? game.oppName : 'AURORA'} sits shot stone 🎯`, 2200);
    }
    if (s) judgeDelivery(s);
    game.state = 'settle';
    game.settleTimer = 0.85;
    setButtons();
  }
  function judgeDelivery(s) {
    const before = game.sheetBefore || [];
    const tookOut = before.filter(b => b.team !== s.team && !b.out &&
      AC.dist(b.x, b.y, AC.HOUSE.x, AC.HOUSE.y) <= AC.HOUSE.r + AC.STONE_R &&
      (game.stones.find(t => t.id === b.id) || { out: true }).out);
    if (s.team === 0 && tookOut.length) {
      game.stats.takeouts += tookOut.length;
      popup(tookOut.length > 1 ? 'DOUBLE TAKEOUT!' : 'TAKEOUT!', s.x, s.y - 48, '#7ee8fa');
      game.excite = Math.max(game.excite, 0.8);
      if (game.stats.takeouts >= 2) awardMedal('cleanHit');
    }
    if (s.team === 0 && !s.out) {
      const d = AC.dist(s.x, s.y, AC.HOUSE.x, AC.HOUSE.y);
      if (game.stats.bestPin === null || d < game.stats.bestPin) game.stats.bestPin = d;
      if (d <= AC.STONE_R * 1.6) {
        game.stats.pins++;
        popup('PIN DROP! 🎯', s.x, s.y - 50, '#ffd94d');
        awardMedal('pin');
      }
    }
    const call = game.called;
    if (!call || s.team !== game.turn) return;
    let made = false;
    if (call.kind === 'draw') made = !s.out &&
      AC.dist(s.x, s.y, AC.HOUSE.x, AC.HOUSE.y) <= AC.HOUSE.r * 0.72;
    else if (call.kind === 'guard') made = AC.inFreeGuardZone(s);
    else if (call.kind === 'takeout') made = tookOut.length > 0 ||
      (call.targetId && (game.stones.find(t => t.id === call.targetId) || { out: true }).out);
    else if (call.kind === 'freeze') {
      const target = game.stones.find(t => t.id === call.targetId);
      made = !s.out && (target
        ? AC.dist(s.x, s.y, target.x, target.y) <= AC.STONE_R * 2 + 14
        : AC.dist(s.x, s.y, call.tx, call.ty) <= 46);
    }
    if (made) {
      game.stats.calledMade++;
      popup(`✓ ${call.kind.toUpperCase()} CALLED AND MADE`, s.x, s.y - 74, '#8ff5d2');
      AC.Audio.calledMade();
      if (s.team === 0) awardMedal('calledIt');
    }
  }
  function nextTurnOrEnd() {
    if (game.mode === 'challenge' || game.mode === 'daily') {
      if (game.stonesLeft[0] > 0) { game.turn = 0; beginTurn(); return; }
      finishChallenge();
      return;
    }
    if (game.stonesLeft[0] <= 0 && game.stonesLeft[1] <= 0) { scoreEnd(); return; }
    game.turn = 1 - game.turn;
    if (game.stonesLeft[game.turn] <= 0) game.turn = 1 - game.turn;
    beginTurn();
  }
  function scoreEnd() {
    const sc = P.scoring(game.stones);
    const endNo = game.end;
    game.endScores[0][endNo - 1] = sc.team === 0 ? sc.points : 0;
    game.endScores[1][endNo - 1] = sc.team === 1 ? sc.points : 0;
    game.totals[0] += game.endScores[0][endNo - 1];
    game.totals[1] += game.endScores[1][endNo - 1];
    const steal = sc.team !== -1 && sc.team !== game.hammer;
    game.lastEnd = { end: endNo, team: sc.team, points: sc.points, extra: endNo > AC.ENDS, steal };
    if (steal && sc.team === 0) { game.stats.steals++; awardMedal('steal'); }
    if (sc.team === 0 && sc.points >= 3) { game.stats.bigEnds++; awardMedal('bigEnd'); }
    if (sc.team !== -1) game.hammer = 1 - sc.team;
    const matchOver = endNo >= AC.ENDS && game.totals[0] !== game.totals[1];
    if (sc.team === -1) AC.Audio.blank(); else AC.Audio.score(sc.points);
    if (sc.counting.length) for (const s of sc.counting) spray(s.x, s.y, 18, '#ffd94d', 100);
    if (sc.team === 0 && (sc.points >= 2 || steal)) celebrate(AC.HOUSE.x, AC.CY - 70, sc.points >= 3);
    else if (sc.team !== -1) game.excite = Math.max(game.excite, 0.55);
    announce(sc.team === -1 ? `End ${endNo} blank.`
      : `${sc.team === 1 ? game.oppName : 'AURORA'} scores ${sc.points} in end ${endNo}.`);
    if (matchOver) {
      game.winner = game.totals[0] > game.totals[1] ? 0 : 1;
      if (game.winner === 0) awardMedal('crown');
      game.stars = game.winner === 0
        ? 1 + (game.totals[0] - game.totals[1] >= 3 ? 1 : 0) + (game.medals.length >= 3 ? 1 : 0)
        : 0;
      if (game.mode === 'champ' && game.winner === 0) {
        if (game.champRound >= 2) {
          game.progress.trophies = (game.progress.trophies || 0) + 1;
          game.progress.unlocked = 3;
        } else {
          game.progress.unlocked = Math.max(game.progress.unlocked, game.champRound + 1);
        }
        saveProgress();
      }
      game.state = 'matchEnd';
      AC.Audio.win();
      if (game.winner === 0) celebrate(640, 300, true);
      setButtons();
    } else {
      game.state = 'endScore';
      setButtons();
    }
  }
  function continueAfterEnd() {
    game.end++;
    game.trail = game.trail.slice(-40);
    startEnd();
    banner(game.end > AC.ENDS
      ? `Extra end — ${game.hammer === 1 ? game.oppName : 'AURORA'} has the hammer 🔨`
      : `End ${game.end} — ${game.hammer === 1 ? game.oppName : 'AURORA'} has the hammer 🔨`, 3000);
  }
  AC.continueAfterEnd = continueAfterEnd;
  AC.startMatch = startMatch;
  function updateSweep(dt, input) {
    const s = game.active;
    game.sweepPower = Math.max(0, game.sweepPower - dt * 1.7);
    if (!s || P.speed(s) <= 0) { game.broom.visible = false; return null; }
    const v = P.speed(s), ux = s.vx / v, uy = s.vy / v;
    let broomX = null, broomY = null, power = 0;
    if (isHumanTurn()) {
      if (input.keys.has('s')) {
        const t = performance.now() * 0.02;
        broomX = s.x + ux * 54 + -uy * Math.sin(t) * 32;
        broomY = s.y + uy * 54 + ux * Math.sin(t) * 32;
        power = 0.94;
      } else if (input.mouse.down || input.mouseSpeed > 260) {
        const near = AC.dist(input.mouse.x, input.mouse.y, s.x, s.y) < 260;
        if (near && input.mouseSpeed > 130) {
          broomX = input.mouse.x; broomY = input.mouse.y;
          power = AC.clamp((input.mouseSpeed - 130) / 900, 0.15, 1);
        }
      }
    } else if (game.aiShot && game.aiShot.sweep === 'late' && v < AC.DRAW_SPEED * 0.5 && s.x > AC.HOG_NEAR && s.x < AC.HOUSE.x - 170) {
      const t = performance.now() * 0.02;
      broomX = s.x + ux * 54 + -uy * Math.sin(t) * 32;
      broomY = s.y + uy * 54 + ux * Math.sin(t) * 32;
      power = 0.86;
    }
    if (broomX === null) { game.broom.visible = false; return null; }
    game.sweepPower = Math.max(game.sweepPower, power);
    game.broom = { visible: true, x: broomX, y: broomY,
      angle: Math.atan2(uy, ux), power: game.sweepPower, team: game.turn };
    const last = game.trail[game.trail.length - 1];
    if (!last || AC.dist(last.x, last.y, broomX, broomY) > 7)
      game.trail.push({ x: broomX, y: broomY, t: performance.now(), power: game.sweepPower });
    if (game.trail.length > 900) game.trail.splice(0, game.trail.length - 900);
    if (Math.random() < 0.6) spray(broomX + ux * 18, broomY + uy * 18, 2, '#dff4ff', 65);
    if (Math.random() < 0.3) AC.Audio.sweepTick();
    return { active: true, stone: s, x: broomX, y: broomY, power: game.sweepPower };
  }
  function recordFrame() {
    const r = game.replay;
    if (r.frames.length > 420) return;
    r.frames.push({
      stones: game.stones.map(s => ({ team: s.team, x: s.x, y: s.y, vx: 0, vy: 0, angle: s.angle, out: s.out, id: s.id })),
      broom: { ...game.broom },
      trail: game.trail.slice(-80),
    });
  }
  function startReplay() {
    const r = game.replay;
    if (r.frames.length < 8 || ['sliding', 'aiThink', 'title', 'replay', 'challenges'].includes(game.state)) return;
    r.prevState = game.state;
    r.idx = 0;
    game.state = 'replay';
    game.buttons = [];
    AC.Audio.replay();
  }
  function exitReplay() {
    if (game.state !== 'replay') return;
    game.state = game.replay.prevState || 'aim';
    setButtons();
  }
  AC.startReplay = startReplay;
  AC.exitReplay = exitReplay;
  function updateCamera(rawDt) {
    let tx = 640, ty = 416, tz = 1;
    if (game.camFollow !== false && ['sliding', 'settle', 'replay'].includes(game.state)) {
      const focus = game.active && !game.active.out ? game.active
        : game.stones.filter(s => !s.out).sort((a, b) => P.speed(b) - P.speed(a))[0];
      if (focus && focus.x > 400) {
        tz = AC.clamp(1 + (focus.x - 400) / 620 * 0.24, 1, 1.24);
        tx = AC.clamp(focus.x + 150, 640 / tz, 1280 - 640 / tz);
        ty = AC.clamp(416 + (focus.y - AC.CY) * 0.25, 416 / tz, 800 - 416 / tz);
      }
    }
    const k = 1 - Math.exp(-rawDt * 3.4);
    game.cam.x += (tx - game.cam.x) * k;
    game.cam.y += (ty - game.cam.y) * k;
    game.cam.zoom += (tz - game.cam.zoom) * k;
  }
  let lastT = performance.now(), accumulator = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const rawDt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    const input = AC.Input.state;
    input.mouseSpeed *= Math.pow(0.0018, rawDt);
    if (game.sweepHold && !input.mouse.down) {
      input.keys.delete('s');
      game.sweepHold = false;
    }
    game.excite = Math.max(0, game.excite - rawDt * 0.5);
    updateCamera(rawDt);
    const slowmo = now < game.slowmoUntil ? 0.3 : 1;
    let dt = rawDt * game.timeScale * slowmo;
    if (game.state === 'replay') {
      game.replay.idx += dt * 18;
      if (game.replay.idx >= game.replay.frames.length) exitReplay();
    }
    if (game.state === 'aiThink') {
      game.aiTimer -= dt;
      if (!game.aiShot) game.aiShot = AC.AI.chooseShot(game);
      if (game.aiTimer <= 0) {
        banner(`${game.oppName}: ${game.aiShot.call}`, 2100);
        deliver(game.aiShot.angle, game.aiShot.power, game.aiShot.spin);
      }
    }
    if (['sliding', 'settle', 'title', 'endScore', 'matchEnd', 'challengeEnd', 'challenges'].includes(game.state)) {
      accumulator += dt;
      const stepDt = 1 / 120;
      let sweep = game.state === 'sliding' ? updateSweep(dt, input) : null;
      let guard = 0;
      while (accumulator >= stepDt && guard++ < 2400) {
        accumulator -= stepDt;
        P.step(game.stones, stepDt, sweep, (strength, x, y) => {
          AC.Audio.clack(strength);
          spray(x, y, Math.round(6 + strength * 24), '#ffffff', 80 + strength * 170);
          game.rings.push({ x, y, t: performance.now(), color: strength > 0.45 ? '#ffd94d' : '#7ee8fa' });
          if (game.rings.length > 24) game.rings.shift();
          if (strength > 0.34 && game.state === 'sliding' && game.timeScale <= 2) {
            game.slowmoUntil = performance.now() + 520;
            game.excite = Math.max(game.excite, 0.45 + strength * 0.5);
          }
          if (strength > 0.22 && game.timeScale <= 2) {
            game.shakeUntil = performance.now() + 260;
            game.shakeAmp = 2 + strength * 6;
          }
        });
      }
      if (guard >= 2400) accumulator = 0;
      const fastest = Math.max(0, ...game.stones.filter(s => !s.out).map(s => P.speed(s)));
      AC.Audio.setRumble(game.state === 'sliding' ? fastest : 0, game.sweepPower > 0.1);
      if (game.state === 'sliding') {
        game.replay.recordTimer -= dt;
        if (game.replay.recordTimer <= 0) { game.replay.recordTimer = 0.055; recordFrame(); }
      }
      if (game.state === 'sliding' && fastest <= 0) finishStone();
      if (game.state === 'settle') {
        game.settleTimer -= dt;
        if (game.settleTimer <= 0) nextTurnOrEnd();
      }
    }
    for (const p of game.particles) {
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vy += (p.confetti ? 210 : 130) * dt;
      if (p.confetti) { p.vx *= Math.pow(0.4, dt); p.rot += (p.vr || 0) * dt; }
      p.life -= dt * (p.confetti ? 0.75 : 1.4);
    }
    game.particles = game.particles.filter(p => p.life > 0);
    game.rings = game.rings.filter(r => now - r.t < 700);
    const cutoff = now - 10000;
    while (game.trail.length && game.trail[0].t < cutoff) game.trail.shift();
    game.popups = game.popups.filter(p => now - p.t < 2400);
    AC.Render.draw(ctx, game, input.mouse, now);
  }
  function goTitle() {
    game.tutorial = null;
    game.mode = 'ai';
    game.oppName = 'EMBER'; game.oppShort = 'EMB';
    game.objective = null;
    game.challenge = null;
    game.state = 'title';
    AC.Shots.stageTitle(game);
    setButtons();
  }
  AC.goTitle = goTitle;
  AC.Input.init(canvas, game, {
    onButton(id) {
      AC.Audio.unlock(); AC.Audio.ui();
      if (id === 'championship') startChampionship(game.progress.unlocked >= 3 ? 0 : game.progress.unlocked);
      else if (id === 'play-ai') startMatch('ai');
      else if (id === 'play-2p') startMatch('2p');
      else if (id === 'challenges') { game.state = 'challenges'; setButtons(); }
      else if (id === 'daily') startDaily();
      else if (id === 'tutorial') {
        game.state = 'title';
        AC.Shots.stageTitle(game);
        game.tutorial = { step: 0 };
        setButtons();
      }
      else if (id === 'tut-next') {
        if (game.tutorial && game.tutorial.step < AC.TUTORIAL.length - 1) game.tutorial.step++;
        else game.tutorial = null;
        setButtons();
      }
      else if (id === 'tut-skip') { game.tutorial = null; setButtons(); }
      else if (id === 'help') game.showHelp = !game.showHelp;
      else if (id === 'back-title' || id === 'title-btn') goTitle();
      else if (id === 'again') {
        if (game.mode === 'champ') startChampionship(0);
        else startMatch(game.mode === '2p' ? '2p' : 'ai');
      }
      else if (id === 'next-opp') startChampionship(game.champRound + 1);
      else if (id === 'retry-opp') startChampionship(game.champRound);
      else if (id.startsWith('chal-') && id !== 'chal-retry' && id !== 'chal-next')
        startChallenge(Number(id.slice(5)));
      else if (id === 'chal-retry') {
        if (game.mode === 'daily') startDaily(game.dailyKey);
        else startChallenge(game.challengeIndex);
      }
      else if (id === 'chal-next') startChallenge(game.challengeIndex + 1);
      else if (id === 'deliver') { if (game.state === 'aim') deliver(game.aim.angle, game.aim.power, game.aim.spin); }
      else if (id === 'sweep-hold') { AC.Input.state.keys.add('s'); game.sweepHold = true; }
      else if (id.startsWith('diff-')) { game.difficulty = id.slice(5); setButtons(); }
      else if (id.startsWith('call-')) callShot(id.slice(5));
    },
    onCall(kind) { callShot(kind); },
    onReplay() { startReplay(); },
    onReplayExit() { exitReplay(); },
    onDeliver() { if (game.state === 'aim') deliver(game.aim.angle, game.aim.power, game.aim.spin); },
    onContinue() { if (game.state === 'endScore') continueAfterEnd(); },
    onRestart() {
      if (game.state === 'title' || game.state === 'challenges') return;
      if (game.mode === 'challenge') startChallenge(game.challengeIndex);
      else if (game.mode === 'daily') startDaily(game.dailyKey);
      else if (game.mode === 'champ') startChampionship(game.champRound);
      else startMatch(game.mode);
    },
    onTitle() { goTitle(); },
  });
  AC.Shots.stageTitle(game);
  setButtons();
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot) AC.Shots.stage(game, shot, { startMatch, startChampionship, startChallenge, deliver, banner, setButtons });
  requestAnimationFrame(frame);
  window.__game = game;
  window.__AC = AC;
})();
