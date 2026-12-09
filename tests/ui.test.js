'use strict';
// Plays through the page with a tiny fake DOM: home, 1v1, stones, quick setups,
// the winner screen, a tournament, stones in a tournament. It checks the flow and
// the words. It cannot check how it looks: that needs a real browser.
const test = require('node:test');
const assert = require('node:assert/strict');

// ----- a very small fake page -----
function El(tag) {
  this.tag = tag; this.children = []; this.attrs = {}; this.listeners = {};
  this.className = ''; this.innerHTML = '';
}
El.prototype.setAttribute = function (k, v) { this.attrs[k] = String(v); };
El.prototype.addEventListener = function (t, f) { (this.listeners[t] = this.listeners[t] || []).push(f); };
El.prototype.append = function () {
  for (let i = 0; i < arguments.length; i++) {
    const k = arguments[i];
    this.children.push(typeof k === 'string' ? { text: k } : k);
  }
};
El.prototype.replaceChildren = function () { this.children = []; this.append.apply(this, arguments); };
Object.defineProperty(El.prototype, 'textContent', {
  get: function () { return textOf(this); },
  set: function (v) { this.children = [{ text: String(v) }]; }
});
function textOf(n) {
  if (n.text != null) return n.text;
  return n.children.map(textOf).join(' ');
}
function find(n, pred, out) {
  out = out || [];
  if (n.tag && pred(n)) out.push(n);
  (n.children || []).forEach(function (c) { find(c, pred, out); });
  return out;
}
const hasClass = function (n, c) { return (' ' + n.className + ' ').indexOf(' ' + c + ' ') >= 0; };
function click(n) {
  if (n.attrs.disabled !== undefined) return false;
  (n.listeners.click || []).forEach(function (f) { f({}); });
  return true;
}
function button(root, text, cls) {
  const all = find(root, function (n) { return n.tag === 'button' && (!cls || hasClass(n, cls)) && textOf(n).indexOf(text) >= 0; });
  assert.ok(all.length, 'no button with text "' + text + '"');
  return all;
}
async function until(fn, ms) {
  const t0 = Date.now();
  while (!fn()) {
    if (Date.now() - t0 > (ms || 20000)) throw new Error('timeout');
    await new Promise(function (r) { setTimeout(r, 5); });
  }
}

globalThis.document = { createElement: function (t) { return new El(t); } };
const A = require('./load.js');
require('../js/ui/faces.js');
require('../js/ui/app.js');

const root = new El('main');
A.app.mount(root);
const S = A.app.state;
const text = function () { return textOf(root); };

test('home shows the two modes and the fan-project note', function () {
  assert.match(text(), /Marvel Arena/);
  assert.match(text(), /1v1/);
  assert.match(text(), /Tournament/);
  assert.match(text(), /not affiliated with Marvel/);
});

