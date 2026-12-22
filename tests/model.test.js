const test = require("node:test"), assert = require("node:assert/strict");
const { model, Refugi } = require("./helpers.js");
const dog = { type: 1, name: "Lola", ageMonths: 48, gender: 2, size: 2, fur: 1, mixed: 1, colors: 2, vaccinated: 1,
  dewormed: 1, sterilized: 1, health: 1, quantity: 1, photos: 2, videos: 0, description: "Gentle and calm." };

test("the browser version matches scikit-learn", () => {
  assert.ok(model.parity.x.length >= 40);
  assert.ok(Refugi.parity(model) < 1e-3);
});
test("probabilities are valid and care stays within 30 days", () => {
  for (const x of model.parity.x) {
    const p = Refugi.proba(model, x);
    assert.ok(p.every(v => v >= 0 && v <= 1));
    assert.ok(Math.abs(p.reduce((a, b) => a + b, 0) - 1) < 1e-9);
  }
  const e = Refugi.estimate(model, dog);
  assert.ok(e.care30 > 0 && e.care30 <= 30);
  assert.equal(e.monthly, e.long >= model.cut);
});
test("a missing answer is refused instead of guessed", () => {
  assert.throws(() => Refugi.estimate(model, { ...dog, size: NaN }), /missing feature: MaturitySize/);
});
test("placeholder names do not count as names", () => {
  for (const name of ["No Name Yet", "sem nome", "N/A", "", "Bo"]) assert.equal(Refugi.features({ ...dog, name }).has_name, 0);
  assert.equal(Refugi.features(dog).has_name, 1);
});
test("a damaged model fails the parity check", () => {
  const bad = structuredClone(model);
  bad.base[4] += 1;
  assert.ok(Refugi.parity(bad) > 1e-3);
});
test("shelter ranges need at least five listings", () => {
  assert.equal(Refugi.range(model, 4, 100, 1000), null);
  const [low, high] = Refugi.range(model, 5, 100, 1000);
  assert.ok(low < 100 && high > 100);
  assert.equal(Refugi.range(model, 5, 100, 110)[1], 110);
});
