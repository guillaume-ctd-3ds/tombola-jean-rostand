const assert = require("node:assert/strict"),
  fs = require("fs");
const { initial, prepare, validate } = new Function(
  "window",
  fs.readFileSync("js/lottery.js", "utf8") +
    ";return {initial,prepare,validate}"
)({ crypto: require("node:crypto").webcrypto });
const runs = 10000,
  counts = Array(50).fill(0);
for (let i = 0; i < runs; i++) {
  const s = initial();
  prepare(s);
  validate(s);
  assert.equal(s.deck.filter(Boolean).length, 10);
  assert.equal(s.deck.filter((x) => !x).length, 40);
  s.deck.forEach((v, j) => {
    if (v) counts[j]++;
  });
}
const frequency = (a) => (a.reduce((x, y) => x + y, 0) / a.length / runs) * 100;
console.log(
  JSON.stringify({
    runs,
    counts,
    first10: frequency(counts.slice(0, 10)),
    last40: frequency(counts.slice(10)),
    maxZ: Math.max(...counts.map((v) => Math.abs(v - 2000) / 40))
  })
);
assert(counts.every((n) => Math.abs(n - 2000) <= 5 * 40));