test('1v1: pick two fighters, give a stone, press Let\'s go, see the winner', async function () {
  click(button(root, '1v1', 'mode')[0]);
  assert.equal(S.screen, 'duel');
  assert.equal(click(button(root, 'Let\'s go')[0]), false, 'disabled until two are picked');

  click(button(root, 'Hulk', 'chip')[0]);
  click(button(root, 'Hawkeye', 'chip')[0]);
  assert.equal(S.duel.a.id, 'hulk');
  assert.equal(S.duel.b.id, 'hawkeye');

  // Power Stone on side A (the first Power button belongs to the left slot).
  click(button(root, 'Power', 'stone')[0]);
  assert.deepEqual(S.duel.a.stones, ['power']);
  // The right slot cannot take it now.
  const rightPower = button(root, 'Power', 'stone')[1];
  assert.notEqual(rightPower.attrs.disabled, undefined, 'taken stone is disabled on the other side');
  // The same fighter cannot fill both sides.
  assert.notEqual(button(root, 'Hulk', 'chip')[0].attrs.disabled, undefined);

  click(button(root, 'Let\'s go')[0]);
  assert.equal(S.screen, 'calc');
  assert.match(text(), /Calculating/);
  await until(function () { return S.screen === 'duelResult'; });

  assert.equal(find(root, function (n) { return hasClass(n, 'winner-name'); })[0].children.length > 0, true);
  assert.match(text(), /Hulk/);
  assert.match(text(), /Wins \d+ of 100 fights/);
  assert.match(text(), /Why it went this way/, 'the reasons are on screen, not behind a toggle');
  assert.equal(find(root, function (n) { return n.tag === 'details'; }).length, 0, 'nothing on the result is hidden in a toggle');
  assert.ok(find(root, function (n) { return n.tag === 'li'; }).length >= 1, 'reasons are listed');

  // The two shares add up to 100, and each fighter is a button that opens a profile.
  const nums = find(root, function (n) { return hasClass(n, 'num'); }).map(function (n) { return Number(textOf(n)); });
  assert.equal(nums.length, 2);
  assert.equal(nums[0] + nums[1], 100);
  const ends = find(root, function (n) { return n.tag === 'button' && hasClass(n, 'end'); });
  assert.equal(ends.length, 2, 'both fighters are buttons');
  assert.equal(S.view.sheet, null);
  click(ends[0]);
  const dlg = find(root, function (n) { return n.tag === 'dialog'; })[0];
  assert.equal(S.view.sheet.kind, 'fighter');
  assert.match(textOf(dlg), /Levels/);
  assert.match(textOf(dlg), /Strength/);
  assert.doesNotMatch(textOf(dlg), /Their run/, 'a 1v1 has no tournament run');
  assert.ok(find(dlg, function (n) { return n.attrs.id === 'sheet-title'; }).length === 1, 'the dialog has a title for screen readers');
  click(find(dlg, function (n) { return hasClass(n, 's-x'); })[0]);
  assert.equal(S.view.sheet, null);
  assert.equal(dlg.children.length, 0, 'closing empties the dialog');
  assert.ok(find(root, function (n) { return hasClass(n, 'dot'); }).length >= 10, 'winner celebration dots');
  assert.ok(find(root, function (n) { return n.innerHTML.indexOf('face-win') > 0; }).length >= 1, 'winner face smiles');
  assert.ok(find(root, function (n) { return n.innerHTML.indexOf('face-lose') > 0; }).length >= 1, 'loser face is sad');
});

test('quick setups: Iron Man with all six stones, Strange with Time', async function () {
  click(button(root, 'Change fighters')[0]);
  assert.equal(S.screen, 'duel');
  click(button(root, 'Iron Man + all six')[0]);
  assert.equal(S.duel.a.id, 'ironman');
  assert.equal(S.duel.a.stones.length, 6);
  click(button(root, 'Strange + Time')[0]);
  assert.equal(S.duel.a.id, 'strange');
  assert.deepEqual(S.duel.a.stones, ['time']);
  click(button(root, 'Black Widow + any two')[0]);
  assert.equal(S.duel.a.id, 'blackwidow');
  assert.equal(S.duel.a.stones.length, 2);

  click(button(root, 'Iron Man + all six')[0]);
  // The right slot is the active one: pick Hawkeye there.
  click(button(root, 'Hawkeye', 'chip')[0]);
  click(button(root, 'Let\'s go')[0]);
  await until(function () { return S.screen === 'duelResult'; });
  assert.match(text(), /Iron Man/);
});

test('the same 1v1 gives the same winner every time', async function () {
  const winner = S.result.winnerId, line = S.result.line;
  click(button(root, 'Change fighters')[0]);
  click(button(root, 'Let\'s go')[0]);
  await until(function () { return S.screen === 'duelResult'; });
  assert.equal(S.result.winnerId, winner);
  assert.equal(S.result.line, line);
});

test('tournament: pick 8, give the Power Stone to Thor, run, see the champion and all results', async function () {
  click(button(root, 'Home')[0]);
  click(button(root, 'Tournament', 'mode')[0]);
  assert.equal(S.screen, 'tour');
  assert.equal(click(button(root, 'Let\'s go')[0]), false, 'needs at least 4');

  click(button(root, 'Random 8')[0]);
  assert.equal(S.tour.picked.length, 8);
  assert.match(text(), /Fighters: 8/);

  // Make sure Thor is in, then give him the Power Stone: tap the stone, then the fighter.
  if (S.tour.picked.indexOf('thor') < 0) click(button(root, 'Thor', 'chip')[0]);
  click(button(root, 'Power', 'stone')[0]);
  assert.equal(S.tour.armed, 'power');
  click(button(root, 'Thor', 'chip')[0]);
  assert.equal(S.tour.stones.power, 'thor');
  assert.equal(S.tour.armed, null);
  assert.ok(find(root, function (n) { return hasClass(n, 'held'); }).length >= 1, 'Thor shows a small gem');

  const n = S.tour.picked.length;          // 8, or 9 when Thor had to be added
  click(button(root, 'Let\'s go')[0]);
  assert.equal(S.screen, 'calc');
  await until(function () { return S.screen === 'tourResult'; });
  assert.match(text(), new RegExp('Champion of ' + n + ' fighters'));
  assert.match(text(), /Draw number \d+/);
  assert.match(text(), /Results/);
  assert.match(text(), /Final/);
  assert.match(text(), /Semifinals/);
  assert.match(text(), /Quarterfinals/);
  assert.equal(find(root, function (x) { return x.tag === 'details'; }).length, 0, 'no result is hidden in a toggle');

  // New draw runs again with the same fighters.
  const first = S.tresult.seed;
  click(button(root, 'New draw')[0]);
  await until(function () { return S.screen === 'tourResult' && S.tresult.seed !== first; });
  assert.match(text(), new RegExp('Champion of ' + n + ' fighters'));
});

