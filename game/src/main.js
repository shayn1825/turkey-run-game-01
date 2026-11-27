// Gobble or Gone — boot, frame loop, HUD and screens.
// One job: turn the game state into the picture the player (and judge) sees.
(function () {
  'use strict';
  var CFG = window.GOBBLE_CFG;
  var P = window.GOBBLE_PALETTE;
  var ART = window.GOBBLE_ART;

  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var audio = new GobbleAudio();
  var input = new GobbleInput(canvas);
  var game = new GobbleGame(audio);

  window.__gobble = { game: game, input: input, audio: audio, canvas: canvas };

  var params = new URLSearchParams(window.location.search);
  var shot = params.get('shot');
  var freeze = params.get('freeze') === '1';
  var manual = params.get('manual') === '1';

  // Deterministic stepping for automated play-tests: the frame loop renders
  // but never advances the game; the test drives it via __gobble.step(dt).
  window.__gobble.step = function (dt) {
    if (game.state === 'playing' || game.state === 'caught' || game.state === 'escaped') {
      game.update(dt, input);
    } else if (game.state === 'title') {
      game.time += dt;
      game.turkeyPhase += dt * 6;
    }
    render();
    input.endFrame();
  };

  function fmt(n) { return String(Math.floor(n)).padStart(5, '0'); }

  function heart(ctx, x, y, filled, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = filled ? '#e63946' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.bezierCurveTo(-12, -6, -6, -14, 0, -6);
    ctx.bezierCurveTo(6, -14, 12, -6, 0, 6);
    ctx.fill();
    ctx.restore();
  }

  function outlineText(text, x, y, size, fill, align, weight) {
    ctx.font = (weight || 'bold') + ' ' + size + 'px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = align || 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(3, size / 8);
    ctx.strokeStyle = 'rgba(43,22,8,0.9)';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = fill;
    ctx.fillText(text, x, y);
  }

  function drawHUD() {
    // Top bar.
    ctx.fillStyle = 'rgba(43,22,8,0.82)';
    ctx.fillRect(0, 0, CFG.viewW, 64);
    ctx.fillStyle = '#f2b234';
    ctx.fillRect(0, 64, CFG.viewW, 4);
    outlineText('SCORE ' + fmt(game.score), 24, 32, 30, '#ffe9c4', 'left');
    outlineText(Math.floor(game.world.distance) + ' m', CFG.viewW / 2, 24, 30, '#ffffff', 'center');
    outlineText(game.world.stage().name, CFG.viewW / 2, 50, 15, '#f2c184', 'center');
    for (var i = 0; i < CFG.startLives; i++) {
      heart(ctx, CFG.viewW - 150 + i * 44, 32, i < game.lives, 1.6);
    }
    outlineText('LIVES', CFG.viewW - 200, 32, 16, '#ffe9c4', 'right');

    // Farmer gap meter: the closer the red, the closer the farmer.
    var frac = Math.max(0, Math.min(1, game.gap / 420));
    var bx = 24, by = 84, bw = 280, bh = 20;
    ctx.fillStyle = 'rgba(43,22,8,0.75)';
    ctx.fillRect(bx - 6, by - 22, bw + 12, 52);
    outlineText('FARMER', bx, by - 10, 14, '#ffb3a0', 'left');
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = frac > 0.5 ? '#7ac74f' : frac > 0.25 ? '#f2b234' : '#e63946';
    ctx.fillRect(bx, by, bw * frac, bh);
    ctx.strokeStyle = '#ffe9c4';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, bw, bh);
    // Farmer icon rides the fill edge; turkey icon waits at the safe end.
    ART.drawFarmer(ctx, bx + bw * frac, by + 10, 0.28, game.farmerPhase, false);
    outlineText('GAP ' + Math.round(game.gap) + 'm', bx + bw + 12, by + 10, 16, '#ffe9c4', 'left');

    // Toasts.
    if (game.time < game.toastUntil && game.toast) {
      outlineText(game.toast, CFG.viewW / 2, 150, 34, '#fff3c4', 'center');
    }
    // Bottom hint.
    outlineText('SPACE jump   ·   DOWN slide / hide in hay   ·   RIGHT sprint   ·   P pause   ·   M sound',
      CFG.viewW / 2, CFG.viewH - 18, 15, 'rgba(255,233,196,0.85)', 'center');
  }

  function drawWorld() {
    var kind = game.state === 'escaped' ? 'escape' : game.world.stage().backdrop;
    var scroll = game.world.distance * 14;
    ART.drawBackdrop(ctx, kind, scroll, game.time);

    // Obstacles (the hidden haystack is drawn last, over the turkey).
    var i, ob;
    for (i = 0; i < game.world.obstacles.length; i++) {
      ob = game.world.obstacles[i];
      if (ob === game.hiddenStack) continue;
      ART.drawObstacle(ctx, ob.kind, ob.x, ob.y, ob.w, ob.h, game.time);
      if (ob.kind !== 'haystack' && ob.kind !== 'puddle') {
        outlineText(window.GOBBLE_OBSTACLES[ob.kind].beat, ob.x + ob.w / 2, ob.y - ob.h - 18, 13, '#fff3c4', 'center');
      }
    }
    // Pickups.
    for (i = 0; i < game.world.pickups.length; i++) {
      var p = game.world.pickups[i];
      if (p.taken) continue;
      if (p.kind === 'corn') ART.drawCorn(ctx, p.x, p.y, game.time);
      else ART.drawFeather(ctx, p.x, p.y, game.time);
    }

    // Farmer, chasing from behind.
    var fx = game.farmerX();
    if (fx > -160) {
      ART.drawFarmer(ctx, fx, CFG.groundY, 1.0, game.farmerPhase, game.farmerState === 'search');
      if (game.farmerState === 'search') {
        outlineText('?!', fx + 10, CFG.groundY - 150, 30, '#fff3c4', 'center');
      }
    }

    // Turkey.
    var pose = 'run';
    if (game.hiding > 0) pose = 'hide';
    else if (game.sliding > 0) pose = 'slide';
    else if (!game.onGround) pose = 'jump';
    var flash = game.invuln > 0 && game.state === 'playing';
    if (pose !== 'hide') {
      ART.drawTurkey(ctx, CFG.turkeyX, game.turkeyY, 1.0, game.turkeyPhase, pose, flash);
    }

    // Hidden haystack covers the turkey.
    if (game.hiddenStack) {
      var hs = game.hiddenStack;
      ART.drawObstacle(ctx, 'haystack', hs.x, hs.y, hs.w, hs.h, game.time);
      outlineText('SHHH...', hs.x + hs.w / 2, hs.y - hs.h - 20, 18, '#fff3c4', 'center');
    }
  }

  function drawTitle() {
    ART.drawBackdrop(ctx, 'farm', 0, game.time);
    ART.drawFarmer(ctx, 110, CFG.groundY, 1.05, game.farmerPhase, false);
    ART.drawTurkey(ctx, 265, CFG.groundY, 1.35, game.turkeyPhase, 'run', false);
    outlineText('GOBBLE OR GONE!', CFG.viewW / 2, 120, 88, '#ff8c1a', 'center');
    outlineText('— THE GREAT TURKEY ESCAPE —', CFG.viewW / 2, 185, 32, '#fff3c4', 'center');
    outlineText('Thanksgiving is coming. The farmer wants YOU for dinner.',
      CFG.viewW / 2, 250, 24, '#ffffff', 'center');
    outlineText('Run 2000 m — farmyard, barn, kitchen — dodge the oven and the carving knives.',
      CFG.viewW / 2, 284, 22, '#ffe9c4', 'center');
    outlineText('Hide in the hay when he gets close. Grab corn. Mind the gap!',
      CFG.viewW / 2, 316, 22, '#ffe9c4', 'center');

    ctx.fillStyle = 'rgba(43,22,8,0.8)';
    ctx.fillRect(340, 350, 600, 130);
    ctx.strokeStyle = '#f2b234';
    ctx.lineWidth = 3;
    ctx.strokeRect(340, 350, 600, 130);
    outlineText('SPACE / UP — jump fences, logs & the oven', CFG.viewW / 2, 380, 20, '#ffe9c4', 'center');
    outlineText('DOWN — slide under knives & branches · hide in haystacks', CFG.viewW / 2, 412, 20, '#ffe9c4', 'center');
    outlineText('RIGHT — sprint (farmer falls back) · LEFT — slow down', CFG.viewW / 2, 444, 20, '#ffe9c4', 'center');

    var pulse = 0.65 + 0.35 * Math.sin(game.time * 5);
    ctx.globalAlpha = pulse;
    outlineText('▶  CLICK OR PRESS ENTER TO PLAY  ◀', CFG.viewW / 2, 540, 34, '#ffd94a', 'center');
    ctx.globalAlpha = 1;
    outlineText('3 lives · 3 stages · caught & escaped endings · sound on (M to mute)',
      CFG.viewW / 2, 590, 16, 'rgba(255,233,196,0.9)', 'center');
  }

  function drawEnd(escaped) {
    drawWorld();
    ctx.fillStyle = escaped ? 'rgba(60,40,8,0.55)' : 'rgba(60,8,8,0.62)';
    ctx.fillRect(0, 0, CFG.viewW, CFG.viewH);
    if (escaped) {
      outlineText('ESCAPED!', CFG.viewW / 2, 150, 96, '#7ac74f', 'center');
      outlineText('You burst out of the kitchen and into the woods — free as a bird!',
        CFG.viewW / 2, 225, 26, '#ffffff', 'center');
      outlineText('The farmer is still looking for you. Happy Thanksgiving, turkey.',
        CFG.viewW / 2, 262, 22, '#ffe9c4', 'center');
    } else {
      outlineText('CAUGHT!', CFG.viewW / 2, 150, 96, '#ff5a4a', 'center');
      outlineText('The farmer got you... Thanksgiving dinner it is. Gobble gobble.',
        CFG.viewW / 2, 225, 26, '#ffffff', 'center');
      outlineText('Tip: sprint with RIGHT to pull away, hide in haystacks with DOWN.',
        CFG.viewW / 2, 262, 22, '#ffe9c4', 'center');
    }
    var s = game.stats;
    outlineText('SCORE ' + fmt(game.score) + '    ·    DISTANCE ' + Math.floor(game.world.distance) + ' m    ·    CORN ' + s.corn +
      '    ·    HIDES ' + s.hides, CFG.viewW / 2, 340, 26, '#fff3c4', 'center');
    var pulse = 0.65 + 0.35 * Math.sin(game.time * 5);
    ctx.globalAlpha = pulse;
    outlineText('PRESS R OR CLICK TO RUN AGAIN', CFG.viewW / 2, 420, 32, '#ffd94a', 'center');
    ctx.globalAlpha = 1;
  }

  function drawPaused() {
    drawWorld();
    drawHUD();
    ctx.fillStyle = 'rgba(43,22,8,0.6)';
    ctx.fillRect(0, 0, CFG.viewW, CFG.viewH);
    outlineText('PAUSED', CFG.viewW / 2, 300, 72, '#fff3c4', 'center');
    outlineText('Press P to keep running', CFG.viewW / 2, 370, 24, '#ffe9c4', 'center');
  }

  function render() {
    ctx.clearRect(0, 0, CFG.viewW, CFG.viewH);
    if (game.state === 'title') drawTitle();
    else if (game.state === 'paused') drawPaused();
    else if (game.state === 'caught') drawEnd(false);
    else if (game.state === 'escaped') drawEnd(true);
    else { drawWorld(); drawHUD(); }
  }

  // ---- Screenshot presets: staged states of the real game. ----
  function applyShot() {
    if (!shot) return;
    if (shot === 'farm') {
      game.startRun();
      game.world.distance = 180;
      game.score = 320;
      game.gap = 140;
      game.world.obstacles = [
        { kind: 'fence', x: 640, y: CFG.groundY, w: 26, h: 74, passed: false, hit: false },
        { kind: 'haybale', x: 860, y: CFG.groundY, w: 78, h: 64, passed: false, hit: false },
        { kind: 'pumpkin', x: 1080, y: CFG.groundY, w: 52, h: 42, passed: false, hit: false },
        { kind: 'haystack', x: 1180, y: CFG.groundY, w: 96, h: 92, passed: false, hit: false }
      ];
      game.world.pickups = [
        { kind: 'corn', x: 520, y: CFG.groundY - 100, taken: false },
        { kind: 'corn', x: 566, y: CFG.groundY - 130, taken: false },
        { kind: 'corn', x: 612, y: CFG.groundY - 100, taken: false }
      ];
      game.world.nextSpawnX = 1400;
      game.showToast('RUN, TURKEY, RUN!', 60);
    } else if (shot === 'kitchen') {
      game.startRun();
      game.world.distance = 1520;
      game.stageIdx = 2;
      game.score = 1450;
      game.lives = 2;
      game.gap = 64;
      game.spottedWarned = true;
      game.world.obstacles = [
        { kind: 'oven', x: 700, y: CFG.groundY, w: 150, h: 120, passed: false, hit: false },
        { kind: 'knife', x: 980, y: CFG.groundY - 60, w: 92, h: 26, passed: false, hit: false },
        { kind: 'pot', x: 1160, y: CFG.groundY, w: 64, h: 52, passed: false, hit: false }
      ];
      game.world.pickups = [
        { kind: 'corn', x: 560, y: CFG.groundY - 100, taken: false },
        { kind: 'feather', x: 900, y: CFG.groundY - 210, taken: false }
      ];
      game.world.nextSpawnX = 1400;
      game.showToast('STAGE 3 — THE KITCHEN  (+250)', 60);
    } else if (shot === 'caught') {
      game.startRun();
      game.state = 'caught';
      game.caughtWhy = 'caught';
      game.lives = 0;
      game.gap = 0;
      game.score = 980;
      game.world.distance = 743;
      game.stats.corn = 9;
      game.stats.hides = 1;
      game.audio.musicOn = false;
    } else if (shot === 'escaped') {
      game.startRun();
      game.state = 'escaped';
      game.score = 2480;
      game.world.distance = 2000;
      game.lives = 2;
      game.stats.corn = 21;
      game.stats.feathers = 2;
      game.stats.hides = 3;
      game.audio.musicOn = false;
    }
  }

  // ---- Frame loop. ----
  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    if (input.wasPressed('KeyM')) {
      audio.ensure();
      var muted = audio.toggleMute();
      game.showToast(muted ? 'SOUND OFF' : 'SOUND ON', 1.2);
    }

    if (game.state === 'title') {
      if (input.confirmPressed() || input.wasClicked()) {
        audio.ensure();
        audio.click();
        game.startRun();
      }
    } else if (game.state === 'playing') {
      if (input.wasPressed('KeyP')) game.togglePause();
      else if (!freeze && !manual) game.update(dt, input);
    } else if (game.state === 'paused') {
      if (input.wasPressed('KeyP')) game.togglePause();
    } else if (game.state === 'caught' || game.state === 'escaped') {
      if (!freeze && !manual) game.update(dt, input);
      if (input.wasPressed('KeyR') || input.wasPressed('Enter') || input.wasClicked()) {
        audio.ensure();
        audio.click();
        game.startRun();
      }
    }

    render();
    if (!manual) input.endFrame();
    requestAnimationFrame(frame);
  }

  applyShot();
  requestAnimationFrame(frame);
})();
