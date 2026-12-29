// Aurora Curling — keyboard & mouse: mouse aims, wheel/arrows set power,
// A/D sets curl, 1-4 picks skip call, click/Space delivers, scrubbing the mouse
// (or holding S) sweeps. Z house cam, P replay, H help, M mute, R restart, Esc.
'use strict';
AC.Input = (() => {
  const state = { mouse: { x: 640, y: 416, down: false }, mouseSpeed: 0, keys: new Set() };
  let lastMouse = null, lastT = 0;

  function init(canvas, game, hooks) {
    function toGame(e) {
      const r = canvas.getBoundingClientRect();
      return {
        x: (e.clientX - r.left) / r.width * AC.W,
        y: (e.clientY - r.top) / r.height * AC.H,
      };
    }

    canvas.addEventListener('mousemove', (e) => {
      const p = toGame(e), now = performance.now();
      if (lastMouse && now > lastT) {
        const v = AC.dist(p.x, p.y, lastMouse.x, lastMouse.y) / ((now - lastT) / 1000);
        state.mouseSpeed = Math.max(state.mouseSpeed * 0.55, Math.min(v, 2600));
      }
      lastMouse = p; lastT = now;
      state.mouse.x = p.x; state.mouse.y = p.y;
      if (game.state === 'aim') {
        const a = Math.atan2(p.y - AC.CY, Math.max(60, p.x - AC.HACK.x));
        game.aim.angle = AC.clamp(a, -0.21, 0.21);
      }
    });

    canvas.addEventListener('mousedown', (e) => {
      const p = toGame(e);
      state.mouse.down = true; state.mouse.x = p.x; state.mouse.y = p.y;
      AC.Audio.unlock();
      // Check all registered buttons first (title, micro scoreboard, aim calls, match end).
      for (const b of game.buttons) {
        if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
          hooks.onButton(b.id);
          return;
        }
      }
      if (game.showHelp) { game.showHelp = false; return; }
      if (game.state === 'replay') { hooks.onStopReplay(); return; }
      if (game.state === 'aim') hooks.onDeliver();
      else if (game.state === 'endScore') hooks.onContinue();
    });

    window.addEventListener('mouseup', () => { state.mouse.down = false; });

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (game.state === 'aim') {
        game.aim.power = AC.clamp(game.aim.power - Math.sign(e.deltaY) * 9, AC.MIN_SPEED, AC.MAX_SPEED);
      }
    }, { passive: false });

    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      state.keys.add(k);
      AC.Audio.unlock();
      if (k === 'h') { game.showHelp = !game.showHelp; return; }
      if (k === 'm') { hooks.onToggleMute(); return; }
      if (k === 'z') { game.showHouseCam = !game.showHouseCam; return; }
      if (k === 'p') {
        if (game.state === 'replay') hooks.onStopReplay();
        else hooks.onReplay();
        return;
      }
      if (k === 'r') { hooks.onRestart(); return; }
      if (k === 'escape') {
        if (game.showHelp) { game.showHelp = false; return; }
        if (game.state === 'replay') { hooks.onStopReplay(); return; }
        hooks.onTitle();
        return;
      }
      if (game.state === 'replay' && (k === ' ' || k === 'enter')) {
        e.preventDefault(); hooks.onStopReplay(); return;
      }
      if (game.state === 'aim') {
        if (k === '1') hooks.onCall('draw');
        else if (k === '2') hooks.onCall('guard');
        else if (k === '3') hooks.onCall('takeout');
        else if (k === '4') hooks.onCall('freeze');
        else if (k === 'arrowup' || k === 'w') game.aim.power = AC.clamp(game.aim.power + 8, AC.MIN_SPEED, AC.MAX_SPEED);
        else if (k === 'arrowdown') game.aim.power = AC.clamp(game.aim.power - 8, AC.MIN_SPEED, AC.MAX_SPEED);
        else if (k === 'a' || k === 'q') game.aim.spin = AC.clamp(Math.round((game.aim.spin - 0.15) * 100) / 100, -1, 1);
        else if (k === 'd' || k === 'e') game.aim.spin = AC.clamp(Math.round((game.aim.spin + 0.15) * 100) / 100, -1, 1);
        else if (k === 'arrowleft') game.aim.angle = AC.clamp(game.aim.angle - 0.006, -0.21, 0.21);
        else if (k === 'arrowright') game.aim.angle = AC.clamp(game.aim.angle + 0.006, -0.21, 0.21);
        else if (k === ' ') { e.preventDefault(); hooks.onDeliver(); }
      } else if (game.state === 'endScore' && (k === ' ' || k === 'enter')) {
        e.preventDefault(); hooks.onContinue();
      } else if (game.state === 'title' && k === 'enter') {
        hooks.onButton('play-ai');
      } else if (game.state === 'matchEnd' && k === 'enter') {
        hooks.onButton('again');
      }
    });

    window.addEventListener('keyup', (e) => state.keys.delete(e.key.toLowerCase()));
  }

  return { init, state };
})();
