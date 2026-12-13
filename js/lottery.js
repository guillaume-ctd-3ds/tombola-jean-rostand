"use strict";
var won = "Gagné",
  lost = "Perdu";
function initial(demo) {
  return {
    version: 3,
    demo: !!demo,
    school: "École Jean Rostand",
    title: "La roue de Noël",
    theme: "Noël",
    sound: true,
    volume: 55,
    confetti: true,
    timeA: 6,
    showOdds: false,
    counters: true,
    requirePayment: true,
    price: 200,
    total: 50,
    prizes: 10,
    gift: "",
    deck: null,
    log: [],
    paid: false,
    pending: false,
    closed: false
  };
}
function check(ok, msg) {
  if (!ok) throw Error(msg || "Données invalides ou incohérentes.");
}
function integer(n, min, max) {
  check(
    typeof n === "number" && n % 1 === 0 && n >= min && n <= max,
    "Nombre entier attendu entre " + min + " et " + max
  );
}
// La tranche finale incomplète favoriserait les premiers indices.
function randomIndex(size) {
  check(
    window.crypto && window.crypto.getRandomValues,
    "Web Crypto indisponible. Tirage impossible."
  );
  check(size, "Aucun élément disponible.");
  var a = new Uint32Array(1),
    limit = 4294967296 - (4294967296 % size);
  do {
    window.crypto.getRandomValues(a);
  } while (a[0] >= limit);
  return a[0] % size;
}
function prepare(s) {
  validate(s);
  check(s.deck === null && !s.closed);
  var deck = [];
  for (var n = 0; n < s.total; n++) deck.push(n < s.prizes);
  for (var i = deck.length - 1; i > 0; i--) {
    var j = randomIndex(i + 1),
      temp = deck[i];
    deck[i] = deck[j];
    deck[j] = temp;
  }
  s.deck = deck;
}
function stats(s) {
  var played = s.log.length,
    left = s.total - played,
    wins = 0;
  s.log.forEach(function (r) {
    if (r.result === won) wins++;
  });
  return {
    played: played,
    left: left,
    wins: wins,
    losses: played - wins,
    gifts: s.prizes - wins,
    rate: left ? (s.prizes - wins) / left : 0,
    revenue: played * s.price,
    forecast: s.total * s.price
  };
}
function money(cents) {
  return (cents / 100).toFixed(2).replace(".00", "").replace(".", ",") + " €";
}
function percent(rate) {
  return (
    (100 * rate).toLocaleString("fr-FR", { maximumFractionDigits: 2 }) + " %"
  );
}
function available(s) {
  check(!s.closed && !s.pending, "Session terminée ou résultat en attente.");
  check(
    stats(s).gifts > 0 && s.log.length < s.total,
    "Aucune participation possible."
  );
  check(
    window.crypto && window.crypto.getRandomValues,
    "Web Crypto indisponible."
  );
}
function authorize(s) {
  available(s);
  check(s.requirePayment && !s.paid, "Paiement déjà validé ou désactivé.");
  if (!s.deck) prepare(s);
  s.paid = true;
}
function launch(s) {
  available(s);
  check(!s.requirePayment || s.paid, "Validez le paiement avant de tourner.");
  if (!s.deck) prepare(s);
  var index = s.log.length;
  s.log.push({
    id: index + 1,
    date: Date.now(),
    amount: s.price,
    result: s.deck[index] ? won : lost,
    revenue: (index + 1) * s.price
  });
  s.paid = false;
  s.pending = true;
  if (s.log.length === s.total) s.closed = true;
}
function finish(s) {
  check(s.pending);
  s.pending = false;
}
function closeSession(s) {
  check(
    !s.paid && !s.pending && !s.closed,
    "Terminez la participation en cours."
  );
  s.closed = true;
}
function validate(s) {
  check(s && s.version === 3 && Array.isArray(s.log));
  [
    "demo",
    "sound",
    "confetti",
    "showOdds",
    "counters",
    "requirePayment",
    "paid",
    "pending",
    "closed"
  ].forEach(function (k) {
    check(typeof s[k] === "boolean");
  });
  ["school", "title", "gift"].forEach(function (k) {
    check(
      typeof s[k] === "string" &&
        s[k].length <= 100 &&
        (k === "gift" || s[k].trim()),
      "Nom ou titre invalide."
    );
  });
  check(["Noël", "Fête de fin d’année", "Neutre"].indexOf(s.theme) >= 0);
  integer(s.volume, 0, 100);
  integer(s.price, 0, 10000000);
  integer(s.total, 1, 10000);
  integer(s.prizes, 1, s.total);
  check(
    typeof s.timeA === "number" && s.timeA >= 0.1 && s.timeA <= 30,
    "Durée attendue entre 0,1 et 30 secondes."
  );
  check(!s.pending || s.log.length > 0);
  check(!s.paid || (s.requirePayment && !s.closed && !s.pending));
  check(s.log.length < s.total || s.closed);
  if (s.deck === null) {
    check(!s.log.length && !s.paid);
    return s;
  }
  check(Array.isArray(s.deck) && s.deck.length === s.total);
  var count = 0;
  s.deck.forEach(function (v) {
    check(typeof v === "boolean");
    if (v) count++;
  });
  check(count === s.prizes);
  s.log.forEach(function (r, i) {
    check(
      count > 0 &&
        i < s.total &&
        r.id === i + 1 &&
        r.amount === s.price &&
        r.revenue === r.id * s.price
    );
    integer(r.date, 1, 8640000000000000);
    check(r.result === (s.deck[i] ? won : lost));
    if (s.deck[i]) count--;
  });
  check(!s.paid || count > 0);
  return s;
}
