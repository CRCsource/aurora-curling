// Aurora Curling — shared constants: sheet geometry, teams, physics tuning.
'use strict';
const AC = {};
AC.W = 1280; AC.H = 800;
// Sheet (top-down, hack on the left, house on the right).
AC.SHEET = { x: 52, y: 172, w: 1176, h: 488 };
AC.CY = AC.SHEET.y + AC.SHEET.h / 2;          // centre line y = 416
AC.HACK = { x: 152, y: AC.CY };
AC.HOUSE = { x: 1034, y: AC.CY, r: 148 };     // button + outer ring
AC.HOG_FAR = 806;                              // far hog line x
AC.HOG_NEAR = 302;
AC.BACK = AC.HOUSE.x + AC.HOUSE.r;             // back line x
AC.STONE_R = 16.5;
AC.ENDS = 4;                                   // ends per match (extra end if tied)
AC.STONES_PER_END = 6;                         // per team
AC.FGZ_STONES = 4;                             // free-guard-zone protected deliveries
AC.FRICTION = 104;                             // px/s^2 ice deceleration
AC.SWEEP_FRICTION = 0.87;                      // friction multiplier while sweeping
AC.SWEEP_CURL = 0.32;                          // curl multiplier while sweeping
AC.CURL = 30;                                  // peak lateral accel at full spin
AC.RESTITUTION = 0.93;
AC.MIN_SPEED = 235; AC.MAX_SPEED = 655;        // delivery speed range (power meter)
// Speed that just reaches the button with no sweeping: sqrt(2*a*d).
AC.DRAW_SPEED = Math.sqrt(2 * AC.FRICTION * (AC.HOUSE.x - AC.HACK.x));
AC.TEAMS = [
  { id: 0, name: 'AURORA', short: 'AUR', color: '#0fbfae', dark: '#07776d', glow: 'rgba(15,191,174,.55)' },
  { id: 1, name: 'EMBER',  short: 'EMB', color: '#f0643c', dark: '#a53d1f', glow: 'rgba(240,100,60,.55)' },
];
AC.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
AC.lerp = (a, b, t) => a + (b - a) * t;
AC.dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
// Ember skip difficulty tiers: search density, delivery error, sweep appetite.
AC.DIFFICULTIES = {
  club:   { label: 'CLUB',   errAngle: 0.020, errPower: 42, errSpin: 0.26,
            angles: [-0.03, 0, 0.03], powers: [-20, 0, 20], spins: [-0.6, 0, 0.6],
            sweepChance: 0.35 },
  pro:    { label: 'PRO',    errAngle: 0.0095, errPower: 20, errSpin: 0.12,
            angles: [-0.035, -0.017, 0, 0.017, 0.035], powers: [-26, -12, 0, 12, 26],
            spins: [-0.85, -0.45, 0, 0.45, 0.85], sweepChance: 0.75 },
  master: { label: 'MASTER', errAngle: 0.0045, errPower: 10, errSpin: 0.06,
            angles: [-0.04, -0.024, -0.012, 0, 0.012, 0.024, 0.04],
            powers: [-30, -18, -8, 0, 8, 18, 30],
            spins: [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9], sweepChance: 0.95 },
};
// A guard sits between the far hog line and the house, not touching the rings.
AC.inFreeGuardZone = (s) => !s.out && s.x > AC.HOG_FAR && s.x < AC.HOUSE.x &&
  AC.dist(s.x, s.y, AC.HOUSE.x, AC.HOUSE.y) > AC.HOUSE.r + AC.STONE_R;
// Metres from the button (the 12-foot house is 3.66 m across).
AC.metres = (px) => (px / (AC.HOUSE.r * 2 / 3.66)).toFixed(2);
AC.OPPONENTS = [
  { name: 'FROST CLUB', short: 'FRO', difficulty: 'club', title: 'Quarter-final · the local club skip' },
  { name: 'EMBER PROS', short: 'EMB', difficulty: 'pro', title: 'Semi-final · tour regulars' },
  { name: 'AURORA MASTERS', short: 'MST', difficulty: 'master', title: 'The final · reigning champions' },
];
AC.CHALLENGES = [
  { id: 'draw', name: 'DRAW TO THE BUTTON', kind: 'draw', stones: 1,
    goal: 'Draw inside Ember\'s shot stone — closest to the button wins 3 stars.' },
  { id: 'takeout', name: 'TAKEOUT ARTIST', kind: 'takeout', stones: 1,
    goal: 'Remove Ember\'s shot stone from the house and stay in for 3 stars.' },
  { id: 'guard', name: 'GUARD THE HOUSE', kind: 'guard', stones: 1,
    goal: 'Park a centre guard in the free guard zone to shield your shot stone.' },
  { id: 'freeze', name: 'FREEZE FRAME', kind: 'freeze', stones: 1,
    goal: 'Freeze tight against the front of Ember\'s shot stone — touching is 3 stars.' },
];
AC.hashSeed = (str) => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
};
AC.rng = (seed) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
AC.todayKey = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
AC.TUTORIAL = [
  { title: 'THE HOUSE', spot: [1034, 416, 168], lines: ['Stones closest to the button score. The gold-ringed stones are counting right now.', 'The hammer team throws last — a big advantage, so it passes to whoever did not score.'] },
  { title: 'AIM & CALL THE SHOT', spot: [700, 416, 120], lines: ['Move the mouse or drag a finger: the dotted line previews the real physics, curl included.', 'Keys 1-4 call draw / guard / takeout / freeze and preset the aim. Fine-tune, then deliver.'] },
  { title: 'POWER & CURL', spot: [152, 416, 74], lines: ['Wheel, arrow keys or drag distance set power — the white tick is draw weight to the button.', 'A / D sets curl. Spin breaks late as the stone slows, so aim wide of the target.'] },
  { title: 'SWEEP TO BEND THE LINE', spot: [900, 470, 110], lines: ['While your stone slides, scrub in front of it (or hold S). Sweeping cuts friction and', 'straightens the curl — watch the glowing brush trail carry the stone further.'] },
  { title: 'GUARDS, FGZ & WINNING', spot: [846, 416, 96], lines: ['Guards shield the house. In the first 4 stones, gold-zone guards cannot be removed (FGZ).', 'Four ends, six stones each. Win the Championship ladder, challenges and the Daily sheet!'] },
];
