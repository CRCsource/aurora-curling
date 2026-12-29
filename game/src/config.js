// Aurora Curling — shared constants: sheet geometry, teams, physics tuning,
// Free Guard Zone, difficulty tiers, called shots, and medals.
'use strict';
const AC = {};
AC.W = 1280; AC.H = 800;
// Sheet (top-down, hack on the left, house on the right).
AC.SHEET = { x: 52, y: 172, w: 1176, h: 488 };
AC.CY = AC.SHEET.y + AC.SHEET.h / 2;          // centre line y = 416
AC.HACK = { x: 152, y: AC.CY };
AC.HOUSE = { x: 1034, y: AC.CY, r: 148 };     // button + outer ring (12-ft ≈ 1.83m)
AC.HOG_FAR = 806;                              // far hog line x
AC.HOG_NEAR = 302;
AC.BACK = AC.HOUSE.x + AC.HOUSE.r;             // back line x
AC.STONE_R = 16.5;
AC.ENDS = 4;                                   // ends per match (extra end if tied)
AC.STONES_PER_END = 6;                         // per team
AC.FGZ_ROCKS = 4;                              // 4-rock Free Guard Zone rule
AC.PX_PER_METER = 80;                          // ~148px house radius -> 1.85m (~6ft)
AC.FRICTION = 104;                             // px/s^2 ice deceleration
AC.SWEEP_FRICTION = 0.87;                      // friction multiplier while sweeping
AC.SWEEP_CURL = 0.32;                          // curl multiplier while sweeping
AC.CURL = 30;                                  // peak lateral accel at full spin
AC.RESTITUTION = 0.93;
AC.MIN_SPEED = 235; AC.MAX_SPEED = 655;        // delivery speed range (power meter)
// Speed that just reaches the button with no sweeping: sqrt(2*a*d).
AC.DRAW_SPEED = Math.sqrt(2 * AC.FRICTION * (AC.HOUSE.x - AC.HACK.x));
AC.TEAMS = [
  { id: 0, name: 'AURORA', short: 'AUR', color: '#12d6be', light: '#82ffea', dark: '#066d64', glow: 'rgba(18,214,190,.62)' },
  { id: 1, name: 'EMBER',  short: 'EMB', color: '#f2623a', light: '#ffb088', dark: '#9c3217', glow: 'rgba(242,98,58,.62)' },
];
AC.DIFFICULTIES = {
  club:   { id: 'club',   label: 'CLUB',   angleErr: 0.015,  powerErr: 28,  spinErr: 0.16,  sweepChance: 0.35, searchStride: 2 },
  pro:    { id: 'pro',    label: 'PRO',    angleErr: 0.008,  powerErr: 16,  spinErr: 0.09,  sweepChance: 0.78, searchStride: 1 },
  master: { id: 'master', label: 'MASTER', angleErr: 0.0038, powerErr: 7.5, spinErr: 0.045, sweepChance: 0.96, searchStride: 1 },
};
AC.CALLS = [
  { id: 'draw',    key: '1', label: 'DRAW',    color: '#22e3c8', hint: 'Rest inside the 4-ft ring' },
  { id: 'guard',   key: '2', label: 'GUARD',   color: '#ffd94d', hint: 'Stop in the Free Guard Zone' },
  { id: 'takeout', key: '3', label: 'TAKEOUT', color: '#ff7852', hint: 'Remove an opponent house stone' },
  { id: 'freeze',  key: '4', label: 'FREEZE',  color: '#b794ff', hint: 'Tuck tight against an opponent stone' },
];
AC.MEDALS = [
  { id: 'button_pin',   name: 'PIN DROP',    icon: '◎', desc: 'Land a stone within 0.25m of the button' },
  { id: 'cold_takeout', name: 'CLEAN HIT',   icon: '✦', desc: 'Remove an opponent house stone' },
  { id: 'called_it',    name: 'CALLED IT',   icon: '✓', desc: 'Nail a skip-called tactical shot' },
  { id: 'big_end',      name: 'BIG END',     icon: '★', desc: 'Score 3 or more points in a single end' },
  { id: 'steal',        name: 'NIGHT STEAL', icon: '⚡', desc: 'Score an end without the hammer' },
  { id: 'champion',     name: 'AURORA CROWN',icon: '♛', desc: 'Win a match on the night sheet' },
];
AC.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
AC.lerp = (a, b, t) => a + (b - a) * t;
AC.dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
