"use strict";
function clone(s) {
  return JSON.parse(JSON.stringify(s));
}
function decode(raw) {
  var data = JSON.parse(raw);
  if (data && data.format === "rostand-1.2")
    data = JSON.parse(decodeURIComponent(escape(atob(data.data))));
  return validate(data);
}
function Store(demo) {
  var key = "rostand.v3." + (demo ? "demo" : "reel"),
    raw = localStorage.getItem(key);
  this.key = key;
  this.state = raw === null ? initial(demo) : decode(raw);
  check(this.state.demo === demo);
  this.commit = function (next, backup) {
    var value = JSON.stringify(validate(next));
    check(next.demo === demo, "Cette sauvegarde appartient à un autre mode.");
    // Une restauration ou réinitialisation confirmée est le seul remplacement autorisé.
    if (!backup && raw !== null && (this.state.deck || this.state.closed)) {
      var previous = decode(raw);
      ["price", "total", "prizes", "gift", "deck"].forEach(function (k) {
        check(
          JSON.stringify(next[k]) === JSON.stringify(previous[k]),
          "Réserve, prix et gains verrouillés."
        );
      });
      check(!previous.closed || next.closed, "Session déjà clôturée.");
      check(
        next.log.length >= previous.log.length &&
          JSON.stringify(next.log.slice(0, previous.log.length)) ===
            JSON.stringify(previous.log),
        "Participation déjà consommée."
      );
    }
    try {
      check(
        localStorage.getItem(key) === raw,
        "Session modifiée dans un autre onglet. Rechargez la page."
      );
      if (backup)
        localStorage.setItem(key + ".avant", JSON.stringify(this.state));
      localStorage.setItem(key, value);
      check(localStorage.getItem(key) === value, "Conflit entre onglets.");
    } catch (e) {
      throw Error("Sauvegarde impossible. " + e.message);
    }
    this.state = next;
    raw = value;
  };
  // Le nouvel état ne devient visible qu’après écriture et relecture.
  this.change = function (fn) {
    var copy = clone(this.state);
    fn(copy);
    this.commit(copy);
  };
  this.replace = function (next) {
    validate(next);
    if (
      window.confirm(
        "Écraser toute la session " +
          (demo ? "de démonstration" : "RÉELLE") +
          " et son historique ? Une copie locale sera conservée."
      )
    ) {
      this.commit(next, true);
      return true;
    }
    return false;
  };
}
function migrate(raw, demo) {
  var old = JSON.parse(raw),
    next = initial(demo);
  check(old.version === 2 || old.version === 1, "Version ancienne inconnue.");
  [
    "school",
    "theme",
    "sound",
    "volume",
    "confetti",
    "timeA",
    "showOdds",
    "title"
  ].forEach(function (k) {
    if (old[k] !== undefined) next[k] = old[k];
  });
  if (next.title === "La grande tombola de Noël")
    next.title = "La roue de Noël";
  if (old.version === 2) {
    // Reprendre uniquement les effectifs configurés, jamais les résultats.
    integer(old.first, 0, 999999);
    integer(old.last, old.first, 999999);
    var excluded = {};
    if (old.exclude.trim())
      old.exclude.split(",").forEach(function (part) {
        var m = /^\s*(\d+)(?:\s*-\s*(\d+))?\s*$/.exec(part);
        check(m);
        var a = +m[1],
          b = +(m[2] || m[1]);
        check(a >= old.first && a <= b && b <= old.last);
        for (; a <= b; a++) excluded[a] = true;
      });
    next.total = old.last - old.first + 1 - Object.keys(excluded).length;
    next.prizes = old.gifts.length;
  }
  return validate(next);
}
function archiveKey(key) {
  return key.replace(".v3.", ".v2.");
}
function legacyData(key) {
  var old = localStorage.getItem(archiveKey(key));
  return old === null ? localStorage.getItem(key.replace(".v3.", ".v1.")) : old;
}
function legacyExport(key) {
  var raw = legacyData(key);
  return raw === null
    ? null
    : localStorage.getItem(archiveKey(key)) === null
      ? raw
      : backupText(raw, "rostand-1.1");
}
// La copie de secours est opaque à l'écran, sans prétendre au chiffrement.
function backupText(raw, format) {
  return JSON.stringify({
    format: format || "rostand-1.2",
    data: btoa(unescape(encodeURIComponent(raw)))
  });
}
