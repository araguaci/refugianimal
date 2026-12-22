const test = require("node:test"), assert = require("node:assert/strict");
const { demo } = require("./helpers.js");
const item = (doc, value, cat = 0) => ({ cat, doc, value });

test("raised plus missing always equals the goal", () => {
  const { D } = demo(), { model } = require("./helpers.js");
  for (const c of D.all(model)) { assert.ok(c.goal > 0); assert.equal(c.raised + c.left, c.goal); }
});
test("donations outside the limits are refused", () => {
  const { D, get } = demo(), c = get("lola");
  for (const v of [0, 4, 5.5, 501, -10, NaN]) assert.equal(D.check(c, v), "range");
  assert.equal(D.check(c, c.left + 1), "over");
  assert.equal(D.check(c, 5), "");
  assert.throws(() => D.give(c, 4));
});
test("the company match stops at its budget", () => {
  const { D, get } = demo(), before = get("frida");
  assert.equal(D.give(before, 50).match, 50);
  assert.equal(D.give(get("frida"), 50).match, before.matchLeft - 50);
  assert.equal(get("frida").matchLeft, 0);
  assert.equal(get("frida").raised, before.raised + 100 + before.matchLeft);
});
test("a new campaign receives nothing before review", () => {
  const { D, get } = demo(), id = D.publish({ ...get("lola").d });
  assert.equal(D.check(get(id), 20), "pending");
  D.approve(id);
  assert.equal(D.check(get(id), 20), "");
});
test("accounts are required, checked and used once", () => {
  const { D, get } = demo();
  assert.equal(D.checkReport(get("mingau"), [item("A", 90)]), "closed");
  D.give(get("mingau"), get("mingau").left);
  const c = get("mingau"), min = c.raised * D.MINSPENT;
  assert.equal(c.left, 0);
  assert.equal(D.checkReport(c, []), "empty");
  assert.equal(D.checkReport(c, [item("", 90)]), "fields");
  assert.equal(D.checkReport(c, [item("A", NaN)]), "fields");
  assert.equal(D.checkReport(c, [item("A", 60), item("a", 40)]), "dup");
  assert.equal(D.checkReport(c, [item("A", min - 1)]), "low");
  D.report(c, [item("A", c.raised - 3.5)]);
  assert.throws(() => D.nextRound(get("mingau")));
  assert.throws(() => D.report(get("mingau"), [item("B", c.raised)]));
  D.approveReport(get("mingau"));
  D.nextRound(get("mingau"));
  const next = get("mingau");
  assert.equal(next.cycle, 1);
  assert.equal(next.raised, 3);
  D.give(next, next.left);
  assert.equal(D.checkReport(get("mingau"), [item("A", 100)]), "dup");
});
test("reset and damaged storage return to the start", () => {
  const start = demo().get("lola").raised;
  assert.equal(demo({ "refugi-demo-v1": "{broken" }).get("lola").raised, start);
  const { D, get } = demo();
  D.give(get("lola"), 20);
  assert.equal(get("lola").raised, start + 20);
  D.reset();
  assert.equal(get("lola").raised, start);
});
test("text typed by people is escaped", () => {
  const { D } = demo();
  assert.ok(!/[<>"]/.test(D.esc('<img src="x">')));
});
