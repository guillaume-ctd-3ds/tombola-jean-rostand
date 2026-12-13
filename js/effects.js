"use strict";
var audio;
function unlock() {
  try {
    var AudioClass = window.AudioContext || window.webkitAudioContext;
    if (!audio) audio = new AudioClass();
    if (audio.state !== "running") audio.resume();
  } catch (e) {
    audio = null;
  }
}
function tone(hz, len, delay) {
  if (!audio || !db.state.sound || !db.state.volume) return;
  try {
    var o = audio.createOscillator(),
      v = audio.createGain(),
      t = audio.currentTime + delay;
    o.frequency.value = hz;
    o.connect(v);
    v.connect(audio.destination);
    v.gain.setValueAtTime(db.state.volume / 500, t);
    v.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.start(t);
    o.stop(t + len);
  } catch (e) {
    audio = null;
  }
}
function celebrate() {
  [523, 659, 784, 1047, 784, 1047].forEach(function (f, i) {
    tone(f, 0.42, i * 0.126);
  });
  if (!db.state.confetti) return;
  var el = document.createElement("canvas");
  el.className = "confetti";
  el.width = 800;
  el.height = 600;
  document.body.appendChild(el);
  var c = el.getContext("2d");
  run(
    3200,
    function (t) {
      c.clearRect(0, 0, 800, 600);
      for (var i = 1; i <= 75; i++) {
        c.fillStyle = ["#ffd05e", "#fc4851", "#40dcad", "#fff"][i % 4];
        c.fillRect(
          ((i * 137) % 800) + 22 * Math.sin(10 * t + i),
          1050 * t - ((i * 47) % 420),
          9 * Math.cos(i + t * 20),
          12
        );
      }
    },
    function () {
      el.parentNode.removeChild(el);
    }
  );
}
