const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const site = path.join(__dirname, "..", "site");
const model = JSON.parse(fs.readFileSync(path.join(site, "model.json"), "utf8"));
const Refugi = require(path.join(site, "model.js"));

// Loads app.js with an in-memory localStorage, so each test starts clean.
function demo(store = {}) {
  const box = { Refugi, Intl, JSON, Math, Date, window: {},
    localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); } } };
  vm.runInNewContext(fs.readFileSync(path.join(site, "app.js"), "utf8"), box);
  const D = box.window.Demo;
  return { D, store, get: id => D.all(model).find(c => c.id === id) };
}
module.exports = { site, model, Refugi, demo };
