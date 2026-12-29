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
