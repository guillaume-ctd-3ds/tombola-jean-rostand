"use strict";
var db,
  busy = false,
  demo = location.hash === "#demo",
  conflict = false;
function $(id) {
  return document.getElementById(id);
}
function esc(t) {
  return String(t)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
function attempt(fn) {
  try {
    fn();
  } catch (e) {
    window.alert(e.message);
  }
}
function show(html) {
  ["sound", "settings", "start", "pay"].forEach(function (k) {
    $(k).tabIndex = -1;
  });
  $("panel").innerHTML = html;
  $("overlay").hidden = false;
  $("overlay").scrollTop = 0;
  $("overlay").style.height = "100%";
  document.body.style.overflow = "hidden";
  var btn = $("panel").querySelector("button");
  if (btn) btn.focus();
}
function closePanel() {
  ["sound", "settings", "start", "pay"].forEach(function (k) {
    $(k).tabIndex = 0;
  });
  $("overlay").hidden = true;
  document.body.style.overflow = "";
}
function mode() {
  attempt(function () {
    localStorage.setItem("rostand.mode", demo ? "reel" : "demo");
    location.replace(location.href.split("#")[0] + (demo ? "#reel" : "#demo"));
    location.reload();
  });
}
function soundIcon() {
  $("waves").setAttribute(
    "d",
    db.state.sound ? "M15 8q4 4 0 8m3-11q7 7 0 14" : "M16 9l6 6m0-6l-6 6"
  );
  $("sound").setAttribute("aria-pressed", String(db.state.sound));
}
var parts;
function summary(s) {
  var a = stats(s);
  return (
    "<p>Participations : " +
    s.total +
    " prévues · " +
    a.played +
    " réalisées · " +
    a.left +
    " restantes</p><p>" +
    a.wins +
    " gagnants · " +
    a.losses +
    " perdants</p><p>Cadeaux : " +
    a.wins +
    " distribués · " +
    a.gifts +
    " restants</p><p>Réalisation : " +
    percent(a.played / s.total) +
    " · Chance actuelle : " +
    percent(a.rate) +
    "</p><p>" +
    money(s.price) +
    " par tour · Recettes théoriques" +
    (s.demo ? " simulées" : "") +
    " : <strong>" +
    money(a.revenue) +
    "</strong> · Prévision à pleine capacité : " +
    money(a.forecast) +
    "</p><small>Ces montants ne vérifient pas le contenu de la caisse.</small>"
  );
}
function render() {
  var s = db.state,
    a = stats(s),
    blocked =
      busy ||
      conflict ||
      s.pending ||
      s.closed ||
      !a.gifts ||
      !window.crypto ||
      !window.crypto.getRandomValues;
  document.body.className =
    s.theme === "Noël" ? "" : s.theme === "Neutre" ? "plain" : "party";
  $("school").textContent = s.school;
  $("title").textContent = document.title = s.title;
  $("price").textContent = money(s.price);
  $("counts").hidden = !s.counters;
  $("played").textContent = a.played + " / " + s.total;
  $("winners").textContent = a.wins;
  $("remaining").textContent = a.gifts;
  $("chance").textContent = s.showOdds
    ? percent(a.rate) + " de chances de gagner"
    : "";
  $("message").textContent = conflict
    ? "Session modifiée ailleurs. Rechargez la page."
    : !a.gifts
      ? "Tous les cadeaux ont été remportés !"
      : !window.crypto || !window.crypto.getRandomValues
        ? "Web Crypto indisponible. Tirage impossible."
        : "";
  $("pay").hidden = !s.requirePayment;
  $("pay").disabled = !!(blocked || s.paid);
  $("pay").textContent = s.paid ? "✓ Paiement reçu" : "Paiement reçu";
  $("start").disabled = !!(blocked || (s.requirePayment && !s.paid));
  $("settings").disabled = busy;
  soundIcon();
  parts = sectors(a.rate);
  outcomeWheel($("wheel"), parts);
  if (s.pending) result(false);
  else if (s.closed || !a.gifts) endScreen();
}
function manualClose() {
  var a = stats(db.state);
  if (
    confirm(
      "Clôturer définitivement avec " +
        a.left +
        " participations non réalisées et " +
        a.gifts +
        " cadeaux restants ?"
    )
  ) {
    attempt(function () {
      db.change(closeSession);
      render();
    });
  }
}
function endScreen() {
  var s = db.state,
    a = stats(s);
  show(
    '<div class="art">🎄</div><h2>' +
      (!a.gifts
        ? "Tous les cadeaux ont été remportés !"
        : "Merci à tous pour votre participation !") +
      "</h2><p>" +
      (s.closed
        ? "Session clôturée."
        : "Participations suspendues. Ne plus encaisser de paiement.") +
      "</p>" +
      summary(s) +
      '<p><button id="history">Historique et réglages</button><button id="results">Exporter les résultats</button>' +
      (!s.closed ? '<button id="stop">Clôturer la session</button>' : "") +
      "</p>"
  );
  $("history").onclick = function () {
    admin(true);
  };
  $("results").onclick = function () {
    output("resultats", endScreen);
  };
  if ($("stop")) $("stop").onclick = manualClose;
}
function result(fresh) {
  busy = false;
  var s = db.state,
    win = s.log[s.log.length - 1].result === won;
  show(
    '<div class="art" id="symbol">' +
      (win ? "🎁" : "💛") +
      "</div><h2>" +
      (win ? "Bravo, tu as gagné !" : "Pas de chance cette fois-ci !") +
      "</h2><p>" +
      (win
        ? esc(s.gift)
        : s.theme === "Noël"
          ? "Joyeux Noël !"
          : "Merci pour ta participation !") +
      "</p>" +
      (win && !stats(s).gifts
        ? "<p><strong>Tous les cadeaux ont été remportés !</strong><br>Ne plus encaisser de paiement.</p>"
        : "") +
      '<button class="primary" id="next">Participant suivant</button>'
  );
  $("next").onclick = function () {
    attempt(function () {
      db.change(finish);
      closePanel();
      render();
    });
  };
  if (fresh && win) celebrate();
  if (fresh && !win && s.confetti) {
    var heart = $("symbol");
    run(
      900,
      function (t) {
        heart.style.transform =
          "scale(" + (1 + 0.18 * Math.sin(t * Math.PI)) + ")";
      },
      function () {}
    );
  }
}
function animate() {
  var s = db.state,
    r = s.log[s.log.length - 1];
  busy = true;
  $("pay").disabled = $("start").disabled = $("settings").disabled = true;
  spin($("wheel"), outcomeAngle(parts, r), parts.length, s.timeA, function () {
    result(true);
  });
}
function boot() {
  // Une icône iOS peut rouvrir l’URL de base sans fragment.
  try {
    if (!location.hash) demo = localStorage.getItem("rostand.mode") === "demo";
    if (demo || location.hash === "#reel")
      localStorage.setItem("rostand.mode", demo ? "demo" : "reel");
  } catch (ignore) {}
  $("demo").textContent = demo ? "MODE DÉMONSTRATION" : "";
  Array.prototype.forEach.call(
    document.querySelectorAll(".rim"),
    function (rim) {
      for (var i = 0; i < 32; i++) {
        var bulb = document.createElement("i");
        bulb.style.left = 48.725 + 47.5 * Math.cos((tau * i) / 32) + "%";
        bulb.style.top = 48.725 + 47.5 * Math.sin((tau * i) / 32) + "%";
        rim.appendChild(bulb);
      }
    }
  );
  try {
    db = new Store(demo);
    var legacy = legacyData(db.key);
    if (localStorage.getItem(db.key) === null && legacy !== null) {
      show(
        '<h2>Ancienne session détectée</h2><p>Chaque tour est désormais payant. Sauvegardez l’ancienne session avant de continuer. Elle restera archivée et ses résultats ne seront pas comptabilisés.</p><textarea id="legacy" readonly></textarea><p><a id="oldFile" download="tombola-archive.json">Télécharger la sauvegarde</a></p><button id="migrate">Reprendre la configuration</button><button id="defaults">Utiliser les réglages initiaux</button><button id="switch">Changer de mode</button>'
      );
      $("legacy").value = legacyExport(db.key);
      $("switch").onclick = mode;
      var startNew = function (useOld) {
        attempt(function () {
          var next = useOld ? migrate(legacy, demo) : initial(demo);
          if (
            confirm(
              "Créer une nouvelle session " +
                (demo ? "de démonstration" : "réelle") +
                " sans reprendre les anciens résultats ?"
            )
          ) {
            db.commit(next);
            location.reload();
          }
        });
      };
      $("migrate").onclick = function () {
        startNew(true);
      };
      $("defaults").onclick = function () {
        startNew(false);
      };
      $("oldFile").href = URL.createObjectURL(
        new Blob([$("legacy").value], { type: "application/json" })
      );
      return;
    }
    db.commit(db.state);
  } catch (e) {
    show(
      "<h2>Session inaccessible</h2><p>Stockage indisponible ou données corrompues. Tirages bloqués.</p><p>" +
        esc(e.message) +
        '</p><textarea id="raw" readonly></textarea><button id="repair">Restaurer un JSON</button><button id="switch">Changer de mode</button>'
    );
    $("switch").onclick = mode;
    var key = "rostand.v3." + (demo ? "demo" : "reel");
    $("repair").onclick = function () {
      attempt(function () {
        var restored = decode(prompt("Collez une sauvegarde JSON valide."));
        check(restored.demo === demo, "Mode incompatible.");
        if (confirm("Sauvegarder les données actuelles puis restaurer ?")) {
          localStorage.setItem(key + ".avant", localStorage.getItem(key) || "");
          localStorage.setItem(key, JSON.stringify(restored));
          location.reload();
        }
      });
    };
    try {
      $("raw").value = backupText(localStorage.getItem(key) || "");
    } catch (ignore) {}
    return;
  }
  $("sound").onclick = function () {
    unlock();
    attempt(function () {
      db.change(function (s) {
        s.sound = !s.sound;
      });
      soundIcon();
      tone(660, 0.25, 0);
    });
  };
  $("settings").onclick = function () {
    if ($("overlay").hidden) admin(false);
  };
  $("pay").onclick = function () {
    if (busy || conflict || !$("overlay").hidden || this.disabled) return;
    attempt(function () {
      db.change(authorize);
      render();
    });
  };
  $("start").onclick = function () {
    if (!$("overlay").hidden || busy || db.state.pending || this.disabled)
      return;
    unlock();
    attempt(function () {
      db.change(launch);
      animate();
    });
  };
  window.addEventListener("storage", function (e) {
    if (!e.key || e.key === db.key) {
      conflict = true;
      $("pay").disabled = $("start").disabled = true;
      $("message").textContent =
        "Session modifiée ailleurs. Rechargez la page.";
    }
  });
  render();
}
boot();
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  var workers = navigator.serviceWorker;
  function verify() {
    $("offline").textContent = "Cache hors connexion non vérifié";
    if (workers.controller) workers.controller.postMessage("verify");
  }
  workers.addEventListener("message", function (e) {
    if (e.source === workers.controller && e.data === "ready")
      $("offline").textContent = "✓ Disponible hors connexion";
  });
  workers.addEventListener("controllerchange", verify);
  window.addEventListener("pageshow", verify);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) verify();
  });
  workers
    .register("./sw.js")
    .then(function () {
      return workers.ready;
    })
    .then(verify)
    .catch(function () {
      $("offline").textContent = "Cache hors connexion indisponible";
    });
} else $("offline").textContent = "Mode hors connexion indisponible";
