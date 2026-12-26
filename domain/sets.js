// S2 Punkt 2b: Arbeitssätze, eine Funktion für Letztes Mal, Progression, Wochensätze und Statistik (Regel 8).
// Abgeschlossen, kein Aufwärm- und kein Testsatz. Alte Einheiten ohne Aufwärm-Markierung (warmupMarked fehlt):
// nur Sätze mit mindestens 90 % des Tagesmaximums (Praxisregel warmupLegacy90). Ohne Gewicht zählen alle.
(function (root, name, factory) {
  const mod = factory();
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else { root.A360 = root.A360 || {}; root.A360[name] = mod; }
})(typeof self !== 'undefined' ? self : this, 'sets', function () {
  const num = (v) => {
    const t = String(v === null || v === undefined ? '' : v).trim().replace(',', '.');
    if (t === '') return null;
    const n = Number(t);
    return Number.isFinite(n) ? n : null;
  };
  function workSets(e) {
    const list = (e && Array.isArray(e.sets) ? e.sets : []).filter((s) => s && s.done === true && !s.warmup && !s.testSet);
    if (e && e.warmupMarked) return list;
    const kgs = list.map((s) => num(s.kg)).filter((x) => x !== null && x > 0);
    if (!kgs.length) return list;
    const max = Math.max(...kgs);
    return list.filter((s) => { const k = num(s.kg); return k !== null && k > 0 && k >= 0.9 * max - 1e-9; });
  }
  return { workSets };
});
