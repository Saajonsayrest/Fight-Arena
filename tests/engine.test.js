'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('./load.js');
require('../js/ui/faces.js');

const ALL = ['space', 'mind', 'reality', 'power', 'time', 'soul'];
const quick = { min: 40, max: 40 };
const fighter = function (id, stones) { return { id: id, stones: stones || [] }; };

// ---------- roster ----------

test('every fighter is complete and honest about its sources', function () {
  const ids = {}, names = {};
  assert.ok(A.ROSTER.length >= 48, 'at least 48 fighters');
  A.ROSTER.forEach(function (f) {
    assert.ok(!ids[f.id], 'duplicate id ' + f.id); ids[f.id] = true;
    assert.ok(!names[f.name], 'duplicate name ' + f.name); names[f.name] = true;
    ['str', 'tou', 'spd', 'skl', 'mnd', 'sta', 'heal'].forEach(function (k) {
      assert.ok(f.stats[k] >= 1 && f.stats[k] <= 10, f.id + ' ' + k + ' must be 1 to 10');
    });
    assert.ok(f.moves.length >= 3 && f.moves.length <= 6, f.id + ' needs 3 to 6 moves');
    f.moves.forEach(function (m) {
      assert.ok(['phys', 'energy', 'magic', 'mind', 'self', 'blink'].indexOf(m.k) >= 0, f.id + ' bad kind ' + m.k);
      assert.ok(m.t > 0, f.id + ' move needs a time');
    });
    assert.ok(['close', 'mid', 'far'].indexOf(f.style.range) >= 0, f.id + ' range');
    assert.ok(f.film && f.alias, f.id + ' needs film and alias');
    assert.ok(A.TEAMS.indexOf(f.team) >= 0, f.id + ' needs a team from A.TEAMS, got ' + f.team);
    assert.ok(f.gear.metal === undefined || (f.gear.metal >= 0 && f.gear.metal <= 1), f.id + ' metal must be 0 to 1');
    assert.ok(f.proof.length >= 1, f.id + ' needs proof lines');
    if (!f.unverified) assert.ok(f.src.length >= 1, f.id + ' needs a source');
    f.src.forEach(function (s) { assert.match(s[1], /^https:\/\//); });
    const L = f.look;
    (L.back || []).forEach(function (p) { assert.ok(A.faces.BACK.indexOf(p) >= 0, f.id + ' back part ' + p); });
    (L.front || []).forEach(function (p) { assert.ok(A.faces.FRONT.indexOf(p) >= 0, f.id + ' front part ' + p); });
    assert.ok(A.faces.EYES.indexOf(L.eyes) >= 0, f.id + ' eyes ' + L.eyes);
    ['bg', 'fg', 'skin', 'hc', 'ec', 'gc', 'lens', 'edge'].forEach(function (k) {
      if (k === 'bg' || k === 'fg' || k === 'skin' || L[k] !== undefined) assert.match(L[k], /^#[0-9A-Fa-f]{6}$/, f.id + ' ' + k);
    });
  });
});

// ---------- the fight ----------

test('the same seed gives the same fight', function () {
  const a = A.prepare(A.byId.thor, []), b = A.prepare(A.byId.hulk, []);
  assert.deepEqual(A.fight(a, b, 12345), A.fight(a, b, 12345));
});

test('every fight has a winner, and an unlucky pair never ends in a draw', function () {
  const ids = A.ROSTER.map(function (f) { return f.id; });
  let n = 0;
  for (let i = 0; i < ids.length; i += 3) {
    for (let j = i + 1; j < ids.length; j += 4) {
      const r = A.fight(A.prepare(A.byId[ids[i]], []), A.prepare(A.byId[ids[j]], []), i * 100 + j);
      assert.ok(r.w === 0 || r.w === 1);
      assert.ok(['ko', 'points', 'snap', 'control', 'loop'].indexOf(r.method) >= 0);
      assert.ok(r.rounds >= 1 && r.rounds <= A.C.ROUNDS + A.C.EXTRA_ROUNDS);
      n++;
    }
  }
  assert.ok(n > 30);
});

test('no single hit can finish a full-health fighter (fast healers are capped lower)', function () {
  assert.equal(A.prepare(A.byId.hulk, []).maxHit, A.C.MAX_HIT);
  assert.equal(A.prepare(A.byId.wolverine, []).maxHit, A.C.HEALER_MAX_HIT);
  assert.ok(A.C.MAX_HIT < 1 && A.C.HEALER_MAX_HIT < A.C.MAX_HIT);
});

test('the same setup always gives the same answer, and A against B equals B against A', function () {
  const r1 = A.driveSync(A.matchupGen(fighter('ironman'), fighter('captainamerica'), quick));
  const r2 = A.driveSync(A.matchupGen(fighter('ironman'), fighter('captainamerica'), quick));
  const r3 = A.driveSync(A.matchupGen(fighter('captainamerica'), fighter('ironman'), quick));
  assert.equal(r1.winnerId, r2.winnerId);
  assert.equal(r1.winsA, r2.winsA);
  assert.equal(r1.winnerId, r3.winnerId);
  assert.equal(r1.winsA, r3.winsB);
});

test('a match-up runs at least 200 fights and the winner has the most wins', function () {
  const r = A.driveSync(A.matchupGen(fighter('thor'), fighter('hawkeye')));
  assert.ok(r.n >= 200);
  assert.ok(r.n <= 10000);
  const w = r.winner === 'a' ? r.winsA : r.winsB, l = r.winner === 'a' ? r.winsB : r.winsA;
  assert.ok(w >= l);
  assert.ok(r.line.length > 10);
  assert.ok(A.explain(r).length >= 1);
});

test('Hulk beats Hawkeye almost always, in plain words', function () {
  const r = A.driveSync(A.matchupGen(fighter('hulk'), fighter('hawkeye')));
  assert.equal(r.winnerId, 'hulk');
  assert.ok(r.pct > 0.9);
  assert.match(r.line, /^Wins \d+ of 100 fights, mostly by knockout/);
});

// ---------- the stones ----------

test('mastery: the films\' own users get the full effect, everyone else less', function () {
  assert.equal(A.mastery('strange', 'time'), 1);
  assert.equal(A.mastery('vision', 'mind'), 1);
  assert.equal(A.mastery('wanda', 'mind'), 1);
  assert.equal(A.mastery('captainmarvel', 'space'), 1);
  assert.equal(A.mastery('loki', 'space'), 1);
  assert.equal(A.mastery('thanos', 'soul'), 1);
  assert.equal(A.mastery('ironman', 'time'), 0.85);
});

test('Doctor Strange with the Time Stone gets Rewind and a stronger Time loop than a beginner', function () {
  const k = A.prepare(A.byId.strange, ['time']);
  const names = k.moves.map(function (m) { return m.n; });
  assert.ok(names.indexOf('Rewind') >= 0);
  assert.ok(names.indexOf('Time loop') >= 0);
  const loop = k.moves.filter(function (m) { return m.n === 'Time loop'; })[0];
  const iron = A.prepare(A.byId.ironman, ['time']);
  const weak = iron.moves.filter(function (m) { return m.n === 'Time loop'; })[0];
  assert.ok(loop.x.loop[0] > weak.x.loop[0], 'the master traps more often');
  assert.ok(loop.x.loop[1] > weak.x.loop[1], 'and for longer');
  assert.ok(weak.x.loop[0] >= 0.6, 'a beginner still gets a strong stone');
  assert.ok(k.rateMul > 1);
});

test('every stone makes its holder tougher', function () {
  const base = A.prepare(A.byId.hawkeye, []);
  A.STONE_IDS.forEach(function (s) {
    assert.ok(A.prepare(A.byId.hawkeye, [s]).touAdd > base.touAdd, s);
  });
});

test('Black Widow can hold any two stones, and only those two', function () {
  const k = A.prepare(A.byId.blackwidow, ['mind', 'space']);
  assert.deepEqual(k.stones, ['mind', 'space']);
  const names = k.moves.map(function (m) { return m.n; });
  assert.ok(names.indexOf('Mind control') >= 0 && names.indexOf('Tesseract blast') >= 0);
  assert.ok(names.indexOf('Power blast') < 0 && names.indexOf('The Snap') < 0);
  const none = A.prepare(A.byId.blackwidow, []);
  assert.equal(none.moves.length, A.byId.blackwidow.moves.length);
});

test('Iron Man with all six stones gets the Snap, and nobody else gets it with five', function () {
  const six = A.prepare(A.byId.ironman, ALL);
  assert.ok(six.moves.some(function (m) { return m.sp === 'snap'; }));
  const five = A.prepare(A.byId.ironman, ALL.slice(0, 5));
  assert.ok(!five.moves.some(function (m) { return m.sp === 'snap'; }));
});

test('every stone changes the fighter (so none is only decoration)', function () {
  ALL.forEach(function (id) {
    const base = A.prepare(A.byId.hawkeye, []), k = A.prepare(A.byId.hawkeye, [id]);
    const changed = k.moves.length !== base.moves.length || k.dodge !== base.dodge || k.hitLogit !== base.hitLogit ||
      k.powAll !== base.powAll || k.nullify !== base.nullify || k.rateMul !== base.rateMul || k.resist.mind !== base.resist.mind;
    assert.ok(changed, id + ' must change something');
  });
});

test('a stone cannot have two holders', function () {
  assert.deepEqual(A.duplicateStones([fighter('thor', ['time']), fighter('hulk', ['soul'])]), []);
  assert.deepEqual(A.duplicateStones([fighter('thor', ['time']), fighter('hulk', ['time', 'soul'])]), ['time']);
  assert.throws(function () {
    A.driveSync(A.matchupGen(fighter('thor', ['time']), fighter('hulk', ['time']), quick));
  }, /two holders/);
  assert.throws(function () {
    A.driveSync(A.matchupGen(fighter('thor'), fighter('thor'), quick));
  }, /different/);
});

test('the Snap is real: it wins fights, a human dies from it, a strong body survives', function () {
  const iron = A.prepare(A.byId.ironman, ALL), hawk = A.prepare(A.byId.hawkeye, []);
  const hulk = A.prepare(A.byId.hulk, ALL), rocket = A.prepare(A.byId.rocket, []);
  let ironSnaps = 0, ironDied = 0, hulkSnaps = 0, hulkDied = 0;
  for (let s = 1; s <= 120; s++) {
    const a = A.fight(iron, hawk, s);
    if (a.w === 0 && a.method === 'snap') { ironSnaps++; if (a.died) ironDied++; }
    const b = A.fight(hulk, rocket, s);
    if (b.w === 0 && b.method === 'snap') { hulkSnaps++; if (b.died) hulkDied++; }
  }
  assert.ok(ironSnaps > 5, 'Iron Man snaps sometimes');
  assert.ok(ironDied >= ironSnaps * 0.9, 'a human does not survive');
  assert.ok(hulkSnaps > 5, 'Hulk snaps sometimes');
  assert.ok(hulkDied <= hulkSnaps * 0.2, 'Hulk survives');
});

test('stones help the holder: Hawkeye with the Power Stone does better than without', function () {
  const without = A.driveSync(A.matchupGen(fighter('hawkeye'), fighter('captainamerica'), { min: 200, max: 200 }));
  const withS = A.driveSync(A.matchupGen(fighter('hawkeye', ['power', 'time']), fighter('captainamerica'), { min: 200, max: 200 }));
  const p0 = without.winnerId === 'hawkeye' ? without.pct : 1 - without.pct;
  const p1 = withS.winnerId === 'hawkeye' ? withS.pct : 1 - withS.pct;
  assert.ok(p1 > p0, 'with stones ' + p1 + ' should beat without ' + p0);
});

// ---------- magnetism ----------

// Two plain fighters that differ only in how much metal they carry.
function plain(id, metal) {
  return {
    id: id, name: id, alias: id, film: 'test', look: A.byId.hulk.look, proof: ['test'], src: [],
    stats: { str: 3, tou: 4, spd: 4, skl: 6, mnd: 5, sta: 6, heal: 2 },
    gear: { metal: metal }, style: { range: 'mid', kite: false },
    moves: [{ n: 'Punch', k: 'phys', s: 'str', p: 0, r: 'close', t: 0.7, c: 3 }]
  };
}
function puller(withMagnet) {
  const move = { n: 'Metal pull', k: 'phys', p: 3.5, r: 'far', t: 1, c: 8 };
  if (withMagnet) move.x = { magnet: [2, 0.6] };
  return {
    id: 'puller', name: 'puller', alias: 'puller', film: 'test', look: A.byId.hulk.look, proof: ['test'], src: [],
    stats: { str: 3, tou: 4, spd: 4, skl: 6, mnd: 5, sta: 6, heal: 2 },
    gear: {}, style: { range: 'far', kite: true }, moves: [move]
  };
}

test('magnetism: power and grip scale with the target\'s metal, and no metal changes nothing', function () {
  const x = { magnet: [2, 0.6] };
  const iron = A.prepare(plain('iron', 0.8), []), stone = A.prepare(plain('stone', 0), []);
  assert.equal(A.magnet(x, iron).power, 1.6);
  assert.ok(Math.abs(A.magnet(x, iron).bind - 0.48) < 1e-9);
  assert.deepEqual(A.magnet(x, stone), { power: 0, bind: 0 });
  assert.deepEqual(A.magnet({}, iron), { power: 0, bind: 0 }, 'a move without the effect never changes');
});

test('magnetism: a magnet move beats a metal fighter more often than a plain fighter, and is exactly neutral on non-metal', function () {
  const mag = A.prepare(puller(true), []), plainPull = A.prepare(puller(false), []);
  const iron = A.prepare(plain('iron', 0.8), []), stone = A.prepare(plain('stone', 0), []);
  let vsIron = 0, vsStone = 0, baseIron = 0;
  for (let s = 1; s <= 200; s++) {
    if (A.fight(mag, iron, s).w === 0) vsIron++;
    if (A.fight(mag, stone, s).w === 0) vsStone++;
    if (A.fight(plainPull, iron, s).w === 0) baseIron++;
    // On a non-metal fighter the effect must change nothing at all.
    assert.deepEqual(A.fight(mag, stone, s), A.fight(plainPull, stone, s), 'seed ' + s);
  }
  assert.ok(vsIron > vsStone + 10, 'metal ' + vsIron + ' of 200, stone ' + vsStone + ' of 200');
  assert.ok(vsIron > baseIron + 10, 'with the pull ' + vsIron + ', without ' + baseIron);
});

test('magnetism with the real roster: Magneto\'s storm hits Wolverine harder than Hulk, and changes nothing for Hulk', function () {
  const storm = A.byId.magneto.moves.filter(function (m) { return m.x && m.x.magnet && !m.nd; })[0];
  assert.ok(storm, 'Magneto has a magnet attack');
  const wolverine = A.prepare(A.byId.wolverine, []), hulk = A.prepare(A.byId.hulk, []);
  assert.ok(A.magnet(storm.x, wolverine).power > 1, 'Wolverine\'s adamantium skeleton adds power');
  assert.ok(A.magnet(storm.x, wolverine).bind > 0.2, 'and a real chance to grip him');
  assert.deepEqual(A.magnet(storm.x, hulk), { power: 0, bind: 0 }, 'Hulk carries no metal');
});

// ---------- the helmet ----------

// A plain wall fighter whose only difference is how well it resists mind powers.
function warded(res) {
  const w = plain('wall', 0);
  w.gear = { resist: { mind: res } };
  return w;
}

test('a helmet (resist.mind 10) shuts out control and mental freezes completely; 9 does not', function () {
  const px = A.prepare(A.byId.professorx, []);
  const count = function (res) {
    const wall = A.prepare(warded(res), []);
    let wins = 0, byControl = 0;
    for (let s = 1; s <= 200; s++) {
      const r = A.fight(px, wall, s);
      if (r.w === 0) { wins++; if (r.method === 'control') byControl++; }
    }
    return { wins: wins, byControl: byControl };
  };
  const plainWall = count(0), nine = count(9), helmet = count(10);
  assert.ok(plainWall.wins >= 180, 'without resistance Professor X wins almost always: ' + plainWall.wins);
  assert.ok(nine.byControl > 0, 'at 9 control still works: ' + nine.byControl);
  assert.equal(helmet.wins, 0, 'with a helmet he cannot hold, freeze or hurt: ' + helmet.wins);
});

test('Magneto\'s helmet: Professor X cannot win by control or mental freeze against him', function () {
  const px = A.prepare(A.byId.professorx, []), mag = A.prepare(A.byId.magneto, []);
  assert.ok(mag.resist.mind >= A.C.HELMET_MIND, 'Magneto wears the helmet');
  let px_wins = 0;
  for (let s = 1; s <= 200; s++) {
    const r = A.fight(px, mag, s);
    if (r.w === 0) { px_wins++; assert.notEqual(r.method, 'control', 'seed ' + s); }
  }
  assert.ok(px_wins <= 10, 'Professor X wins ' + px_wins + ' of 200 against the helmet');
});

// ---------- the tournament ----------

function entriesOf(n) {
  return A.ROSTER.slice(0, n).map(function (f) { return fighter(f.id); });
}

test('tournaments of 4 to the whole roster give one champion and n - 1 decided matches', function () {
  [4, 5, 7, 8, 13, 16, 21, 28, 33, 48].forEach(function (n) {
    const t = A.driveSync(A.tournamentGen(entriesOf(n), 77 + n, quick));
    const decided = t.rounds.reduce(function (sum, r) {
      return sum + r.matches.filter(function (m) { return m.kind !== 'bye'; }).length;
    }, 0);
    assert.equal(decided, n - 1, n + ' fighters');
    assert.ok(t.champion && A.byId[t.champion.id]);
    assert.equal(t.rounds[t.rounds.length - 1].matches.length, 1);
    const byes = t.rounds[0].matches.filter(function (m) { return m.kind === 'bye'; }).length;
    let size = 1; while (size < n) size *= 2;
    assert.equal(byes, size - n, 'byes');
  });
});

test('the same draw number gives the same tournament, another number a new draw', function () {
  const a = A.driveSync(A.tournamentGen(entriesOf(12), 5, quick));
  const b = A.driveSync(A.tournamentGen(entriesOf(12), 5, quick));
  const c = A.driveSync(A.tournamentGen(entriesOf(12), 6, quick));
  const key = function (t) { return t.rounds[0].matches.map(function (m) { return m.a.id + '-' + (m.b ? m.b.id : 'bye'); }).join(','); };
  assert.equal(key(a), key(b));
  assert.equal(a.champion.id, b.champion.id);
  assert.notEqual(key(a), key(c));
});

test('a fighter who dies from their own Snap leaves, and the next opponent walks over', function () {
  let deaths = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const entries = [fighter('ironman', ALL), fighter('hawkeye'), fighter('rocket'), fighter('antman'),
                     fighter('samwilson'), fighter('blackwidow'), fighter('okoye'), fighter('nebula')];
    const t = A.driveSync(A.tournamentGen(entries, seed, quick));
    const died = {};
    t.rounds.forEach(function (round, ri) {
      round.matches.forEach(function (m) {
        if (m.kind === 'walkover') {
          assert.ok(died[m.a.id] || died[m.b.id], 'a walkover needs a fighter who died');
          assert.notEqual(died[m.winner.id], true, 'the dead fighter never advances');
          deaths++;
        }
        if (m.kind === 'fight' && m.res.diedRate >= 0.5) died[m.winner.id] = true;
      });
    });
  }
  assert.ok(deaths > 0, 'at least one walkover happened over 12 draws');
});

test('a tournament needs 4 fighters and one holder per stone', function () {
  assert.throws(function () { A.driveSync(A.tournamentGen(entriesOf(3), 1, quick)); }, /at least 4/);
  const bad = entriesOf(4); bad[0].stones = ['time']; bad[1].stones = ['time'];
  assert.throws(function () { A.driveSync(A.tournamentGen(bad, 1, quick)); }, /two holders/);
});

test('the async driver gives the same answer as the sync one and reports progress', async function () {
  const sync = A.driveSync(A.tournamentGen(entriesOf(8), 9, quick));
  let ticks = 0;
  const asy = await A.drive(A.tournamentGen(entriesOf(8), 9, quick), function (p) { ticks++; assert.ok(p.done <= p.total); });
  assert.equal(asy.champion.id, sync.champion.id);
  assert.ok(ticks >= 7);
});
