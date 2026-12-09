'use strict';
// Prints how every fighter does against every other fighter (no stones).
// Run: node tests/balance.js [fightsPerPair]
// This is a report to read, not a pass/fail test. Film checks are in film.test.js.
const A = require('./load.js');

const fights = Number(process.argv[2]) || 100;
const ids = A.ROSTER.map(function (f) { return f.id; });
const score = {};
ids.forEach(function (id) { score[id] = { w: 0, n: 0, ko: 0, snap: 0, points: 0, control: 0 }; });

const t0 = Date.now();
for (let i = 0; i < ids.length; i++) {
  for (let j = i + 1; j < ids.length; j++) {
    const res = A.driveSync(A.matchupGen({ id: ids[i], stones: [] }, { id: ids[j], stones: [] }, { min: fights, max: fights }));
    score[ids[i]].w += res.winsA; score[ids[i]].n += res.n;
    score[ids[j]].w += res.winsB; score[ids[j]].n += res.n;
    score[res.winnerId].ko += res.methods.ko;
    score[res.winnerId].points += res.methods.points;
    score[res.winnerId].control += res.methods.control;
    score[res.winnerId].snap += res.methods.snap;
  }
}
const rows = ids.map(function (id) {
  const s = score[id];
  return { id: id, pct: s.w / s.n };
}).sort(function (a, b) { return b.pct - a.pct; });

console.log('Win rate against the whole roster (' + fights + ' fights per pair, no stones):');
rows.forEach(function (r) { console.log((r.pct * 100).toFixed(1).padStart(6) + '%  ' + r.id); });
console.log('Calculated in ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
