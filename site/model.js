// Runs the exported Refugianimal model. Same file for the browser and for Node tests.
(function (root) {
  function features(d) {
    const text = d.description || "", name = (d.name || "").trim().toLowerCase();
    const unnamed = /no name|unnamed|not named|nameless|sem nome|sin nombre|^none$|^n\/?a$|^unknown$/.test(name);
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    return { Type: d.type, Age: d.ageMonths, Gender: d.gender, MaturitySize: d.size, FurLength: d.fur,
      Vaccinated: d.vaccinated, Dewormed: d.dewormed, Sterilized: d.sterilized, Health: d.health,
      Quantity: d.quantity, PhotoAmt: d.photos, VideoAmt: d.videos, desc_chars: [...text].length,
      desc_words: words, has_name: [...name].length > 2 && !unnamed ? 1 : 0, mixed: d.mixed, n_colors: d.colors };
  }
  function vector(m, f) {
    return m.features.map(k => {
      if (!Number.isFinite(f[k])) throw new Error("missing feature: " + k);
      return f[k];
    });
  }
  function proba(m, x) {
    const s = m.base.slice();
    for (const step of m.trees) step.forEach((t, k) => {
      let n = 0;
      while (t.f[n] >= 0) n = x[t.f[n]] <= t.t[n] ? t.l[n] : t.r[n];
      s[k] += t.t[n];
    });
    const top = Math.max(...s), e = s.map(v => Math.exp(v - top)), z = e.reduce((a, b) => a + b, 0);
    return e.map(v => v / z);
  }
  function estimate(m, d) {
    const p = proba(m, vector(m, features(d)));
    const long = p[p.length - 1];
    return { p, long, monthly: long >= m.cut, care30: p.reduce((a, v, i) => a + v * m.days30[i], 0) };
  }
  function parity(m) {
    return Math.max(...m.parity.x.map((x, i) => Math.max(...proba(m, x).map((v, k) => Math.abs(v - m.parity.p[i][k])))));
  }
  function range(m, n, total, max) {
    const b = m.bands.filter(b => n >= b.min_pets).pop();
    return b ? [total * b.low, Math.min(total * b.high, max)] : null;
  }
  const api = { features, vector, proba, estimate, parity, range };
  if (typeof module !== "undefined") module.exports = api; else root.Refugi = api;
})(this);
