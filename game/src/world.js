// Gobble or Gone — the world ahead: obstacles, corn, feathers, haystacks.
// One job: decide what spawns, where, and how hard the next stretch is.
(function () {
  'use strict';
  var CFG = window.GOBBLE_CFG;
  var STAGES = window.GOBBLE_STAGES;
  var OBS = window.GOBBLE_OBSTACLES;

  function GobbleWorld() {
    this.reset();
  }

  GobbleWorld.prototype.reset = function () {
    this.distance = 0;
    this.obstacles = [];
    this.pickups = [];
    this.nextSpawnX = 900;
    this.spawnedHaystack = false;
  };

  GobbleWorld.prototype.stageIndex = function () {
    for (var i = 0; i < STAGES.length; i++) {
      if (this.distance < STAGES[i].to) return i;
    }
    return STAGES.length - 1;
  };

  GobbleWorld.prototype.stage = function () { return STAGES[this.stageIndex()]; };

  // Pick the next obstacle kind for the current stage.
  GobbleWorld.prototype.pickKind = function (stage) {
    var pool = stage.obstacles;
    // Haystacks are rare treats: at most one per ~700 m, and never twice in a row.
    var last = this.obstacles.length ? this.obstacles[this.obstacles.length - 1].kind : null;
    var kind;
    do {
      kind = pool[Math.floor(Math.random() * pool.length)];
    } while (kind === last && pool.length > 1);
    if (kind === 'haystack') {
      if (this.spawnedHaystack && this.distance - this.lastHaystackAt < 500) {
        kind = 'fence';
      } else {
        this.spawnedHaystack = true;
        this.lastHaystackAt = this.distance;
      }
    }
    return kind;
  };

  GobbleWorld.prototype.spawnAhead = function () {
    var stage = this.stage();
    var x = this.nextSpawnX;
    var kind = this.pickKind(stage);
    var def = OBS[kind];
    var y = CFG.groundY;
    // Flying knives cross at head height: slide under them, never jump into them.
    if (kind === 'knife') y = CFG.groundY - 60;
    this.obstacles.push({ kind: kind, x: x, y: y, w: def.w, h: def.h, passed: false, hit: false });

    // Corn trails: often after an obstacle, sometimes a lone arc.
    if (Math.random() < 0.62) {
      var baseX = x + def.w + 90 + Math.random() * 120;
      var n = 3 + Math.floor(Math.random() * 2);
      for (var i = 0; i < n; i++) {
        this.pickups.push({
          kind: 'corn',
          x: baseX + i * 46,
          y: CFG.groundY - 96 - Math.sin((i / Math.max(1, n - 1)) * Math.PI) * 46,
          taken: false
        });
      }
    }
    // A golden feather, rarely, high up — worth jumping for.
    if (Math.random() < 0.14) {
      this.pickups.push({ kind: 'feather', x: x + def.w + 320, y: CFG.groundY - 210, taken: false });
    }

    var gap = stage.gapMin + Math.random() * (stage.gapMax - stage.gapMin);
    this.nextSpawnX = x + def.w + gap;
  };

  // Move the world left by dx pixels; spawn more when the tail runs short.
  GobbleWorld.prototype.advance = function (dx, dt) {
    var d = dx * dt;
    this.distance += d / 14; // ~14 px = 1 metre.
    var i, o;
    for (i = 0; i < this.obstacles.length; i++) this.obstacles[i].x -= d;
    for (i = 0; i < this.pickups.length; i++) this.pickups[i].x -= d;
    this.nextSpawnX -= d;
    while (this.nextSpawnX < CFG.viewW + 300) this.spawnAhead();
    this.obstacles = this.obstacles.filter(function (ob) { return ob.x + ob.w > -200; });
    this.pickups = this.pickups.filter(function (p) { return p.x > -100; });
  };

  // Hitboxes are inset a few pixels from the art: a graze that looks like
  // a clear should count as a clear, never as a hit.
  GobbleWorld.prototype.obstacleBox = function (ob) {
    var def = OBS[ob.kind];
    if (def.low) return { x: ob.x + 3, y: ob.y - ob.h, w: ob.w - 6, h: 46 }; // branch hangs high: slide under
    if (def.flying) return { x: ob.x + 4, y: ob.y - 23, w: ob.w - 8, h: 20 };
    return { x: ob.x + 3, y: ob.y - ob.h + 6, w: ob.w - 6, h: ob.h - 6 };
  };

  window.GobbleWorld = GobbleWorld;
})();
