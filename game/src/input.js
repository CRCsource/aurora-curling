'use strict';
AC.Input = (() => {
  const state = { mouse: { x: 640, y: 416, down: false }, mouseSpeed: 0, keys: new Set(), dragging: false, pointerType: 'mouse' };
  let lastMouse = null, lastT = 0;
  function init(canvas, game, hooks) {
    function toGame(e) {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width * AC.W, y: (e.clientY - r.top) / r.height * AC.H };
    }
    function aimAt(p) {
      const a = Math.atan2(p.y - AC.CY, Math.max(60, p.x - AC.HACK.x));
      game.aim.angle = AC.clamp(a, -0.21, 0.21);
    }
    function track(p) {
      const now = performance.now();
      if (lastMouse && now > lastT) {
        const v = AC.dist(p.x, p.y, lastMouse.x, lastMouse.y) / ((now - lastT) / 1000);
        state.mouseSpeed = Math.max(state.mouseSpeed * 0.55, Math.min(v, 2600));
      }
      lastMouse = p; lastT = now;
      state.mouse.x = p.x; state.mouse.y = p.y;
    }
    canvas.addEventListener('pointermove', (e) => {
      const p = toGame(e);
      track(p);
      if (game.state === 'aim' && !game.tutorial) {
        aimAt(p);
        if (state.dragging) {
          const reach = AC.clamp((p.x - AC.HACK.x) / (AC.HOUSE.x - AC.HACK.x), 0, 1.25);
          game.aim.power = AC.clamp(AC.MIN_SPEED + reach * (AC.MAX_SPEED - AC.MIN_SPEED) * 0.82, AC.MIN_SPEED, AC.MAX_SPEED);
        }
      }
    });
    canvas.addEventListener('pointerdown', (e) => {
      const p = toGame(e);
      state.mouse.down = true; state.mouse.x = p.x; state.mouse.y = p.y;
      state.pointerType = e.pointerType || 'mouse';
      AC.Audio.unlock();
      for (const b of game.buttons)
        if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { hooks.onButton(b.id); return; }
      if (game.tutorial) return;
      if (game.state === 'replay') { hooks.onReplayExit(); return; }
      if (game.showHelp) { game.showHelp = false; return; }
      if (game.state === 'aim') {
        if (state.pointerType === 'touch' || state.pointerType === 'pen') { state.dragging = true; aimAt(p); }
        else hooks.onDeliver();
      } else if (game.state === 'endScore') hooks.onContinue();
    });
    const release = () => { state.mouse.down = false; state.dragging = false; };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (game.state === 'aim')
        game.aim.power = AC.clamp(game.aim.power - Math.sign(e.deltaY) * 9, AC.MIN_SPEED, AC.MAX_SPEED);
    }, { passive: false });
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      state.keys.add(k);
      AC.Audio.unlock();
      if (game.tutorial) {
        if (k === 'escape') hooks.onButton('tut-skip');
        else if (k === ' ' || k === 'enter' || k === 'arrowright') { e.preventDefault(); hooks.onButton('tut-next'); }
        return;
      }
      if (k === 'h') game.showHelp = !game.showHelp;
      else if (k === 'm') AC.Audio.toggleMute();
      else if (k === 'r' && game.state !== 'replay') hooks.onRestart();
      else if (k === 'p') { game.state === 'replay' ? hooks.onReplayExit() : hooks.onReplay(); }
      else if (k === 'z') game.houseCam = game.houseCam === false ? true : false;
      else if (k === 'c') game.camFollow = game.camFollow === false ? true : false;
      else if (k === 't' && game.state === 'title') hooks.onButton('tutorial');
      else if (k === 'escape') {
        game.showHelp = false;
        if (game.state === 'replay') hooks.onReplayExit(); else hooks.onTitle();
      }
      else if (game.state === 'aim' && ['1', '2', '3', '4'].includes(k)) hooks.onCall(['draw', 'guard', 'takeout', 'freeze'][Number(k) - 1]);
      else if (game.state === 'aim') {
        if (k === 'arrowup' || k === 'w') game.aim.power = AC.clamp(game.aim.power + 8, AC.MIN_SPEED, AC.MAX_SPEED);
        else if (k === 'arrowdown') game.aim.power = AC.clamp(game.aim.power - 8, AC.MIN_SPEED, AC.MAX_SPEED);
        else if (k === 'a' || k === 'q') game.aim.spin = AC.clamp(Math.round((game.aim.spin - 0.15) * 100) / 100, -1, 1);
        else if (k === 'd' || k === 'e') game.aim.spin = AC.clamp(Math.round((game.aim.spin + 0.15) * 100) / 100, -1, 1);
        else if (k === 'arrowleft') game.aim.angle = AC.clamp(game.aim.angle - 0.006, -0.21, 0.21);
        else if (k === 'arrowright') game.aim.angle = AC.clamp(game.aim.angle + 0.006, -0.21, 0.21);
        else if (k === ' ') { e.preventDefault(); hooks.onDeliver(); }
      } else if (game.state === 'endScore' && (k === ' ' || k === 'enter')) { e.preventDefault(); hooks.onContinue(); }
      else if (game.state === 'title' && k === 'enter') hooks.onButton('championship');
      else if (game.state === 'matchEnd' && k === 'enter') hooks.onButton('again');
      else if (game.state === 'challengeEnd' && k === 'enter') hooks.onButton('chal-retry');
    });
    window.addEventListener('keyup', (e) => state.keys.delete(e.key.toLowerCase()));
  }
  return { init, state };
})();
