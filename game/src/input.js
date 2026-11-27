// Gobble or Gone — keyboard and mouse input, edge-triggered presses.
(function () {
  'use strict';

  function GobbleInput(canvas) {
    this.keys = {};
    this.pressed = {};
    this.mouseX = 0;
    this.mouseY = 0;
    this.clicked = false;
    this.canvas = canvas;
    var self = this;

    window.addEventListener('keydown', function (e) {
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(e.code) >= 0) {
        e.preventDefault();
      }
      if (!self.keys[e.code]) self.pressed[e.code] = true;
      self.keys[e.code] = true;
    });
    window.addEventListener('keyup', function (e) { self.keys[e.code] = false; });
    window.addEventListener('blur', function () { self.keys = {}; });

    canvas.addEventListener('mousemove', function (e) {
      var r = canvas.getBoundingClientRect();
      self.mouseX = (e.clientX - r.left) * (canvas.width / r.width);
      self.mouseY = (e.clientY - r.top) * (canvas.height / r.height);
    });
    canvas.addEventListener('mousedown', function (e) {
      var r = canvas.getBoundingClientRect();
      self.mouseX = (e.clientX - r.left) * (canvas.width / r.width);
      self.mouseY = (e.clientY - r.top) * (canvas.height / r.height);
      self.clicked = true;
    });
  }

  GobbleInput.prototype.down = function (code) { return !!this.keys[code]; };

  GobbleInput.prototype.wasPressed = function (code) {
    if (this.pressed[code]) { this.pressed[code] = false; return true; }
    return false;
  };

  GobbleInput.prototype.jumpPressed = function () {
    return this.wasPressed('Space') || this.wasPressed('ArrowUp') || this.wasPressed('KeyW');
  };

  GobbleInput.prototype.slideHeld = function () {
    return this.down('ArrowDown') || this.down('KeyS');
  };

  GobbleInput.prototype.slidePressed = function () {
    return this.wasPressed('ArrowDown') || this.wasPressed('KeyS') || this.wasPressed('KeyH');
  };

  GobbleInput.prototype.sprintHeld = function () {
    return this.down('ArrowRight') || this.down('KeyD');
  };

  GobbleInput.prototype.slowHeld = function () {
    return this.down('ArrowLeft') || this.down('KeyA');
  };

  GobbleInput.prototype.confirmPressed = function () {
    return this.wasPressed('Enter') || this.wasPressed('Space') || this.wasPressed('KeyR');
  };

  GobbleInput.prototype.wasClicked = function () {
    if (this.clicked) { this.clicked = false; return true; }
    return false;
  };

  GobbleInput.prototype.endFrame = function () { this.pressed = {}; };

  window.GobbleInput = GobbleInput;
})();
