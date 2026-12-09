/* fighter.js
 * Turns a roster entry plus its stones into a "kit": everything the fight
 * code needs, with the stone effects already added.
 * A kit never changes during a fight. fight.js copies what must change.
 */
(function () {
  'use strict';
  const A = (globalThis.Arena = globalThis.Arena || {});

  A.prepare = function (def, stoneIds) {
    const g = def.gear || {};
    const stats = Object.assign({}, def.stats);
    const kit = {
      id: def.id,
      name: def.name,
      def: def,
      stats: stats,
      armor: g.armor ? { pool: g.armor.pool, tou: g.armor.tou, regen: g.armor.regen || 0 } : null,
      resist: Object.assign({ phys: 0, energy: 0, magic: 0, mind: 0 }, g.resist),
      dodge: g.dodge || 0,
      block: g.block || null,
      mob: g.mob || 1,
      metal: g.metal || 0,    // share of body or kit that a magnet can grip (0 to 1)
      prefDist: A.C.PREF[def.style.range],
      kite: !!def.style.kite,
      // Filled in by the stones:
      powAll: 0,      // extra power level on every attack
      touAdd: 0,      // extra toughness level
      hitLogit: 0,    // extra chance to hit
      rateMul: 1,     // more actions per second
      nullify: 0,     // chance that a hit turns into nothing
      hasRewind: false,
      // No single hit takes more than half of full health (fast healers: a third).
      maxHit: stats.heal >= 8 ? A.C.HEALER_MAX_HIT : A.C.MAX_HIT,
      moves: def.moves.map(function (m) { return A.mv(m); }),
      stones: (stoneIds || []).slice().sort()
    };
    kit.stones.forEach(function (id) {
      const stone = A.STONES[id];
      if (!stone) throw new Error('Unknown stone: ' + id);
      const m = A.mastery(def.id, id);
      stone.apply(kit, m);
      // Every stone also shields its holder a little: Thanos with the gauntlet survived Stormbreaker in the chest.
      kit.touAdd += A.C.STONE_AURA * m;
    });
    if (kit.stones.length === A.STONE_IDS.length) kit.moves.push(A.SNAP_MOVE);
    kit.spdEff = stats.spd + Math.log(kit.rateMul) / Math.log(A.C.RATE_STEP);
    return kit;
  };
})();
