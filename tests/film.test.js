'use strict';
// The tuning targets from tests/expect.js, as tests:
//  - every film check (results read on a page; the blind ones too),
//  - every stone check,
//  - every counter pair (a named power against a named weakness, at most 15),
//  - every pair of the power ladder (no big upsets, every pair inside its band).
// A "known" miss is reported as a todo: it prints its number but does not fail the run.
// For the full report with numbers, run: node tests/calibrate.js
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./expect.js');
const A = E.A;

function add(group, c) {
  const name = '[' + group + ' ' + c.id + '] ' + c.text;
  const opts = c.known ? { todo: c.known } : {};
  test(name, opts, function () {
    const out = c.run();
    console.log('   ' + c.id + ': ' + out[1] + '  (evidence: ' + c.ev + ')');
    assert.ok(out[0], c.id + ' failed: ' + out[1]);
  });
}

E.FILM.forEach(function (c) { add('film', c); });
E.STONE.forEach(function (c) { add('stones', c); });
E.COUNTERS.forEach(function (c) { add('counter', c); });

test('the ladder lists every fighter once, and there are at most 15 counter pairs', function () {
  const ids = A.ROSTER.map(function (d) { return d.id; }).sort();
  assert.deepEqual(Object.keys(E.LADDER).sort(), ids, 'LADDER and ROSTER must name the same fighters');
  assert.ok(E.COUNTERS.length <= E.COUNTER_CAP, 'at most ' + E.COUNTER_CAP + ' counter pairs');
  E.COUNTERS.forEach(function (c) {
    assert.ok(E.LADDER[c.hi] !== undefined && E.LADDER[c.lo] !== undefined, c.id + ' names unknown fighters');
    assert.ok(c.text && c.ev, c.id + ' needs a text and evidence');
  });
});

test('[ladder] every pair follows the written power order', function () {
  const n = A.ROSTER.length;
  const pairs = E.ladderPairs(200);
  const bad = pairs.filter(function (p) { return !p.ok; });
  bad.forEach(function (p) {
    console.log('   ' + A.byId[p.hi].name + ' over ' + A.byId[p.lo].name + ': ' + E.pc(p.p) + ' (gap ' + p.gap + ')');
  });
  assert.equal(pairs.length, n * (n - 1) / 2 - E.COUNTERS.length, 'every pair except the counters');
  assert.equal(bad.length, 0, bad.length + ' pairs outside their band');
});
