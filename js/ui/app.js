/* app.js
 * The page: Home, 1v1, Tournament, and the winner screens.
 * It builds the screens with plain DOM calls, and it never draws a fight:
 * the fight is calculated in the background (js/engine) and only the winner is shown.
 * The DOM calls are kept few and simple (createElement, append, setAttribute,
 * addEventListener, replaceChildren) so tests can run it with a tiny fake page.
 *
 * Motion: the CSS does almost all of it (css/style.css). The script only keeps the
 * VS intro on screen long enough to play, and counts the win numbers up. Both are
 * skipped when the person asks for less motion, and in tests (no window).
 */
(function () {
  'use strict';
  const A = (globalThis.Arena = globalThis.Arena || {});
  const F = A.faces;

  // Shortest time the calculating screen stays, so its intro can play (milliseconds).
  const INTRO_MS = { duel: 1700, tour: 1100 };

  const root = { el: null };
  let calcNote = null;   // the line that shows progress while calculating
  let calcBar = null;    // the progress bar fill (tournament)
  let fresh = {};        // slots that just got a new fighter: their face pops in once

  const S = {
    screen: 'home',
    duel: { a: null, b: null, active: 'a' },     // each side: { id, stones: [] }
    tour: { picked: [], stones: {}, armed: null }, // stones: stoneId -> fighterId
    result: null,
    tresult: null,
    view: { tab: null, sheet: null },              // result screens: the round tab, and the open sheet
    calc: { kind: 'duel', entries: [], count: 0, text: '' },
    error: ''
  };
  A.STONE_IDS.forEach(function (id) { S.tour.stones[id] = null; });

  // ---------- tiny helpers ----------

  function h(tag, props) {
    const el = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (k) {
        const v = props[k];
        if (v == null || v === false) return;
        if (k === 'class') el.className = v;
        else if (k === 'html') el.innerHTML = v;
        else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? '' : v);
      });
    }
    for (let i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, kid) {
    if (kid == null || kid === false) return;
    if (Array.isArray(kid)) { kid.forEach(function (k) { add(el, k); }); return; }
    el.append(kid);
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function lum(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
  }
  // A bright colour from the face, so rings, borders and bars show on the dark page.
  function ringColor(look) {
    const best = lum(look.bg) >= lum(look.fg) ? look.bg : look.fg;
    return lum(best) < 0.3 ? '#E6E9EF' : best;
  }

  function motionOK() {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  // Waits until the calculating screen has been up for ms (no wait in tests or with less motion).
  function holdFrom(t0, ms) {
    const left = motionOK() ? ms - (A.now() - t0) : 0;
    return left > 0 ? new Promise(function (r) { setTimeout(r, left); }) : Promise.resolve();
  }

  // Counts a number up from 0. The element already holds the final number, so tests
  // and pages without motion simply show it.
  function countUp(el, to, delay, ms) {
    if (!motionOK() || typeof requestAnimationFrame !== 'function') return;
    el.textContent = '0';
    const t0 = A.now();
    function step() {
      const k = Math.min(1, Math.max(0, (A.now() - t0 - delay) / ms));
      el.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function face(def, mood, size, cls) {
    return h('span', { class: 'face-wrap' + (cls ? ' ' + cls : ''),
                       html: F.svg(def.look, mood, { size: size, delay: F.delayFor(def.id) }) });
  }
  function gems(stoneIds, size) {
    return stoneIds.map(function (s) { return F.gem(A.STONES[s].color, { size: size }); }).join('');
  }

  function go(screen) {
    S.screen = screen;
    render();
    if (typeof window !== 'undefined' && window.scrollTo) window.scrollTo(0, 0);
  }

  function bar(title, backTo) {
    return h('div', { class: 'bar' },
      h('button', { class: 'back', onclick: function () { go(backTo); } }, 'Back'),
      h('span', { class: 'title' }, title));
  }

  // ---------- Home ----------

  function gemRow() {
    return h('div', { class: 'gemrow', 'aria-hidden': 'true' }, A.STONE_IDS.map(function (s, i) {
      return h('span', { style: '--i:' + i + ';--c:' + A.STONES[s].color, html: F.gem(A.STONES[s].color, { size: 16 }) });
    }));
  }

  function mode(title, text, ids, onclick) {
    return h('button', { class: 'mode', onclick: onclick },
      h('div', { class: 'faces' }, ids.map(function (id, i) {
        return h('span', { class: 'hop', style: '--i:' + i }, face(A.byId[id], 'idle', 56));
      })),
      h('h2', null, title),
      h('p', null, text));
  }

  function home() {
    return h('section', { class: 'home' },
      h('h1', null, 'Marvel Arena'),
      gemRow(),
      h('p', { class: 'lead' }, 'Pick the fighters, press "Let\'s go", and see who wins.'),
      h('div', { class: 'modes' },
        mode('1v1', 'Pick two fighters. Give them stones if you like.', ['ironman', 'hulk'], function () { go('duel'); }),
        mode('Tournament', 'Pick 4 to ' + A.ROSTER.length + ' fighters. One champion.', ['thor', 'captainmarvel', 'spiderman', 'wanda'], function () { go('tour'); })),
      h('p', { class: 'note' }, 'A fan project, not affiliated with Marvel. Fights follow the Marvel films. Levels are estimates, and every fighter lists its sources.'));
  }

  // ---------- details about a fighter ----------

  const LEVELS = [['str', 'Strength'], ['tou', 'Tough'], ['spd', 'Speed'], ['skl', 'Skill'], ['mnd', 'Mind'], ['sta', 'Stamina'], ['heal', 'Healing']];

  function levelsGrid(def) {
    return h('div', { class: 'levels', title: 'Levels from 1 to 10. Grey italic numbers are estimates.' },
      LEVELS.map(function (p) { return h('div', null, h('b', null, String(def.stats[p[0]])), h('span', null, p[1])); }));
  }

  // The moves, the research and the source links of one fighter.
  function detailsBody(def) {
    return [
      h('ul', null, def.moves.map(function (m) { return h('li', null, m.n); })),
      h('p', { class: 'small muted' }, 'What the research found:'),
      h('ul', null, def.proof.map(function (t) { return h('li', null, t); })),
      def.src.length
        ? h('ul', null, def.src.map(function (s) {
            return h('li', null, h('a', { href: s[1], target: '_blank', rel: 'noopener noreferrer' }, s[0]));
          }))
        : h('p', { class: 'small muted' }, 'No page could be opened for this fighter. Treat every level as a guess.')
    ];
  }

  function info(def) {
    return h('details', { class: 'info' },
      h('summary', null, 'Levels, moves and sources'),
      h('p', { class: 'small muted', style: 'margin-top:8px' }, def.film),
      levelsGrid(def),
      detailsBody(def));
  }

  // ---------- 1v1 ----------

  function other(side) { return side === 'a' ? 'b' : 'a'; }

  function toggleStone(side, sid) {
    const D = S.duel, ent = D[side], o = D[other(side)];
    if (!ent) return;
    if (o && o.stones.indexOf(sid) >= 0) return;          // the other side holds it
    const i = ent.stones.indexOf(sid);
    if (i >= 0) ent.stones.splice(i, 1); else ent.stones.push(sid);
    render();
  }

  function pickFighter(id) {
    const D = S.duel, side = D.active, o = D[other(side)];
    if (o && o.id === id) return;
    if (!D[side] || D[side].id !== id) fresh[side] = true;
    D[side] = { id: id, stones: D[side] ? D[side].stones : [] };
    if (!D[other(side)]) D.active = other(side);
    render();
  }

  function quick(kind) {
    const D = S.duel;
    function setA(id, stones) {
      D.a = { id: id, stones: stones.slice() };
      fresh.a = true;
      if (D.b && D.b.id === id) D.b = null;
      if (D.b) D.b.stones = D.b.stones.filter(function (s) { return stones.indexOf(s) < 0; });
      D.active = D.b ? 'a' : 'b';
    }
    if (kind === 'strange') setA('strange', ['time']);
    else if (kind === 'widow') {
      const free = A.STONE_IDS.filter(function (s) { return !(D.b && D.b.stones.indexOf(s) >= 0); });
      setA('blackwidow', shuffle(free).slice(0, 2));
    } else if (kind === 'random') {
      const ids = shuffle(A.ROSTER.map(function (d) { return d.id; }));
      D.a = { id: ids[0], stones: [] };
      D.b = { id: ids[1], stones: [] };
      D.active = 'a';
      fresh = { a: true, b: true };
    } else setA('ironman', A.STONE_IDS.slice());
    render();
  }

  function slot(side) {
    const D = S.duel, ent = D[side], def = ent ? A.byId[ent.id] : null, o = D[other(side)];
    const taken = o ? o.stones : [];
    const both = !!D.a && !!D.b;
    return h('div', { class: 'slot' + (def ? ' filled' : '') + (D.active === side ? ' active' : '') + (fresh[side] ? ' fresh' : ''),
                      style: def ? '--c:' + ringColor(def.look) : null },
      h('button', { class: 'slot-face', 'aria-label': def ? 'Change ' + def.name : 'Pick a fighter',
                    onclick: function () { D.active = side; render(); } },
        def ? face(def, both ? 'ready' : 'idle', 96) : h('div', { class: 'slot-empty' }, '+')),
      h('div', { class: 'slot-name' }, def ? def.name : 'Pick a fighter'),
      h('div', { class: 'slot-alias' }, def ? def.alias : ''),
      h('div', { class: 'stones' }, A.STONE_IDS.map(function (sid) {
        const st = A.STONES[sid], on = !!ent && ent.stones.indexOf(sid) >= 0;
        return h('button', { class: 'stone', style: '--c:' + st.color, 'aria-pressed': on ? 'true' : 'false',
                             disabled: !ent || taken.indexOf(sid) >= 0, title: st.name + ' Stone: ' + st.blurb,
                             onclick: function () { toggleStone(side, sid); } },
          h('span', { html: F.gem(st.color, { pulse: on }) }),
          h('span', { class: 'nm' }, st.name));
      })),
      def ? info(def) : null);
  }

  // The picker shows the fighters in groups by team: a small heading, then that team's chips.
  // The groups follow A.TEAMS and the order inside each group follows the roster.
  function teamGrids(gridClass, chip) {
    return A.TEAMS.map(function (team) {
      const members = A.ROSTER.filter(function (d) { return d.team === team; });
      if (!members.length) return null;
      return h('div', { class: 'team' },
        h('h3', { class: 'team-name' }, team),
        h('div', { class: gridClass }, members.map(chip)));
    });
  }

  function duel() {
    const D = S.duel;
    const ready = !!D.a && !!D.b;
    return h('section', null,
      bar('1v1', 'home'),
      h('div', { class: 'slots' }, slot('a'), h('div', { class: 'vs' + (ready ? ' ready' : '') }, 'VS'), slot('b')),
      h('div', { class: 'quick' },
        h('span', { class: 'small muted' }, 'Quick setups'),
        h('button', { class: 'pill', onclick: function () { quick('strange'); } }, 'Strange + Time'),
        h('button', { class: 'pill', onclick: function () { quick('widow'); } }, 'Black Widow + any two'),
        h('button', { class: 'pill', onclick: function () { quick('ironman'); } }, 'Iron Man + all six'),
        h('button', { class: 'pill', onclick: function () { quick('random'); } }, 'Random pair')),
      h('div', { class: 'sub' }, h('h3', null, 'Fighters'), h('span', { class: 'small muted' }, 'Tap one to fill the highlighted side')),
      teamGrids('grid', function (def) {
        const o = D[other(D.active)];
        const taken = !!o && o.id === def.id;
        const cur = D[D.active];
        return h('button', { class: 'chip' + (taken ? ' taken' : '') + (cur && cur.id === def.id ? ' on' : ''),
                             style: '--c:' + ringColor(def.look),
                             disabled: taken, onclick: function () { pickFighter(def.id); } },
          face(def, 'idle', 56), h('span', { class: 'nm' }, def.name));
      }),
      h('div', { class: 'go' },
        h('button', { class: 'btn primary', disabled: !ready, onclick: startDuel }, 'Let\'s go')));
  }

  function startDuel() {
    const D = S.duel;
    const a = { id: D.a.id, stones: D.a.stones.slice() }, b = { id: D.b.id, stones: D.b.stones.slice() };
    const t0 = A.now();
    S.calc = { kind: 'duel', entries: [a, b], count: 2, text: 'Working out who wins.' };
    go('calc');
    A.drive(A.matchupGen(a, b)).then(function (res) {
      return holdFrom(t0, INTRO_MS.duel).then(function () {
        S.result = res;
        S.view = { tab: null, sheet: null };
        go('duelResult');
      });
    }).catch(fail);
  }

  // ---------- Tournament ----------

  function releaseStones(id) {
    A.STONE_IDS.forEach(function (s) { if (S.tour.stones[s] === id) S.tour.stones[s] = null; });
  }

  function tourChip(id) {
    const T = S.tour, on = T.picked.indexOf(id) >= 0;
    if (T.armed) {
      if (!on) T.picked.push(id);
      const s = T.armed;
      T.stones[s] = T.stones[s] === id ? null : id;
      T.armed = null;
    } else if (on) {
      T.picked = T.picked.filter(function (x) { return x !== id; });
      releaseStones(id);
    } else {
      T.picked.push(id);
    }
    render();
  }

  function pickSome(n) {
    const T = S.tour;
    const ids = shuffle(A.ROSTER.map(function (d) { return d.id; }));
    T.picked = n ? ids.slice(0, n) : ids;
    A.STONE_IDS.forEach(function (s) { if (T.stones[s] && T.picked.indexOf(T.stones[s]) < 0) T.stones[s] = null; });
    T.armed = null;
    render();
  }

  function randomStones() {
    const T = S.tour;
    if (!T.picked.length) return;
    A.STONE_IDS.forEach(function (s) { T.stones[s] = T.picked[Math.floor(Math.random() * T.picked.length)]; });
    T.armed = null;
    render();
  }

  function tour() {
    const T = S.tour, count = T.picked.length;
    const ok = count >= 4 && count <= A.ROSTER.length;
    return h('section', null,
      bar('Tournament', 'home'),
      h('div', { class: 'sub' },
        h('h3', null, 'Fighters: ' + count),
        h('span', { class: 'small muted' }, count < 4 ? 'Pick at least 4' : 'Ready')),
      h('div', { class: 'quick' },
        h('button', { class: 'pill', onclick: function () { pickSome(0); } }, 'All'),
        h('button', { class: 'pill', onclick: function () { T.picked = []; A.STONE_IDS.forEach(function (s) { T.stones[s] = null; }); T.armed = null; render(); } }, 'None'),
        h('button', { class: 'pill', onclick: function () { pickSome(8); } }, 'Random 8'),
        h('button', { class: 'pill', onclick: function () { pickSome(16); } }, 'Random 16')),
      h('div', { class: 'sub' }, h('h3', null, 'Stones (optional)'),
        h('span', { class: 'small muted' }, 'Tap a stone, then a fighter. Tap the same fighter again to take it back.')),
      h('div', { class: 'holders' }, A.STONE_IDS.map(function (sid) {
        const st = A.STONES[sid], holder = T.stones[sid];
        return h('button', { class: 'stone' + (T.armed === sid ? ' armed' : ''), style: '--c:' + st.color,
                             'aria-pressed': holder || T.armed === sid ? 'true' : 'false', title: st.name + ' Stone: ' + st.blurb,
                             onclick: function () { T.armed = T.armed === sid ? null : sid; render(); } },
          h('span', { html: F.gem(st.color, { pulse: !!holder || T.armed === sid }) }),
          h('span', { class: 'nm' }, st.name),
          h('span', { class: 'who' }, holder ? A.byId[holder].name : 'free'));
      })),
      h('div', { class: 'quick', style: 'margin-top:10px' },
        h('button', { class: 'pill', onclick: randomStones }, 'Random stones'),
        h('button', { class: 'pill', onclick: function () { A.STONE_IDS.forEach(function (s) { T.stones[s] = null; }); T.armed = null; render(); } }, 'Clear stones')),
      h('div', { class: 'sub' }, h('h3', null, 'Pick the fighters')),
      teamGrids('grid' + (T.armed ? ' arming' : ''), function (def) {
        const on = T.picked.indexOf(def.id) >= 0;
        const held = A.STONE_IDS.filter(function (s) { return T.stones[s] === def.id; });
        return h('button', { class: 'chip' + (on ? ' on' : ''), 'aria-pressed': on ? 'true' : 'false',
                             style: '--c:' + ringColor(def.look),
                             onclick: function () { tourChip(def.id); } },
          face(def, 'idle', 56), h('span', { class: 'nm' }, def.name),
          held.length ? h('span', { class: 'held', html: gems(held, 12) }) : null);
      }),
      h('div', { class: 'go' },
        h('button', { class: 'btn primary', disabled: !ok, onclick: function () { startTour(Math.floor(Math.random() * 1e9)); } }, 'Let\'s go')));
  }

  function startTour(seed) {
    const T = S.tour;
    const entries = T.picked.map(function (id) {
      return { id: id, stones: A.STONE_IDS.filter(function (s) { return T.stones[s] === id; }) };
    });
    const t0 = A.now();
    S.calc = { kind: 'tour', entries: entries, count: entries.length, text: 'Starting.' };
    go('calc');
    A.drive(A.tournamentGen(entries, seed), function (p) {
      if (calcNote) calcNote.textContent = 'Match ' + p.done + ' of ' + p.total;
      if (calcBar) calcBar.setAttribute('style', 'width:' + Math.round((100 * p.done) / Math.max(1, p.total)) + '%');
    }).then(function (res) {
      return holdFrom(t0, INTRO_MS.tour).then(function () {
        S.tresult = res;
        S.view = { tab: null, sheet: null };
        go('tourResult');
      });
    }).catch(fail);
  }

  // ---------- calculating and errors ----------

  function introSide(e, side) {
    const def = A.byId[e.id];
    return h('div', { class: 'intro ' + side, style: '--c:' + ringColor(def.look) },
      face(def, 'ready', 120),
      h('div', { class: 'nm' }, def.name),
      e.stones.length ? h('div', { class: 'held-line', html: gems(e.stones, 14) }) : null);
  }

  function calc() {
    const C = S.calc;
    calcNote = h('p', { class: 'calc-text' }, C.text);
    calcBar = null;
    if (C.kind === 'duel') {
      return h('section', { class: 'calc' },
        h('div', { class: 'versus' },
          introSide(C.entries[0], 'left'),
          h('div', { class: 'vs-badge' }, 'VS'),
          introSide(C.entries[1], 'right'),
          h('div', { class: 'flash', 'aria-hidden': 'true' })),
        h('h2', null, 'Calculating'),
        calcNote,
        h('div', { class: 'dots' }, h('span'), h('span'), h('span')));
    }
    const shown = C.entries.slice(0, 8);
    calcBar = h('i', { style: 'width:0%' });
    return h('section', { class: 'calc' },
      h('div', { class: 'crowd' },
        shown.map(function (e, i) { return h('span', { class: 'crowd-face', style: '--i:' + i }, face(A.byId[e.id], 'ready', 60)); }),
        C.count > shown.length ? h('span', { class: 'crowd-more' }, '+' + (C.count - shown.length)) : null),
      h('h2', null, 'Calculating'),
      calcNote,
      h('div', { class: 'progress' }, calcBar));
  }

  function fail(err) {
    S.error = err && err.message ? err.message : String(err);
    go('error');
  }

  function errorScreen() {
    return h('section', null, bar('Something went wrong', 'home'), h('p', { class: 'error' }, S.error));
  }

  // ---------- the winner ----------

  function winnerStage(def, stones, badge) {
    const palette = [def.look.bg, def.look.fg, '#E6E9EF'];
    const dots = [];
    for (let i = 0; i < 14; i++) {
      dots.push(h('i', { class: 'dot', style: '--a:' + Math.round((i * 360) / 14) + 'deg;--c:' + palette[i % 3] }));
    }
    return h('div', { class: 'winner', style: '--accent:' + ringColor(def.look) },
      h('div', { class: 'arena' },
        h('div', { class: 'rays', 'aria-hidden': 'true' }),
        h('div', { class: 'glow', 'aria-hidden': 'true' }),
        h('span', { html: '<svg class="ring-svg" viewBox="0 0 100 100" aria-hidden="true"><circle class="ring" cx="50" cy="50" r="47" pathLength="100"/></svg>' }),
        dots,
        h('div', { class: 'winner-face' }, face(def, 'win', 170))),
      h('div', { class: 'badge' }, badge),
      h('h1', { class: 'winner-name' }, def.name),
      h('p', { class: 'winner-alias' }, def.alias),
      stones.length ? h('div', { class: 'held-line', html: gems(stones, 18) }) : null);
  }

  // The two shares of a result as whole numbers that add up to 100: [side A, side B].
  // The winner gets the rounded number (the same one the sentence "Wins 74 of 100" uses).
  function shares(res) {
    const w = Math.round(res.pct * 100);
    return res.winner === 'a' ? [w, 100 - w] : [100 - w, w];
  }

  // Both fighters with their share of the fights, as one bar that splits from the middle.
  // With opts.onPick(id) each fighter becomes a button (a big target that opens their profile).
  // opts.delay and opts.ms set the count-up timing (the sheet starts it sooner).
  function splitBar(r, opts) {
    opts = opts || {};
    const sh = shares(r);
    const sides = [[r.a, sh[0]], [r.b, sh[1]]].map(function (x) {
      const def = A.byId[x[0].id];
      return { def: def, p: x[1], win: def.id === r.winnerId, c: ringColor(def.look) };
    });
    const nums = [];
    function end(s, right) {
      const num = h('b', { class: 'num' }, String(s.p));
      nums.push([num, s.p]);
      const cls = 'end' + (right ? ' r' : '') + (s.win ? ' win' : ' lose');
      const kids = [face(s.def, s.win ? 'win' : 'lose', 40),
                    h('div', { class: 'who' }, h('span', { class: 'nm' }, s.def.name), h('span', { class: 'pct' }, num, h('small', null, '%')))];
      if (!opts.onPick) return h('div', { class: cls }, kids);
      return h('button', { class: cls + ' tap', 'aria-label': s.def.name + ', ' + s.p + ' percent. Show profile.',
                           onclick: function () { opts.onPick(s.def.id); } }, kids);
    }
    const track = h('div', { class: 'track', 'aria-hidden': 'true' }, sides.map(function (s) {
      return h('i', { class: 'seg' + (s.win ? ' win' : ''), style: '--w:' + s.p + '%;--c:' + s.c });
    }));
    const ends = [end(sides[0], false), end(sides[1], true)];
    const el = opts.onPick
      ? h('div', { class: 'split', role: 'group', 'aria-label': 'Share of the fights won' }, h('div', { class: 'ends' }, ends), track)
      : h('div', { class: 'split', role: 'img',
                   'aria-label': sides[0].def.name + ' ' + sides[0].p + ' percent, ' + sides[1].def.name + ' ' + sides[1].p + ' percent' },
          h('div', { class: 'ends', 'aria-hidden': 'true' }, ends), track);
    nums.forEach(function (x) { countUp(x[0], x[1], opts.delay != null ? opts.delay : 650, opts.ms || 1100); });
    return el;
  }

  // The reasons as a numbered list (no toggle: they are the answer to "why", so they stay on screen).
  // Some wins have no reason to list (a mind-control win, for example). Then nothing is drawn,
  // and the sentence above ("mostly by mind control") already says how it ended.
  function whyList(r) {
    const reasons = A.explain(r);
    if (!reasons.length) return null;
    return [h('h3', { class: 's-h' }, 'Why it went this way'),
            h('ul', { class: 'why-list' }, reasons.map(function (t) { return h('li', null, t); }))];
  }

  function duelResult() {
    const r = S.result, W = A.byId[r.winnerId];
    const stonesOf = function (id) { return (r.a.id === id ? r.a.stones : r.b.stones) || []; };
    const dlg = makeSheet();
    const why = whyList(r);
    const whyCard = why ? h('div', { class: 'why-card' }, why) : null;
    return h('section', { class: 'stage' },
      winnerStage(W, stonesOf(W.id), 'Winner'),
      splitBar(r, { onPick: function (id) { showSheet({ kind: 'fighter', id: id, tour: false, stones: stonesOf(id), back: null }, 'close'); } }),
      h('p', { class: 'hint' }, 'Tap a fighter to see their levels, moves and sources.'),
      h('p', { class: 'line' }, r.line),
      h('div', { class: 'facts' },
        h('span', { class: 'fact' }, r.label),
        h('span', { class: 'fact' }, r.n.toLocaleString('en-US') + ' fights calculated')),
      whyCard,
      h('div', { class: 'actions' },
        h('button', { class: 'btn', onclick: function () { go('duel'); } }, 'Change fighters'),
        h('button', { class: 'btn', onclick: function () { go('home'); } }, 'Home')),
      dlg);
  }

  // ---------- the sheet: a panel that rises from the bottom on phones and sits in the middle on wide screens ----------
  // One native <dialog> per result screen. It brings its own focus trap, the Escape key and the dark backdrop.
  // What it shows is a "spec" kept in S.view.sheet:
  //   { kind: 'match', r, i, back }                round r, match i (a tournament match)
  //   { kind: 'fighter', id, tour, stones, back }  one fighter's profile (and run, in a tournament)
  // "back" is the spec to return to, or null.

  let dlgEl = null;          // the dialog of the screen on show
  let ctl = {};              // the buttons of the open sheet, so focus can stay in the same place after a change

  const X_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';

  function makeSheet() {
    const d = h('dialog', {
      class: 'sheet', 'aria-labelledby': 'sheet-title', 'aria-live': 'off',
      // a tap on the dark backdrop lands on the dialog itself, because the dialog has no padding
      onclick: function (e) { if (e && e.target === d) closeSheet(); },
      // Escape and the Close button end here
      onclose: function () { if (!d.open) { S.view.sheet = null; d.replaceChildren(); } }
    });
    dlgEl = d;
    return d;
  }

  function closeSheet() {
    S.view.sheet = null;
    if (!dlgEl) return;
    if (dlgEl.open && typeof dlgEl.close === 'function') dlgEl.close();
    else dlgEl.replaceChildren();
  }

  function focusLater(el) {
    if (!el || typeof el.focus !== 'function') return;
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(function () { el.focus(); });
    else el.focus();
  }

  // Shows (or swaps) the sheet. focusKey names the button that should keep the focus.
  function showSheet(spec, focusKey) {
    const d = dlgEl;
    if (!d) return;
    S.view.sheet = spec;
    ctl = {};
    const out = spec.kind === 'match' ? matchSheet(spec) : fighterSheet(spec);
    d.setAttribute('style', '--c:' + out.color);
    d.replaceChildren.apply(d, out.nodes);
    if (typeof d.showModal === 'function') { if (!d.open) d.showModal(); }
    else d.setAttribute('open', '');
    const want = ctl[focusKey];
    focusLater(want && !want.disabled ? want : ctl.close);
  }

  function reg(key, el) { ctl[key] = el; return el; }

  function sheetHead(spec, kicker) {
    return h('div', { class: 's-head' },
      spec.back ? reg('back', h('button', { class: 's-back', onclick: function () { showSheet(spec.back, 'close'); } }, 'Back')) : null,
      h('div', { class: 's-kicker' }, kicker),
      reg('close', h('button', { class: 's-x', 'aria-label': 'Close', onclick: closeSheet, html: X_ICON })));
  }

  // ---------- tournament: reading the result ----------

  const isReal = function (m) { return m.kind !== 'bye'; };

  // Every match that was played (no free passes), in order: [{ r, i }].
  function realMatches(t) {
    const out = [];
    t.rounds.forEach(function (rd, r) { rd.matches.forEach(function (m, i) { if (isReal(m)) out.push({ r: r, i: i }); }); });
    return out;
  }

  // A fighter's matches in order: [{ r, i, m, round, mine, opp, won, bye }].
  function runOf(t, id) {
    const out = [];
    t.rounds.forEach(function (rd, r) {
      rd.matches.forEach(function (m, i) {
        const inA = m.a.id === id, inB = !!m.b && m.b.id === id;
        if (!inA && !inB) return;
        const mine = inA ? m.a : m.b;
        out.push({ r: r, i: i, m: m, round: rd.name, mine: mine, opp: inA ? m.b : m.a, won: m.winner === mine, bye: m.kind === 'bye' });
      });
    });
    return out;
  }

  // Every fighter once, the champion first, then the others by how far they got.
  function standings(t) {
    const last = t.rounds.length - 1;
    const out = [{ id: t.champion.id, place: 'Champion' }];
    for (let r = last; r >= 0; r--) {
      t.rounds[r].matches.forEach(function (m) {
        if (!isReal(m)) return;
        const loser = m.winner === m.a ? m.b : m.a;
        out.push({ id: loser.id, place: r === last ? 'Runner-up' : 'Lost in the ' + t.rounds[r].name.toLowerCase() });
      });
    }
    return out;
  }

  // The share of one fighter (an entry of the match) as a whole number, or null for a walkover.
  function shareOf(m, e) {
    if (m.kind !== 'fight') return null;
    return shares(m.res)[e === m.a ? 0 : 1];
  }

  // ---------- tournament: the sheets ----------

  function matchSheet(sp) {
    const t = S.tresult, rd = t.rounds[sp.r], m = rd.matches[sp.i];
    const flat = realMatches(t);
    const at = flat.findIndex(function (x) { return x.r === sp.r && x.i === sp.i; });
    const inRound = flat.filter(function (x) { return x.r === sp.r; });
    const k = inRound.findIndex(function (x) { return x.i === sp.i; });
    const prev = flat[at - 1], next = flat[at + 1];
    const W = A.byId[m.winner.id], fight = m.kind === 'fight';
    const title = W.name + (sp.r === t.rounds.length - 1 ? ' wins the title' : ' goes through');
    function go2(x, key) { return function () { showSheet({ kind: 'match', r: x.r, i: x.i, back: sp.back }, key); }; }
    const body = h('div', { class: 's-body' },
      h('h2', { class: 's-title', id: 'sheet-title' }, title),
      fight
        ? [splitBar(m.res, { delay: 150, ms: 800,
                             onPick: function (id) { showSheet({ kind: 'fighter', id: id, tour: true, back: sp }, 'close'); } }),
           h('p', { class: 'hint' }, 'Tap a fighter to see their profile and their run.'),
           h('p', { class: 's-line' }, m.res.line),
           h('div', { class: 's-facts' },
             h('span', { class: 'fact' }, m.res.label),
             h('span', { class: 'fact' }, m.res.n.toLocaleString('en-US') + ' fights calculated')),
           whyList(m.res)]
        : h('p', { class: 's-line' }, (m.note || '') + ' ' + W.name + ' goes through without a fight.'));
    return {
      color: ringColor(W.look),
      nodes: [
        sheetHead(sp, rd.name + ' · ' + (k + 1) + ' of ' + inRound.length),
        body,
        h('div', { class: 's-foot' },
          reg('prev', h('button', { class: 'btn', disabled: !prev, onclick: prev ? go2(prev, 'prev') : null }, 'Previous match')),
          reg('next', h('button', { class: 'btn', disabled: !next, onclick: next ? go2(next, 'next') : null }, 'Next match')))
      ]
    };
  }

  function runRow(x, sp) {
    if (x.bye) {
      return h('div', { class: 'run-row free' }, h('span', { class: 'tx' }, h('span', { class: 'rd' }, x.round), h('span', null, 'Free pass')));
    }
    const opp = A.byId[x.opp.id], m = x.m;
    const mine = shareOf(m, x.mine), theirs = shareOf(m, x.opp);
    const score = mine == null ? 'Walkover' : mine + ' – ' + theirs;
    return h('button', { class: 'run-row ' + (x.won ? 'won' : 'lost'),
                         'aria-label': x.round + ': ' + (x.won ? 'beat ' : 'lost to ') + opp.name + ', ' + score + '. Show the match.',
                         onclick: function () { showSheet({ kind: 'match', r: x.r, i: x.i, back: sp }, 'close'); } },
      face(opp, 'idle', 32),
      h('span', { class: 'tx' }, h('span', { class: 'rd' }, x.round), h('span', null, (x.won ? 'Beat ' : 'Lost to ') + opp.name)),
      h('b', { class: 'res' }, score),
      h('span', { class: 'chev', 'aria-hidden': 'true' }, '›'));
  }

  function fighterSheet(sp) {
    const def = A.byId[sp.id], t = S.tresult;
    const run = sp.tour ? runOf(t, def.id) : [];
    const place = sp.tour ? standings(t).filter(function (s) { return s.id === def.id; })[0].place : null;
    const stones = sp.tour ? (run.length ? run[0].mine.stones || [] : []) : (sp.stones || []);
    const c = ringColor(def.look);
    const body = h('div', { class: 's-body' },
      h('div', { class: 's-hero' },
        face(def, place === 'Champion' ? 'win' : 'idle', 96),
        h('h2', { class: 's-title', id: 'sheet-title' }, def.name),
        h('p', { class: 'muted' }, def.alias),
        place ? h('span', { class: 'badge', style: '--accent:' + c }, place) : null,
        stones.length ? h('div', { class: 'held-line', html: gems(stones, 18) }) : null),
      run.length ? [h('h3', { class: 's-h' }, 'Their run'), h('div', { class: 'run' }, run.map(function (x) { return runRow(x, sp); }))] : null,
      h('h3', { class: 's-h' }, 'Levels'),
      levelsGrid(def),
      h('p', { class: 'small muted' }, 'Levels go from 1 to 10. They are estimates.'),
      h('p', { class: 'small muted', style: 'margin-top:10px' }, def.film),
      h('details', { class: 'info' }, h('summary', null, 'Moves, research and sources'), detailsBody(def)));
    return { color: c, nodes: [sheetHead(sp, 'Fighter'), body] };
  }

  // ---------- tournament: the screen ----------

  let listEl = null;         // the match cards or the fighter cards
  let tabEls = [];           // [{ key, el }]

  function prow(e, won, pct) {
    const def = A.byId[e.id];
    return h('span', { class: 'prow ' + (won ? 'win' : 'lose') },
      face(def, won ? 'win' : 'lose', 36),
      h('span', { class: 'nm' }, def.name),
      pct != null ? h('b', { class: 'pc' }, pct + '%') : h('span', { class: 'tag' }, won ? 'Through' : 'Out'));
  }

  function matchCard(r, i, n) {
    const t = S.tresult, rd = t.rounds[r], m = rd.matches[i];
    const aWon = m.winner === m.a, fight = m.kind === 'fight';
    const pa = shareOf(m, m.a), pb = shareOf(m, m.b);
    const W = A.byId[m.winner.id], L = A.byId[(aWon ? m.b : m.a).id];
    const how = fight ? ', ' + shareOf(m, m.winner) + ' to ' + shareOf(m, aWon ? m.b : m.a) + ' percent' : ', walkover';
    return h('button', { class: 'mcard', style: '--c:' + ringColor(W.look) + ';--i:' + n,
                         'aria-label': rd.name + ': ' + W.name + ' beat ' + L.name + how + '. Show details.',
                         onclick: function () { showSheet({ kind: 'match', r: r, i: i, back: null }, 'close'); } },
      prow(m.a, aWon, pa),
      prow(m.b, !aWon, pb),
      fight
        ? h('span', { class: 'track', 'aria-hidden': 'true' }, [[m.a, pa, aWon], [m.b, pb, !aWon]].map(function (x) {
            return h('i', { class: 'seg' + (x[2] ? ' win' : ''), style: '--w:' + x[1] + '%;--c:' + ringColor(A.byId[x[0].id].look) });
          }))
        : null,
      h('span', { class: 'foot' },
        h('span', null, fight ? m.res.label : 'Walkover'),
        h('span', { class: 'more', 'aria-hidden': 'true' }, 'Details ›')));
  }

  function byeCard(m, n) {
    const def = A.byId[m.a.id];
    return h('div', { class: 'mcard free', style: '--i:' + n }, face(def, 'idle', 28), h('span', null, def.name + ' gets a free pass'));
  }

  function fighterCard(s, n) {
    const def = A.byId[s.id];
    return h('button', { class: 'fcard' + (s.place === 'Champion' ? ' top' : ''), style: '--c:' + ringColor(def.look) + ';--i:' + n,
                         'aria-label': def.name + ', ' + s.place + '. Show profile and run.',
                         onclick: function () { showSheet({ kind: 'fighter', id: def.id, tour: true, back: null }, 'close'); } },
      face(def, s.place === 'Champion' ? 'win' : 'idle', 44),
      h('span', { class: 'who' }, h('span', { class: 'nm' }, def.name), h('span', { class: 'pl' }, s.place)));
  }

  // Fills the list under the tabs: the matches of one round, or every fighter.
  function paintList() {
    const t = S.tresult, tab = S.view.tab;
    let cards;
    if (tab === 'fighters') {
      listEl.className = 'list fgrid';
      cards = standings(t).map(fighterCard);
    } else {
      listEl.className = 'list';
      const ms = t.rounds[tab].matches;
      const real = [], byes = [];
      ms.forEach(function (m, i) { (isReal(m) ? real : byes).push(i); });
      let n = 0;
      cards = real.map(function (i) { return matchCard(tab, i, n++); })
        .concat(byes.map(function (i) { return byeCard(ms[i], n++); }));
    }
    listEl.replaceChildren.apply(listEl, cards);
  }

  // Slides the tab row sideways so the chosen tab sits in the middle. It moves only the row,
  // never the page (scrollIntoView could pull the whole page down to the tabs).
  function centerTab(row, el) {
    if (!row || !el || typeof row.scrollTo !== 'function') return;
    row.scrollTo({ left: Math.max(0, el.offsetLeft - (row.clientWidth - el.offsetWidth) / 2), behavior: motionOK() ? 'smooth' : 'auto' });
  }

  function selectTab(key) {
    S.view.tab = key;
    tabEls.forEach(function (x) {
      x.el.setAttribute('aria-pressed', x.key === key ? 'true' : 'false');
      if (x.key === key) centerTab(x.el.parentNode, x.el);
    });
    paintList();
  }

  function tabButton(key, label, count) {
    const el = h('button', { class: 'tab', 'aria-pressed': S.view.tab === key ? 'true' : 'false', onclick: function () { selectTab(key); } },
      label, h('small', null, String(count)));
    tabEls.push({ key: key, el: el });
    return el;
  }

  function tourResult() {
    const t = S.tresult, W = A.byId[t.champion.id], V = S.view;
    if (V.tab == null) V.tab = t.rounds.length - 1;       // the Final first: the result everyone asks about
    let line = 'Champion of ' + t.size + ' fighters. Draw number ' + t.seed + '.';
    if (t.championDied) line += ' ' + W.name + ' wins, but does not survive the Snap.';
    const dlg = makeSheet();
    listEl = h('div', { class: 'list' });
    tabEls = [];
    const tabs = h('div', { class: 'tabs', role: 'group', 'aria-label': 'Choose a round' },
      t.rounds.map(function (rd, r) { return tabButton(r, rd.name, rd.matches.filter(isReal).length); }),
      tabButton('fighters', 'All fighters', t.size));
    paintList();
    // the first time on screen, bring the open tab into view (the Final can be off-screen on a phone)
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(function () {
        const on = tabEls.filter(function (x) { return x.key === S.view.tab; })[0];
        if (on) centerTab(tabs, on.el);
      });
    }
    return h('section', { class: 'stage' },
      winnerStage(W, t.champion.stones || [], 'Champion'),
      h('p', { class: 'line' }, line),
      h('div', { class: 'panel' },
        h('div', { class: 'sub' }, h('h3', null, 'Results'), h('span', { class: 'small muted' }, 'Tap a match or a fighter for details')),
        tabs, listEl),
      h('div', { class: 'actions' },
        h('button', { class: 'btn', onclick: function () { startTour(Math.floor(Math.random() * 1e9)); } }, 'New draw'),
        h('button', { class: 'btn', onclick: function () { go('tour'); } }, 'Change fighters'),
        h('button', { class: 'btn', onclick: function () { go('home'); } }, 'Home')),
      dlg);
  }

  // ---------- go ----------

  const SCREENS = { home: home, duel: duel, tour: tour, calc: calc, duelResult: duelResult, tourResult: tourResult, error: errorScreen };

  function render() {
    if (!root.el) return;
    root.el.replaceChildren(SCREENS[S.screen]());
    fresh = {};
  }

  A.app = {
    state: S,
    mount: function (el) { root.el = el; render(); },
    go: go,
    render: render
  };
})();