// ----- helpers for the result screens -----
const dialogOf = function () { return find(root, function (n) { return n.tag === 'dialog'; })[0]; };
const buttonsOf = function (cls, from) { return find(from || root, function (n) { return n.tag === 'button' && hasClass(n, cls); }); };
const pressed = function (el) { return el.attrs['aria-pressed'] === 'true'; };
// Every button needs a name that a screen reader can say: its text, or its aria-label.
function assertNamed(from, where) {
  find(from, function (n) { return n.tag === 'button'; }).forEach(function (b) {
    assert.ok(textOf(b).trim().length > 0 || (b.attrs['aria-label'] || '').length > 0, where + ': a button has no name (' + b.className + ')');
  });
}

test('tournament results: round tabs, tappable match cards, a sheet that steps through the matches', function () {
  const t = S.tresult, n = t.size, last = t.rounds.length - 1;
  assert.equal(S.screen, 'tourResult');
  assertNamed(root, 'results');

  const tabs = buttonsOf('tab');
  assert.equal(tabs.length, t.rounds.length + 1, 'one tab per round, plus All fighters');
  assert.ok(pressed(tabs[last]), 'it opens on the Final');
  assert.equal(buttonsOf('mcard').length, 1, 'the Final is one match');

  // Each tab lists the matches of its round. Together they are n - 1.
  let total = 0;
  t.rounds.forEach(function (rd, r) {
    click(tabs[r]);
    assert.equal(S.view.tab, r);
    assert.equal(tabs.filter(pressed).length, 1, 'exactly one tab is on');
    assert.ok(pressed(tabs[r]));
    const real = rd.matches.filter(function (m) { return m.kind !== 'bye'; }).length;
    assert.equal(buttonsOf('mcard').length, real, rd.name + ' lists its matches');
    total += real;
  });
  assert.equal(total, n - 1, 'n - 1 matches for n fighters');

  assert.equal(buttonsOf('road-card').length, 0, 'there is no road to the title row any more');

  // A card in the first round opens the sheet.
  click(tabs[0]);
  const first = buttonsOf('mcard')[0];
  assert.match(first.attrs['aria-label'], /beat .*percent\. Show details/);
  click(first);
  const dlg = dialogOf();
  assert.equal(S.view.sheet.kind, 'match');
  assert.match(textOf(dlg), /goes through/);
  assert.match(textOf(dlg), /Why it went this way/);
  assert.match(textOf(dlg), /fights calculated/);
  assert.equal(find(dlg, function (x) { return x.attrs.id === 'sheet-title'; }).length, 1);
  assertNamed(dlg, 'sheet');
  // The sheet and the card show the same numbers, and they add up to 100.
  const shown = find(dlg, function (x) { return hasClass(x, 'num'); }).map(function (x) { return Number(textOf(x)); });
  assert.equal(shown[0] + shown[1], 100);
  assert.ok(textOf(first).indexOf(shown[0] + '%') >= 0 && textOf(first).indexOf(shown[1] + '%') >= 0, 'card and sheet agree');

  // Next walks through every match once, ending on the Final.
  assert.notEqual(button(dlg, 'Previous match')[0].attrs.disabled, undefined, 'the first match has no previous one');
  let steps = 1;
  while (click(button(dlg, 'Next match')[0])) { steps++; assert.ok(steps <= n, 'Next stops'); }
  assert.equal(steps, n - 1);
  assert.match(textOf(dlg), /wins the title/);
  assert.match(textOf(dlg), /Final · 1 of 1/);
  assert.equal(find(dlg, function (x) { return hasClass(x, 's-back'); }).length, 0, 'no Back when opened from the list');

  // A fighter opens their profile and their run. The run rows open the matches. Back goes one step.
  const ends = buttonsOf('end', dlg);
  assert.equal(ends.length, 2);
  click(ends[0]);
  assert.equal(S.view.sheet.kind, 'fighter');
  assert.match(textOf(dlg), /Their run/);
  assert.match(textOf(dlg), /Strength/);
  assertNamed(dlg, 'profile');
  const rows = buttonsOf('run-row', dlg);
  assert.ok(rows.length >= 1);
  click(rows[0]);
  assert.equal(S.view.sheet.kind, 'match');
  assert.equal(S.view.sheet.back.kind, 'fighter');
  click(button(dlg, 'Back')[0]);
  assert.equal(S.view.sheet.kind, 'fighter');
  click(button(dlg, 'Back')[0]);
  assert.equal(S.view.sheet.kind, 'match');
  closeAndCheck();

  // All fighters: the champion first, the runner-up second, then how far each one got.
  click(tabs[t.rounds.length]);
  const fc = buttonsOf('fcard');
  assert.equal(fc.length, n);
  assert.match(textOf(fc[0]), /Champion/);
  assert.match(textOf(fc[1]), /Runner-up/);
  fc.slice(2).forEach(function (c) { assert.match(textOf(c), /Lost in the (round of \d+|quarterfinals|semifinals)/); });
  click(fc[1]);
  assert.match(textOf(dlg), /Runner-up/);
  assert.match(textOf(dlg), /Their run/);
  closeAndCheck();

  function closeAndCheck() {
    const d = dialogOf();
    click(find(d, function (x) { return hasClass(x, 's-x'); })[0]);
    assert.equal(S.view.sheet, null);
    assert.equal(d.children.length, 0, 'closing empties the dialog');
  }
});

