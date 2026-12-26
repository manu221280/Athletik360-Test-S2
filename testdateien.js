// S1f: Erfundene Sicherungen zum Importieren in die Testversion. Nur erfundene Werte, keine echten Daten.
// Aufruf: node tools/testdateien.js <Zielordner> [JJJJ-MM-TT]   (ohne Datum: heute; die Werte enden an diesem Tag)
// S1m: Dieselbe Datei läuft in der Testversion im Browser (self.A360_TESTDATEN) und erzeugt die Dateien für heute.
(function (root) {
'use strict';

const DAY = 864e5;
const isoLocal = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function shift(endIso, n) { return new Date(Date.parse(endIso + 'T12:00:00Z') + n * DAY).toISOString().slice(0, 10); }

// 4 Werte pro Woche (Tage 0, 2, 4, 6 jeder Woche rückwärts), 4 Wochen, Ende am Stichtag.
function weights(endIso, startKg, pctPerWeek) {
  const out = [];
  for (let w = 3; w >= 0; w--) for (const o of [6, 4, 2, 0]) {
    const d = -(w * 7 + o);
    out.push({ date: shift(endIso, d), weight: Math.round(startKg * (1 - pctPerWeek / 100 * (d + 27) / 7) * 10) / 10 });
  }
  return out;
}

const SEASON = { version: 2, mode: 'own', goal: 'fitness', sport: { name: 'Fußball', group: 'team', sessionsPerWeek: 2, matchDays: [], phase: 'season' } };

function files(endIso) {
  const year = Number(endIso.slice(0, 4));
  const base = (o) => Object.assign({
    app: 'Athletik2027', version: 2, schemaVersion: 5, appVersion: 'testdatei-b1', exported: endIso + 'T12:00:00.000Z',
    sessions: [], readinessEntries: [], deloadPlan: null, customExercises: [], customPlans: [],
  }, o);
  // S1n: Formel wie bei neuen Nutzern (jüngstmögliches Alter: Jahr minus Geburtsjahr minus 1), sonst rechnet die App mit der alten Formel.
  const method = (by) => { const age = year - by - 1; return age < 18 ? 'faoWho' : age <= 35 ? 'tenHaaf' : 'harrisBenedict'; };
  const nut = (o) => Object.assign({ lifeStage: null, redsFlags: null, dismissed: {}, bmrMethod: method(o.body.birthYear) }, o);
  const TRI = { name: 'Triathlon', group: 'endurance', sessionsPerWeek: 4, matchDays: [], phase: 'prep',
    events: [{ id: 'ev-a', date: shift(endIso, 1), name: 'Testtriathlon', priority: 'A', kind: 'endurance' }, { id: 'ev-b', date: shift(endIso, 30), name: 'Testlauf', priority: 'B', kind: 'endurance' }] };
  const set = (kg, reps) => ({ kg, reps, rir: '2', done: true });
  const endu = (n, title, min, rpe) => ({ id: 'tt-e' + (-n), created: shift(endIso, n) + 'T07:00:00.000Z', date: shift(endIso, n), type: 'cardio', title, duration: min, srpe: rpe, block: 'sport', sport: title === 'Laufen' ? 'Laufen' : title === 'Schwimmen' ? 'Schwimmen' : 'Radfahren (allgemein)' });
  const kraft = (n, title, ex) => ({ id: 'tt-k' + (-n), created: shift(endIso, n) + 'T17:00:00.000Z', date: shift(endIso, n), type: 'kraft', title, duration: 50, srpe: 7, exercises: ex });
  return {
    'Test Test.json': base({
      setupProfile: { version: 2, mode: 'own', goal: 'fitness', experience: 'experienced', location: 'studio', homeEquipment: [], pullupLevel: null, daysPerWeek: 3,
        phaseStart: shift(endIso, -60), health: { answers: [false, false, false, false, false, false], clearedAt: null, remindAt: null, injury: null }, completedAt: shift(endIso, -60) + 'T08:00:00.000Z', sport: TRI },
      nutrition: nut({ body: { heightCm: 180, birthYear: year - 36, sex: 'm', pal: 1.6 }, weightLoss: null }),
      healthMarkers: weights(endIso, 75, 0),
      sessions: [
        endu(-6, 'Radfahren', 90, 5), kraft(-5, 'Oberkörper', [{ name: 'Brustpresse Maschine', sets: [set('50', '10'), set('50', '10'), set('50', '9')] }, { name: 'Latzug neutral', sets: [set('45', '10'), set('45', '10'), set('45', '10')] }]),
        endu(-4, 'Schwimmen', 45, 6), kraft(-3, 'Unterkörper', [{ name: 'Beinpresse 45°', sets: [set('100', '10'), set('100', '10'), set('100', '10')] }, { name: 'Kurzhantel-RDL', sets: [set('20', '10'), set('20', '10'), set('20', '10')] }]),
        endu(-2, 'Laufen', 50, 6), endu(0, 'Laufen', 25, 3),
      ],
    }),
    'A360-TEST-a-erhaltung-saison-erwachsen.json': base({
      setupProfile: Object.assign({ phaseStart: shift(endIso, -60) }, SEASON),
      nutrition: nut({ body: { heightCm: 180, birthYear: year - 36, sex: 'm', pal: 1.6 }, weightLoss: { since: shift(endIso, -40), adjustKcal: 0 } }),
      healthMarkers: weights(endIso, 80, 1.5),
    }),
    'A360-TEST-b-erhaltung-saison-unter18.json': base({
      setupProfile: Object.assign({ phaseStart: shift(endIso, -60) }, SEASON),
      nutrition: nut({ body: { heightCm: 175, birthYear: year - 16, sex: 'm', pal: 1.6 }, weightLoss: { since: shift(endIso, -40), adjustKcal: 0 } }),
      healthMarkers: weights(endIso, 65, 1.5),
    }),
    'A360-TEST-c-aufbau-kappung.json': base({
      setupProfile: { version: 2, mode: 'own', goal: 'hypertrophy', phaseStart: shift(endIso, -120) },
      nutrition: nut({ body: { heightCm: 180, birthYear: year - 36, sex: 'm', pal: 1.4 }, weightLoss: null, liftingYears: '1to3', gain: { since: shift(endIso, -90), adjustKcal: 450, adjustedAt: shift(endIso, -40) } }),
      healthMarkers: weights(endIso, 80, 0),
    }),
  };
}

const api = { files, weights };
if (typeof module === 'object' && module.exports) module.exports = api; else root.A360_TESTDATEN = api;

if (typeof module === 'object' && module.exports && require.main === module) {
  const fs = require('fs');
  const path = require('path');
  const out = process.argv[2];
  if (!out) { console.error('Aufruf: node tools/testdateien.js <Zielordner> [JJJJ-MM-TT]'); process.exit(1); }
  const endIso = process.argv[3] || isoLocal(new Date());
  fs.mkdirSync(out, { recursive: true });
  for (const [name, data] of Object.entries(files(endIso))) fs.writeFileSync(path.join(out, name), JSON.stringify(data, null, 2) + '\n');
  console.log(Object.keys(files(endIso)).length + ' Testdateien bis ' + endIso + ' nach ' + out);
}
})(typeof self !== 'undefined' ? self : this);
