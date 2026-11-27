// Gobble or Gone — the rules: running, jumping, sliding, hiding, the farmer.
// One job: state, physics, the farmer's chase, collisions and scoring.
(function () {
  'use strict';
  var CFG = window.GOBBLE_CFG;
  var OBS = window.GOBBLE_OBSTACLES;
  var STAGES = window.GOBBLE_STAGES;

  function GobbleGame(audio) {
    this.audio = audio;
    this.world = new GobbleWorld();
    this.reset();
  }

  GobbleGame.prototype.reset = function () {
    this.state = 'title';
    this.world.reset();
    this.turkeyY = CFG.groundY; // feet position
    this.turkeyVy = 0;
    this.onGround = true;
    this.sliding = 0;
    this.hiding = 0;
    this.hiddenStack = null;
    this.invuln = 0;
    this.stumble = 0;
    this.lives = CFG.startLives;
    this.score = 0;
    this.gap = CFG.startGap;
    this.farmerState = 'chase';
    this.farmerPhase = 0;
    this.turkeyPhase = 0;
    this.time = 0;
    this.toast = '';
    this.toastUntil = 0;
    this.stageIdx = 0;
    this.spottedWarned = false;
    this.searchTimer = 0;
    this.stats = { corn: 0, feathers: 0, hides: 0, stumbles: 0, bestStage: 0 };
  };

  GobbleGame.prototype.startRun = function () {
    this.reset();
    this.state = 'playing';
    this.audio.ensure();
    this.audio.gobble();
    this.audio.musicOn = true;
    this.showToast('RUN, TURKEY, RUN!', 2.0);
  };

  GobbleGame.prototype.showToast = function (text, dur) {
    this.toast = text;
    this.toastUntil = this.time + (dur || 1.6);
  };

  GobbleGame.prototype.speed = function () {
    var stage = this.world.stage();
    var s = CFG.baseSpeed * stage.speedMul;
    return s;
  };

  GobbleGame.prototype.turkeyBox = function () {
    var h = this.sliding > 0 ? 40 : 72;
    var w = this.sliding > 0 ? 78 : 60;
    return { x: CFG.turkeyX - w / 2, y: this.turkeyY - h, w: w, h: h };
  };

  function overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  GobbleGame.prototype.hitObstacle = function (ob) {
    if (this.invuln > 0 || this.hiding > 0) return;
    ob.hit = true;
    this.lives -= 1;
    this.stats.stumbles += 1;
    this.stumble = 0.55;
    this.invuln = CFG.invulnTime;
    this.gap = Math.max(10, this.gap - 90);
    this.audio.thud();
    this.showToast('OUCH! THE FARMER GAINS!', 1.4);
    if (this.lives <= 0) this.getCaught('hit');
  };

  GobbleGame.prototype.getCaught = function (why) {
    if (this.state !== 'playing') return;
    this.state = 'caught';
    this.caughtWhy = why;
    this.audio.musicOn = false;
    this.audio.sadTrombone();
  };

  GobbleGame.prototype.escape = function () {
    if (this.state !== 'playing') return;
    this.state = 'escaped';
    this.score += CFG.escapeBonus;
    this.audio.musicOn = false;
    this.audio.fanfare();
  };

  GobbleGame.prototype.collect = function (p) {
    p.taken = true;
    if (p.kind === 'corn') {
      this.score += CFG.cornScore;
      this.stats.corn += 1;
      this.audio.corn();
    } else {
      this.score += CFG.featherScore;
      this.stats.feathers += 1;
      this.gap = Math.min(420, this.gap + 40);
      this.audio.feather();
      this.showToast('GOLDEN FEATHER! +100  (farmer falls back)', 1.6);
    }
  };

  GobbleGame.prototype.update = function (dt, input) {
    this.time += dt;
    if (this.state === 'title') {
      this.turkeyPhase += dt * 6;
      return;
    }
    if (this.state === 'paused') return;
    if (this.state === 'caught' || this.state === 'escaped') {
      this.turkeyPhase += dt * 2;
      return;
    }

    // --- playing ---
    var speed = this.speed();
    if (input.sprintHeld()) speed = CFG.sprintSpeed * this.world.stage().speedMul;
    if (input.slowHeld()) speed = CFG.slowSpeed;
    if (this.stumble > 0) { speed *= 0.45; this.stumble -= dt; }
    if (this.invuln > 0) this.invuln -= dt;
    if (this.sliding > 0) this.sliding -= dt;

    // Jump.
    if (input.jumpPressed() && this.onGround && this.hiding <= 0) {
      this.turkeyVy = CFG.jumpVel;
      this.onGround = false;
      this.sliding = 0;
      this.audio.jump();
    }
    // Slide (hold down). Also the hide key near a haystack.
    if (input.slideHeld() && this.onGround && this.hiding <= 0) this.sliding = CFG.slideTime;
    if (input.slidePressed()) this.tryHide();

    // Gravity.
    if (!this.onGround) {
      this.turkeyVy += CFG.gravity * dt;
      this.turkeyY += this.turkeyVy * dt;
      if (this.turkeyY >= CFG.groundY) {
        this.turkeyY = CFG.groundY;
        this.turkeyVy = 0;
        this.onGround = true;
      }
    }

    // Hiding: the world waits while the farmer searches.
    if (this.hiding > 0) {
      this.hiding -= dt;
      this.searchTimer -= dt;
      if (this.searchTimer <= 0 && this.farmerState === 'search') {
        this.farmerState = 'chase';
        this.gap = Math.min(420, this.gap + 150);
        this.showToast('HE GAVE UP! +150 GAP', 1.6);
        this.audio.stageClear();
      }
      if (this.hiding <= 0) {
        this.hiddenStack = null;
        this.showToast('GO GO GO!', 1.0);
      }
    } else {
      this.world.advance(speed, dt);
      this.score += speed * dt * 0.05;
      this.turkeyPhase += dt * (6 + speed / 60);
    }

    // The farmer: always closing, faster in the kitchen, slower when you sprint.
    this.farmerPhase += dt * (7 + speed / 70);
    if (this.farmerState === 'chase') {
      var gain = this.world.stageIndex() === 2 ? 9 : 4;
      if (input.sprintHeld()) gain -= 14;
      if (input.slowHeld()) gain += 6;
      this.gap -= gain * dt;
      if (this.gap < 90 && !this.spottedWarned) {
        this.spottedWarned = true;
        this.audio.spotted();
        this.showToast('SPOTTED! HE IS RIGHT BEHIND YOU!', 1.6);
      }
      if (this.gap >= 130) this.spottedWarned = false;
      if (this.gap <= CFG.caughtGap) { this.getCaught('caught'); return; }
    }

    // Stage changes.
    var si = this.world.stageIndex();
    if (si !== this.stageIdx) {
      this.stageIdx = si;
      this.stats.bestStage = si;
      this.score += CFG.stageBonus;
      this.audio.stageClear();
      this.showToast(STAGES[si].name + '  (+250)', 2.2);
    }

    // Escape?
    if (this.world.distance >= CFG.escapeDistance) { this.escape(); return; }

    // Collisions.
    var tb = this.turkeyBox();
    var i, ob, box;
    for (i = 0; i < this.world.obstacles.length; i++) {
      ob = this.world.obstacles[i];
      if (ob.hit) continue;
      box = this.world.obstacleBox(ob);
      if (ob.kind === 'puddle') continue; // mud never hurts; it only slows you (below)
      if (ob.kind === 'haystack') continue; // haystacks never hurt; they hide you
      if (overlap(tb, box)) this.hitObstacle(ob);
      if (this.state !== 'playing') return;
    }
    // Mud slows you while you stand in it.
    for (i = 0; i < this.world.obstacles.length; i++) {
      ob = this.world.obstacles[i];
      if (ob.kind === 'puddle' && overlap(tb, this.world.obstacleBox(ob))) {
        this.gap -= 6 * dt;
      }
    }
    // Pickups.
    for (i = 0; i < this.world.pickups.length; i++) {
      var p = this.world.pickups[i];
      if (p.taken) continue;
      if (Math.abs(p.x - CFG.turkeyX) < 42 && Math.abs(p.y - (this.turkeyY - 40)) < 52) {
        this.collect(p);
      }
    }

    this.audio.musicTick(dt);
  };

  GobbleGame.prototype.tryHide = function () {
    if (this.hiding > 0 || !this.onGround) return;
    var tb = this.turkeyBox();
    for (var i = 0; i < this.world.obstacles.length; i++) {
      var ob = this.world.obstacles[i];
      if (ob.kind !== 'haystack' || ob.used) continue;
      var box = this.world.obstacleBox(ob);
      var near = tb.x < box.x + box.w + 30 && tb.x + tb.w > box.x - 30;
      if (near) {
        ob.used = true;
        this.hiding = CFG.hideTime;
        this.searchTimer = CFG.hideTime;
        this.hiddenStack = ob;
        this.farmerState = 'search';
        this.stats.hides += 1;
        this.audio.slide();
        this.showToast('HIDDEN IN THE HAY! SHHH...', 2.0);
        return;
      }
    }
  };

  GobbleGame.prototype.togglePause = function () {
    if (this.state === 'playing') { this.state = 'paused'; this.audio.musicOn = false; }
    else if (this.state === 'paused') { this.state = 'playing'; this.audio.musicOn = true; }
  };

  // Farmer's screen position: behind the turkey by the gap.
  GobbleGame.prototype.farmerX = function () {
    if (this.farmerState === 'search' && this.hiddenStack) {
      return this.hiddenStack.x - 90;
    }
    return CFG.turkeyX - this.gap - 30;
  };

  window.GobbleGame = GobbleGame;
  window.GOBBLE_overlap = overlap;
})();