test('free passes and walkovers: free passes are not buttons, a walkover opens a plain sheet', function () {
  const e = function (id) { return { id: id, stones: [] }; };
  const hulk = e('hulk'), thor = e('thor'), hawk = e('hawkeye');
  const res = A.driveSync(A.matchupGen(hulk, thor, { min: 200, max: 200 }));
  const champ = res.winner === 'a' ? hulk : thor;
  S.tresult = { seed: 7, size: 3, champion: champ, championDied: false, rounds: [
    { name: 'Semifinals', matches: [
      { a: hulk, b: null, winner: hulk, kind: 'bye' },
      { a: thor, b: hawk, winner: thor, kind: 'walkover', note: 'Hawkeye did not survive the Snap.' }] },
    { name: 'Final', matches: [{ a: hulk, b: thor, winner: champ, kind: 'fight', res: res }] }] };
  S.view = { tab: null, sheet: null };
  S.screen = 'tourResult'; A.app.render();

  click(buttonsOf('tab')[0]);
  assert.equal(buttonsOf('mcard').length, 1, 'only the walkover is a button');
  const free = find(root, function (n) { return hasClass(n, 'mcard') && hasClass(n, 'free'); });
  assert.equal(free.length, 1);
  assert.equal(free[0].tag, 'div', 'a free pass is not a button');
  assert.match(textOf(free[0]), /Hulk gets a free pass/);

  click(buttonsOf('mcard')[0]);
  const dlg = dialogOf();
  assert.match(textOf(dlg), /Hawkeye did not survive the Snap/);
  assert.match(textOf(dlg), /goes through without a fight/);
  assert.equal(find(dlg, function (n) { return hasClass(n, 'split'); }).length, 0, 'no bar without a fight');
  assert.notEqual(button(dlg, 'Previous match')[0].attrs.disabled, undefined);
  assert.equal(click(button(dlg, 'Next match')[0]), true, 'Next goes on to the Final');
  assert.match(textOf(dlg), /Final · 1 of 1/);
  click(find(dlg, function (n) { return hasClass(n, 's-x'); })[0]);

  // The fighter list names the one who went out in the walkover, and the run shows the free pass.
  const tabs = buttonsOf('tab');
  click(tabs[tabs.length - 1]);
  const hawkCard = buttonsOf('fcard').filter(function (c) { return textOf(c).indexOf('Hawkeye') >= 0; })[0];
  assert.match(textOf(hawkCard), /Lost in the semifinals/);
  click(buttonsOf('fcard').filter(function (c) { return textOf(c).indexOf('Hulk') >= 0; })[0]);
  assert.match(textOf(dialogOf()), /Free pass/);
  assert.equal(find(dialogOf(), function (n) { return hasClass(n, 'run-row') && hasClass(n, 'free'); })[0].tag, 'div');
  click(find(dialogOf(), function (n) { return hasClass(n, 's-x'); })[0]);
  A.app.go('home');
});

