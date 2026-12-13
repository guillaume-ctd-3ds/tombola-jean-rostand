const fs = require("fs"),
  vm = require("vm"),
  assert = require("node:assert/strict"),
  acorn = require("acorn");
const data = {},
  ctx = {
    btoa,
    atob,
    window: { crypto: require("crypto").webcrypto },
    localStorage: {
      getItem: (k) => data[k] ?? null,
      setItem: (k, v) => {
        data[k] = v;
      }
    }
  };
vm.createContext(ctx);
for (let f of fs
  .readdirSync("js")
  .map((f) => "js/" + f)
  .concat("sw.js")) {
  let src = fs.readFileSync(f, "utf8");
  acorn.parse(src, { ecmaVersion: 5 });
  if (!["js/app.js", "sw.js"].includes(f)) vm.runInContext(src, ctx);
}
console.log("Syntaxe ES5 vérifiée");
const {
  initial,
  prepare,
  authorize,
  launch,
  finish,
  validate,
  won,
  lost,
  stats,
  Store,
  decode,
  backupText,
  records,
  csv,
  sectors
} = ctx;
function test(name, fn) {
  fn();
  console.log("✓", name);
}
function setup(deck) {
  let s = initial();
  s.total = deck.length;
  s.prizes = deck.filter(Boolean).length;
  s.deck = deck;
  return validate(s);
}
function turn(s) {
  authorize(s);
  launch(s);
  finish(s);
  validate(s);
}
test("Fisher-Yates, rejet et Web Crypto", () => {
  const crypto = ctx.window.crypto;
  let i = -1;
  ctx.window.crypto = { getRandomValues: (a) => (a[0] = i++) };
  assert.equal(ctx.randomIndex(50), 0);
  assert.equal(i, 1);
  let counts = [0, 0, 0];
  for (let j = 0; j < 3; j++)
    for (let k = 0; k < 2; k++) {
      let seq = [j, k];
      ctx.window.crypto.getRandomValues = (a) => (a[0] = seq.shift());
      const s = initial();
      s.total = 3;
      s.prizes = 1;
      prepare(s);
      counts[s.deck.indexOf(true)]++;
    }
  assert.deepEqual(counts, [2, 2, 2]);
  ctx.window.crypto = null;
  assert.throws(() => authorize(initial()), /Crypto/);
  ctx.window.crypto = crypto;
});
test("une autorisation pour un seul tour, même après rechargement", () => {
  const db = new Store(false);
  assert.throws(() => db.change(launch));
  db.change(authorize);
  assert.throws(() => db.change(authorize));
  assert.equal(stats(db.state).revenue, 0);
  const resumed = new Store(false);
  assert(resumed.state.paid);
  resumed.change(launch);
  assert.throws(() => resumed.change(launch));
  const again = new Store(false);
  assert(again.state.pending);
  assert.equal(again.state.log.length, 1);
  assert.equal(stats(again.state).revenue, 200);
  assert.throws(() => again.change(authorize));
  again.change(finish);
  assert.throws(() => again.change(launch));
  assert.throws(() => db.change(launch), /onglet/);
});
test("50 tours, recettes, distribution et limite automatique", () => {
  const s = setup(Array(40).fill(false).concat(Array(10).fill(true)));
  assert.equal(stats(s).rate, 0.2);
  for (let i = 1; i <= 50; i++) {
    turn(s);
    assert.equal(stats(s).revenue, 200 * i);
    assert.equal(s.log[i - 1].id, i);
    if (i === 25) assert.equal(ctx.money(stats(s).revenue), "50 €");
    if (i === 40) assert.equal(stats(s).rate, 1);
  }
  assert(s.closed);
  assert.equal(stats(s).wins, 10);
  assert.equal(stats(s).losses, 40);
  assert.equal(stats(s).revenue, 10000);
  assert.throws(() => turn(s));
});
test("épuisement anticipé, y compris sans validation", () => {
  for (let requirePayment of [true, false]) {
    let s = setup([true, false, false]);
    s.requirePayment = requirePayment;
    if (requirePayment) authorize(s);
    launch(s);
    finish(s);
    assert.equal(stats(s).rate, 0);
    assert.throws(() => authorize(s));
    assert.throws(() => launch(s));
    assert.equal(stats(s).left, 2);
    ctx.closeSession(s);
    assert(s.closed);
    validate(s);
  }
  let s = setup([true]);
  turn(s);
  assert(s.closed);
});
test("verrouillage, erreur d’écriture et isolation", () => {
  const demo = new Store(true);
  demo.change(authorize);
  assert.throws(() => demo.change((s) => (s.price = 125)), /verrouillés/);
  assert.throws(() => demo.change(ctx.closeSession));
  const write = ctx.localStorage.setItem;
  ctx.localStorage.setItem = () => {
    throw Error("quota");
  };
  assert.throws(() => demo.change(launch), /quota/);
  ctx.localStorage.setItem = write;
  assert(demo.state.paid);
  assert.equal(demo.state.log.length, 0);
  demo.change(launch);
  const real = new Store(false);
  assert.throws(() => real.commit(demo.state, true));
  assert.equal(real.state.log.length, 1);
  assert.notEqual(real.key, demo.key);
});
test("historique, montants en centimes et CSV", () => {
  let s = setup([false, true]);
  s.price = 235;
  turn(s);
  turn(s);
  assert.equal(records(s, 1).length, 1);
  assert.equal(records(s, 2).length, 1);
  let c = csv(s);
  assert.equal(c.charCodeAt(0), 65279);
  assert(c.includes('"2,35";"Gagné";"4,70"'));
});
test("migration sans conversion des tickets, JSON et confirmation", () => {
  const raw = JSON.stringify({
    version: 2,
    school: "Test",
    first: 1,
    last: 20,
    exclude: "3,5-8",
    gifts: [{}, {}],
    log: [{ ticket: 7 }],
    pending: { ticket: 8 },
    volume: 38
  });
  const s = ctx.migrate(raw, false);
  assert.equal(s.total, 15);
  assert.equal(s.prizes, 2);
  assert.equal(s.volume, 38);
  assert.equal(s.log.length, 0);
  assert(!s.paid && !s.pending);
  const db = new Store(false),
    before = data[db.key];
  ctx.window.confirm = () => false;
  db.replace(s);
  assert.equal(data[db.key], before);
  ctx.window.confirm = () => true;
  db.replace(s);
  assert.equal(data[db.key + ".avant"], before);
  db.replace(decode(backupText(before)));
  assert.equal(data[db.key], before);
  for (let bad of [
    { version: 2 },
    { prizes: 51 },
    { price: 1.5 },
    { deck: [] },
    { pending: true, paid: true },
    { log: [{ id: 1 }] }
  ])
    assert.throws(() => validate({ ...db.state, ...bad }));
});
test("angles et proportions de 0 à 100 %", () => {
  for (let n = 1; n <= 100; n++)
    for (let i = 0; i <= n; i++) {
      let parts = sectors(i / n);
      assert(Math.abs(parts.reduce((v, p) => v + p.width, 0) - 1) < 1e-12);
      assert(
        Math.abs(parts.reduce((v, p) => v + (p.win ? p.width : 0), 0) - i / n) <
          1e-12
      );
      for (let win of [true, false])
        if (win ? i : i < n) {
          let a = ctx.outcomeAngle(parts, { result: win ? won : lost, id: n });
          assert(
            parts.some(
              (p) =>
                p.win === win &&
                Math.abs(a + ctx.tau * p.center - 7 * ctx.tau) < 1e-10
            )
          );
        }
    }
});
