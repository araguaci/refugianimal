const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const { site } = require("./helpers.js");
const pages = fs.readdirSync(site).filter(f => f.endsWith(".html") && f !== "convite.html");

for (const page of pages) {
  const html = fs.readFileSync(path.join(site, page), "utf8");
  const code = html.match(/const T=(\{[\s\S]*?\});\s*\n?const /)[1];
  const T = vm.runInNewContext("(" + code + ")");
  test(`${page}: every language has every text`, () => {
    assert.deepEqual(Object.keys(T).sort(), ["en", "es", "pt"]);
    const keys = Object.keys(T.pt).sort();
    for (const l of ["en", "es"]) assert.deepEqual(Object.keys(T[l]).sort(), keys);
    for (const [, k] of html.matchAll(/data-t="(\w+)"/g)) assert.ok(T.pt[k], k);
  });
  test(`${page}: placeholders match across languages`, () => {
    const marks = s => [...String(s).matchAll(/\{\w+\}/g)].map(m => m[0]).sort().join();
    for (const k of Object.keys(T.pt)) for (const l of ["en", "es"]) assert.equal(marks(T[l][k]), marks(T.pt[k]), `${l}.${k}`);
  });
  test(`${page}: says it is a demo and links to files that exist`, () => {
    assert.match(T.en.demo, /^Demo:/);
    for (const [, f] of html.matchAll(/(?:href|src)="([\w.-]+\.(?:html|js|css))/g)) assert.ok(fs.existsSync(path.join(site, f)), f);
  });
}

test("convite.html: public, so it carries no contact and stays out of search", () => {
  const html = fs.readFileSync(path.join(site, "convite.html"), "utf8");
  assert.match(html, /<meta name="robots" content="noindex,nofollow">/);
  assert.doesNotMatch(html, /wa\.me\/\d/);
  assert.doesNotMatch(html, /"abrigos\/[\w-]+":/);
  for (const page of pages) assert.ok(!fs.readFileSync(path.join(site, page), "utf8").includes("convite.html"), page);
});