test('tournament with an odd number shows free passes, and a tournament with the whole roster runs', async function () {
  assert.equal(S.screen, 'home');
  click(button(root, 'Tournament', 'mode')[0]);
  click(button(root, 'None')[0]);
  ['hulk', 'thor', 'hawkeye', 'wanda', 'rocket'].forEach(function (id) {
    click(button(root, A.byId[id].name, 'chip')[0]);
  });
  assert.equal(S.tour.picked.length, 5);
  click(button(root, 'Let\'s go')[0]);
  await until(function () { return S.screen === 'tourResult'; });
  click(buttonsOf('tab')[0]);                    // the free passes are in the first round
  assert.match(text(), /free pass/);
  assert.ok(find(root, function (n) { return hasClass(n, 'mcard') && hasClass(n, 'free'); }).every(function (n) { return n.tag === 'div'; }));

  click(button(root, 'Change fighters')[0]);
  click(button(root, 'All')[0]);
  click(button(root, 'Random stones')[0]);
  assert.ok(A.STONE_IDS.every(function (s) { return S.tour.stones[s]; }), 'every stone has a holder');
  const t0 = Date.now();
  click(button(root, 'Let\'s go')[0]);
  await until(function () { return S.screen === 'tourResult'; }, 120000);
  console.log('   ' + A.ROSTER.length + ' fighters with random stones calculated in ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  assert.match(text(), new RegExp('Champion of ' + A.ROSTER.length + ' fighters'));

  // The biggest draw: the first round holds both matches and free passes, and every fighter has a card.
  const N = A.ROSTER.length;
  let size = 1; while (size < N) size *= 2;
  const tabs = buttonsOf('tab');
  assert.equal(tabs.length, S.tresult.rounds.length + 1);
  click(tabs[0]);
  assert.equal(buttonsOf('mcard').length, size / 2 - (size - N), 'the matches of the first round');
  assert.equal(find(root, function (n) { return hasClass(n, 'mcard') && hasClass(n, 'free'); }).length, size - N, 'the free passes');
  click(tabs[tabs.length - 1]);
  assert.equal(buttonsOf('fcard').length, N);
  assertNamed(root, 'full roster results');
});

test('an error shows a plain message and a way back', async function () {
  S.tour.picked = ['hulk', 'thor', 'hawkeye', 'wanda'];
  S.tour.stones = { space: 'hulk', mind: 'hulk', reality: null, power: null, time: null, soul: null };
  S.screen = 'tour'; A.app.render();
  // Make the engine fail on purpose: a stone with an unknown holder.
  S.tour.stones.soul = 'hulk';
  S.tour.picked = ['hulk', 'thor'];            // fewer than 4: the button is disabled
  A.app.render();
  assert.equal(click(button(root, 'Let\'s go')[0]), false);
  S.error = 'Test error text'; A.app.go('error');
  assert.match(text(), /Test error text/);
  click(button(root, 'Back')[0]);
  assert.equal(S.screen, 'home');
});

test('the picker groups the fighters by team, in both modes, and no fighter is missing or doubled', function () {
  ['duel', 'tour'].forEach(function (screen) {
    S.screen = screen; A.app.render();
    const groups = find(root, function (n) { return hasClass(n, 'team'); });
    assert.equal(groups.length, A.TEAMS.length, screen + ': one group per team');
    const seen = [];
    groups.forEach(function (g, i) {
      const head = find(g, function (n) { return n.tag === 'h3'; })[0];
      assert.equal(textOf(head), A.TEAMS[i], screen + ': heading ' + i + ' follows A.TEAMS');
      const chips = find(g, function (n) { return n.tag === 'button' && hasClass(n, 'chip'); });
      const want = A.ROSTER.filter(function (d) { return d.team === A.TEAMS[i]; });
      assert.ok(want.length > 0, A.TEAMS[i] + ' is not empty');
      assert.equal(chips.length, want.length, screen + ': ' + A.TEAMS[i] + ' chip count');
      chips.forEach(function (c, k) {
        assert.ok(textOf(c).indexOf(want[k].name) >= 0, screen + ': ' + A.TEAMS[i] + ' chip ' + k + ' is ' + want[k].name);
        seen.push(want[k].id);
      });
    });
    assert.equal(seen.length, A.ROSTER.length, screen + ': every fighter has a chip');
    assert.equal(new Set(seen).size, A.ROSTER.length, screen + ': no fighter twice');
  });
  S.screen = 'home'; A.app.render();
});
