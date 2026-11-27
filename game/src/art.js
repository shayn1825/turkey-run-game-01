// Gobble or Gone — every picture is drawn in code. No image files.
// One job: draw the turkey, the farmer, the scenery and the obstacles.
(function () {
  'use strict';
  var P = window.GOBBLE_PALETTE;
  var CFG = window.GOBBLE_CFG;

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function ellipse(ctx, x, y, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  var Art = {};

  // ---- The turkey, facing right. phase drives the running legs. ----
  Art.drawTurkey = function (ctx, x, y, scale, phase, pose, flash) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    if (flash) ctx.globalAlpha = 0.55 + 0.45 * Math.sin(performance.now() / 60);

    var legSwing = Math.sin(phase) * 14;
    var legSwing2 = Math.sin(phase + Math.PI) * 14;

    if (pose === 'slide') {
      // Low and flat, neck stretched forward, tail up.
      ctx.fillStyle = P.turkeyBrown;
      ellipse(ctx, 0, -14, 44, 20);
      ctx.fillStyle = P.turkeyDark;
      ellipse(ctx, -34, -22, 26, 12);
      ctx.fillStyle = P.turkeyLight;
      ellipse(ctx, 6, -18, 20, 9);
      // Head low, forward.
      ctx.fillStyle = P.turkeyBrown;
      ellipse(ctx, 46, -22, 13, 12);
      ctx.fillStyle = P.wattleRed;
      ellipse(ctx, 50, -12, 5, 8);
      ctx.fillStyle = '#f28c1a';
      ctx.beginPath(); ctx.moveTo(56, -26); ctx.lineTo(72, -20); ctx.lineTo(56, -16); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#1a1a1a';
      ellipse(ctx, 48, -26, 2.5, 2.5);
      // Tail fan up behind.
      ctx.fillStyle = P.featherGold;
      for (var i = -2; i <= 2; i++) {
        ctx.save();
        ctx.translate(-42, -18);
        ctx.rotate(-0.9 + i * 0.35);
        ellipse(ctx, 0, -22, 7, 24);
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    // Tail fan (behind the body).
    ctx.fillStyle = P.featherGold;
    for (var k = -2; k <= 2; k++) {
      ctx.save();
      ctx.translate(-30, -34);
      ctx.rotate(-1.15 + k * 0.42);
      ellipse(ctx, 0, -26, 9, 28);
      ctx.restore();
    }
    ctx.fillStyle = P.turkeyDark;
    for (var k2 = -1; k2 <= 1; k2++) {
      ctx.save();
      ctx.translate(-30, -34);
      ctx.rotate(-1.05 + k2 * 0.45);
      ellipse(ctx, 0, -24, 6, 24);
      ctx.restore();
    }

    // Legs (tucked when airborne).
    var airborne = pose === 'jump';
    ctx.strokeStyle = '#e8a04c';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-8, 8);
    if (airborne) ctx.lineTo(-2, 26); else ctx.lineTo(-8 + legSwing, 34);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, 8);
    if (airborne) ctx.lineTo(16, 24); else ctx.lineTo(8 + legSwing2, 34);
    ctx.stroke();

    // Body.
    ctx.fillStyle = P.turkeyBrown;
    ellipse(ctx, 0, -22, 40, 30);
    ctx.fillStyle = P.turkeyLight;
    ellipse(ctx, 4, -16, 28, 18);
    // Wing.
    ctx.fillStyle = P.turkeyDark;
    ellipse(ctx, -4, -22, 22, 14);
    ctx.fillStyle = P.turkeyLight;
    ellipse(ctx, -2, -20, 14, 8);

    // Neck + head.
    ctx.fillStyle = P.turkeyBrown;
    ellipse(ctx, 34, -48, 11, 18);
    ellipse(ctx, 38, -62, 14, 13);
    // Wattle.
    ctx.fillStyle = P.wattleRed;
    ellipse(ctx, 42, -52, 5, 9);
    // Beak.
    ctx.fillStyle = '#f28c1a';
    ctx.beginPath(); ctx.moveTo(48, -66); ctx.lineTo(66, -60); ctx.lineTo(48, -54); ctx.closePath(); ctx.fill();
    // Eye (wide, panicked — comic timing).
    ctx.fillStyle = '#ffffff';
    ellipse(ctx, 42, -66, 5, 5);
    ctx.fillStyle = '#1a1a1a';
    ellipse(ctx, 44, -66, 2.5, 2.5);
    ctx.restore();
  };

  // ---- The farmer, chasing from the left, pitchfork in hand. ----
  Art.drawFarmer = function (ctx, x, y, scale, phase, searching) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    var legSwing = Math.sin(phase) * 16;
    var legSwing2 = Math.sin(phase + Math.PI) * 16;

    // Legs (overalls).
    ctx.strokeStyle = P.farmerOveralls;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-6, -28); ctx.lineTo(-6 + legSwing, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -28); ctx.lineTo(6 + legSwing2, 0); ctx.stroke();

    // Body: shirt + overalls.
    ctx.fillStyle = P.farmerShirt;
    rr(ctx, -22, -78, 44, 54, 10); ctx.fill();
    ctx.fillStyle = P.farmerOveralls;
    rr(ctx, -20, -52, 40, 28, 8); ctx.fill();
    ctx.fillStyle = '#f2d234';
    ctx.fillRect(-14, -46, 5, 5);
    ctx.fillRect(9, -46, 5, 5);

    // Arm + pitchfork (held high, menacing).
    ctx.strokeStyle = P.farmerSkin;
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(16, -66); ctx.lineTo(38, -88); ctx.stroke();
    ctx.strokeStyle = P.wood;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(34, -84); ctx.lineTo(58, -128); ctx.stroke();
    ctx.strokeStyle = '#c8ccd2';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(58, -128); ctx.lineTo(66, -146); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(58, -128); ctx.lineTo(58, -148); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(58, -128); ctx.lineTo(50, -146); ctx.stroke();

    // Head.
    ctx.fillStyle = P.farmerSkin;
    ellipse(ctx, 2, -92, 15, 15);
    // Angry brows + moustache.
    ctx.strokeStyle = '#3a2410';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-8, -100); ctx.lineTo(2, -96); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12, -100); ctx.lineTo(4, -96); ctx.stroke();
    ctx.fillStyle = '#3a2410';
    ellipse(ctx, 4, -82, 9, 3);
    // Eyes: searching = looking side to side.
    ctx.fillStyle = '#1a1a1a';
    var look = searching ? Math.sin(performance.now() / 180) * 3 : 1.5;
    ellipse(ctx, -3 + look, -96, 2, 2);
    ellipse(ctx, 9 + look, -96, 2, 2);
    // Straw hat.
    ctx.fillStyle = P.straw;
    ellipse(ctx, 2, -102, 24, 7);
    ctx.beginPath(); ctx.arc(2, -104, 13, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#a83226';
    ctx.fillRect(-11, -106, 26, 4);
    ctx.restore();
  };

  // ---- Backdrops: parallax farm / barn / kitchen / escape woods. ----
  Art.drawBackdrop = function (ctx, kind, scroll, t) {
    var W = CFG.viewW, H = CFG.viewH, g = CFG.groundY;
    var sky = kind === 'farm' ? P.skyFarm : kind === 'barn' ? P.skyBarn : kind === 'kitchen' ? P.skyKitchen : P.skyEscape;
    var grad = ctx.createLinearGradient(0, 0, 0, g);
    grad.addColorStop(0, sky[0]); grad.addColorStop(0.6, sky[1]); grad.addColorStop(1, sky[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, g);

    // Sun + drifting clouds.
    ctx.fillStyle = '#fff3c4';
    ellipse(ctx, 1080, 110, 52, 52);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (var c = 0; c < 3; c++) {
      var cx = ((c * 430 + t * 12 + scroll * 0.02) % (W + 300)) - 150;
      ellipse(ctx, cx, 90 + c * 46, 62, 20);
      ellipse(ctx, cx + 44, 98 + c * 46, 46, 16);
    }

    if (kind === 'kitchen') {
      Art.drawKitchenRoom(ctx, scroll, t);
    } else {
      Art.drawFarmLand(ctx, kind, scroll, t);
    }

    // Ground.
    var ground = kind === 'farm' ? P.groundFarm : kind === 'barn' ? P.groundBarn : kind === 'kitchen' ? P.groundKitchen : P.groundEscape;
    ctx.fillStyle = ground;
    ctx.fillRect(0, g, W, H - g);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, g, W, 6);
    if (kind === 'kitchen') {
      // Checkered kitchen floor.
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      for (var fx = 0; fx < 16; fx++) {
        for (var fy = 0; fy < 2; fy++) {
          if ((fx + fy) % 2 === 0) ctx.fillRect(fx * 80 - (scroll % 80), g + 8 + fy * 56, 80, 56);
        }
      }
    } else {
      // Grass tufts scrolling by.
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 2;
      for (var gx = 0; gx < 14; gx++) {
        var tx = gx * 100 - (scroll % 100);
        ctx.beginPath(); ctx.moveTo(tx, g + 26); ctx.lineTo(tx + 4, g + 12); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(tx + 10, g + 26); ctx.lineTo(tx + 12, g + 14); ctx.stroke();
      }
    }
  };

  Art.drawFarmLand = function (ctx, kind, scroll, t) {
    var W = CFG.viewW, g = CFG.groundY;
    // Distant hills.
    ctx.fillStyle = kind === 'farm' ? '#c98a3d' : '#8a5a2b';
    ctx.beginPath();
    ctx.moveTo(0, g);
    for (var hx = 0; hx <= W; hx += 80) ctx.lineTo(hx, g - 60 - Math.sin((hx + scroll * 0.1) / 220) * 34);
    ctx.lineTo(W, g); ctx.closePath(); ctx.fill();

    // Barn (farm) or big trees (barn/escape).
    var bx = 900 - (scroll * 0.35 % 1600);
    if (bx < -200) bx += 1600;
    if (kind === 'farm') {
      ctx.fillStyle = P.barnRed;
      ctx.fillRect(bx, g - 190, 220, 190);
      ctx.fillStyle = '#7a241a';
      ctx.beginPath(); ctx.moveTo(bx - 14, g - 190); ctx.lineTo(bx + 110, g - 260); ctx.lineTo(bx + 234, g - 190); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f2e3c4';
      ctx.fillRect(bx + 80, g - 120, 60, 120);
      ctx.strokeStyle = '#7a241a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(bx + 80, g - 120); ctx.lineTo(bx + 140, g); ctx.moveTo(bx + 140, g - 120); ctx.lineTo(bx + 80, g); ctx.stroke();
    }
    // Trees.
    for (var tr = 0; tr < 4; tr++) {
      var tx = ((tr * 380 + 140 - scroll * 0.5) % (W + 400)) - 200;
      var leaf = [P.leafOrange, P.leafGold, P.leafRed, '#b45a1e'][tr % 4];
      ctx.fillStyle = '#5d3a1a';
      ctx.fillRect(tx - 8, g - 110, 16, 110);
      ctx.fillStyle = leaf;
      ellipse(ctx, tx, g - 140, 62, 52);
      ellipse(ctx, tx - 40, g - 110, 40, 34);
      ellipse(ctx, tx + 40, g - 112, 42, 34);
    }
    // Fence line.
    ctx.fillStyle = P.wood;
    for (var fx = 0; fx < 9; fx++) {
      var px = fx * 160 - (scroll % 160);
      ctx.fillRect(px, g - 52, 10, 52);
    }
    ctx.fillRect(0, g - 46, W, 7);
    ctx.fillRect(0, g - 26, W, 7);
    // Falling leaves.
    ctx.fillStyle = P.leafGold;
    for (var lf = 0; lf < 8; lf++) {
      var lx = (lf * 173 + t * 30) % W;
      var ly = 120 + ((lf * 97 + t * 55) % 380);
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(t + lf); ctx.fillRect(-5, -3, 10, 6); ctx.restore();
    }
  };

  Art.drawKitchenRoom = function (ctx, scroll, t) {
    var W = CFG.viewW, g = CFG.groundY;
    // Tiled wall.
    ctx.fillStyle = '#f2e3c4';
    ctx.fillRect(0, 0, W, g);
    ctx.strokeStyle = 'rgba(160,90,40,0.35)';
    ctx.lineWidth = 2;
    for (var tx = 0; tx < W; tx += 80) { ctx.beginPath(); ctx.moveTo(tx, 0); ctx.lineTo(tx, g); ctx.stroke(); }
    for (var ty = 0; ty < g; ty += 80) { ctx.beginPath(); ctx.moveTo(0, ty); ctx.lineTo(W, ty); ctx.stroke(); }
    // Window with autumn evening outside.
    ctx.fillStyle = '#7a3b12';
    ctx.fillRect(90, 90, 220, 180);
    ctx.fillStyle = '#ff9a3d';
    ctx.fillRect(104, 104, 192, 152);
    ctx.fillStyle = '#c0392b';
    ellipse(ctx, 200, 210, 40, 34);
    ctx.fillStyle = '#5d3a1a';
    ctx.fillRect(196, 230, 8, 26);
    ctx.fillStyle = '#7a3b12';
    ctx.fillRect(194, 104, 12, 152);
    ctx.fillRect(104, 172, 192, 12);
    // Hanging pots and pans.
    for (var p = 0; p < 4; p++) {
      var px = 520 + p * 130;
      ctx.strokeStyle = '#5d3a1a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(px, 60); ctx.lineTo(px, 96); ctx.stroke();
      ctx.fillStyle = p % 2 ? '#5d6b7a' : '#8d99a6';
      ellipse(ctx, px, 122, 34, 26);
      ctx.fillStyle = '#2b2b2b';
      ellipse(ctx, px, 112, 30, 8);
    }
    // Big oven on the wall (the danger itself, glowing).
    ctx.fillStyle = P.ovenSteel;
    rr(ctx, 950, 300, 240, 300, 12); ctx.fill();
    ctx.fillStyle = '#2b2b2b';
    rr(ctx, 980, 360, 180, 150, 8); ctx.fill();
    var flick = 0.7 + 0.3 * Math.sin(t * 9);
    ctx.fillStyle = 'rgba(255,' + Math.floor(90 + 60 * flick) + ',0,' + (0.55 + 0.35 * flick) + ')';
    rr(ctx, 1000, 390, 140, 90, 6); ctx.fill();
    ctx.fillStyle = '#ffcf5e';
    ellipse(ctx, 1070, 435, 34, 18);
    ctx.fillStyle = '#fff3c4';
    for (var k = 0; k < 4; k++) { ctx.fillRect(990 + k * 36, 320, 18, 18); }
    ctx.fillStyle = '#3a2410';
    ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', 1070, 555);
    // Table with the carving board.
    ctx.fillStyle = P.wood;
    ctx.fillRect(60, 470, 420, 26);
    ctx.fillRect(80, 496, 18, 104);
    ctx.fillRect(442, 496, 18, 104);
    ctx.fillStyle = '#e8d9b0';
    rr(ctx, 180, 440, 180, 32, 8); ctx.fill();
  };

  // ---- Obstacles, collectibles. ----
  Art.drawObstacle = function (ctx, kind, x, y, w, h, t) {
    var top = y - h;
    if (kind === 'fence') {
      ctx.fillStyle = P.wood;
      ctx.fillRect(x, top, 10, h);
      ctx.fillRect(x + w - 10, top, 10, h);
      ctx.fillRect(x - 6, top + 12, w + 12, 9);
      ctx.fillRect(x - 6, top + 38, w + 12, 9);
    } else if (kind === 'haybale') {
      ctx.fillStyle = '#d9a83c';
      rr(ctx, x, top, w, h, 18); ctx.fill();
      ctx.strokeStyle = '#a87c1e'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x + 8, top + 16); ctx.lineTo(x + w - 8, top + 16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 8, top + 32); ctx.lineTo(x + w - 8, top + 32); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 8, top + 48); ctx.lineTo(x + w - 8, top + 48); ctx.stroke();
    } else if (kind === 'pumpkin') {
      ctx.fillStyle = '#e07b24';
      ellipse(ctx, x + w / 2, top + h / 2 + 6, w / 2, h / 2);
      ctx.strokeStyle = '#b45a1e'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x + w / 2 - 10, top + 4); ctx.quadraticCurveTo(x + w / 2 - 14, top + h / 2, x + w / 2 - 10, top + h - 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + w / 2 + 10, top + 4); ctx.quadraticCurveTo(x + w / 2 + 14, top + h / 2, x + w / 2 + 10, top + h - 4); ctx.stroke();
      ctx.fillStyle = '#4a7a2e';
      ctx.fillRect(x + w / 2 - 4, top - 8, 8, 12);
      ctx.fillStyle = '#1a1a1a';
      ellipse(ctx, x + w / 2 - 10, top + 18, 3, 5);
      ellipse(ctx, x + w / 2 + 10, top + 18, 3, 5);
    } else if (kind === 'log') {
      ctx.fillStyle = '#6b4423';
      rr(ctx, x, top, w, h, 20); ctx.fill();
      ctx.fillStyle = '#c99a5e';
      ellipse(ctx, x + 10, top + h / 2, 10, h / 2 - 4);
      ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x + 10, top + h / 2, 5, 0, Math.PI * 2); ctx.stroke();
    } else if (kind === 'puddle') {
      ctx.fillStyle = '#4a90c2';
      ellipse(ctx, x + w / 2, y - 6, w / 2, 9);
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ellipse(ctx, x + w / 2 - 20, y - 8, 18, 3);
    } else if (kind === 'branch') {
      ctx.fillStyle = '#5d3a1a';
      ctx.fillRect(x, top, w, 16);
      ctx.fillStyle = P.leafOrange;
      ellipse(ctx, x + 12, top + 6, 22, 12);
      ellipse(ctx, x + w - 12, top + 8, 22, 12);
      ctx.fillStyle = P.leafRed;
      ellipse(ctx, x + w / 2, top + 2, 20, 10);
      ctx.fillStyle = '#5d3a1a';
      ctx.fillRect(x + 4, top + 16, 8, 14);
      ctx.fillRect(x + w - 12, top + 16, 8, 14);
    } else if (kind === 'oven') {
      ctx.fillStyle = P.ovenSteel;
      rr(ctx, x, top, w, h, 10); ctx.fill();
      ctx.fillStyle = '#2b2b2b';
      rr(ctx, x + 14, top + 34, w - 28, h - 60, 6); ctx.fill();
      var flick = 0.7 + 0.3 * Math.sin(t * 10 + x);
      ctx.fillStyle = 'rgba(255,' + Math.floor(90 + 60 * flick) + ',0,' + (0.6 + 0.3 * flick) + ')';
      rr(ctx, x + 26, top + 50, w - 52, h - 90, 4); ctx.fill();
      ctx.fillStyle = '#ffcf5e';
      ellipse(ctx, x + w / 2, top + h - 34, 24, 12);
    } else if (kind === 'knife') {
      var bob = Math.sin(t * 6 + x * 0.05) * 4;
      ctx.save();
      ctx.translate(x + w / 2, top + h / 2 + bob);
      ctx.rotate(-0.12);
      ctx.fillStyle = P.knifeSteel;
      ctx.beginPath(); ctx.moveTo(-46, -8); ctx.lineTo(20, -12); ctx.lineTo(44, 0); ctx.lineTo(20, 12); ctx.lineTo(-46, 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5d3a1a';
      rr(ctx, -46, -10, 26, 20, 6); ctx.fill();
      ctx.restore();
    } else if (kind === 'pot') {
      ctx.fillStyle = '#5d6b7a';
      rr(ctx, x, top + 8, w, h - 8, 8); ctx.fill();
      ctx.fillStyle = '#3a4550';
      ellipse(ctx, x + w / 2, top + 8, w / 2, 10);
      ctx.fillStyle = '#c8ccd2';
      ctx.fillRect(x - 8, top + 16, 10, 8);
      ctx.fillRect(x + w - 2, top + 16, 10, 8);
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ellipse(ctx, x + w / 2, top + 2, 16, 5);
    } else if (kind === 'haystack') {
      ctx.fillStyle = '#e8c85a';
      ctx.beginPath();
      ctx.moveTo(x - 8, y); ctx.lineTo(x + w / 2, top); ctx.lineTo(x + w + 8, y); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#b8932e'; ctx.lineWidth = 3;
      for (var s = 0; s < 5; s++) {
        ctx.beginPath();
        ctx.moveTo(x + 14 + s * 16, y - 8);
        ctx.lineTo(x + w / 2 + (s - 2) * 8, top + 18 + s * 6);
        ctx.stroke();
      }
    }
  };

  Art.drawCorn = function (ctx, x, y, t) {
    var bob = Math.sin(t * 4 + x * 0.03) * 4;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.rotate(-0.15);
    ctx.fillStyle = '#f2c230';
    ellipse(ctx, 0, 0, 11, 18);
    ctx.fillStyle = '#d9a520';
    for (var r = -1; r <= 1; r++) { ctx.fillRect(r * 6 - 1, -14, 2, 28); }
    ctx.fillStyle = '#4a7a2e';
    ctx.beginPath(); ctx.moveTo(-10, 8); ctx.lineTo(-16, 22); ctx.lineTo(-4, 16); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(10, 8); ctx.lineTo(16, 22); ctx.lineTo(4, 16); ctx.closePath(); ctx.fill();
    ctx.restore();
  };

  Art.drawFeather = function (ctx, x, y, t) {
    var bob = Math.sin(t * 3 + x * 0.02) * 6;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.rotate(Math.sin(t * 2) * 0.2);
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath(); ctx.moveTo(0, -26); ctx.quadraticCurveTo(18, -8, 0, 22); ctx.quadraticCurveTo(-18, -8, 0, -26); ctx.fill();
    ctx.strokeStyle = '#b8932e'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(0, 26); ctx.stroke();
    ctx.restore();
  };

  window.GOBBLE_ART = Art;
})();
