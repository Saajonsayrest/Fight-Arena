'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./load.js');
require('../js/ui/faces.js');

// Checks that every opened tag is closed in the right order.
function balanced(svg) {
  const stack = [];
  const re = /<(\/?)([a-zA-Z0-9]+)([^>]*?)(\/?)>/g;
  let m;
  while ((m = re.exec(svg))) {
    const closing = m[1] === '/', selfClosing = m[4] === '/';
    if (selfClosing) continue;
    if (closing) { if (stack.pop() !== m[2]) return false; }
    else stack.push(m[2]);
  }
  return stack.length === 0;
}

test('every fighter makes a well-formed SVG face in every mood', function () {
  A.ROSTER.forEach(function (f) {
    ['idle', 'ready', 'win', 'lose'].forEach(function (mood) {
      const s = A.faces.svg(f.look, mood, { size: 56, label: f.name, delay: A.faces.delayFor(f.id) });
      assert.ok(s.startsWith('<svg '), f.id);
      assert.ok(s.endsWith('</svg>'), f.id);
      assert.ok(balanced(s), f.id + ' ' + mood + ' is not balanced');
      assert.ok(s.indexOf(' id=') < 0, 'no ids, so two faces never clash');
      assert.ok(s.indexOf('viewBox="0 0 120 120"') > 0);
      assert.ok(s.indexOf(f.look.bg) > 0, 'uses the fighter colour');
      assert.ok(!/NaN|undefined/.test(s), f.id + ' has a bad number');
    });
  });
});

test('faces for different fighters really look different', function () {
  const seen = {};
  A.ROSTER.forEach(function (f) {
    const s = A.faces.svg(f.look, 'idle');
    assert.ok(!seen[s], f.id + ' looks the same as ' + seen[s]);
    seen[s] = f.id;
  });
});

test('names with quotes are safe inside the label', function () {
  const s = A.faces.svg(A.byId.blackpanther.look, 'idle', { label: 'T\'Challa "the" <King>' });
  assert.ok(s.indexOf('aria-label="T\'Challa &quot;the&quot; &lt;King>"') > 0);
});

test('the six stones are SVG gems in their own colours', function () {
  A.STONE_IDS.forEach(function (id) {
    const g = A.faces.gem(A.STONES[id].color, { size: 20, pulse: true });
    assert.ok(balanced(g));
    assert.ok(g.indexOf(A.STONES[id].color) > 0);
    assert.ok(g.indexOf('gem-pulse') > 0);
  });
  const colors = A.STONE_IDS.map(function (id) { return A.STONES[id].color; });
  assert.equal(new Set(colors).size, 6, 'six different colours');
});
