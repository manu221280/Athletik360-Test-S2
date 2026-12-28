(function (root, name, factory) {
  const deps = typeof module === 'object' && module.exports
    ? { dayneed: require('./dayneed.js') }
    : { dayneed: root.A360.dayneed };
  const mod = factory(deps);
  if (typeof module === 'object' && module.exports) module.exports = mod;
  else { root.A360 = root.A360 || {}; root.A360[name] = mod; }
})(typeof self !== 'undefined' ? self : this, 'weekplan', function ({ dayneed }) {
  // D4: Der Wochenplan hat kein eigenes Feld für Kraft und Ausdauer. Er zeigt und schreibt die vorhandenen Felder
  // (eine Quelle, Regel 8): Kraftplan = Wochentage des Plans, Ausdauer = „Ausdauer pro Woche“, Pause = trainingSettings.pauseDays.
  // So rechnen Heute, Training und der Tagesbedarf mit denselben Daten. Eine Pause ist nur eine Planung, kein Hinweis auf Erholung.
  const okDay = (d) => Number.isInteger(d) && d >= 0 && d <= 6;
  const active = (p) => !!p && typeof p === 'object' && typeof p.id === 'string' && p.archived !== true;

  function sanitizePauseDays(x) {
    return Array.isArray(x) ? Array.from(new Set(x.filter(okDay))).sort((a, b) => a - b) : [];
  }

  // Reihenfolge wie bisher auf Heute (todayPick): der erste aktive Plan mit diesem Tag.
  function dayState(wd, plans, enduranceWeek, pauseDays) {
    if (!okDay(wd)) return { kind: 'none' };
    const p = (Array.isArray(plans) ? plans : []).find((x) => active(x) && Array.isArray(x.days) && x.days.indexOf(wd) >= 0);
    if (p) return { kind: 'plan', planId: p.id };
    const entries = (Array.isArray(enduranceWeek) ? enduranceWeek : []).filter((e) => dayneed.validEntry(e) && e.day === wd);
    if (entries.length) return { kind: 'endurance', entries };
    if (sanitizePauseDays(pauseDays).indexOf(wd) >= 0) return { kind: 'pause' };
    return { kind: 'none' };
  }

  // Gibt den neuen Stand zurück oder null, wenn die Wahl nicht gültig ist. Ändert die Eingabe nicht.
  // Pläne ändern sich nur im Feld days, archivierte Pläne gar nicht. opts.visibleIds: nur diese Pläne zeigt der
  // Wochenplan (aktives Programm); nur sie ändern sich (Prüfer W1). Bei der Wahl eines Kraftplans bleibt
  // „Ausdauer pro Woche“ für diesen Tag stehen, wie bisher zählen beide für den Tagesbedarf (Prüfer W2).
  function setDay(wd, choice, st, opts) {
    const vis = opts && Array.isArray(opts.visibleIds) ? new Set(opts.visibleIds) : null;
    const shown = (p) => active(p) && (!vis || vis.has(p.id));
    if (!okDay(wd) || !choice || typeof choice !== 'object') return null;
    const plans = Array.isArray(st && st.plans) ? st.plans : [];
    const ew = Array.isArray(st && st.enduranceWeek) ? st.enduranceWeek : [];
    const pause = sanitizePauseDays(st && st.pauseDays);
    const sameDay = ew.filter((e) => e && e.day === wd && dayneed.validEntry(e));
    let keepEw = null;
    if (choice.kind === 'plan') {
      if (!plans.some((p) => shown(p) && p.id === choice.planId)) return null;
    } else if (choice.kind === 'endurance') {
      if (choice.entry) {
        const e = { day: wd, kind: choice.entry.kind, minutes: Number(choice.entry.minutes), srpe: Number(choice.entry.srpe) };
        if (!dayneed.validEntry(e) || !(Number.isInteger(e.srpe) && e.srpe >= 1 && e.srpe <= 10)) return null;
        keepEw = [e];
      } else {
        if (!sameDay.length) return null;
        keepEw = sameDay;
      }
    } else if (choice.kind !== 'pause' && choice.kind !== 'none') return null;
    const nextPlans = plans.map((p) => {
      if (!shown(p)) return p;
      const days = (Array.isArray(p.days) ? p.days : []).filter((d) => d !== wd);
      if (choice.kind === 'plan' && p.id === choice.planId) days.push(wd);
      days.sort((a, b) => a - b);
      return Object.assign({}, p, { days });
    });
    const nextEw = choice.kind === 'plan' ? ew.slice() : ew.filter((e) => !(e && e.day === wd)).concat(keepEw || []);
    const nextPause = pause.filter((d) => d !== wd).concat(choice.kind === 'pause' ? [wd] : []).sort((a, b) => a - b);
    return { plans: nextPlans, enduranceWeek: nextEw, pauseDays: nextPause };
  }

  return { dayState, setDay, sanitizePauseDays };
});
