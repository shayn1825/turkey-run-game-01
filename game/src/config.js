// Gobble or Gone — tuning, palette and stage table.
// One job: every number the rest of the game reads, in one place.
(function () {
  'use strict';

  var CFG = {
    viewW: 1280,
    viewH: 720,
    groundY: 600,
    turkeyX: 230,
    gravity: 2600,
    jumpVel: -1020,
    baseSpeed: 330,
    sprintSpeed: 470,
    slowSpeed: 225,
    slideTime: 0.55,
    hideTime: 2.4,
    invulnTime: 1.3,
    startLives: 3,
    startGap: 280,
    caughtGap: 0,
    escapeDistance: 2000,
    cornScore: 25,
    featherScore: 100,
    stageBonus: 250,
    escapeBonus: 500
  };

  // Autumn palette: warm golds, barn red, leaf orange, deep brown.
  var PALETTE = {
    skyFarm: ['#ffd98a', '#f7b733', '#e88f2a'],
    skyBarn: ['#f2c14e', '#d97b2b', '#a34d1c'],
    skyKitchen: ['#e8a04c', '#c96a2e', '#8a3d16'],
    skyEscape: ['#ffb347', '#ff7e3d', '#7a2d5e'],
    groundFarm: '#8a5a2b',
    groundBarn: '#6e4520',
    groundKitchen: '#7c4a2d',
    groundEscape: '#5d7a35',
    wood: '#6b3f1d',
    barnRed: '#a83226',
    leafOrange: '#e07b24',
    leafGold: '#f2b234',
    leafRed: '#c0392b',
    turkeyBrown: '#7a4a21',
    turkeyDark: '#5d3617',
    turkeyLight: '#a06a35',
    featherGold: '#d98e1f',
    wattleRed: '#d92b2b',
    farmerShirt: '#3e6fb0',
    farmerOveralls: '#2e4a6e',
    farmerSkin: '#f2c79b',
    straw: '#e8c85a',
    ovenSteel: '#8d99a6',
    ovenFire: '#ff6a00',
    knifeSteel: '#dfe6ee'
  };

  // Stages: name, distance band, backdrop, obstacle pool, scroll speed.
  var STAGES = [
    {
      name: 'STAGE 1 — THE FARMYARD',
      from: 0, to: 600,
      backdrop: 'farm',
      speedMul: 1.0,
      obstacles: ['fence', 'haybale', 'pumpkin', 'haystack'],
      gapMin: 380, gapMax: 720
    },
    {
      name: 'STAGE 2 — THE BARN & WOODS',
      from: 600, to: 1400,
      backdrop: 'barn',
      speedMul: 1.12,
      obstacles: ['log', 'puddle', 'branch', 'fence', 'haystack'],
      gapMin: 340, gapMax: 640
    },
    {
      name: 'STAGE 3 — THE KITCHEN',
      from: 1400, to: 2000,
      backdrop: 'kitchen',
      speedMul: 1.25,
      obstacles: ['oven', 'knife', 'pot', 'fence'],
      gapMin: 320, gapMax: 580
    }
  ];

  // Obstacle shapes: width, height, how to beat it, damage on hit.
  var OBSTACLES = {
    fence:    { w: 26, h: 74, beat: 'JUMP IT!', damage: 1 },
    haybale:  { w: 78, h: 64, beat: 'JUMP IT!', damage: 1 },
    pumpkin:  { w: 52, h: 42, beat: 'JUMP IT!', damage: 1 },
    log:      { w: 96, h: 46, beat: 'JUMP IT!', damage: 1 },
    puddle:   { w: 120, h: 14, beat: 'SPRINT THROUGH', damage: 0 },
    branch:   { w: 90, h: 92, beat: 'SLIDE UNDER!', damage: 1, low: true },
    oven:     { w: 150, h: 120, beat: 'JUMP THE OVEN!', damage: 1 },
    knife:    { w: 92, h: 26, beat: 'SLIDE UNDER!', damage: 1, flying: true },
    pot:      { w: 64, h: 52, beat: 'JUMP IT!', damage: 1 },
    haystack: { w: 96, h: 92, beat: 'HIDE! PRESS DOWN', damage: 0, hide: true }
  };

  window.GOBBLE_CFG = CFG;
  window.GOBBLE_PALETTE = PALETTE;
  window.GOBBLE_STAGES = STAGES;
  window.GOBBLE_OBSTACLES = OBSTACLES;
})();
