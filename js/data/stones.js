/* stones.js
 * The six Infinity Stones, as the MCU films show them. They are the strongest
 * things in the films: one stone lets Ronan threaten a whole planet, Loki bring
 * an army through a portal, and Thanos beat the Guardians alone. So a stone lifts
 * anyone who holds it by several levels.
 *
 * Each stone has a colour, a short description, and apply(), which changes a
 * fighter's kit. "m" is mastery: 1 for the people the films show using that
 * stone with skill, 0.85 for everyone else. The films show beginners doing great
 * damage with them (Ronan, Loki, Red Skull, Stark), so the gap is small.
 * Soul: the films never show it used in a fight, so its effect is our estimate.
 */
(function () {
  'use strict';
  const A = (globalThis.Arena = globalThis.Arena || {});
  const mv = A.mv;

  // Who handled which stone with skill in the films.
  const MASTERS = {
    space:   ['thanos', 'loki', 'captainmarvel'],   // Captain Marvel got her powers from it
    mind:    ['vision', 'wanda', 'loki', 'thanos'], // Wanda got her powers from it, Vision is built on it
    reality: ['thanos'],
    power:   ['thanos'],
    time:    ['strange', 'thanos'],
    soul:    ['thanos']
  };
  const NOVICE = 0.85;

  A.mastery = function (fighterId, stoneId) {
    return MASTERS[stoneId].indexOf(fighterId) >= 0 ? 1 : NOVICE;
  };

  // Chances combine so that two sources never add up to more than 100%.
  function addDodge(k, d) { k.dodge = 1 - (1 - k.dodge) * (1 - d); }

  A.STONES = {
    space: {
      id: 'space', name: 'Space', color: '#3B82F6', origin: 'Tesseract',
      blurb: 'Portals anywhere. Very hard to hit, strikes from any side.',
      film: 'The Avengers (Loki brings the Chitauri army through a wormhole), The First Avenger (Red Skull\'s weapons)',
      est: false,
      apply: function (k, m) {
        addDodge(k, 0.35 * m);
        k.mob *= 1.5;
        k.moves.push(mv({ n: 'Portal step', k: 'blink', t: 0.2, c: 3, cd: 1.5 }));
        k.moves.push(mv({ n: 'Tesseract blast', k: 'energy', p: 7.5 + 1.5 * m, r: 'far', t: 1, c: 12, cd: 3, acc: 1.5, pierce: true }));
      }
    },
    mind: {
      id: 'mind', name: 'Mind', color: '#FACC15', origin: 'Scepter',
      blurb: 'Takes over minds and fires strong blasts.',
      film: 'The Avengers (Loki controls minds and fires blasts with the Scepter), Age of Ultron (Vision)',
      est: false,
      apply: function (k, m) {
        k.resist.mind += 4 * m;
        k.hitLogit += 0.3 * m;
        k.moves.push(mv({ n: 'Mind control', k: 'mind', nd: true, r: 'mid', t: 1, c: 15, cd: 10, x: { ctrl: [0.5 + 0.25 * m, 3 + 3 * m] } }));
        k.moves.push(mv({ n: 'Mind blast', k: 'energy', p: 7 + 1.5 * m, r: 'far', t: 1, c: 10, cd: 2 }));
      }
    },
    reality: {
      id: 'reality', name: 'Reality', color: '#EF4444', origin: 'Aether',
      blurb: 'Rewrites matter. Attacks turn into nothing, enemies are trapped.',
      film: 'The Dark World (turns anything into dark matter), Infinity War (Thanos beats the Guardians with it)',
      est: false,
      apply: function (k, m) {
        k.nullify = 1 - (1 - k.nullify) * (1 - 0.5 * m);
        addDodge(k, 0.15 * m);
        k.moves.push(mv({ n: 'Reality warp', k: 'magic', p: 8 + 1.5 * m, r: 30, t: 1.1, c: 14, cd: 3.5, acc: 1, pierce: true, x: { bind: [0.6 + 0.3 * m, 2 + 2 * m] } }));
      }
    },
    power: {
      id: 'power', name: 'Power', color: '#A855F7', origin: 'Orb',
      blurb: 'Planet-breaking force. Every hit and every defence is far stronger.',
      film: 'Guardians of the Galaxy (Ronan uses it to try to destroy Xandar)',
      est: false,
      apply: function (k, m) {
        k.powAll += 2.5 * m;
        k.touAdd += 2 * m;
        k.moves.push(mv({ n: 'Power blast', k: 'energy', p: 9.5 + m, r: 'far', t: 1.2, c: 15, cd: 3, acc: 0.5 }));
      }
    },
    time: {
      id: 'time', name: 'Time', color: '#22C55E', origin: 'Eye of Agamotto',
      blurb: 'Rewinds wounds, freezes the enemy in a loop, acts faster.',
      film: 'Doctor Strange (traps Dormammu in a time loop), Infinity War (Thanos reverses Vision\'s death)',
      est: false,
      apply: function (k, m) {
        k.rateMul *= 1 + 0.7 * m;
        k.hasRewind = true;
        k.moves.push(mv({ n: 'Rewind', k: 'self', sp: 'rewind', t: 0.8, c: 15, cd: 10 }));
        k.moves.push(mv({ n: 'Time loop', k: 'mind', nd: true, r: 25, t: 1, c: 20, cd: 10, x: { loop: [0.25 + 0.48 * m, 3.2 + 4 * m] } }));
      }
    },
    soul: {
      id: 'soul', name: 'Soul', color: '#F97316', origin: 'Soul Stone',
      blurb: 'Reads and drains the soul. Our estimate: never used in a fight on screen.',
      film: 'Infinity War (it can manipulate a person\'s soul; never used in a fight)',
      est: true,
      apply: function (k, m) {
        addDodge(k, 0.12 * m);
        k.hitLogit += 0.5 * m;
        k.resist.mind += 2 * m;
        k.touAdd += 0.5 * m;
        k.moves.push(mv({ n: 'Soul drain', k: 'magic', p: 8.5 + m, r: 25, t: 1, c: 12, cd: 3, pierce: true, x: { drain: 0.6 } }));
      }
    }
  };

  A.STONE_IDS = ['space', 'mind', 'reality', 'power', 'time', 'soul'];

  // The Snap: only with all six stones in one hand.
  A.SNAP_MOVE = mv({ n: 'The Snap', k: 'self', sp: 'snap', t: 1.2, c: 30, cd: 8 });

  // Each stone can have one holder only (the films show one of each).
  // entries: [{ id, stones: [..] }]. Returns the stones held twice (empty = fine).
  A.duplicateStones = function (entries) {
    const seen = {};
    const dupes = [];
    entries.forEach(function (e) {
      (e.stones || []).forEach(function (s) {
        if (seen[s] && dupes.indexOf(s) < 0) dupes.push(s);
        seen[s] = true;
      });
    });
    return dupes;
  };
})();
