'use strict';
// Tuning report: how the engine does against tests/expect.js.
// Run: node tests/calibrate.js [film|stones|counters|ladder|time] [--blind] ...   (no argument = all)
// Checks marked "blind" are skipped, so tuning never sees them. Run with --blind once, at the end.
const E = require('./expect.js');
const A = E.A;
const args = process.argv.slice(2);
const withBlind = args.indexOf('--blind') >= 0;
const parts = args.filter(function (a) { return a !== '--blind'; });
const want = function (k) { return !parts.length || parts.indexOf(k) >= 0; };
const t0 = Date.now();

function list(title, checks) {
  let pass = 0, n = 0, skipped = 0;
  console.log('\n== ' + title);
  checks.forEach(function (c) {
    if (c.blind && !withBlind) { skipped++; return; }
    const out = c.run();
    n++; if (out[0]) pass++;
    const tag = c.known ? ' (known miss)' : c.blind ? ' (blind)' : c.wasBlind ? ' (blind in round 1)' : '';
    console.log((out[0] ? '  ok   ' : '  MISS ') + c.id + tag + '  ' + out[1] + '   - ' + c.text);
  });
  console.log('  ' + pass + ' of ' + n + ' pass' + (skipped ? ' (' + skipped + ' blind checks skipped; use --blind)' : ''));
}

if (want('film')) list('Film checks', E.FILM);
if (want('stones')) list('Stone checks', E.STONE);
if (want('counters')) list('Counters (' + E.COUNTERS.length + ' of at most ' + E.COUNTER_CAP + ')', E.COUNTERS);

if (want('ladder')) {
  const pairs = E.ladderPairs(200);
  const bad = pairs.filter(function (p) { return !p.ok; });
  const big = bad.filter(function (p) { return p.gap >= 1.5; });
  console.log('\n== Ladder: ' + (pairs.length - bad.length) + ' of ' + pairs.length + ' pairs pass, ' + big.length + ' big upsets (gap 1.5+)');
  bad.sort(function (x, y) { return (x.p - x.need[0]) - (y.p - y.need[0]); });
  bad.slice(0, 40).forEach(function (p) {
    console.log('  ' + A.byId[p.hi].name + ' over ' + A.byId[p.lo].name + ': ' + E.pc(p.p) +
      ' (gap ' + p.gap + ', needs ' + Math.round(p.need[0] * 100) + (p.need[1] < 1 ? ' to ' + Math.round(p.need[1] * 100) : '+') + ')');
  });
  // Each fighter's average against the ladder, to see who sits too high or too low.
  const score = {};
  Object.keys(E.LADDER).forEach(function (id) { score[id] = { w: 0, n: 0, miss: 0 }; });
  pairs.forEach(function (p) {
    score[p.hi].w += p.p; score[p.hi].n++; score[p.lo].w += 1 - p.p; score[p.lo].n++;
    if (!p.ok) { score[p.hi].miss++; score[p.lo].miss++; }
  });
  console.log('\n  fighter            ladder  roster win  misses');
  Object.keys(E.LADDER).sort(function (a, b) { return E.LADDER[b] - E.LADDER[a]; }).forEach(function (id) {
    const s = score[id];
    console.log('  ' + (A.byId[id].name + '                  ').slice(0, 18) + ' ' + String(E.LADDER[id]).padStart(5) +
      '  ' + E.pc(s.w / s.n).padStart(9) + '  ' + String(s.miss).padStart(6));
  });
}

if (want('time')) {
  const ids = Object.keys(E.LADDER);
  let sec = 0, n = 0, ko = 0, pts = 0;
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
    if (Math.abs(E.LADDER[ids[i]] - E.LADDER[ids[j]]) > 0.6) continue;
    const r = A.driveSync(A.matchupGen(E.f(ids[i]), E.f(ids[j]), { min: 100, max: 100 }));
    sec += r.avgSeconds; n++; ko += r.methods.ko; pts += r.methods.points;
  }
  console.log('\n== Close pairs (gap 0.6 or less): ' + n + ' pairs, average fight ' + (sec / n).toFixed(1) + ' s');
}
console.log('\nDone in ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
