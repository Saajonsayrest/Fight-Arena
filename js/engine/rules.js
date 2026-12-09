/* rules.js
 * Shared numbers and small helpers for the fight calculation.
 * No drawing and no page code in here, so Node can run it for tests.
 * Change a number here and every fighter feels it: this is the only place
 * where "how the world works" lives.
 */
(function () {
  'use strict';
  const A = (globalThis.Arena = globalThis.Arena || {});

  A.C = {
    ROUND_SECONDS: 60,       // one round lasts 60 fight-seconds
    ROUNDS: 3,               // normal fight: 3 rounds
    EXTRA_ROUNDS: 3,         // extra rounds only when the points are level
    REST_SECONDS: 30,        // rest between rounds (healing and stamina continue)
    START_DISTANCE: 20,      // metres between the fighters at the start

    BASE_FRAC: 0.02,         // a hit of the same level as the target's toughness removes 2% health
    FORM_SD: 0.55,           // form on the day: each fighter's attack level moves by about this much per fight
    LEVEL_FACTOR: 4,         // every level above the target's toughness is four times more damage
    FALLOFF_FROM: 2,         // more than 2 levels below the toughness, a hit fades fast:
    FALLOFF_FACTOR: 12,      //   twelve times less for every further level (a pistol does nothing to Hulk)
    RATE_STEP: 1.15,         // every speed level means 15% more actions
    TIME_SCALE: 1.6,         // every move takes this many times its listed seconds (film fights last minutes)

    HIT_BASE: 0.6,           // starting chance to hit (logit scale, about 65%)
    HIT_SKILL: 0.28,         // per level of skill difference
    HIT_SPEED: 0.16,         // per level of speed difference
    EVEN_ROUND_MARGIN: 0.02, // a round with less than 2% damage difference is level
    MAX_HIT: 0.5,            // one hit never removes more than half of full health (the Snap is the exception)
    HEALER_MAX_HIT: 0.35,    // fast healers lose limbs, not their life, from one hit
    FAR_FROM: 8,             // shots from further than this metres get harder to land
    FAR_PENALTY: 0.03,       // accuracy lost for every extra metre (logit scale)

    STONE_AURA: 0.8,        // every stone adds this much toughness to its holder
    SNAP_TIME: 1.2,         // seconds the Snap takes (Stark snapped as soon as the gauntlet formed)
    SNAP_REACH: 6,           // an enemy further away than this has a hard time stopping it
    SNAP_BACKLASH_POWER: 7.5,// the Snap's energy goes through the body like a level 7.5 hit (suits do not help)
    SHIELD_SECONDS: 6,       // a spell shield lasts this long
    BOUND_RATE: 0.5,        // a bound fighter (webs, bands, traps) acts at half speed
    MAGNET_BIND_SECONDS: 2.5,// a magnetic grip on a metal body or kit holds this long
    CONTROL_WIN_SECONDS: 10,// 10 seconds of mind control in one fight ends it
    HELMET_MIND: 10,         // resist.mind of 10 or more is a helmet: control, loops and mental freezes cannot work

    MIN_FIGHTS: 200,         // fights per match-up: at least this many
    MAX_FIGHTS: 10000,       // and at most this many
    BATCH: 20,               // fights between two checks

    RANGE: { close: 3, mid: 12, far: 60 },   // metres a move can reach
    PREF: { close: 2, mid: 9, far: 30 }      // distance a fighter likes to keep
  };

  // Health that comes back every second (share of full health), by healing level 1..10.
  A.HEAL = [0, 0, 0.001, 0.002, 0.004, 0.008, 0.015, 0.03, 0.05, 0.08, 0.15];

  A.clamp = function (x, lo, hi) { return x < lo ? lo : x > hi ? hi : x; };

  // Share of full health one clean hit removes: attack power P against toughness T.
  A.dmgFrac = function (P, T) {
    const C = A.C, d = P - T;
    if (d >= -C.FALLOFF_FROM) return C.BASE_FRAC * Math.pow(C.LEVEL_FACTOR, d);
    return C.BASE_FRAC * Math.pow(C.LEVEL_FACTOR, -C.FALLOFF_FROM) * Math.pow(C.FALLOFF_FACTOR, d + C.FALLOFF_FROM);
  };

  // Small seeded random generator (mulberry32). Same seed, same numbers.
  A.rng = function (seed) {
    let a = seed | 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  // Text to 32-bit number (FNV-1a).
  A.hash = function (str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
  };

  // Fills in the blanks of a move so the fight code can trust every field.
  //  n name | k kind: phys, energy, magic, mind, self, blink
  //  p power level | s stat that adds to the power (for example 'str')
  //  r reach in metres (or 'close' | 'mid' | 'far') | t seconds | c stamina cost | cd cooldown seconds
  //  acc accuracy bonus | x effects | nd true = no damage and no aiming (pure effect)
  //  pierce true = ignores armour | sp special: 'snap' or 'rewind'
  //  effects in x: stun, bind, ctrl, loop, slow, drain, heal, shield, and
  //    magnet [powerBonus, bindChance]: both are multiplied by the target's gear.metal (0 to 1)
  //  A stun or bind on a mind move (k: 'mind') is resisted like control (target's mnd and resist.mind);
  //  resist.mind of HELMET_MIND or more shuts out control, loops and those stuns completely.
  A.mv = function (m) {
    const r = typeof m.r === 'string' ? A.C.RANGE[m.r] : (m.r == null ? A.C.RANGE.close : m.r);
    return {
      n: m.n, k: m.k || 'phys', p: m.p || 0, s: m.s || null, r: r,
      t: m.t || 1, c: m.c || 0, cd: m.cd || 0, acc: m.acc || 0,
      x: m.x || {}, nd: !!m.nd, pierce: !!m.pierce, sp: m.sp || null
    };
  };

  A.now = function () {
    return typeof performance !== 'undefined' ? performance.now() : Date.now();
  };
})();
