/* fight.js
 * One complete fight between two kits, calculated in the background.
 * Nothing is drawn. The result says who won, how, and how long it took.
 *
 * How it works (short version):
 *  - Time moves from one action to the next. A faster fighter acts more often.
 *  - Each fighter picks the action with the best expected damage per second,
 *    and keeps the distance it likes (close, middle or far).
 *  - A hit needs to land first (skill and speed on both sides).
 *  - Damage = 6% of full health x 10 for every level the attack is above the
 *    target's toughness (and 10 times less for every level below).
 *  - Armour and shields take the damage first.
 *  - 3 rounds of 60 seconds. Damage carries over. A knockout ends it at once.
 *    Otherwise the judges score each round (10-9, or 10-10 when level).
 *    A tie after 3 rounds means extra rounds. There is never a draw.
 */
(function () {
  'use strict';
  const A = (globalThis.Arena = globalThis.Arena || {});
  const C = A.C, HEAL = A.HEAL, clamp = A.clamp;

  // ---------- state ----------

  // A normal random number (mean 0, spread 1) from the fight's own generator.
  function gauss(rng) {
    const u = Math.max(rng(), 1e-9), v = rng();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  function fresh(kit, rng) {
    const F = Object.assign({}, kit);
    F.kit = kit;
    // Form on the day: nobody fights at exactly the same level every time.
    F.form = C.FORM_SD * gauss(rng);
    F.armor = kit.armor ? Object.assign({}, kit.armor) : null;
    F.hp = 1;
    F.stamina = 100;
    F.armorPool = F.armor ? F.armor.pool : 0;
    F.shieldPool = 0; F.shieldTou = 0; F.shieldUntil = 0;
    F.cd = new Array(kit.moves.length).fill(0);
    F.readyAt = 0;
    F.stunUntil = 0; F.bindUntil = 0; F.ctrlUntil = 0; F.slowUntil = 0; F.slowMul = 1;
    F.controlTotal = 0;
    F.dealt = 0;        // damage dealt in this round
    F.dmgTotal = 0;     // damage dealt in the whole fight
    F.cards = 0;        // judges' points
    F.snap = null;
    F.hist = [];
    return F;
  }

  function healRate(F) { return HEAL[clamp(Math.round(F.stats.heal), 1, 10)]; }

  function rateOf(F, now) {
    let r = Math.pow(C.RATE_STEP, F.stats.spd - 1) * F.rateMul / C.TIME_SCALE;
    if (F.slowUntil > now) r *= F.slowMul;
    if (F.bindUntil > now) r *= C.BOUND_RATE;            // webbed or tied up: hands are busy
    if (F.stamina <= 0) r *= 0.5; else if (F.stamina < 20) r *= 0.75;
    return r;
  }

  function tiredMul(F) { return F.stamina <= 0 ? 0.6 : F.stamina < 20 ? 0.85 : 1; }

  // A spell shield (Strange's Seraphim, Wanda's barrier) is its own short-lived layer.
  function shieldUp(F, now) { return F.shieldPool > 0 && F.shieldUntil > now; }

  function toughVs(F, kind, now) {
    let t = F.stats.tou;
    if (F.armor && F.armorPool > 0 && F.armor.tou > t) t = F.armor.tou;
    if (shieldUp(F, now) && F.shieldTou > t) t = F.shieldTou;
    return t + (F.resist[kind] || 0) + F.touAdd;
  }

  function stepOf(F) { return (3 + 2 * F.stats.spd) * F.mob; }

  function advanceTo(S, t) {
    const dt = t - S.now;
    if (dt <= 0) return;
    for (let i = 0; i < 2; i++) {
      const F = S.F[i];
      F.stamina = Math.min(100, F.stamina + dt * (1.5 + F.stats.sta));
      if (F.hp > 0) F.hp = Math.min(1, F.hp + dt * healRate(F));
      if (F.armor && F.armor.regen && F.armorPool < F.armor.pool) {
        F.armorPool = Math.min(F.armor.pool, F.armorPool + dt * F.armor.regen);
      }
    }
    S.now = t;
    while (S.nextSnap <= t) {
      for (let i = 0; i < 2; i++) {
        const F = S.F[i];
        if (F.hasRewind) {
          F.hist.push({ t: S.nextSnap, hp: F.hp, st: F.stamina, ap: F.armorPool });
          if (F.hist.length > 10) F.hist.shift();
        }
      }
      S.nextSnap += 1;
    }
  }

  // ---------- hitting ----------

  function hitChance(S, F, O, m) {
    const now = S.now;
    if (O.stunUntil > now || O.ctrlUntil > now || O.snap) return 0.97; // cannot defend
    let l = C.HIT_BASE + C.HIT_SKILL * (F.stats.skl - O.stats.skl) +
            C.HIT_SPEED * (F.spdEff - O.spdEff) + m.acc + F.hitLogit + 0.5 * (F.form - O.form);
    if (O.bindUntil > now) l += 0.8;
    if (m.r > 3.5 && S.dist > C.FAR_FROM) l -= C.FAR_PENALTY * (S.dist - C.FAR_FROM);   // shots from afar miss more
    const p = (1 / (1 + Math.exp(-l))) * (1 - O.dodge);
    return clamp(p, 0.04, 0.97);
  }

  // Magnetism: a move with x.magnet = [powerBonus, bindChance] hits metal harder and can grip it.
  // Both numbers are multiplied by the target's share of metal (gear.metal, 0 to 1). No metal, no change.
  function magnetPower(x, O) { return x.magnet ? x.magnet[0] * O.metal : 0; }
  function magnetBind(x, O) { return x.magnet ? x.magnet[1] * O.metal : 0; }
  A.magnet = function (x, kit) { return { power: magnetPower(x, kit), bind: magnetBind(x, kit) }; };

  // A helmet (resist.mind of HELMET_MIND or more) shuts out telepathy completely: Magneto's helmet "completely negates" it.
  function helmeted(O) { return O.resist.mind >= C.HELMET_MIND; }

  function ctrlChance(F, O, x) {
    if (helmeted(O)) return 0;
    return clamp(x.ctrl[0] + 0.1 * (F.stats.mnd - O.stats.mnd) - 0.1 * O.resist.mind, 0.05, 0.95);
  }

  // The Time Stone's loop: a strong will slows it a little, but it caught Dormammu.
  function loopChance(F, O, x) {
    if (helmeted(O)) return 0;
    return clamp(x.loop[0] + 0.06 * (F.stats.mnd - O.stats.mnd) - 0.1 * O.resist.mind, 0.05, 0.95);
  }

  // A stun or a bind from a mind move (a mental freeze or lock) is resisted like control: the target's mind and
  // resist.mind count, and a helmet stops it. Stuns and binds from other moves keep their listed chance.
  function effectChance(F, O, m, base) {
    if (m.k !== 'mind') return base;
    if (helmeted(O)) return 0;
    return clamp(base + 0.1 * (F.stats.mnd - O.stats.mnd) - 0.1 * O.resist.mind, 0.05, 0.95);
  }

  function finish(S, w, method, died) {
    S.res = { w: S.F.indexOf(w), method: method, died: !!died };
    S.fightTime += S.now - S.roundStart;
  }

  function cancelSnap(F) { if (F.snap) F.snap.cancelled = true; }

  function hurt(S, F, O, frac, m) {
    frac = Math.min(frac, O.maxHit);
    let toArmor = 0;
    if (!m.pierce && shieldUp(O, S.now)) {
      const toShield = Math.min(O.shieldPool, frac);
      O.shieldPool -= toShield;
      frac -= toShield;
      toArmor += toShield;
    }
    if (!m.pierce && O.armorPool > 0 && frac > 0) {
      const toSuit = Math.min(O.armorPool, frac);
      O.armorPool -= toSuit;
      frac -= toSuit;
      toArmor += toSuit;
    }
    O.hp -= frac;
    const dealt = frac + toArmor * 0.5;
    F.dealt += dealt;
    F.dmgTotal += dealt;
    if (m.x.drain) F.hp = Math.min(1, F.hp + frac * m.x.drain);
    // A hit does not break the Snap: Thor's axe wounded Thanos in Infinity War and he still snapped.
    if (O.hp <= 0) finish(S, F, 'ko', false);
  }

  function applyEffects(S, F, O, m) {
    const x = m.x, now = S.now;
    if (x.stun && S.rng() < effectChance(F, O, m, x.stun[0])) {
      O.stunUntil = Math.max(O.stunUntil, now + x.stun[1]);
      O.readyAt = Math.max(O.readyAt, O.stunUntil);
      cancelSnap(O);
    }
    if (x.bind && S.rng() < effectChance(F, O, m, x.bind[0])) {
      O.bindUntil = Math.max(O.bindUntil, now + x.bind[1]);
      cancelSnap(O);
    }
    if (x.ctrl && S.rng() < ctrlChance(F, O, x)) {
      O.ctrlUntil = Math.max(O.ctrlUntil, now + x.ctrl[1]);
      O.readyAt = Math.max(O.readyAt, O.ctrlUntil);
      O.controlTotal += x.ctrl[1];
      cancelSnap(O);
      if (O.controlTotal >= C.CONTROL_WIN_SECONDS) finish(S, F, 'control', false);
    }
    if (x.loop && !S.res && S.rng() < loopChance(F, O, x)) {
      // Trapped in the loop: cannot act, and enough of it wins the fight (Dormammu gave up).
      O.stunUntil = Math.max(O.stunUntil, now + x.loop[1]);
      O.readyAt = Math.max(O.readyAt, O.stunUntil);
      O.controlTotal += x.loop[1];
      cancelSnap(O);
      if (O.controlTotal >= C.CONTROL_WIN_SECONDS) finish(S, F, 'loop', false);
    }
    if (x.slow && S.rng() < x.slow[0]) {
      O.slowUntil = now + x.slow[1];
      O.slowMul = x.slow[2];
    }
    // No metal means no random draw either, so such a fight is identical to one without the effect.
    if (x.magnet && magnetBind(x, O) > 0 && S.rng() < magnetBind(x, O)) {
      O.bindUntil = Math.max(O.bindUntil, now + C.MAGNET_BIND_SECONDS);
      cancelSnap(O);
    }
  }

  // ---------- choosing ----------

  function scoreMove(S, F, O, m) {
    const now = S.now;
    const dur = m.t / rateOf(F, now);
    const x = m.x;

    if (m.k === 'self') {
      if (m.sp === 'rewind') {
        let past = null;
        for (let j = F.hist.length - 1; j >= 0; j--) {
          if (F.hist[j].t <= now - 5) { past = F.hist[j]; break; }
        }
        if (!past && F.hist.length) past = F.hist[0];
        const lost = past ? past.hp - F.hp : 0;
        return lost >= 0.15 ? (lost * 2) / dur : 0;
      }
      if (x.heal) {
        const need = 1 - F.hp;
        return need > 0.3 ? (Math.min(x.heal, need) * 1.5) / dur : 0;
      }
      if (x.shield) return !shieldUp(F, now) && F.hp < 0.97 ? 0.25 / dur : 0;
      return 0;
    }

    if (m.nd) {
      if (O.stunUntil > now || O.ctrlUntil > now || O.snap) return 0;
      let v = 0;
      if (x.ctrl) v = ctrlChance(F, O, x) * x.ctrl[1] * 0.07;
      else if (x.loop) v = loopChance(F, O, x) * x.loop[1] * 0.07;
      else if (x.stun) v = effectChance(F, O, m, x.stun[0]) * x.stun[1] * 0.07;
      else if (x.bind) v = effectChance(F, O, m, x.bind[0]) * x.bind[1] * 0.03;
      else if (x.slow) v = x.slow[0] * x.slow[1] * 0.02;
      else if (x.magnet && O.bindUntil <= now) v = magnetBind(x, O) * C.MAGNET_BIND_SECONDS * 0.03;
      return (v / dur) * (1 - 0.004 * m.c);
    }

    const ph = hitChance(S, F, O, m);
    const P = (m.s ? F.stats[m.s] : 0) + m.p + F.powAll + F.form + magnetPower(x, O);
    const frac = Math.min(A.dmgFrac(P, toughVs(O, m.k, now)), O.maxHit) * (1 - O.nullify);
    let v = ph * frac;
    if (x.stun && O.stunUntil <= now) v += ph * x.stun[0] * x.stun[1] * 0.07;
    if (x.bind && O.bindUntil <= now) v += ph * x.bind[0] * x.bind[1] * 0.03;
    if (x.slow && O.slowUntil <= now) v += ph * x.slow[0] * x.slow[1] * 0.02;
    if (x.magnet && O.bindUntil <= now) v += ph * magnetBind(x, O) * C.MAGNET_BIND_SECONDS * 0.03;
    v = (v / dur) * (1 - 0.004 * m.c);
    if (F.stamina < 40) v *= 1 - m.c / 100;
    return v * (0.9 + 0.2 * S.rng());
  }

  // Would the holder stay alive long enough to finish the Snap?
  // A wise holder first gets away (or fights), then snaps when the enemy is too far to stop it.
  function snapIsSafe(S, F, O) {
    if (F.hp < 0.4) return true;                           // nothing left to lose
    // If no normal attack can really hurt the enemy, the Snap is the only way to win.
    let mine = 0;
    for (let i = 0; i < F.moves.length; i++) {
      const m = F.moves[i];
      if (m.sp || m.k === 'self' || m.k === 'blink' || m.nd) continue;
      const v = scoreMove(S, F, O, m);
      if (v > mine) mine = v;
    }
    if (mine < 0.05) return true;
    let dps = 0.0001, reach = 0;
    for (let i = 0; i < O.moves.length; i++) {
      const m = O.moves[i];
      if (m.k === 'self' || m.k === 'blink' || m.nd) continue;
      if (m.r > reach) reach = m.r;
      const v = scoreMove(S, O, F, m);                     // damage per second the enemy can do
      if (v > dps) dps = v;
    }
    const approach = Math.max(0, S.dist - reach) / (stepOf(O) * rateOf(O, S.now));
    const survive = clamp((approach + (F.hp + F.armorPool) / dps) / C.SNAP_TIME, 0.05, 1);
    const stopP = stopChance(F, O) * (approach < C.SNAP_TIME ? 1 : 0.4);
    return survive * (1 - stopP) >= 0.1;                   // worth the risk: the Snap wins the fight at once
  }

  // The enemy's one try to stop the Snap (grab the arm, like Captain Marvel).
  function stopChance(F, O) {
    return clamp(0.5 + 0.1 * ((O.stats.str + O.powAll) - (F.stats.str + F.powAll)) +
                 0.05 * (O.stats.spd - F.stats.spd), 0.05, 0.95);
  }

  function choose(S, F, O) {
    const now = S.now, d = S.dist;
    const bound = F.bindUntil > now;
    let bestIn = null, sIn = 0, bestOut = null, sOut = 0, bestSelf = null, sSelf = 0, blinkIdx = -1;

    for (let i = 0; i < F.moves.length; i++) {
      const m = F.moves[i];
      if (F.cd[i] > now || m.c > F.stamina) continue;
      if (m.k === 'blink') { blinkIdx = i; continue; }
      if (m.sp === 'snap') {
        if (snapIsSafe(S, F, O)) return { t: 'self', m: m, i: i };   // the Snap comes first when it is safe
        continue;
      }
      const sc = scoreMove(S, F, O, m);
      if (sc <= 0) continue;
      if (m.k === 'self') {
        if (sc > sSelf) { sSelf = sc; bestSelf = { t: 'self', m: m, i: i }; }
      } else if (m.r >= d) {
        if (sc > sIn) { sIn = sc; bestIn = { t: 'attack', m: m, i: i }; }
      } else if (sc > sOut) {
        sOut = sc; bestOut = { t: 'attack', m: m, i: i };
      }
    }

    if (bestSelf && sSelf > sIn) return bestSelf;

    const myStep = stepOf(F), oStep = stepOf(O);
    // Ranged fighters back away when the enemy gets too close, if they can keep up.
    if (F.kite && !bound && d < F.prefDist * 0.6 && myStep >= oStep * 0.85 && S.rng() < 0.75) {
      if (blinkIdx >= 0) return { t: 'blink', i: blinkIdx, to: F.prefDist };
      return { t: 'move', to: Math.min(F.prefDist, d + myStep) };
    }
    if (bestIn && sIn >= 0.5 * sOut) return bestIn;
    if (bestOut && !bound) {
      const to = Math.max(1, bestOut.m.r * 0.8);
      if (blinkIdx >= 0 && d - to > myStep * 0.7) return { t: 'blink', i: blinkIdx, to: to };
      return { t: 'move', to: Math.max(to, d - myStep) };
    }
    if (bestIn) return bestIn;
    return { t: 'rest' };
  }

  // ---------- doing ----------

  function doAttack(S, F, O, m, i) {
    const now = S.now;
    F.stamina -= m.c;
    F.cd[i] = now + m.cd;
    F.readyAt = now + m.t / rateOf(F, now);
    if (m.nd) { applyEffects(S, F, O, m); return; }               // pure effect: no aiming
    if (S.rng() >= hitChance(S, F, O, m)) return;                  // missed
    if (O.nullify && S.rng() < O.nullify) return;                  // Reality Stone: hit becomes nothing
    const P = (m.s ? F.stats[m.s] : 0) + m.p + F.powAll + F.form + magnetPower(m.x, O);
    let T = toughVs(O, m.k, now);
    if (O.block && (m.k === 'phys' || m.k === 'energy') && S.rng() < O.block.p) T += O.block.cut;
    let frac = A.dmgFrac(P, T) * (0.75 + 0.5 * S.rng()) * tiredMul(F);
    frac = Math.min(frac, 1.5);
    hurt(S, F, O, frac, m);
    if (!S.res) applyEffects(S, F, O, m);
  }

  function doSelf(S, F, m, i) {
    const now = S.now;
    F.stamina -= m.c;
    F.cd[i] = now + m.cd;
    if (m.sp === 'snap') {
      F.snap = { cancelled: false };
      F.readyAt = now + C.SNAP_TIME;
      return;
    }
    F.readyAt = now + m.t / rateOf(F, now);
    if (m.sp === 'rewind') {
      let past = null;
      for (let j = F.hist.length - 1; j >= 0; j--) {
        if (F.hist[j].t <= now - 5) { past = F.hist[j]; break; }
      }
      if (!past && F.hist.length) past = F.hist[0];
      if (past) {
        F.hp = Math.max(F.hp, past.hp);
        F.stamina = Math.max(F.stamina, past.st);
        F.armorPool = Math.max(F.armorPool, past.ap);
      }
      F.stunUntil = 0; F.bindUntil = 0; F.ctrlUntil = 0;
      F.hist = [];
      return;
    }
    if (m.x.heal) F.hp = Math.min(1, F.hp + m.x.heal);
    if (m.x.shield) {
      // A fresh spell shield: its own layer for a few seconds, then it fades.
      F.shieldPool = m.x.shield[0];
      F.shieldTou = m.x.shield[1];
      F.shieldUntil = now + C.SHIELD_SECONDS;
    }
  }

  function doMove(S, F, to) {
    S.dist = clamp(to, 0.5, 200);
    F.readyAt = S.now + 1 / rateOf(F, S.now);
  }

  function doBlink(S, F, i, to) {
    const m = F.moves[i];
    F.stamina -= m.c;
    F.cd[i] = S.now + m.cd;
    S.dist = clamp(to, 0.5, 200);
    F.readyAt = S.now + m.t / rateOf(F, S.now);
  }

  // The Snap: the enemy gets one try to stop it. If it works, the enemy is gone,
  // and the user takes a backlash that depends on their toughness.
  function resolveSnap(S, F, O) {
    const sn = F.snap;
    F.snap = null;
    if (sn.cancelled) { F.readyAt = S.now + 1; return; }
    let p = stopChance(F, O);
    if (S.dist > C.SNAP_REACH) p *= 0.4;                                // too far to grab the arm
    if (S.rng() < p) { F.readyAt = S.now + 1; return; }               // stopped
    // The energy runs through the arm and body, so a suit or a stone's shield does not help (Stark died, Hulk lived).
    const back = A.dmgFrac(C.SNAP_BACKLASH_POWER, F.stats.tou + (F.resist.energy || 0));
    F.hp -= back;
    finish(S, F, 'snap', F.hp <= 0);
  }

  function act(S, F, O) {
    const now = S.now;
    if (F.snap) { resolveSnap(S, F, O); if (!(F.readyAt > now)) F.readyAt = now + 0.5; return; }
    const until = Math.max(F.stunUntil, F.ctrlUntil);
    if (until > now) { F.readyAt = until; return; }
    const ch = choose(S, F, O);
    if (ch.t === 'attack') doAttack(S, F, O, ch.m, ch.i);
    else if (ch.t === 'self') doSelf(S, F, ch.m, ch.i);
    else if (ch.t === 'move') doMove(S, F, ch.to);
    else if (ch.t === 'blink') doBlink(S, F, ch.i, ch.to);
    else F.readyAt = now + 1 / rateOf(F, now);                       // rest
    if (!(F.readyAt > now)) F.readyAt = now + 0.5;
  }

  // ---------- rounds ----------

  function startRound(S) {
    S.roundStart = S.now;
    S.roundEnd = S.now + C.ROUND_SECONDS;
    S.dist = C.START_DISTANCE;
    for (let i = 0; i < 2; i++) {
      const F = S.F[i];
      F.readyAt = S.now;
      F.stunUntil = 0; F.bindUntil = 0; F.ctrlUntil = 0; F.slowUntil = 0; F.slowMul = 1;
      F.snap = null;
      F.dealt = 0;
      F.cd.fill(0);
      F.hist = [];
    }
  }

  function runRound(S) {
    const a = S.F[0], b = S.F[1];
    while (!S.res) {
      let F;
      if (a.readyAt < b.readyAt) F = a;
      else if (b.readyAt < a.readyAt) F = b;
      else {
        const ra = rateOf(a, S.now), rb = rateOf(b, S.now);
        F = ra > rb ? a : rb > ra ? b : (S.rng() < 0.5 ? a : b);
      }
      if (F.readyAt >= S.roundEnd) break;
      advanceTo(S, F.readyAt);
      act(S, F, F === a ? b : a);
    }
    if (!S.res) advanceTo(S, S.roundEnd);
  }

  function scoreRound(S) {
    const a = S.F[0], b = S.F[1];
    const diff = a.dealt - b.dealt;
    let pa = 10, pb = 10;
    if (Math.abs(diff) >= C.EVEN_ROUND_MARGIN) { if (diff > 0) pb = 9; else pa = 9; }
    a.cards += pa;
    b.cards += pb;
  }

  // kitA and kitB come from A.prepare. Same seed, same fight.
  A.fight = function (kitA, kitB, seed) {
    const S = {
      now: 0, dist: C.START_DISTANCE, rng: A.rng(seed),
      F: null, res: null, nextSnap: 1,
      fightTime: 0, roundStart: 0, roundEnd: 0
    };
    S.F = [fresh(kitA, S.rng), fresh(kitB, S.rng)];
    const a = S.F[0], b = S.F[1];
    const maxRounds = C.ROUNDS + C.EXTRA_ROUNDS;
    let rounds = 0;
    for (let r = 0; r < maxRounds; r++) {
      startRound(S);
      runRound(S);
      rounds++;
      if (S.res) break;
      S.fightTime += S.roundEnd - S.roundStart;
      scoreRound(S);
      if (rounds >= C.ROUNDS && a.cards !== b.cards) break;
      if (r < maxRounds - 1) advanceTo(S, S.now + C.REST_SECONDS);
    }
    let w, method, died = false;
    if (S.res) { w = S.res.w; method = S.res.method; died = S.res.died; }
    else {
      method = 'points';
      if (a.cards !== b.cards) w = a.cards > b.cards ? 0 : 1;
      else if (Math.abs(a.dmgTotal - b.dmgTotal) > 1e-9) w = a.dmgTotal > b.dmgTotal ? 0 : 1;
      else if (a.hp !== b.hp) w = a.hp > b.hp ? 0 : 1;
      else w = S.rng() < 0.5 ? 0 : 1;
    }
    return {
      w: w, method: method, died: died, rounds: rounds, seconds: S.fightTime,
      hp: [a.hp, b.hp], dealt: [a.dmgTotal, b.dmgTotal]
    };
  };
})();
