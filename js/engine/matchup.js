/* matchup.js
 * Many fights between the same two setups. The winner is whoever wins most
 * of them, so one lucky fight cannot decide anything.
 *
 *  - The same two setups always give the same answer (the seeds come from the
 *    fighters and their stones). A against B equals B against A.
 *  - It runs at least 200 fights and stops as soon as the lead is far outside
 *    luck (3 sigma), or at 10,000 fights.
 *  - It is a generator: it hands control back every few fights so the page
 *    never freezes. A.driveSync (tests) and A.drive (page) run it.
 */
(function () {
  'use strict';
  const A = (globalThis.Arena = globalThis.Arena || {});
  const C = A.C;

  function setupKey(s) { return s.id + ':' + (s.stones || []).slice().sort().join(','); }

  function blankMethods() { return { ko: 0, snap: 0, points: 0, control: 0, loop: 0 }; }

  // sa, sb: { id, stones: [stoneIds] }. Returns the result object.
  A.matchupGen = function* (sa, sb, opts) {
    opts = opts || {};
    if (sa.id === sb.id) throw new Error('Pick two different fighters.');
    const dupes = A.duplicateStones([sa, sb]);
    if (dupes.length) throw new Error('A stone cannot have two holders: ' + dupes.join(', '));

    // Always calculate in the same order, so A vs B equals B vs A.
    const swap = sa.id > sb.id;
    const x = swap ? sb : sa, y = swap ? sa : sb;
    const kits = [A.prepare(A.byId[x.id], x.stones || []), A.prepare(A.byId[y.id], y.stones || [])];
    const base = A.hash(setupKey(x) + '|' + setupKey(y));
    const min = opts.min || C.MIN_FIGHTS, max = opts.max || C.MAX_FIGHTS;

    const wins = [0, 0], dealt = [0, 0], died = [0, 0];
    const methods = [blankMethods(), blankMethods()];
    const koRound = [[0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0]];
    let seconds = 0, n = 0;

    while (n < max) {
      for (let j = 0; j < C.BATCH; j++, n++) {
        const seed = (base + Math.imul(n + 1, 0x9E3779B1)) >>> 0;
        const r = A.fight(kits[0], kits[1], seed);
        wins[r.w]++;
        methods[r.w][r.method]++;
        if (r.method === 'ko') koRound[r.w][Math.min(6, r.rounds)]++;
        if (r.died) died[r.w]++;
        dealt[0] += r.dealt[0]; dealt[1] += r.dealt[1];
        seconds += r.seconds;
      }
      if (n >= min && Math.abs(wins[0] - wins[1]) >= 3 * Math.sqrt(n)) break;
      yield n;
    }

    const ia = swap ? 1 : 0, ib = 1 - ia;                 // index of side A and side B
    const aWins = wins[ia] !== wins[ib] ? wins[ia] > wins[ib] : dealt[ia] >= dealt[ib];
    const iw = aWins ? ia : ib;                            // index of the winner
    const winner = aWins ? sa : sb, loser = aWins ? sb : sa;
    const wn = wins[iw];

    let topMethod = 'ko', topCount = -1;
    ['ko', 'snap', 'control', 'loop', 'points'].forEach(function (k) {
      if (methods[iw][k] > topCount) { topCount = methods[iw][k]; topMethod = k; }
    });
    let modeRound = 1, modeCount = -1;
    for (let r = 1; r <= 6; r++) if (koRound[iw][r] > modeCount) { modeCount = koRound[iw][r]; modeRound = r; }

    const pct = wn / n;
    const res = {
      a: sa, b: sb, n: n,
      winsA: wins[ia], winsB: wins[ib], pctA: wins[ia] / n, pctB: wins[ib] / n,
      winner: aWins ? 'a' : 'b', winnerId: winner.id, loserId: loser.id,
      pct: pct,
      methods: methods[iw], topMethod: topMethod, koRound: modeRound,
      diedRate: wn > 0 ? died[iw] / wn : 0,
      avgSeconds: seconds / n,
      label: pct >= 0.9 ? 'Dominant' : pct >= 0.75 ? 'Clear win' : pct >= 0.6 ? 'Likely' : 'Toss-up'
    };
    res.line = A.describe(res);
    return res;
  };

  // One plain sentence about the result.
  A.describe = function (res) {
    const name = A.byId[res.winnerId].name;
    const wins = Math.round(res.pct * 100);
    if (res.pct < 0.58) return 'Too close to call: ' + name + ' wins ' + wins + ' of 100 fights.';
    let how;
    if (res.topMethod === 'ko') how = 'knockout, usually in round ' + res.koRound;
    else if (res.topMethod === 'snap') how = 'the Snap';
    else if (res.topMethod === 'control') how = 'mind control';
    else if (res.topMethod === 'loop') how = 'trapping the enemy in a time loop';
    else how = 'points after the rounds';
    let s = 'Wins ' + wins + ' of 100 fights, mostly by ' + how + '.';
    if (res.topMethod === 'snap' && res.diedRate >= 0.5) s += ' ' + name + ' wins, but does not survive the Snap.';
    return s;
  };

  // ---------- reasons (plain English, from the numbers) ----------

  function bestPower(kit) {
    let best = 0;
    kit.moves.forEach(function (m) {
      if (m.nd || m.k === 'self' || m.k === 'blink' || m.k === 'mind') return;
      const p = (m.s ? kit.stats[m.s] : 0) + m.p + kit.powAll;
      if (p > best) best = p;
    });
    return best;
  }
  function toughOf(kit) {
    let t = kit.stats.tou;
    if (kit.armor && kit.armor.tou > t) t = kit.armor.tou;
    return t + kit.touAdd;
  }
  function rateOfKit(kit) { return Math.pow(C.RATE_STEP, kit.stats.spd - 1) * kit.rateMul; }
  function f1(x) { return String(Math.round(x * 10) / 10); }
  function stoneNames(kit) { return kit.stones.map(function (s) { return A.STONES[s].name; }); }

  // Up to three reasons, most important first.
  A.explain = function (res) {
    const W = A.byId[res.winnerId], L = A.byId[res.loserId];
    const sw = (res.a.id === W.id ? res.a.stones : res.b.stones) || [];
    const sl = (res.a.id === L.id ? res.a.stones : res.b.stones) || [];
    const kw = A.prepare(W, sw), kl = A.prepare(L, sl);
    const out = [];

    if (kw.stones.length === 6) {
      out.push([10, W.name + ' holds all six stones, so the Snap is possible.']);
    } else if (kw.stones.length) {
      out.push([4, W.name + ' holds the ' + stoneNames(kw).join(' and ') + ' Stone' + (kw.stones.length > 1 ? 's' : '') + '.']);
    }
    if (kl.stones.length && kl.stones.length < 6) {
      out.push([2, L.name + ' holds the ' + stoneNames(kl).join(' and ') + ' Stone' + (kl.stones.length > 1 ? 's' : '') + ', but it was not enough.']);
    }

    const gapW = bestPower(kw) - toughOf(kl);
    const gapL = bestPower(kl) - toughOf(kw);
    if (gapW >= 1) {
      out.push([3 + gapW, W.name + '\'s best hit is level ' + f1(bestPower(kw)) + ', and ' + L.name + '\'s toughness is level ' + f1(toughOf(kl)) + '.']);
    }
    if (gapL <= -2) {
      out.push([3 - gapL, L.name + ' can barely hurt ' + W.name + ': their best hit (level ' + f1(bestPower(kl)) + ') is ' + f1(-gapL) + ' levels below ' + W.name + '\'s toughness.']);
    }
    const ratio = rateOfKit(kw) / rateOfKit(kl);
    if (ratio >= 1.4) out.push([2 + ratio, W.name + ' acts about ' + f1(ratio) + ' times for every action of ' + L.name + '.']);
    if (kw.stats.skl - kl.stats.skl >= 3) {
      out.push([3, W.name + ' lands more hits (skill level ' + kw.stats.skl + ' against ' + kl.stats.skl + ').']);
    }
    if (kw.stats.heal >= 7 && kl.stats.heal <= 3) {
      out.push([3, W.name + ' heals fast (level ' + kw.stats.heal + '), so damage does not last.']);
    }
    if (kw.mob >= 1.4 && kl.mob < 1.2 && kw.kite) {
      out.push([2, W.name + ' can fly and keeps away from close fighting.']);
    }
    const pctWinsKo = res.methods.ko / Math.max(1, res.pct * res.n);
    if (res.topMethod === 'ko') out.push([1, 'Most of ' + W.name + '\'s wins ended in a knockout (' + Math.round(pctWinsKo * 100) + '%).']);
    if (res.topMethod === 'points') out.push([1, 'Neither fighter could finish the other, so the judges decided on points.']);

    out.sort(function (p, q) { return q[0] - p[0]; });
    return out.slice(0, 3).map(function (e) { return e[1]; });
  };

  // ---------- running a generator ----------

  A.driveSync = function (gen) {
    let r = gen.next();
    while (!r.done) r = gen.next();
    return r.value;
  };

  // In the page: works for about 12 ms, then lets the page breathe.
  A.drive = function (gen, onTick) {
    return new Promise(function (resolve, reject) {
      function pump() {
        try {
          const t0 = A.now();
          for (;;) {
            const r = gen.next();
            if (r.done) { resolve(r.value); return; }
            if (onTick && r.value && typeof r.value === 'object') onTick(r.value);
            if (A.now() - t0 > 12) break;
          }
          setTimeout(pump, 0);
        } catch (e) { reject(e); }
      }
      pump();
    });
  };
})();
