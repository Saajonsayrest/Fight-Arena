/* tournament.js
 * Single elimination for 4 fighters up to the whole roster (A.ROSTER.length).
 *  - The draw is random (from the seed). With an uneven number, some fighters
 *    get a free pass (a bye) in round one.
 *  - Every match is decided by A.matchupGen (many hidden fights).
 *  - A fighter who dies from their own Snap leaves the tournament after that
 *    match: their next opponent goes through.
 *  - Each stone has one holder only (checked here as well).
 */
(function () {
  'use strict';
  const A = (globalThis.Arena = globalThis.Arena || {});

  const ROUND_NAMES = { 2: 'Final', 4: 'Semifinals', 8: 'Quarterfinals', 16: 'Round of 16', 32: 'Round of 32', 64: 'Round of 64' };

  function shuffle(arr, rng) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  // entries: [{ id, stones: [..] }]. seed: any number (shown to the user as the draw number).
  // opts: { min, max } only for tests that want fewer fights per match.
  A.tournamentGen = function* (entries, seed, opts) {
    if (entries.length < 4) throw new Error('A tournament needs at least 4 fighters.');
    const ids = {};
    entries.forEach(function (e) {
      if (ids[e.id]) throw new Error('A fighter can enter only once: ' + e.id);
      if (!A.byId[e.id]) throw new Error('Unknown fighter: ' + e.id);
      ids[e.id] = true;
    });
    const dupes = A.duplicateStones(entries);
    if (dupes.length) throw new Error('A stone cannot have two holders: ' + dupes.join(', '));

    const rng = A.rng(seed);
    const list = entries.map(function (e) { return { id: e.id, stones: (e.stones || []).slice() }; });
    shuffle(list, rng);

    let size = 1;
    while (size < list.length) size *= 2;
    const byes = size - list.length;
    const pairIdx = [];
    for (let p = 0; p < size / 2; p++) pairIdx.push(p);
    shuffle(pairIdx, rng);
    const byeSet = {};
    pairIdx.slice(0, byes).forEach(function (p) { byeSet[p] = true; });

    let cur = [];
    let k = 0;
    for (let p = 0; p < size / 2; p++) {
      if (byeSet[p]) { cur.push(list[k++]); cur.push(null); }
      else { const a = list[k++]; const b = list[k++]; cur.push(a); cur.push(b); }
    }

    const total = list.length - 1;
    let done = 0;
    const dead = {};
    const rounds = [];

    while (cur.length > 1) {
      const name = ROUND_NAMES[cur.length] || 'Round of ' + cur.length;
      const matches = [];
      const next = [];
      for (let i = 0; i < cur.length; i += 2) {
        const a = cur[i], b = cur[i + 1];
        let m;
        if (!b) {
          m = { a: a, b: null, winner: a, kind: 'bye' };
        } else if (dead[a.id] || dead[b.id]) {
          const w = dead[a.id] && !dead[b.id] ? b : dead[b.id] && !dead[a.id] ? a : a;
          const l = w === a ? b : a;
          m = { a: a, b: b, winner: w, kind: 'walkover',
                note: A.byId[l.id].name + ' did not survive the Snap.' };
          done++;
          yield { done: done, total: total };
        } else {
          const res = yield* A.matchupGen(a, b, opts);
          const w = res.winner === 'a' ? a : b;
          m = { a: a, b: b, winner: w, kind: 'fight', res: res };
          if (res.diedRate >= 0.5) dead[w.id] = true;
          done++;
          yield { done: done, total: total };
        }
        matches.push(m);
        next.push(m.winner);
      }
      rounds.push({ name: name, matches: matches });
      cur = next;
    }

    const champion = cur[0];
    return { seed: seed, size: list.length, rounds: rounds, champion: champion, championDied: !!dead[champion.id] };
  };
})();
