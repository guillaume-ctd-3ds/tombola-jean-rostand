"use strict";
var tau = 2 * Math.PI;
// Le centre du premier secteur se trouve à midi.
function target(index, count) {
  return tau * (7 - index / count);
}
function run(ms, frame, done) {
  var last = null,
    t = 0;
  function step(now) {
    if (document.hidden) {
      last = null;
      return;
    }
    if (last !== null) t += now - last;
    last = now;
    frame(Math.min(t / ms, 1));
    if (t >= ms) {
      document.removeEventListener("visibilitychange", visibility);
      done();
    } else handle = requestAnimationFrame(step);
  }
  function visibility() {
    last = null;
    if (!document.hidden) {
      cancelAnimationFrame(handle);
      handle = requestAnimationFrame(step);
    }
  }
  document.addEventListener("visibilitychange", visibility);
  var handle = requestAnimationFrame(step);
}
function spin(canvas, angle, count, seconds, done) {
  var prev = -1;
  run(
    seconds * 1000,
    function (t) {
      var a = angle * (t * t * (3 - 2 * t)),
        tick = Math.floor((a * Math.min(24, count)) / tau + 0.5);
      canvas.style.webkitTransform = canvas.style.transform =
        "rotate(" + a + "rad)";
      if (prev !== tick) {
        tone(850, 0.032, 0);
        prev = tick;
      }
    },
    done
  );
}
// Les secteurs sont décrits en fractions de tour depuis midi.
function sectors(rate) {
  var small = Math.min(rate, 1 - rate),
    groups = small === 0 ? 4 : Math.max(1, Math.min(4, Math.floor(small * 24))),
    out = [],
    start = 0;
  function add(win, width) {
    if (!width) return;
    var count = Math.max(1, Math.round(width * 10)),
      part = width / count;
    for (var j = 0; j < count; j++) {
      out.push({ win: win, width: part, center: start + part / 2 });
      start += part;
    }
  }
  for (var i = 0; i < groups; i++) {
    add(true, rate / groups);
    add(false, (1 - rate) / groups);
  }
  return out;
}
function outcomeAngle(parts, r) {
  var matches = parts.filter(function (part) {
    return part.win === (r.result === won);
  });
  return target(matches[r.id % matches.length].center, 1);
}
function outcomeWheel(canvas, parts) {
  var c = canvas.getContext("2d"),
    red = false;
  canvas.style.webkitTransform = canvas.style.transform = "rotate(0rad)";
  c.clearRect(0, 0, 800, 800);
  parts.forEach(function (part, i) {
    var a = part.width * Math.PI;
    if (!part.win) red = !red;
    c.save();
    c.translate(400, 400);
    c.rotate(part.center * tau - Math.PI / 2);
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, 398, -a, a);
    c.closePath();
    c.fillStyle = part.win
      ? i % 2
        ? "#006553"
        : "#008263"
      : red
        ? "#bd2033"
        : "#ffebc5";
    c.fill();
    c.lineWidth = Math.min(3, part.width * 350);
    c.strokeStyle = "#ffdb83";
    c.stroke();
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = part.win ? "#ffdb75" : red ? "#fff5db" : "#b41f31";
    c.font = "bold " + Math.min(54, 1300 * part.width) + "px Arial";
    c.fillText(part.win ? "GAGNÉ" : "PERDU", 280, 0, 190);
    c.font = Math.min(73, 850 * part.width) + "px Georgia";
    c.fillText(part.win ? "★" : "♡", 143, 0);
    c.restore();
  });
}
