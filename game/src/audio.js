// Gobble or Gone — all sound is synthesized with Web Audio. No audio files.
(function () {
  'use strict';

  function GobbleAudio() {
    this.ctx = null;
    this.muted = false;
    this.musicOn = false;
    this.musicTimer = 0;
    this.musicStep = 0;
  }

  GobbleAudio.prototype.ensure = function () {
    if (!this.ctx) {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      } catch (e) { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  };

  GobbleAudio.prototype.tone = function (freq, dur, type, vol, slideTo, delay) {
    if (this.muted || !this.ctx) return;
    var t0 = this.ctx.currentTime + (delay || 0);
    var osc = this.ctx.createOscillator();
    var gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.15, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  };

  // The turkey's signature gobble: three fast descending clucks.
  GobbleAudio.prototype.gobble = function () {
    var self = this;
    [0, 0.09, 0.18].forEach(function (d, i) {
      self.tone(420 - i * 60, 0.09, 'square', 0.12, 180, d);
      self.tone(640 - i * 80, 0.07, 'triangle', 0.08, 300, d + 0.02);
    });
  };

  GobbleAudio.prototype.jump = function () { this.tone(280, 0.16, 'sine', 0.14, 620); };
  GobbleAudio.prototype.slide = function () { this.tone(300, 0.12, 'sawtooth', 0.06, 140); };
  GobbleAudio.prototype.corn = function () {
    this.tone(880, 0.09, 'triangle', 0.14);
    this.tone(1320, 0.14, 'triangle', 0.12, null, 0.07);
  };
  GobbleAudio.prototype.feather = function () {
    var self = this;
    [523, 659, 784, 1046].forEach(function (f, i) { self.tone(f, 0.16, 'triangle', 0.12, null, i * 0.07); });
  };
  GobbleAudio.prototype.thud = function () { this.tone(140, 0.22, 'sawtooth', 0.2, 55); };
  GobbleAudio.prototype.spotted = function () {
    this.tone(980, 0.1, 'square', 0.1, 980);
    this.tone(980, 0.1, 'square', 0.1, 980, 0.14);
  };
  GobbleAudio.prototype.fanfare = function () {
    var self = this;
    [523, 659, 784, 1046, 1318].forEach(function (f, i) { self.tone(f, 0.28, 'triangle', 0.14, null, i * 0.11); });
  };
  GobbleAudio.prototype.sadTrombone = function () {
    var self = this;
    [[392, 0.35], [370, 0.35], [349, 0.35], [330, 0.8]].forEach(function (n, i) {
      var t = i * 0.34;
      self.tone(n[0], n[1], 'sawtooth', 0.09, n[0] * 0.94, t);
    });
  };
  GobbleAudio.prototype.click = function () { this.tone(700, 0.05, 'square', 0.08); };
  GobbleAudio.prototype.stageClear = function () {
    var self = this;
    [659, 784, 988].forEach(function (f, i) { self.tone(f, 0.2, 'triangle', 0.13, null, i * 0.09); });
  };

  // A light autumn pluck loop: two bars of a major-key walk, quiet.
  GobbleAudio.prototype.musicTick = function (dt) {
    if (this.muted || !this.ctx || !this.musicOn) return;
    this.musicTimer -= dt;
    if (this.musicTimer > 0) return;
    this.musicTimer = 0.42;
    var notes = [262, 330, 392, 494, 392, 330, 294, 370];
    var n = notes[this.musicStep % notes.length];
    this.musicStep += 1;
    this.tone(n, 0.3, 'triangle', 0.045);
    if (this.musicStep % 4 === 0) this.tone(n / 2, 0.4, 'sine', 0.05);
  };

  GobbleAudio.prototype.toggleMute = function () {
    this.muted = !this.muted;
    return this.muted;
  };

  window.GobbleAudio = GobbleAudio;
})();
