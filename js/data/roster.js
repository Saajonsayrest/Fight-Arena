/* roster.js
 * The fighters. One entry per fighter, nothing else needed to add a new one
 * (the face is drawn from "look", the fight uses "stats", "gear" and "moves").
 * The fighters sit in groups by "team"; the picker shows the same groups (A.TEAMS).
 *
 * Version: the film version shown on screen, in the form the research found to be the
 * strongest. "film" names it. The X-Men who return in Avengers: Doomsday use their own
 * X-Men film version (2000 to 2006, same actors); Jean Grey is the MCU one (Brand New Day).
 *
 * Levels (1 to 10) follow docs/LEVELS.md. Every level here is an ESTIMATE: the pages give
 * results of fights and descriptions, not numbers. So each level is anchored on the results
 * in "proof". Each "proof" line is something a helper read on a page named in "src". The
 * fandom pages were read through a saved copy of the page text, and every quote was checked
 * against that text (see docs/SOURCES.md). "unverified: true" means no usable page could be
 * opened for that fighter (no fighter has it now).
 *
 * stats: str strength, tou toughness, spd speed, skl fighting skill,
 *        mnd mind (smarts and willpower), sta stamina, heal healing.
 * gear:  armor {pool, tou}: a suit or shield that takes hits first and breaks
 *        resist {phys, energy, magic, mind}: levels of extra toughness
 *        dodge: chance that a hit misses by luck (phasing, size, sense)
 *        block {p, cut}: a shield that sometimes cuts a hit by "cut" levels
 *        mob: movement multiplier (1 = walks, 1.8 = flies)
 *        metal: share of the body or kit that a magnet can grip, 0 to 1 (see docs/LEVELS.md)
 * style: range (close, mid, far) is the distance the fighter likes. kite: backs away.
 * moves: see A.mv in rules.js.
 */
(function () {
  'use strict';
  const A = (globalThis.Arena = globalThis.Arena || {});

  const W = function (title, path) { return ['Wikipedia: ' + title, 'https://en.wikipedia.org/wiki/' + path]; };
  // Fandom pages: the MCU wiki, and the wiki of the X-Men films (2000 to 2019).
  const X = function (title, page) { return ['Fandom, MCU wiki: ' + title, 'https://marvelcinematicuniverse.fandom.com/wiki/' + page]; };
  const XM = function (title, page) { return ['Fandom, X-Men films wiki: ' + title, 'https://xmenmovies.fandom.com/wiki/' + page]; };

  A.TEAMS = ['Avengers', 'X-Men', 'Fantastic Four', 'Guardians', 'Wakanda and Talokan', 'Thunderbolts', 'Villains'];

  const R = [
    // ================= Avengers =================
    {
      id: 'ironman', name: 'Iron Man', alias: 'Tony Stark', team: 'Avengers',
      film: 'Avengers: Endgame, Mark 85 armour',
      look: { bg: '#C8372D', fg: '#F2C14E', skin: '#C8372D', front: ['faceplate'], eyes: 'slit', ec: '#DFF6FF', mouth: false },
      stats: { str: 4, tou: 1, spd: 4, skl: 6, mnd: 8, sta: 4, heal: 1 },
      // The nanotech suit takes the hits and repairs itself; Tony inside is an ordinary man.
      // metal 0.8: an armour suit. Our estimate; the films never show a magnet against it.
      gear: { armor: { pool: 1.0, tou: 5.5, regen: 0.01 }, mob: 1.8, metal: 0.8 },
      style: { range: 'far', kite: true },
      moves: [
        { n: 'Repulsor blast', k: 'energy', p: 6, r: 'far', t: 0.8, c: 4 },
        { n: 'Unibeam', k: 'energy', p: 8, r: 'far', t: 1.6, c: 22, cd: 6 },
        { n: 'Missile barrage', k: 'energy', p: 6.5, r: 'far', t: 1.4, c: 18, cd: 8, acc: 1 },
        { n: 'Armoured punch', k: 'phys', s: 'str', p: 0, r: 'close', t: 0.8, c: 3 }
      ],
      proof: [
        'Age of Ultron: the Hulkbuster armour is needed to stop Hulk.',
        'Infinity War: survives Thanos stabbing him; loses to Thanos.',
        'Endgame: the Nano Gauntlet disintegrates Thanos and his army; the gauntlet fatally injures him.'
      ],
      src: [W('Tony Stark (MCU)', 'Tony_Stark_(Marvel_Cinematic_Universe)'), W('Iron Man armor', 'Iron_Man_armor'), X('Iron Man', 'Iron_Man')]
    },
    {
      id: 'captainamerica', name: 'Captain America', alias: 'Steve Rogers', team: 'Avengers',
      film: 'Avengers: Endgame, wielding Mjolnir',
      look: { bg: '#2F6BDB', fg: '#F5F5F5', skin: '#E9BC93', hc: '#7A5A2E', front: ['cowl'], eyes: 'normal', ec: '#3A6FB0' },
      stats: { str: 3, tou: 4, spd: 3.5, skl: 9, mnd: 6, sta: 7, heal: 2 },
      // metal 0.3: a vibranium shield and Mjolnir (Uru metal). Our estimate.
      gear: { block: { p: 0.6, cut: 3 }, mob: 1.2, metal: 0.3 },
      style: { range: 'close', kite: false },
      moves: [
        { n: 'Shield throw', k: 'phys', p: 4.5, r: 20, t: 0.9, c: 5, acc: 0.3 },
        { n: 'Shield bash', k: 'phys', s: 'str', p: 1, r: 'close', t: 0.7, c: 3 },
        // Mjolnir hits as hard as the hammer, not as the arm that swings it.
        { n: 'Mjolnir strike', k: 'phys', p: 6.5, r: 'close', t: 1, c: 8 },
        { n: 'Mjolnir lightning', k: 'energy', p: 7.5, r: 25, t: 1.3, c: 20, cd: 6 }
      ],
      proof: [
        'Endgame: proves worthy to wield Mjolnir in the fight with Thanos; his shield is fractured by Thanos\'s blade.',
        'Winter Soldier: the shield protects him and Romanoff from a large explosion.',
        'Civil War: wins the fight against Stark.'
      ],
      src: [W('Steve Rogers (MCU)', 'Steve_Rogers_(Marvel_Cinematic_Universe)'), W('Captain America\'s shield', 'Captain_America%27s_shield'), X('Steve Rogers', 'Steve_Rogers')]
    },
    {
      id: 'thor', name: 'Thor', alias: 'Thor Odinson', team: 'Avengers',
      film: 'Avengers: Endgame, Stormbreaker and Mjolnir',
      look: { bg: '#D9A441', fg: '#E8E8F0', skin: '#EDC29A', hc: '#B9822F', front: ['short', 'beard'], eyes: 'normal', ec: '#3A7BD5' },
      // He takes the full force of a star to forge Stormbreaker (Infinity War).
      stats: { str: 7, tou: 7.5, spd: 4, skl: 8, mnd: 6, sta: 8, heal: 3 },
      // metal 0.3: Stormbreaker and Mjolnir are Uru metal. Our estimate.
      gear: { mob: 1.6, metal: 0.3 },
      style: { range: 'close', kite: false },
      moves: [
        { n: 'Stormbreaker strike', k: 'phys', s: 'str', p: 2.2, r: 'close', t: 1, c: 10 },
        { n: 'Mjolnir throw', k: 'phys', s: 'str', p: 1, r: 25, t: 1.1, c: 8, cd: 3 },
        { n: 'Lightning storm', k: 'energy', p: 8.5, r: 'far', t: 1.5, c: 22, cd: 6, acc: 1 },
        { n: 'Bifrost', k: 'blink', t: 0.4, c: 15, cd: 12 }
      ],
      proof: [
        'Infinity War: Stormbreaker summons the Bifrost; Thor severely wounds Thanos, but Thanos still snaps.',
        'Endgame: decapitates Thanos with Stormbreaker.',
        'Ragnarok: defeats Surtur; Hulk wins their arena fight.'
      ],
      src: [W('Thor (MCU)', 'Thor_(Marvel_Cinematic_Universe)'), X('Thor', 'Thor')]
    },
    {
      id: 'hulk', name: 'Hulk', alias: 'Bruce Banner', team: 'Avengers',
      film: 'The Avengers to Endgame, Hulk form',
      look: { bg: '#4CAF50', fg: '#1F4D24', skin: '#6CBF4A', hc: '#1E2A1C', front: ['spiky', 'heavyBrow'], eyes: 'normal', ec: '#3D7A2E' },
      stats: { str: 8.2, tou: 7.8, spd: 3, skl: 4, mnd: 3, sta: 9, heal: 6 },
      gear: { mob: 1.8 },
      style: { range: 'close', kite: false },
      moves: [
        { n: 'Smash', k: 'phys', s: 'str', p: 0, r: 'close', t: 0.9, c: 5 },
        { n: 'Thunderclap', k: 'phys', p: 6, r: 6, t: 1.2, c: 15, cd: 6, acc: 1, x: { stun: [0.35, 1.5] } },
        { n: 'Leaping slam', k: 'phys', s: 'str', p: 0, r: 25, t: 1.4, c: 15, cd: 4 },
        { n: 'Grab and throw', k: 'phys', s: 'str', p: 1, r: 'close', t: 1.2, c: 20, cd: 8, x: { stun: [0.3, 2] } }
      ],
      proof: [
        'The Avengers: stops a Leviathan and beats Loki into submission.',
        'The Incredible Hulk: defeats Blonsky\'s squad and the Abomination.',
        'Infinity War: Thanos defeats him. Ragnarok: wins the arena fight against Thor.'
      ],
      src: [W('Hulk (MCU)', 'Hulk_(Marvel_Cinematic_Universe)'), X('Hulk', 'Hulk')]
    },
    {
      id: 'blackwidow', name: 'Black Widow', alias: 'Natasha Romanoff', team: 'Avengers',
      film: 'The Avengers to Infinity War, Widow\'s Bite',
      look: { bg: '#3A3F4B', fg: '#E04F5F', skin: '#F1C8A8', hc: '#C2412D', back: ['hairLong'], front: ['long'], eyes: 'normal', ec: '#3C7A4F' },
      stats: { str: 2, tou: 2.5, spd: 3.5, skl: 9, mnd: 6, sta: 6, heal: 2 },
      gear: { dodge: 0.1, mob: 1.2 },
      style: { range: 'close', kite: false },
      moves: [
        { n: 'Widow\'s Bite', k: 'energy', p: 3, r: 'close', t: 0.6, c: 6, cd: 5, x: { stun: [0.6, 2] } },
        { n: 'Baton strike', k: 'phys', s: 'str', p: 0.5, r: 'close', t: 0.6, c: 3 },
        { n: 'Pistol shots', k: 'phys', p: 2.5, r: 25, t: 0.6, c: 2 },
        { n: 'Takedown', k: 'phys', s: 'str', p: 1, r: 'close', t: 0.9, c: 8, cd: 6, x: { bind: [0.4, 2] } }
      ],
      proof: [
        'The Avengers: knocks out Clint Barton. Winter Soldier: disarms Alexander Pierce.',
        'Infinity War: wins against Corvus Glaive; Thanos incapacitates her with the Reality Stone.',
        'Age of Ultron: subdued by Wanda\'s visions.'
      ],
      src: [W('Natasha Romanoff (MCU)', 'Natasha_Romanoff_(Marvel_Cinematic_Universe)'), W('Black Widow (2021 film)', 'Black_Widow_(2021_film)'), X('Natasha Romanoff', 'Natasha_Romanoff')]
    },
    {
      id: 'hawkeye', name: 'Hawkeye', alias: 'Clint Barton', team: 'Avengers',
      film: 'The Avengers to Endgame, trick arrows',
      look: { bg: '#7B4FD1', fg: '#E6D9FF', skin: '#E8BB92', hc: '#8A6A42', front: ['mohawk'], eyes: 'shades', ec: '#4B2F8A' },
      stats: { str: 1.5, tou: 2, spd: 3.5, skl: 9, mnd: 5, sta: 5, heal: 1 },
      // resist.mind 1: Loki's sceptre took him, but Wanda's powers did not (Age of Ultron); a small resistance.
      gear: { resist: { mind: 1 }, mob: 1 },
      style: { range: 'far', kite: true },
      moves: [
        { n: 'Arrow shot', k: 'phys', p: 2.5, r: 'far', t: 0.7, c: 2, acc: 0.5 },
        { n: 'Explosive arrow', k: 'energy', p: 4, r: 'far', t: 1, c: 10, cd: 4, acc: 0.5 },
        { n: 'Flash arrow', k: 'phys', p: 0.5, r: 'far', t: 0.8, c: 6, cd: 8, x: { stun: [0.4, 2] } },
        { n: 'Katana', k: 'phys', s: 'str', p: 1.5, r: 'close', t: 0.7, c: 3 }
      ],
      proof: [
        'The Avengers: mind-controlled by Loki\'s sceptre, then knocked out by Romanoff.',
        'Age of Ultron: the only team member not affected by Wanda\'s powers in Johannesburg; seriously injured by Pietro.',
        'Civil War: incapacitated by Vision (Wanda\'s side).'
      ],
      src: [W('Clint Barton (MCU)', 'Clint_Barton_(Marvel_Cinematic_Universe)'), X('Hawkeye', 'Hawkeye')]
    },
    {
      id: 'spiderman', name: 'Spider-Man', alias: 'Peter Parker', team: 'Avengers',
      film: 'No Way Home, Iron Spider and Integrated suits',
      look: { bg: '#D63A3A', fg: '#1F3FA8', skin: '#D8352F', front: ['web'], eyes: 'lens', lens: '#F4F7FB', edge: '#12141A', mouth: false },
      // Spider-sense: he dodges what he cannot see coming.
      stats: { str: 5.8, tou: 3.5, spd: 6, skl: 7.5, mnd: 5, sta: 6, heal: 2 },
      // metal 0.1: nanotech suit parts. Our estimate.
      // resist.mind 1.5: the pages say Spider-Sense gives "a significant degree of resistance" to telepathy,
      // yet he fell to Jean Grey once.
      gear: { armor: { pool: 0.3, tou: 4 }, dodge: 0.35, resist: { mind: 1.5 }, mob: 1.5, metal: 0.1 },
      style: { range: 'mid', kite: false },
      moves: [
        { n: 'Spider punch', k: 'phys', s: 'str', p: 0, r: 'close', t: 0.5, c: 3 },
        { n: 'Web ball', k: 'phys', p: 0.5, r: 15, t: 0.7, c: 6, cd: 6, x: { bind: [0.8, 3] } },
        { n: 'Iron Spider legs', k: 'phys', p: 6, r: 'close', t: 0.8, c: 8, cd: 3 },
        { n: 'Web-line kick', k: 'phys', s: 'str', p: 0.5, r: 8, t: 0.7, c: 5 }
      ],
      proof: [
        'Homecoming: wins the final fight against the Vulture; ricochet web and web ball are shown.',
        'Far From Home: survives being hit by a train; beats Mysterio.',
        'Infinity War: Iron Spider armour; helps defeat Ebony Maw. No Way Home: Integrated Suit.'
      ],
      src: [W('Peter Parker (MCU)', 'Peter_Parker_(Marvel_Cinematic_Universe)'), X('Spider-Man', 'Spider-Man')]
    },
    {
      id: 'strange', name: 'Doctor Strange', alias: 'Stephen Strange', team: 'Avengers',
      film: 'Multiverse of Madness, Sorcerer Supreme with the Darkhold',
      look: { bg: '#E0842B', fg: '#3C5BD6', skin: '#EBC4A0', hc: '#3B2A22', back: ['collar'], front: ['swept', 'goatee'], eyes: 'normal', ec: '#5F9C9A' },
      stats: { str: 2, tou: 2.5, spd: 4, skl: 8, mnd: 9, sta: 5, heal: 1 },
      // The Cloak of Levitation and spell shields he keeps recasting.
      gear: { armor: { pool: 0.45, tou: 5.5, regen: 0.01 }, mob: 1.3 },
      style: { range: 'mid', kite: true },
      moves: [
        { n: 'Mandala blades', k: 'magic', p: 6.7, r: 15, t: 0.9, c: 8 },
        { n: 'Crimson Bands', k: 'magic', p: 1, r: 'mid', t: 1, c: 10, cd: 7, x: { bind: [0.85, 5] } },
        { n: 'Shield of the Seraphim', k: 'self', t: 0.8, c: 15, cd: 8, x: { shield: [0.5, 7] } },
        { n: 'Sling-ring portal', k: 'blink', t: 0.4, c: 8, cd: 4 },
        { n: 'Darkhold bolt', k: 'magic', p: 8.6, r: 'far', t: 1.3, c: 16, cd: 3 }
      ],
      proof: [
        'Doctor Strange: survives Dormammu killing him "repeatedly" in a time loop (needs the Time Stone here).',
        'Infinity War: Thanos wins. Multiverse of Madness: defeats Sinister Strange; Wanda defeats him.'
      ],
      src: [W('Stephen Strange (MCU)', 'Stephen_Strange_(Marvel_Cinematic_Universe)'), W('Doctor Strange in the Multiverse of Madness', 'Doctor_Strange_in_the_Multiverse_of_Madness'), X('Doctor Strange', 'Doctor_Strange')]
    },
    {
      id: 'wanda', name: 'Scarlet Witch', alias: 'Wanda Maximoff', team: 'Avengers',
      film: 'Multiverse of Madness, chaos magic and the Darkhold',
      look: { bg: '#B3273D', fg: '#F4B2B8', skin: '#F0C6A6', hc: '#7E2B2B', back: ['hairLong'], front: ['long', 'tiara'], eyes: 'glow', ec: '#D3304A', gc: '#FF4D6D' },
      stats: { str: 1, tou: 2, spd: 4, skl: 5, mnd: 9, sta: 5, heal: 1 },
      // The chaos-magic barrier is recast all the time, so it regrows.
      gear: { armor: { pool: 0.5, tou: 8.5, regen: 0.01 }, mob: 1.4 },
      style: { range: 'mid', kite: true },
      moves: [
        { n: 'Chaos bolt', k: 'magic', p: 8.5, r: 'far', t: 1.1, c: 14 },
        { n: 'Telekinesis', k: 'phys', p: 7, r: 25, t: 0.9, c: 10, x: { bind: [0.3, 2] } },
        { n: 'Hex visions', k: 'mind', nd: true, r: 25, t: 1, c: 15, cd: 18, x: { ctrl: [0.5, 3.5] } },
        { n: 'Telekinetic barrier', k: 'self', t: 0.8, c: 15, cd: 14, x: { shield: [0.5, 8] } }
      ],
      proof: [
        'Infinity War: kills Proxima Midnight. Endgame: nearly kills Thanos.',
        'Age of Ultron: subdues Rogers, Romanoff, Thor and Banner with visions. Civil War: contains Rumlow\'s explosion.',
        'Multiverse of Madness: destroys Mount Wundagore and defeats Strange and the Illuminati.'
      ],
      src: [W('Scarlet Witch (MCU)', 'Scarlet_Witch_(MCU)'), W('Wanda Maximoff', 'Wanda_Maximoff'), X('Scarlet Witch', 'Scarlet_Witch')]
    },
    {
      id: 'vision', name: 'Vision', alias: 'Vision', team: 'Avengers',
      film: 'Infinity War, with the Mind Stone in his forehead',
      look: { bg: '#8DBF4E', fg: '#F0C93B', skin: '#C8443A', hc: '#7A1F1F', front: ['visionLines', 'mindGem'], eyes: 'normal', ec: '#3FA0D8' },
      // A vibranium body; he can make it dense as a mountain or let blows pass through.
      stats: { str: 5, tou: 7.3, spd: 5, skl: 6, mnd: 9, sta: 8, heal: 3 },
      // metal 0.4: a body of vibranium and synthetic tissue. Vibranium is not shown to be magnetic: our estimate.
      // resist.mind 2 (was 4): no page line shows him resisting telepathy; Ultron and Wanda both moved him against his will.
      gear: { dodge: 0.35, resist: { mind: 2 }, mob: 1.6, metal: 0.4 },
      style: { range: 'mid', kite: false },
      moves: [
        { n: 'Mind Stone beam', k: 'energy', p: 8, r: 'far', t: 1.2, c: 16, cd: 3 },
        { n: 'Phasing strike', k: 'phys', s: 'str', p: 1, r: 'close', t: 0.7, c: 4 },
        { n: 'Density slam', k: 'phys', p: 8, r: 'close', t: 1.2, c: 12, cd: 6 }
      ],
      proof: [
        'Age of Ultron: lifts Mjolnir and destroys Ultron. Civil War: phases through walls; his beam hits Rhodes.',
        'Infinity War: kills Corvus Glaive with his own weapon; Thanos removes the Mind Stone.'
      ],
      src: [W('Vision (MCU)', 'Vision_(Marvel_Cinematic_Universe)'), X('Vision', 'Vision')]
    },
    {
      id: 'captainmarvel', name: 'Captain Marvel', alias: 'Carol Danvers', team: 'Avengers',
      film: 'Captain Marvel and Avengers: Endgame',
      look: { bg: '#2A5DB0', fg: '#E8454C', skin: '#F1C9A5', hc: '#E2B35A', back: ['hairBob'], front: ['bob'], eyes: 'glow', ec: '#5B8BD9', gc: '#FFD36B' },
      // Realism pass: skl 7 to 7.5, blast 8.3 to 8.6, barrage 9 to 9.4. Stone-less, she is a little ahead of Thanos: Banner
      // and she put him in a headlock (Endgame), Feige calls her the most powerful character in the films, and CBR and Screen
      // Rant both give her the edge over him without the gauntlet. Ladder place 8.9 to 9.1. Estimates.
      stats: { str: 8, tou: 8, spd: 5, skl: 7.5, mnd: 7, sta: 9, heal: 4 },
      // resist.mind 2: she resisted the Supreme Intelligence's mind link ("Danvers resisted submitting to her").
      gear: { resist: { energy: 2, mind: 2 }, mob: 2.2 },
      style: { range: 'mid', kite: false },
      moves: [
        { n: 'Photon blast', k: 'energy', p: 8.6, r: 'far', t: 0.8, c: 8 },
        { n: 'Photon barrage', k: 'energy', p: 9.4, r: 'far', t: 1.5, c: 28, cd: 8, acc: 0.5 },
        { n: 'Punch', k: 'phys', s: 'str', p: 0, r: 'close', t: 0.7, c: 3 },
        { n: 'Flying charge', k: 'phys', s: 'str', p: 0.5, r: 30, t: 1, c: 14, cd: 5 }
      ],
      proof: [
        'Captain Marvel: destroys a Kree bomber; defeats Yon-Rogg and Ronan\'s squadron.',
        'Endgame: destroys Sanctuary II, but Thanos overpowers her and seizes the gauntlet.',
        'Endgame: with no stones, she and Banner in the Hulkbuster put Thanos in a headlock.'
      ],
      src: [W('Carol Danvers (MCU)', 'Carol_Danvers_(Marvel_Cinematic_Universe)'), W('Captain Marvel (film)', 'Captain_Marvel_(film)'), X('Carol Danvers', 'Carol_Danvers')]
    },
    {
      id: 'antman', name: 'Ant-Man', alias: 'Scott Lang', team: 'Avengers',
      film: 'Ant-Man and the Wasp: Quantumania, shrink-and-grow suit',
      look: { bg: '#C1432F', fg: '#CFCFCF', skin: '#B33A2A', back: ['antennae'], front: ['antGrill'], eyes: 'goggles', ec: '#F05A4A', mouth: false },
      // Shrunk, he keeps his full mass: hard to see, hard to hurt, and he hits like a bullet.
      stats: { str: 3, tou: 3.5, spd: 3, skl: 6, mnd: 5, sta: 5, heal: 1 },
      gear: { dodge: 0.4, mob: 2 },
      style: { range: 'close', kite: false },
      moves: [
        { n: 'Shrunk punch', k: 'phys', s: 'str', p: 2, r: 'close', t: 0.4, c: 2 },
        { n: 'Subatomic strike', k: 'phys', p: 4.5, r: 'close', t: 0.9, c: 12, cd: 6, pierce: true },
        { n: 'Ant swarm', k: 'phys', p: 1.5, r: 'mid', t: 0.8, c: 6, cd: 8, x: { slow: [0.5, 3, 0.6] } },
        { n: 'Giant-Man stomp', k: 'phys', p: 7, r: 'close', t: 1.4, c: 20, cd: 10 }
      ],
      proof: [
        'Ant-Man: beats Darren Cross; the suit shrinks him but increases his strength; he controls ants.',
        'Quantumania: throws Kang into the power core with Hope.'
      ],
      src: [W('Ant-Man (film)', 'Ant-Man_(film)'), W('Quantumania', 'Ant-Man_and_the_Wasp:_Quantumania'), X('Ant-Man', 'Ant-Man')]
    },
    {
      id: 'samwilson', name: 'Sam Wilson', alias: 'Captain America', team: 'Avengers',
      film: 'Captain America: Brave New World, vibranium wingsuit and shield',
      look: { bg: '#1E40AF', fg: '#E5E7EB', skin: '#7A4E32', hc: '#1A1410', back: ['wings'], front: ['short'], eyes: 'goggles', ec: '#60A5FA' },
      // No serum: the suit, the wings and the shield do the work. The vibranium wings absorb a hit and give it back.
      stats: { str: 2.2, tou: 2.8, spd: 4.2, skl: 7, mnd: 6, sta: 6, heal: 2 },
      // metal 0.3: vibranium wings and shield. Vibranium is not shown to be magnetic: our estimate.
      // Tuning, round 2: skl 8 to 7 and a smaller wing pool (0.45 to 0.3, no regrowth). With the first numbers he beat
      // Mystique and Okoye every time; the wings take in one burst, they are not Black Panther's full suit.
      gear: { armor: { pool: 0.3, tou: 4.5 }, block: { p: 0.4, cut: 2.5 }, mob: 1.9, metal: 0.3 },
      style: { range: 'mid', kite: true },
      moves: [
        { n: 'Shield throw', k: 'phys', p: 4.5, r: 20, t: 0.9, c: 5, acc: 0.3 },
        { n: 'Wing blades', k: 'phys', s: 'str', p: 2, r: 'close', t: 0.6, c: 5 },
        { n: 'Kinetic pulse', k: 'energy', p: 6.2, r: 'mid', t: 1, c: 18, cd: 8, x: { stun: [0.2, 1] } },
        { n: 'Wing strike', k: 'phys', s: 'str', p: 1, r: 'close', t: 0.6, c: 3 }
      ],
      proof: [
        'Brave New World: Red Hulk crushes his helmet and tears off a wing; Sam survives and ends the fight by talking Ross down.',
        'Brave New World: the wings take in SERPENT gunfire and release it as a pulse; he breaks the sound barrier.',
        'This replaces the old Falcon entry (The Falcon and the Winter Soldier, EXO-7 wings).'
      ],
      src: [X('Sam Wilson (the Captain America page)', 'Captain_America'), W('Captain America: Brave New World', 'Captain_America:_Brave_New_World')]
    },
    {
      id: 'wintersoldier', name: 'Winter Soldier', alias: 'Bucky Barnes', team: 'Avengers',
      // The vibranium arm came after Civil War (the page says so); in Civil War it is the Hydra metal arm.
      film: 'Captain America: Civil War, Hydra metal arm',
      look: { bg: '#4B5563', fg: '#A3AEBF', skin: '#E6BE98', hc: '#3B2A22', back: ['hairBob'], front: ['bob', 'smudge'], eyes: 'normal', ec: '#5A7EA6' },
      stats: { str: 4, tou: 3.5, spd: 4, skl: 9, mnd: 5, sta: 7, heal: 2 },
      // metal 0.3: one metal arm. Our estimate.
      gear: { block: { p: 0.3, cut: 2 }, mob: 1, metal: 0.3 },
      style: { range: 'close', kite: false },
      moves: [
        { n: 'Metal arm punch', k: 'phys', s: 'str', p: 1.5, r: 'close', t: 0.6, c: 4 },
        { n: 'Rifle shot', k: 'phys', p: 3, r: 'far', t: 0.8, c: 3, acc: 0.6 },
        { n: 'Knife flurry', k: 'phys', s: 'str', p: 0.5, r: 'close', t: 0.5, c: 3 },
        { n: 'Grenade', k: 'energy', p: 4, r: 'mid', t: 1, c: 8, cd: 5, acc: 1 }
      ],
      proof: [
        'Civil War: Rogers wins the fight in Bucharest; Stark destroys his arm; Black Panther gets the upper hand in Leipzig.',
        'Winter Soldier: destroys Wilson\'s wingpack. Falcon and the Winter Soldier: wins against Walker with Wilson.',
        'The page says the vibranium arm came after his Civil War arm was destroyed.'
      ],
      src: [W('The Winter Soldier (film)', 'Captain_America:_The_Winter_Soldier'), W('Captain America: Civil War', 'Captain_America:_Civil_War'), X('Bucky Barnes', 'Bucky_Barnes')]
    },
    {
      id: 'shangchi', name: 'Shang-Chi', alias: 'Shaun', team: 'Avengers',
      film: 'Shang-Chi and the Legend of the Ten Rings',
      look: { bg: '#C0392B', fg: '#F0B429', skin: '#EAC79F', hc: '#141414', back: ['rings'], front: ['short'], eyes: 'normal', ec: '#2A1A10' },
      stats: { str: 3, tou: 3, spd: 5, skl: 10, mnd: 6, sta: 7, heal: 2 },
      gear: { mob: 1.4 },
      style: { range: 'mid', kite: false },
      moves: [
        { n: 'Martial combo', k: 'phys', s: 'str', p: 1, r: 'close', t: 0.4, c: 2 },
        { n: 'Ten Rings strike', k: 'energy', p: 6.3, r: 'mid', t: 0.7, c: 6 },
        { n: 'Rings whip', k: 'energy', p: 5, r: 15, t: 0.9, c: 8, cd: 5, x: { bind: [0.5, 2] } },
        { n: 'Ring blast', k: 'energy', p: 7, r: 'far', t: 1.3, c: 22, cd: 8 }
      ],
      proof: [
        'Shang-Chi: Wenwu overpowers him in the first fight; in the second he gains the upper hand and spares him.',
        'Shang-Chi: with allies he slays the Dweller-in-Darkness.'
      ],
      src: [W('Shang-Chi (film)', 'Shang-Chi_and_the_Legend_of_the_Ten_Rings'), W('Shang-Chi', 'Shang-Chi'), X('Shang-Chi', 'Shang-Chi')]
    },

    // ================= X-Men =================
    // The X-Men who return in Avengers: Doomsday use their X-Men film version (2000 to 2006).
    {
      id: 'professorx', name: 'Professor X', alias: 'Charles Xavier', team: 'X-Men',
      film: 'X-Men films (2000 to 2006), Patrick Stewart',
      look: { bg: '#3D5A80', fg: '#C9D1DB', skin: '#EFC8A4', back: ['wheelArcs'], front: ['whiteBrows'], eyes: 'normal', ec: '#3A6FB0' },
      // The strongest mind in the films, in a frail body and a wheelchair.
      // Tuning, round 2 (tests/calibrate.js ladder): with the first numbers (hold 4 s, back after 12 s) every fighter who
      // reached him killed him in about 6 s. The pages show him holding people until he lets go and a room "frozen in
      // mid-action", so the hold now lasts 6 s and the freeze 4 s, and both come back quickly.
      // tou 1.5 to 2.5: an old man, but not weaker than Hawkeye (2). resist.mind 2: a trained telepath.
      // The mind strike is an estimate: X2 has him "getting close to hurting the mutants" and Phoenix struggles with him
      // mentally. The pages show no damage number, so this is the least certain move.
      stats: { str: 1, tou: 2.5, spd: 2.5, skl: 5, mnd: 10, sta: 3, heal: 1 },
      gear: { resist: { mind: 2 }, mob: 0.7 },
      style: { range: 'far', kite: false },
      moves: [
        { n: 'Mind hold', k: 'mind', nd: true, r: 'far', t: 1, c: 12, cd: 3, x: { ctrl: [0.6, 6] } },
        { n: 'Mental freeze', k: 'mind', nd: true, r: 'far', t: 0.8, c: 10, cd: 4, x: { stun: [0.9, 4] } },
        { n: 'Psychic strike', k: 'mind', p: 8, r: 'far', t: 1.2, c: 14 }
      ],
      proof: [
        'X-Men: holds Sabretooth and Toad with his mind and lets go; Magneto, whose helmet blocks his telepathy, leaves with Rogue.',
        'X2: caught in Jason Stryker\'s illusions until he takes the helmet off; Mystique\'s green liquid knocks him out; Magneto wins the Cerebro contest.',
        'The Last Stand: Phoenix destroys him.'
      ],
      src: [XM('Charles Xavier', 'Charles_Xavier'), W('X2 (film)', 'X2_(film)'), W('X-Men: The Last Stand', 'X-Men:_The_Last_Stand')]
    },
    {
      id: 'magneto', name: 'Magneto', alias: 'Erik Lehnsherr', team: 'X-Men',
      film: 'X-Men films (2000 to 2006), Ian McKellen',
      look: { bg: '#B3261E', fg: '#C9D1DB', skin: '#E8BB92', hc: '#B8BEC8', front: ['magnetoHelm'], eyes: 'normal', ec: '#6B8FB5' },
      // Tuning, round 2: with the first numbers (tou 4, surge 8.6) he lost to Hulk, Strange and Vision outright and
      // won only half his fights. Ripping the whole Golden Gate Bridge free and carrying it to Alcatraz is one of the
      // biggest feats on the list, so the surge is 9.6 and the storm 8.5; the page says the helmet is bulletproof and
      // he flies, so tou 6 and spd 5. All of these are estimates: no page gives a number. His ladder number goes from
      // 8.2 to 8.0 because every film fight he has ends with two heroes stopping him.
      stats: { str: 3, tou: 6, spd: 5, skl: 7, mnd: 8, sta: 8, heal: 2 },
      // The helmet shuts out telepathy completely (resist.mind 10 is the helmet).
      gear: { resist: { mind: 10 }, mob: 1.4 },
      style: { range: 'mid', kite: true },
      moves: [
        // magnet [2.5, 0.4]: against a fully metal body (metal 1) the storm gains 2.5 power and grips 40% of the time.
        { n: 'Metal storm', k: 'phys', p: 8.5, r: 'far', t: 0.9, c: 8, x: { magnet: [2.5, 0.4] } },
        { n: 'Bridge-ripping surge', k: 'phys', p: 9.6, r: 'far', t: 1.6, c: 26, cd: 8 },
        { n: 'Magnetic grip', k: 'phys', nd: true, r: 'far', t: 0.8, c: 10, cd: 7, x: { magnet: [0, 0.65] } },
        { n: 'Magnetic pulse', k: 'energy', p: 6.5, r: 'mid', t: 0.8, c: 6 }
      ],
      proof: [
        'The Last Stand: rips the Golden Gate Bridge free and carries it to Alcatraz; pins Wolverine until Beast and Wolverine stop him.',
        'X-Men: his helmet shuts out Professor X, and he leaves with Rogue; at the Statue of Liberty Cyclops and Wolverine stop him together.',
        'The page says he can pull metal, and the films show him pinning Wolverine by his adamantium skeleton.'
      ],
      src: [XM('Magneto', 'Magneto'), W('X-Men (film)', 'X-Men_(film)'), W('X-Men: The Last Stand', 'X-Men:_The_Last_Stand')]
    },
    {
      id: 'cyclops', name: 'Cyclops', alias: 'Scott Summers', team: 'X-Men',
      film: 'X-Men films (2000 to 2006), James Marsden',
      look: { bg: '#2B63D9', fg: '#F2C14E', skin: '#EBC4A0', hc: '#4A2F1E', front: ['short'], eyes: 'visor', ec: '#C23B3B' },
      // Tuning, round 4: the first numbers made him weak to Loki and Captain America. The pages show him taking a wall of
      // hits in the Liberty Island fight, so tou 4; his beams are 0.5 weaker. Ladder place 5.6 to 5.9. Estimates.
      stats: { str: 1.5, tou: 4, spd: 3, skl: 7, mnd: 6, sta: 6, heal: 2 },
      gear: { dodge: 0.05, mob: 1 },
      style: { range: 'far', kite: false },
      moves: [
        { n: 'Optic blast', k: 'energy', p: 6.5, r: 'far', t: 0.8, c: 10, acc: 0.5 },
        { n: 'Wide beam', k: 'energy', p: 7.3, r: 'mid', t: 1.4, c: 22, cd: 7, x: { stun: [0.3, 1] } },
        { n: 'Narrow beam', k: 'energy', p: 4.5, r: 'far', t: 0.6, c: 3, acc: 0.6 },
        { n: 'Punch', k: 'phys', s: 'str', p: 0.5, r: 'close', t: 0.6, c: 3 }
      ],
      proof: [
        'X-Men: his blast throws Sabretooth back and frees Rogue, and blasts Sabretooth through a wall at the Statue of Liberty.',
        'X2: brainwashed by Stryker; Lady Deathstrike knocks him out; Jean\'s blast frees him.',
        'The page says the beams can blast through steel and concrete.'
      ],
      src: [XM('Cyclops', 'Cyclops'), W('X2 (film)', 'X2_(film)')]
    },
    {
      id: 'jeangrey', name: 'Jean Grey', alias: 'Jean Grey', team: 'X-Men',
      film: 'Spider-Man: Brand New Day, telepathy and telekinesis',
      look: { bg: '#6D28D9', fg: '#9FD8FF', skin: '#F3CBAA', hc: '#B5301E', back: ['hairLong'], front: ['long', 'psiMark'], eyes: 'glow', ec: '#2D7BB5', gc: '#9FD8FF' },
      // The MCU Jean, still learning her powers. Spider-Man's senses shrug off her telepathy.
      // Tuning, round 2: with the first numbers (tou 2, blow 7.2, blast 7) she lost to most of the roster, and she did
      // not beat the Hulk she is shown taking over. The pages show a shockwave that freezes thousands of people, so the
      // freeze is a move now (a mental stun, resisted by mind). tou 3.5 and power 8 to 8.5 are estimates: no page gives a number.
      // resist.mind 2: Sara possessed her once, so not a strong resistance.
      // Round 5: tou 5 (a telekinetic shield she can raise without thinking; the page shows her shrugging off a crowd),
      // slower on her feet (spd 2.5), more aim (skl 5.5), a little dodge. Ladder place 7.6 to 7.5. All estimates.
      stats: { str: 1.5, tou: 5, spd: 2.5, skl: 5.5, mnd: 9, sta: 6, heal: 1 },
      gear: { resist: { mind: 2 }, dodge: 0.05, mob: 1.4 },
      style: { range: 'far', kite: true },
      moves: [
        { n: 'Possession', k: 'mind', nd: true, r: 25, t: 1, c: 14, cd: 10, x: { ctrl: [0.85, 5.5] } },
        { n: 'Telepathic shockwave', k: 'mind', nd: true, r: 'far', t: 1, c: 14, cd: 8, x: { stun: [0.4, 3] } },
        { n: 'Telekinetic blow', k: 'phys', p: 8.5, r: 'far', t: 0.9, c: 10 },
        { n: 'Psychic blast', k: 'mind', p: 8.5, r: 'far', t: 1.2, c: 14 }
      ],
      proof: [
        'Brand New Day: possesses Scorpion and the Hand against Spider-Man, and takes over the Hulk until he is calmed.',
        'Brand New Day: Spider-Man resists her telepathy; his inhibitor and a tranquilizer stop her.',
        'Brand New Day: a telepathic shockwave freezes thousands of New Yorkers in place.'
      ],
      src: [X('Jean Grey', 'Jean_Grey'), W('Spider-Man: Brand New Day', 'Spider-Man:_Brand_New_Day')]
    },
    {
      id: 'storm', name: 'Storm', alias: 'Ororo Munroe', team: 'X-Men',
      film: 'X-Men films (2000 to 2006), Halle Berry',
      look: { bg: '#4B6B8A', fg: '#F5F5FA', skin: '#7A4E32', hc: '#F5F5FA', back: ['hairLong'], front: ['long', 'bolt'], eyes: 'glow', ec: '#CFE8FF', gc: '#FFFFFF' },
      // Tuning, round 3: with the first numbers (tou 2.5, skl 6) she lost to almost everyone she should beat (24% of the
      // roster against a ladder place of 6.0). The pages show a woman who walks through gunfire at Liberty Island and
      // keeps her footing in the storm she raises, so tou 4, skl 7.5 and a little dodge. Her ladder place goes from 6.0 to 5.7.
      // All of it is an estimate: no page gives a number.
      stats: { str: 3, tou: 4, spd: 3, skl: 7.5, mnd: 6, sta: 6, heal: 1 },
      gear: { resist: { mind: 2 }, dodge: 0.1, mob: 1.3 },
      style: { range: 'far', kite: true },
      moves: [
        { n: 'Lightning bolt', k: 'energy', p: 6.7, r: 'far', t: 0.9, c: 12 },
        { n: 'Gale', k: 'phys', p: 4, r: 'mid', t: 0.9, c: 10, cd: 5, x: { stun: [0.25, 1] } },
        { n: 'Tornado', k: 'phys', p: 4.5, r: 'mid', t: 1.3, c: 18, cd: 8, x: { slow: [0.6, 3, 0.6] } }
      ],
      proof: [
        'X-Men: her lightning sends Sabretooth through a wall and electrocutes Toad.',
        'X2: raises tornadoes and a snowstorm, and does not fall to Jason Stryker\'s illusion.',
        'The Last Stand: electrocutes Callisto (the fandom page; Wikipedia does not confirm it).'
      ],
      src: [XM('Storm', 'Storm'), W('X2 (film)', 'X2_(film)')]
    },
    {
      id: 'mystique', name: 'Mystique', alias: 'Raven Darkholme', team: 'X-Men',
      film: 'X-Men films (2000 to 2006), Rebecca Romijn',
      look: { bg: '#B3261E', fg: '#1B4F8F', skin: '#2F78C8', hc: '#B3261E', back: ['hairLong'], front: ['long', 'scales'], eyes: 'normal', ec: '#F2C14E' },
      // Tuning, round 3: first numbers (str 3) lost to nearly every fighter of her place. She is a trained fighter who
      // kicks a senator unconscious; str 4.5, spd 5.5, skl 9, a thin body (tou 1.5) and her blows hit slightly softer in
      // exchange. Ladder place 4.8 to 5.0. Estimates.
      stats: { str: 4.5, tou: 1.5, spd: 5.5, skl: 9, mnd: 6, sta: 7, heal: 3 },
      gear: { dodge: 0.2, mob: 1.2 },
      style: { range: 'close', kite: false },
      moves: [
        { n: 'Acrobatic kick', k: 'phys', s: 'str', p: 0.5, r: 'close', t: 0.5, c: 3 },
        { n: 'Flurry', k: 'phys', s: 'str', p: 0, r: 'close', t: 0.4, c: 2 },
        { n: 'Pistol', k: 'phys', p: 2, r: 'far', t: 0.6, c: 2 },
        { n: 'Takedown', k: 'phys', s: 'str', p: 0.5, r: 'close', t: 0.9, c: 8, cd: 6, x: { stun: [0.3, 1.5] } }
      ],
      proof: [
        'X-Men: kicks Senator Kelly unconscious; at the Statue of Liberty Wolverine sees through her disguise by scent and defeats her (one page; Wikipedia names no winner).',
        'The page says she copies any body but not powers or skills.',
        'The Last Stand: a dart drops her.'
      ],
      src: [XM('Mystique', 'Mystique'), W('X-Men (film)', 'X-Men_(film)')]
    },
    {
      id: 'nightcrawler', name: 'Nightcrawler', alias: 'Kurt Wagner', team: 'X-Men',
      film: 'X2 (2003), Alan Cumming',
      look: { bg: '#243B6B', fg: '#7DD3FC', skin: '#2D3E8F', hc: '#101223', back: ['pointEars'], front: ['short', 'markings'], eyes: 'normal', ec: '#F2C14E' },
      // Tuning, round 3: he teleports away from soldiers and out of a missile-torn jet, so he is very hard to pin down.
      // The first numbers made him the weakest fighter of the group; skl 8.5 and dodge 0.4 are estimates, and his strikes
      // land harder because every blow comes from a teleport.
      stats: { str: 2, tou: 2.5, spd: 5.5, skl: 8.5, mnd: 4, sta: 6, heal: 2 },
      gear: { dodge: 0.4, mob: 1.3 },
      style: { range: 'close', kite: false },
      moves: [
        { n: 'Teleport', k: 'blink', t: 0.3, c: 6, cd: 3 },
        { n: 'Teleporting strikes', k: 'phys', s: 'str', p: 2.5, r: 'close', t: 0.5, c: 4 },
        { n: 'Tail lash', k: 'phys', s: 'str', p: 1.5, r: 'close', t: 0.6, c: 3, x: { stun: [0.2, 1] } },
        { n: 'Dagger', k: 'phys', s: 'str', p: 2, r: 'close', t: 0.5, c: 2 }
      ],
      proof: [
        'X2: controlled by Stryker, he teleports through the White House and takes out dozens of soldiers on the way to the President.',
        'X2: shot in the arm, he teleports again and again from Washington to Boston.',
        'X2: rescues Rogue when a missile tears open the X-Jet.'
      ],
      src: [XM('Nightcrawler', 'Nightcrawler'), W('X2 (film)', 'X2_(film)')]
    },
    {
      id: 'beast', name: 'Beast', alias: 'Hank McCoy', team: 'X-Men',
      film: 'X-Men: The Last Stand (2006), Kelsey Grammer',
      look: { bg: '#2F4FA8', fg: '#8FB4F2', skin: '#5B78D6', hc: '#2F4FA8', back: ['mane'], eyes: 'normal', ec: '#E0A82E' },
      // Tuning, round 4: first numbers beat Ant-Man and Loki too easily. The page has him in the fight only in bursts
      // (berserker rage, one cure injection), so a little less skill and toughness, a little more dodge. Ladder place
      // 5.2 to 5.3. Estimates.
      stats: { str: 4.5, tou: 3.5, spd: 4.5, skl: 5.5, mnd: 8, sta: 7, heal: 2 },
      gear: { dodge: 0.1, mob: 1.2 },
      style: { range: 'close', kite: false },
      moves: [
        { n: 'Claw swipe', k: 'phys', s: 'str', p: 1.7, r: 'close', t: 0.5, c: 3 },
        { n: 'Berserker rage', k: 'phys', s: 'str', p: 3, r: 'close', t: 1, c: 10, cd: 8 },
        { n: 'Leaping strike', k: 'phys', s: 'str', p: 1, r: 12, t: 0.9, c: 5, cd: 3 }
      ],
      proof: [
        'The Last Stand: goes berserk beside Wolverine and takes down Brotherhood members in large numbers at Alcatraz.',
        'The Last Stand: jumps Magneto from behind and injects him with the cure; Magneto drops.',
        'Wikipedia says his only combat action in the film is injecting Magneto; the fandom page adds the berserker fights.'
      ],
      src: [XM('Beast', 'Beast'), W('X-Men: The Last Stand', 'X-Men:_The_Last_Stand')]
    },
    {
      id: 'gambit', name: 'Gambit', alias: 'Remy LeBeau', team: 'X-Men',
      film: 'Deadpool & Wolverine (2024), Channing Tatum',
      look: { bg: '#7A3E9D', fg: '#8B5A2B', skin: '#E3B48C', hc: '#4A2F1E', back: ['coatCollar'], front: ['short', 'stubble'], eyes: 'normal', ec: '#8A5A2B' },
      // Round 5: the Russian's hammer sends him flying and he gets back up, so tou 4 instead of 3; a little slower
      // (spd 3.5) and aim 6.5, with cards and staff 0.5 weaker. Ladder place 5.0 to 5.1. Estimates.
      stats: { str: 2.5, tou: 4, spd: 3.5, skl: 6.5, mnd: 5, sta: 6, heal: 2 },
      // metal 0.1: a collapsible metal staff. Our estimate.
      gear: { dodge: 0.05, mob: 1.1, metal: 0.1 },
      style: { range: 'mid', kite: false },
      moves: [
        { n: 'Charged card', k: 'energy', p: 4.5, r: 'far', t: 0.5, c: 3, acc: 0.4 },
        { n: 'Card burst', k: 'energy', p: 6, r: 'mid', t: 1.2, c: 16, cd: 6, acc: 0.5 },
        { n: 'Charged staff', k: 'energy', p: 5.5, r: 'close', t: 0.8, c: 8, cd: 3 },
        { n: 'Staff strike', k: 'phys', s: 'str', p: 0, r: 'close', t: 0.6, c: 3 }
      ],
      proof: [
        'Deadpool & Wolverine: charges playing cards that explode, and kills the Russian by plunging a charged staff into his chest.',
        'Deadpool & Wolverine: the Russian\'s hammer knocks him flying; he gets back up.',
        'Wikipedia lists Channing Tatum as Remy LeBeau / Gambit and gives no powers or fights.'
      ],
      src: [X('Gambit', 'Gambit'), W('Deadpool & Wolverine', 'Deadpool_%26_Wolverine')]
    },
    {
      id: 'wolverine', name: 'Wolverine', alias: 'Logan', team: 'X-Men',
      film: 'Deadpool & Wolverine, yellow suit',
      look: { bg: '#E8B923', fg: '#1F2937', skin: '#E8B923', back: ['fins'], front: ['wolverineMask'], eyes: 'lens', lens: '#F4F7FB', edge: '#12141A' },
      stats: { str: 3, tou: 4.3, spd: 4, skl: 9, mnd: 4, sta: 9, heal: 8 },
      // metal 0.8: an adamantium skeleton and claws; Magneto pins him by it (The Last Stand).
      // resist.mind 2: the page says his resistance to Nova's telepathy "is limited", and a helmet was needed to stop her.
      gear: { resist: { mind: 2 }, mob: 1, metal: 0.8 },
      style: { range: 'close', kite: false },
      moves: [
        { n: 'Adamantium claws', k: 'phys', s: 'str', p: 2.2, r: 'close', t: 0.5, c: 3 },
        { n: 'Berserker slash', k: 'phys', s: 'str', p: 3, r: 'close', t: 0.7, c: 10, cd: 5 },
        { n: 'Claw lunge', k: 'phys', p: 5, r: 8, t: 0.8, c: 6, cd: 3 }
      ],
      proof: [
        'Deadpool & Wolverine: the car fight with Deadpool ends with both unconscious; they destroy the Time Ripper together.',
        'Deadpool & Wolverine: Cassandra Nova sinks him into the ground and reads his memories; he beheads a Sabretooth variant and knocks out Pyro.',
        'The pages describe "advanced regenerative healing" and "nearly unbreakable adamantium".'
      ],
      src: [W('Logan (film character)', 'Logan_(film_character)'), X('Wolverine', 'Wolverine')]
    },
    {
      id: 'deadpool', name: 'Deadpool', alias: 'Wade Wilson', team: 'X-Men',
      film: 'Deadpool & Wolverine',
      look: { bg: '#B91C1C', fg: '#111111', skin: '#BE1F24', front: ['deadpoolPatches'], eyes: 'lens', lens: '#F4F7FB', edge: '#12141A', mouth: false },
      stats: { str: 3, tou: 3.8, spd: 4, skl: 8.5, mnd: 3, sta: 8, heal: 9 },
      // metal 0.2: two adamantium katanas. Our estimate.
      gear: { mob: 1, metal: 0.2 },
      style: { range: 'mid', kite: false },
      moves: [
        { n: 'Katana slash', k: 'phys', s: 'str', p: 2.5, r: 'close', t: 0.5, c: 3 },
        { n: 'Desert Eagles', k: 'phys', p: 3.5, r: 'far', t: 0.6, c: 3, acc: 0.3 },
        { n: 'Push daggers', k: 'phys', s: 'str', p: 1, r: 'close', t: 0.4, c: 2 },
        { n: 'Boot knife kick', k: 'phys', s: 'str', p: 0.5, r: 'close', t: 0.6, c: 3 }
      ],
      proof: [
        'Deadpool & Wolverine: the car fight ends with both unconscious; with Logan he destroys the Time Ripper.',
        'Deadpool & Wolverine: kills the TVA Minutemen at Logan\'s grave; Paradox prunes him; Cassandra Nova throws him into the ceiling.',
        'The page lists two adamantium katanas and a pair of .50 AE pistols.'
      ],
      src: [W('Wade Wilson (film character)', 'Wade_Wilson_(film_character)'), X('Deadpool', 'Deadpool')]
    },

    // ================= Fantastic Four =================
    {
      id: 'mrfantastic', name: 'Mister Fantastic', alias: 'Reed Richards', team: 'Fantastic Four',
      film: 'The Fantastic Four: First Steps (2025), Pedro Pascal',
      look: { bg: '#1D4ED8', fg: '#F5F5F5', skin: '#EBC4A0', hc: '#5B3A22', front: ['short', 'greyTemples'], eyes: 'normal', ec: '#5F7FA0' },
      // The best mind in the film, in a body that stretches. Most of his wins come from plans, not blows.
      // Tuning, round 3: first numbers gave him 22% of the roster against a ladder place of 5.5. A body that stretches
      // takes blows badly aimed at it, so dodge 0.25, and his stretched blows hit harder. Estimates, no page gives numbers.
      // His ladder place goes from 5.5 to 5.7.
      stats: { str: 3.5, tou: 4.5, spd: 3.5, skl: 5.5, mnd: 10, sta: 6, heal: 2 },
      gear: { dodge: 0.25, mob: 1.3 },
      style: { range: 'mid', kite: false },
      moves: [
        { n: 'Stretch punch', k: 'phys', s: 'str', p: 2.5, r: 'mid', t: 0.7, c: 4 },
        { n: 'Wrap and bind', k: 'phys', p: 2.5, r: 'mid', t: 1, c: 8, cd: 6, x: { bind: [0.7, 3] } },
        { n: 'Giant fist', k: 'phys', s: 'str', p: 3.5, r: 12, t: 1.2, c: 12, cd: 5 },
        { n: 'Slam', k: 'phys', s: 'str', p: 2, r: 'close', t: 0.6, c: 3 }
      ],
      proof: [
        'First Steps: wraps himself around Giganto while Sue suffocates it, and binds Mole Man\'s arms with his body.',
        'First Steps: Galactus stretches him nearly beyond his limits; the Thing and the Human Torch save him.'
      ],
      src: [X('Mister Fantastic', 'Mister_Fantastic'), W('The Fantastic Four: First Steps', 'The_Fantastic_Four:_First_Steps')]
    },
    {
      id: 'invisiblewoman', name: 'Invisible Woman', alias: 'Sue Storm', team: 'Fantastic Four',
      film: 'The Fantastic Four: First Steps (2025), Vanessa Kirby',
      look: { bg: '#0EA5E9', fg: '#E0F2FE', skin: '#F3D2B5', hc: '#E6C27A', back: ['forceField', 'hairLong'], front: ['long'], eyes: 'normal', ec: '#3A7BD5' },
      // The force field is her armour; it is recast all the time, so it regrows (like Wanda's barrier).
      // Tuning, round 4: with more aim (skl 7) and a little more strength and toughness she holds her own against Strange,
      // Magneto and the Silver Surfer (F21), a bit less power in her blasts. Ladder place 7.4 to 7.7. Estimates.
      stats: { str: 2.5, tou: 3, spd: 3.5, skl: 7, mnd: 7, sta: 5, heal: 3 },
      gear: { armor: { pool: 0.6, tou: 8, regen: 0.015 }, dodge: 0.15, mob: 1.2 },
      style: { range: 'mid', kite: true },
      moves: [
        { n: 'Force blast', k: 'energy', p: 6.5, r: 'far', t: 0.9, c: 12 },
        { n: 'Force cage', k: 'phys', p: 1.5, r: 'mid', t: 1, c: 12, cd: 8, x: { bind: [0.85, 4] } },
        { n: 'Field slam', k: 'phys', p: 6.7, r: 15, t: 1.1, c: 14, cd: 5 },
        { n: 'Force field', k: 'self', t: 0.8, c: 15, cd: 12, x: { shield: [0.6, 8] } }
      ],
      proof: [
        'First Steps: a force field around Giganto\'s head suffocates it; she grabs the Silver Surfer in a field and throws her into lava.',
        'First Steps: holds Galactus back with a force field while she can, and dies from the effort; Franklin revives her (Wikipedia).'
      ],
      src: [X('Invisible Woman', 'Invisible_Woman'), W('The Fantastic Four: First Steps', 'The_Fantastic_Four:_First_Steps')]
    },
    {
      id: 'humantorch', name: 'Human Torch', alias: 'Johnny Storm', team: 'Fantastic Four',
      film: 'The Fantastic Four: First Steps (2025), Joseph Quinn',
      look: { bg: '#C2410C', fg: '#F97316', skin: '#F0C6A6', hc: '#F59E0B', back: ['flame'], front: ['short'], eyes: 'glow', ec: '#E8590C', gc: '#FFD36B' },
      // Tuning, round 4: first numbers beat Loki, Shang-Chi and Captain America too often for a ladder place of 5.6.
      // The pages show the Android beating him with fire extinguishers and Galactus not slowed by his fire, so less
      // toughness and power; he is fast and hard to hit (spd 6.5, dodge 0.15). Ladder place 5.6 to 5.7. Estimates.
      stats: { str: 2, tou: 2.5, spd: 6.5, skl: 6.5, mnd: 5, sta: 6, heal: 3 },
      gear: { resist: { energy: 2 }, dodge: 0.15, mob: 2.2 },
      style: { range: 'mid', kite: true },
      moves: [
        { n: 'Fire stream', k: 'energy', p: 5.5, r: 'far', t: 0.8, c: 8 },
        { n: 'Fire blast', k: 'energy', p: 6.7, r: 'far', t: 1.3, c: 18, cd: 5 },
        { n: 'Flame punch', k: 'energy', p: 4, r: 'close', t: 0.6, c: 4 },
        { n: 'Nova burst', k: 'energy', p: 7.3, r: 'mid', t: 1.5, c: 26, cd: 10 }
      ],
      proof: [
        'First Steps: flies into space after the Silver Surfer; she tosses him off her board, and later throws him and Ben Grimm into a wall.',
        'First Steps: the Super-Adaptive Android beats him with fire extinguishers; Galactus is not slowed by his fire.'
      ],
      src: [X('Human Torch', 'Human_Torch'), W('The Fantastic Four: First Steps', 'The_Fantastic_Four:_First_Steps')]
    },
    {
      id: 'thing', name: 'The Thing', alias: 'Ben Grimm', team: 'Fantastic Four',
      film: 'The Fantastic Four: First Steps (2025), Ebon Moss-Bachrach',
      look: { bg: '#9A4A12', fg: '#C2681C', skin: '#B8651B', front: ['rockPlates'], eyes: 'normal', ec: '#2B6CB0' },
      stats: { str: 7, tou: 6.5, spd: 2.5, skl: 5, mnd: 4, sta: 8, heal: 3 },
      gear: { mob: 1.2 },
      style: { range: 'close', kite: false },
      moves: [
        { n: 'Rock punch', k: 'phys', s: 'str', p: 0, r: 'close', t: 0.8, c: 4 },
        { n: 'Vehicle throw', k: 'phys', p: 6.5, r: 'mid', t: 1.2, c: 15, cd: 6 },
        { n: 'Ground slam', k: 'phys', s: 'str', p: 1, r: 'close', t: 1.1, c: 12, cd: 6, x: { stun: [0.3, 1.5] } },
        { n: 'Charge', k: 'phys', s: 'str', p: 0.5, r: 15, t: 1, c: 6 }
      ],
      proof: [
        'First Steps: punches Giganto in the face; thrown above the atmosphere by Galactus, he survives.',
        'First Steps: the Super-Adaptive Android stops his charge and punches him.',
        'First Steps: Galactus seizes him with his mind.'
      ],
      src: [X('Thing', 'Thing'), W('The Fantastic Four: First Steps', 'The_Fantastic_Four:_First_Steps')]
    },

    // ================= Guardians =================
    {
      id: 'starlord', name: 'Star-Lord', alias: 'Peter Quill', team: 'Guardians',
      film: 'Guardians of the Galaxy Vol. 2, with Celestial power',
      look: { bg: '#8E2F2F', fg: '#C8D1E0', skin: '#4A5160', front: ['starlordMask'], eyes: 'lens', lens: '#E04848', edge: '#2B303A', mouth: false },
      // Jet boots: he flies and keeps his distance.
      stats: { str: 2, tou: 2.5, spd: 4, skl: 6, mnd: 6, sta: 5, heal: 1 },
      gear: { mob: 1.5 },
      style: { range: 'far', kite: true },
      moves: [
        { n: 'Element gun', k: 'energy', p: 4, r: 'far', t: 0.5, c: 2 },
        { n: 'Grenade', k: 'energy', p: 4.5, r: 25, t: 0.9, c: 8, cd: 5, acc: 1 },
        { n: 'Boot kick', k: 'phys', s: 'str', p: 0.5, r: 'close', t: 0.6, c: 3 },
        { n: 'Celestial power', k: 'energy', p: 7.5, r: 'mid', t: 1.5, c: 40, cd: 25 }
      ],
      proof: [
        'Guardians of the Galaxy: the team shares the Power Stone and kills Ronan.',
        'Vol. 2: fights Ego with Celestial powers and Ego dies; the power fades once Ego is dead, so it is only one move here.',
        'Infinity War: Thanos defeats the group.'
      ],
      src: [W('Star-Lord', 'Star-Lord'), W('Guardians of the Galaxy Vol. 2', 'Guardians_of_the_Galaxy_Vol._2'), X('Peter Quill', 'Peter_Quill')]
    },
    {
      id: 'gamora', name: 'Gamora', alias: 'Gamora', team: 'Guardians',
      film: 'Guardians of the Galaxy and Infinity War',
      look: { bg: '#3C9D6E', fg: '#C23B6A', skin: '#5FA56E', hc: '#3A1A2A', back: ['hairLong'], front: ['long', 'gamoraMarks'], eyes: 'normal', ec: '#2A1A10' },
      // Thanos had her body enhanced, like Nebula's.
      stats: { str: 3.5, tou: 3.5, spd: 5, skl: 9, mnd: 5, sta: 7, heal: 2 },
      // metal 0.1: a cybernetic skeleton, but the page never says metal. Our estimate.
      gear: { mob: 1.1, metal: 0.1 },
      style: { range: 'close', kite: false },
      moves: [
        { n: 'Sword slash', k: 'phys', s: 'str', p: 2, r: 'close', t: 0.7, c: 5 },
        { n: 'Sword flurry', k: 'phys', s: 'str', p: 1, r: 'close', t: 0.5, c: 3 },
        { n: 'Pistol', k: 'energy', p: 2.5, r: 'far', t: 0.6, c: 2 },
        { n: 'Takedown kick', k: 'phys', s: 'str', p: 0.5, r: 'close', t: 0.6, c: 4, x: { stun: [0.25, 1] } }
      ],
      proof: [
        'Guardians of the Galaxy: beats Nebula at the Dark Aster; the page also has Nebula beating her twice.',
        'Infinity War: captured and sacrificed by Thanos.'
      ],
      src: [W('Gamora', 'Gamora'), W('Guardians of the Galaxy', 'Guardians_of_the_Galaxy_(film)'), X('Gamora', 'Gamora')]
    },
    {
      id: 'nebula', name: 'Nebula', alias: 'Nebula', team: 'Guardians',
      film: 'Guardians of the Galaxy Vol. 3, cybernetic body',
      look: { bg: '#3F7FD1', fg: '#A7B2C4', skin: '#4D74B8', hc: '#2B3F6E', front: ['nebulaPlate'], eyes: 'normal', ec: '#1A1A2A' },
      stats: { str: 4, tou: 4, spd: 4, skl: 8, mnd: 5, sta: 7, heal: 3 },
      // metal 0.4: the page names a cybernetic metal left arm; the rest of the body is cybernetic. Our estimate.
      gear: { mob: 1, metal: 0.4 },
      style: { range: 'close', kite: false },
      moves: [
        { n: 'Electroshock baton', k: 'energy', p: 4.5, r: 'close', t: 0.7, c: 5, x: { stun: [0.3, 1.5] } },
        { n: 'Blade stab', k: 'phys', s: 'str', p: 1.5, r: 'close', t: 0.7, c: 4 },
        { n: 'Pistol', k: 'energy', p: 4, r: 30, t: 0.6, c: 3 },
        { n: 'Cyber grapple', k: 'phys', s: 'str', p: 1, r: 'close', t: 0.9, c: 8, cd: 6, x: { bind: [0.4, 2] } }
      ],
      proof: [
        'Vol. 3: stabs Adam Warlock and drives him off (Wikipedia); the fandom page has Adam knocking her down.',
        'Endgame: kills her 2014 self. Infinity War: thrown into rocks by Thanos.',
        'The Gamora and Nebula results disagree between pages.'
      ],
      src: [W('Nebula (MCU)', 'Nebula_(Marvel_Cinematic_Universe)'), W('Guardians of the Galaxy Vol. 3', 'Guardians_of_the_Galaxy_Vol._3'), X('Nebula', 'Nebula')]
    },
    {
      id: 'rocket', name: 'Rocket', alias: 'Rocket Raccoon', team: 'Guardians',
      film: 'Guardians of the Galaxy Vol. 3, heavy weapons',
      look: { bg: '#9A7B5B', fg: '#F2E8D5', skin: '#8A6A4E', hc: '#3B2F27', back: ['raccoonEars'], front: ['raccoon'], eyes: 'normal', ec: '#3A2A1A', mouthDy: 6 },
      stats: { str: 1, tou: 1.5, spd: 4, skl: 6, mnd: 7, sta: 4, heal: 1 },
      // metal 0.2: a cybernetic skeleton, material not stated. Our estimate.
      gear: { dodge: 0.15, mob: 1.2, metal: 0.2 },
      style: { range: 'far', kite: true },
      moves: [
        { n: 'Big gun', k: 'energy', p: 5, r: 'far', t: 1, c: 8, acc: 0.3 },
        { n: 'Grenade', k: 'energy', p: 4.5, r: 25, t: 0.9, c: 8, cd: 5, acc: 1 },
        { n: 'Trap mine', k: 'phys', p: 1, r: 'mid', t: 0.8, c: 6, cd: 8, x: { bind: [0.6, 3] } },
        { n: 'Claw', k: 'phys', s: 'str', p: 1, r: 'close', t: 0.5, c: 2 }
      ],
      proof: [
        'Vol. 3: critically wounded by Adam and flatlines; the Guardians beat the High Evolutionary.',
        'Vol. 3: fights an Abilisk with a Gatling Blaster (the fandom page; Wikipedia says the Abilisks were befriended).'
      ],
      src: [W('Guardians of the Galaxy Vol. 3', 'Guardians_of_the_Galaxy_Vol._3'), W('Guardians of the Galaxy', 'Guardians_of_the_Galaxy_(film)'), X('Rocket', 'Rocket')]
    },

    // ================= Wakanda and Talokan =================
    {
      id: 'blackpanther', name: 'Black Panther', alias: 'T\'Challa', team: 'Wakanda and Talokan',
      film: 'Black Panther, vibranium nanotech suit',
      look: { bg: '#2B2D35', fg: '#9C6BFF', skin: '#24262E', back: ['catEars'], front: ['pantherTrim'], eyes: 'lens', lens: '#E9E6FF', edge: '#C9CED6', mouth: false },
      stats: { str: 4, tou: 3, spd: 6, skl: 7.5, mnd: 6, sta: 7, heal: 3 },
      // metal 0.2: vibranium suit and claws. Vibranium is not shown to be magnetic: our estimate.
      gear: { armor: { pool: 0.35, tou: 5 }, resist: { phys: 0.5 }, mob: 1.2, metal: 0.2 },
      style: { range: 'close', kite: false },
      moves: [
        { n: 'Claw strike', k: 'phys', s: 'str', p: 1, r: 'close', t: 0.6, c: 3 },
        { n: 'Vibranium slash', k: 'phys', s: 'str', p: 2, r: 'close', t: 0.8, c: 8, cd: 3 },
        { n: 'Kinetic pulse', k: 'energy', p: 5.5, r: 'mid', t: 1, c: 20, cd: 8, acc: 0.5, x: { stun: [0.3, 1] } },
        { n: 'Pounce', k: 'phys', s: 'str', p: 0.5, r: 15, t: 0.9, c: 5 }
      ],
      proof: [
        'Black Panther: beats M\'Baku; loses the first ritual fight to Killmonger, wins the mine rematch.',
        'Black Panther: comatose after the waterfall, healed by the herb.'
      ],
      src: [W('Black Panther (film)', 'Black_Panther_(film)'), W('Captain America: Civil War', 'Captain_America:_Civil_War'), X('T\'Challa', 'T%27Challa')]
    },
    {
      id: 'okoye', name: 'Okoye', alias: 'General of the Dora Milaje', team: 'Wakanda and Talokan',
      film: 'Black Panther: Wakanda Forever, Midnight Angel armour',
      look: { bg: '#8B2E2E', fg: '#D9B45B', skin: '#6B4630', hc: '#1A1410', front: ['okoyeTattoo'], eyes: 'normal', ec: '#2A1A10' },
      stats: { str: 2.5, tou: 2, spd: 4, skl: 9, mnd: 5, sta: 7, heal: 1 },
      // metal 0.2: a vibranium spear and armour weave, magnetic boots. Our estimate.
      gear: { armor: { pool: 0.35, tou: 4 }, mob: 1.4, metal: 0.2 },
      style: { range: 'close', kite: false },
      moves: [
        { n: 'Spear thrust', k: 'phys', s: 'str', p: 2.5, r: 'close', t: 0.5, c: 3 },
        { n: 'Spear throw', k: 'phys', p: 3.5, r: 25, t: 0.8, c: 5, cd: 2 },
        { n: 'Spear sweep', k: 'phys', s: 'str', p: 1, r: 'close', t: 0.8, c: 6, cd: 4, x: { stun: [0.25, 1] } }
      ],
      proof: [
        'Wakanda Forever: defeats Attuma in Midnight Angel armour, after Attuma and Namora beat her once on the Sea Leopard.',
        'Black Panther: Killmonger\'s burst of energy sends her away; she kills Corvus Glaive in Infinity War.',
        'The pages call her "especially skilled in the use of spears".'
      ],
      src: [W('Okoye', 'Okoye_(character)'), X('Okoye', 'Okoye')]
    },
    {
      id: 'shuri', name: 'Shuri', alias: 'Black Panther', team: 'Wakanda and Talokan',
      film: 'Black Panther: Wakanda Forever (2022), herb and Panther suit',
      look: { bg: '#1B2A41', fg: '#E2B93B', skin: '#1F2128', back: ['catEars'], front: ['pantherTrim', 'kimoyo'], eyes: 'lens', lens: '#F6E7B0', edge: '#E2B93B', mouth: false },
      // The same suit tools as T'Challa (the page shows no difference), with her sonic gauntlets instead of his kinetic pulse.
      // Tuning, round 3: her body is a normal one (tou 2.5, the suit does the rest), but she is faster and her gauntlets and
      // claws hit a little harder than T'Challa's. Dodge 0.1. Ladder place 6.4 to 6.2. Estimates.
      stats: { str: 4, tou: 2.5, spd: 6.5, skl: 6.5, mnd: 9, sta: 7, heal: 3 },
      // metal 0.2: vibranium suit, claws and gauntlets. Vibranium is not shown to be magnetic: our estimate.
      gear: { armor: { pool: 0.35, tou: 5 }, resist: { phys: 0.5 }, dodge: 0.1, mob: 1.2, metal: 0.2 },
      style: { range: 'close', kite: false },
      moves: [
        { n: 'Claw strike', k: 'phys', s: 'str', p: 1.5, r: 'close', t: 0.6, c: 3 },
        { n: 'Vibranium slash', k: 'phys', s: 'str', p: 2.5, r: 'close', t: 0.8, c: 8, cd: 3 },
        { n: 'Gauntlet sonic blast', k: 'energy', p: 6, r: 'mid', t: 1, c: 20, cd: 8, acc: 0.5, x: { stun: [0.3, 1] } },
        { n: 'Pounce', k: 'phys', s: 'str', p: 1, r: 15, t: 0.9, c: 5 }
      ],
      proof: [
        'Wakanda Forever: eats an artificial herb and beats M\'Baku at arm wrestling; the vibranium suit makes her invulnerable to ordinary damage.',
        'Wakanda Forever: Namor\'s vibranium spear impales her; she heals, then beats him with heat rays, the ship and her gauntlets, and he yields.',
        'The page says she was no match for Namor in plain combat and leaned heavily on her technology.'
      ],
      src: [X('Black Panther (Shuri)', 'Black_Panther'), W('Black Panther: Wakanda Forever', 'Black_Panther:_Wakanda_Forever')]
    },
    {
      id: 'namor', name: 'Namor', alias: 'K\'uk\'ulkan', team: 'Wakanda and Talokan',
      film: 'Black Panther: Wakanda Forever (2022), Tenoch Huerta',
      look: { bg: '#0E7490', fg: '#7DD3FC', skin: '#C99A6B', hc: '#14181F', back: ['pointEars'], front: ['short', 'waveMarks'], eyes: 'normal', ec: '#2C7A8C' },
      // His strength is tied to water; heat and dry land weaken him. The arena is neutral, so he fights at his usual level.
      // Tuning, round 3: the first numbers (str 7, power +0.5 higher) made him beat Iron Man, Ultron and Red Hulk every
      // time. Now str 6.5 and a little less power, with more fighting skill (skl 8.5: the pages show him beating M'Baku and the new
      // Black Panther before dry land and Shuri's technology stop him). Ladder place 7.0 to 7.3. Estimates.
      stats: { str: 6.5, tou: 6.5, spd: 5, skl: 8.5, mnd: 5, sta: 8, heal: 4 },
      gear: { dodge: 0.05, mob: 1.8 },
      style: { range: 'close', kite: false },
      moves: [
        { n: 'Winged dive', k: 'phys', s: 'str', p: 0.5, r: 20, t: 0.8, c: 6, cd: 3 },
        { n: 'Spear thrust', k: 'phys', s: 'str', p: 1, r: 'close', t: 0.6, c: 4 },
        { n: 'Spear throw', k: 'phys', p: 6, r: 25, t: 0.9, c: 10, cd: 4 },
        { n: 'Punch', k: 'phys', s: 'str', p: 0, r: 'close', t: 0.6, c: 3 }
      ],
      proof: [
        'Wakanda Forever: defeats M\'Baku and the new Black Panther at first, and retreats only because of Shuri\'s technology and dry land.',
        'Wakanda Forever: Shuri beats him in the desert with heat rays and a ship; he yields.',
        'The fandom page says his strength is directly proportional to the water around him.'
      ],
      src: [X('Namor', 'Namor'), X('Black Panther (Shuri)', 'Black_Panther'), W('Black Panther: Wakanda Forever', 'Black_Panther:_Wakanda_Forever')]
    },
    {
      id: 'killmonger', name: 'Killmonger', alias: 'Erik Stevens', team: 'Wakanda and Talokan',
      film: 'Black Panther, Panther suit and the herb',
      look: { bg: '#7A1F2B', fg: '#D4AF37', skin: '#6B4630', hc: '#1A1410', front: ['twists', 'goatee'], eyes: 'normal', ec: '#3A2416' },
      stats: { str: 4, tou: 3, spd: 6, skl: 7.5, mnd: 6, sta: 7, heal: 3 },
      // metal 0.2: the same vibranium suit and claws as T'Challa. Our estimate.
      gear: { armor: { pool: 0.35, tou: 5 }, resist: { phys: 0.5 }, mob: 1.2, metal: 0.2 },
      style: { range: 'close', kite: false },
      moves: [
        // Same suit and herb as T'Challa, so the same tools. Only the proof below separates them.
        { n: 'Claw strike', k: 'phys', s: 'str', p: 1, r: 'close', t: 0.6, c: 3 },
        { n: 'Vibranium slash', k: 'phys', s: 'str', p: 2, r: 'close', t: 0.8, c: 8, cd: 3 },
        { n: 'Kinetic pulse', k: 'energy', p: 5.5, r: 'mid', t: 1, c: 20, cd: 8, acc: 0.5, x: { stun: [0.3, 1] } },
        { n: 'Pounce', k: 'phys', s: 'str', p: 0.5, r: 15, t: 0.9, c: 5 }
      ],
      proof: [
        'Black Panther: wins the ritual combat against T\'Challa and throws him over a waterfall; loses the mine rematch.',
        'Black Panther: his burst of energy sends Okoye and the Dora Milaje away; he destroys Shuri\'s gauntlets.',
        'He wears a Panther suit and takes the herb, the same tools as T\'Challa, so both get the same moves.'
      ],
      src: [W('Erik Killmonger', 'Erik_Killmonger'), X('Killmonger', 'Killmonger')]
    },

    // ================= Thunderbolts =================
    {
      id: 'yelena', name: 'Yelena Belova', alias: 'Black Widow', team: 'Thunderbolts',
      film: 'Thunderbolts* (2025), Florence Pugh',
      look: { bg: '#5B6472', fg: '#C9D1DB', skin: '#F1C8A8', hc: '#E3C380', back: ['ponytail'], front: ['short'], eyes: 'normal', ec: '#6B8F7A' },
      // Trained in the same Red Room as Natasha, and the page has them fight to a standstill.
      // Round 5: she fought Natasha to a standstill but Natasha stays the stronger name, so a lighter frame (str 1.7, tou 2,
      // skl 8.3) and more dodge (0.2), with her bite and shots 1 stronger. Ladder place 4.0 to 4.2. Estimates.
      stats: { str: 1.7, tou: 2, spd: 3.5, skl: 8.3, mnd: 5, sta: 6, heal: 2 },
      gear: { dodge: 0.2, resist: { mind: 1 }, mob: 1.2 },
      style: { range: 'close', kite: false },
      moves: [
        { n: 'Widow\'s Bite', k: 'energy', p: 4, r: 'close', t: 0.6, c: 6, cd: 5, x: { stun: [0.6, 2] } },
        { n: 'Staff strike', k: 'phys', s: 'str', p: 1.5, r: 'close', t: 0.6, c: 3 },
        { n: 'Pistol shots', k: 'phys', p: 3.5, r: 25, t: 0.6, c: 2 },
        { n: 'Takedown', k: 'phys', s: 'str', p: 2, r: 'close', t: 0.9, c: 8, cd: 6, x: { bind: [0.4, 2] } }
      ],
      proof: [
        'Black Widow: fights Natasha to a standstill, and they call a truce when they cannot win.',
        'Thunderbolts*: Sentry slams her into the ceiling; she enters the Void with the team and helps Bob take control back.'
      ],
      src: [X('Yelena Belova (the Black Widow page)', 'Black_Widow'), W('Thunderbolts*', 'Thunderbolts*')]
    },
    {
      id: 'sentry', name: 'Sentry', alias: 'Bob Reynolds', team: 'Thunderbolts',
      film: 'Thunderbolts* (2025), Lewis Pullman',
      look: { bg: '#EAB308', fg: '#FDE68A', skin: '#F1D3B5', hc: '#EFE0A6', back: ['rays'], front: ['short'], eyes: 'glow', ec: '#B58A10', gc: '#FFF3B0' },
      // The fandom page puts his strength above the whole Avengers; the film shows him beating the Thunderbolts, no heavier fight.
      // Tuning, round 3: first numbers had him beating Captain Marvel, Hela and Thanos far more than the ladder allows.
      // A little less strength, toughness and power, a little more speed and aim. Ladder place 8.4 to 8.6. Estimates.
      stats: { str: 7.8, tou: 7.5, spd: 7, skl: 6.5, mnd: 5, sta: 8, heal: 7 },
      gear: { resist: { energy: 1 }, dodge: 0.1, mob: 2 },
      style: { range: 'mid', kite: false },
      moves: [
        { n: 'Golden punch', k: 'phys', s: 'str', p: 0, r: 'close', t: 0.7, c: 4 },
        { n: 'Heat blast', k: 'energy', p: 8.1, r: 'far', t: 1.2, c: 16, cd: 3 },
        { n: 'Telekinetic hurl', k: 'phys', p: 7.5, r: 25, t: 1, c: 14, cd: 5 },
        { n: 'Force field', k: 'self', t: 0.8, c: 15, cd: 12, x: { shield: [0.5, 8] } }
      ],
      proof: [
        'Thunderbolts*: beats the team at the Watchtower; bends U.S. Agent\'s shield and tosses him aside, and tears off the Winter Soldier\'s arm.',
        'Thunderbolts*: the Void turns people into shadows; Bob takes control back after the team hugs him.',
        'The page says he is impervious to high-caliber gunfire and heals in seconds.'
      ],
      src: [X('Sentry', 'Sentry'), W('Thunderbolts*', 'Thunderbolts*')]
    },
    {
      id: 'usagent', name: 'U.S. Agent', alias: 'John Walker', team: 'Thunderbolts',
      film: 'The Falcon and the Winter Soldier and Thunderbolts*, Wyatt Russell',
      look: { bg: '#18181B', fg: '#EAB308', skin: '#E8BB92', hc: '#2B2118', front: ['short', 'stubble', 'starBand'], eyes: 'normal', ec: '#4A6A8A' },
      // Round 5: a little less toughness and speed (tou 3.3, spd 3), more dodge (0.15) and a harder shield throw. Estimates.
      stats: { str: 4.3, tou: 3.3, spd: 3, skl: 7, mnd: 4, sta: 7, heal: 3 },
      // metal 0.2: a shield. Our estimate.
      gear: { block: { p: 0.5, cut: 2.5 }, dodge: 0.15, mob: 1.1, metal: 0.2 },
      style: { range: 'close', kite: false },
      moves: [
        { n: 'Shield throw', k: 'phys', p: 5, r: 20, t: 0.9, c: 5, acc: 0.3 },
        { n: 'Shield bash', k: 'phys', s: 'str', p: 1.5, r: 'close', t: 0.7, c: 3 },
        { n: 'Super-soldier punch', k: 'phys', s: 'str', p: 1, r: 'close', t: 0.6, c: 3 }
      ],
      proof: [
        'Falcon and the Winter Soldier: loses to Karli Morgenthau\'s strength; Sam and Bucky together break his arm and take the shield.',
        'Thunderbolts*: Sentry catches and bends his shield and tosses him aside.',
        'The page says he can move a truck with civilians in it and fold a metal pipe.'
      ],
      src: [X('U.S. Agent', 'U.S._Agent'), W('Thunderbolts*', 'Thunderbolts*')]
    },

    // ================= Villains =================
    {
      id: 'thanos', name: 'Thanos', alias: 'The Mad Titan', team: 'Villains',
      film: 'Infinity War and Endgame, without stones unless given',
      look: { bg: '#7C4DB0', fg: '#E0B13C', skin: '#8E6BB8', hc: '#4A2F6E', front: ['ridges'], eyes: 'normal', ec: '#3A6FB0' },
      // A giant: long strides and leaps close the gap fast. An iron will: hard to take over.
      // Realism pass: skl 8 to 7.5, ladder place 9.2 to 9.0. A stone-less Thanos is still a fighter who beats Hulk (the writers
      // say he held a stone but was not using it), Stark, Rogers and Thor, but Captain Marvel and Wanda are above him. The
      // 2018 Thanos that Thor beheads was already wounded by Stormbreaker and had used up the stones, so he is not this baseline.
      stats: { str: 8, tou: 8, spd: 4, skl: 7.5, mnd: 8, sta: 9, heal: 3 },
      // metal 0.2: the sword and gauntlet are Uru metal. Our estimate.
      // resist.mind 2 (was 3): Mantis held him in a trance until a blow broke it, and the page shows no resisting.
      // 1 would be closer to the page, but then Wanda's hex and Strange's loop pass F7 and S7 only by luck (92% against a 90%
      // limit), so 2 is the lowest value that keeps those two film checks inside their bands.
      gear: { resist: { mind: 2 }, mob: 1.4, metal: 0.2 },
      style: { range: 'close', kite: false },
      moves: [
        { n: 'Double-sided sword', k: 'phys', s: 'str', p: 1, r: 'close', t: 0.8, c: 6 },
        { n: 'Punch', k: 'phys', s: 'str', p: 0, r: 'close', t: 0.6, c: 3 },
        { n: 'Grapple slam', k: 'phys', s: 'str', p: 1, r: 'close', t: 1.2, c: 15, cd: 8, x: { stun: [0.35, 1.5] } }
      ],
      proof: [
        'Infinity War: defeats Hulk, incapacitates Thor, kills Loki; Thor\'s axe wounds him but he still snaps.',
        'Endgame: the 2014 Thanos defeats Stark and Thor; Wanda nearly kills him; Stark\'s snap kills him.',
        'Endgame: with no stones, Captain Marvel and Banner in the Hulkbuster put him in a headlock; with the Power Stone he overpowers her.'
      ],
      src: [W('Thanos (MCU)', 'Thanos_(Marvel_Cinematic_Universe)'), W('Infinity Stones', 'Infinity_Stones'), X('Thanos', 'Thanos')]
    },
    {
      id: 'loki', name: 'Loki', alias: 'Loki Laufeyson', team: 'Villains',
      film: 'The Avengers, with the Scepter',
      look: { bg: '#1B8A5A', fg: '#D4AF37', skin: '#EFD3BC', hc: '#151515', back: ['hairLong', 'horns'], front: ['long', 'lokiBand'], eyes: 'normal', ec: '#3E8A6A' },
      stats: { str: 4, tou: 4, spd: 4, skl: 6, mnd: 8, sta: 5, heal: 2 },
      gear: { mob: 1 },
      style: { range: 'mid', kite: true },
      moves: [
        { n: 'Illusion decoys', k: 'magic', nd: true, r: 'mid', t: 0.8, c: 8, cd: 8, x: { slow: [0.7, 4, 0.55] } },
        { n: 'Throwing daggers', k: 'phys', p: 3, r: 20, t: 0.5, c: 2 },
        { n: 'Scepter blast', k: 'energy', p: 6, r: 'far', t: 0.9, c: 10 },
        { n: 'Scepter control', k: 'mind', nd: true, r: 'mid', t: 1, c: 15, cd: 14, x: { ctrl: [0.5, 3] } }
      ],
      proof: [
        'The Avengers: Hulk beats him into submission; the Scepter controls minds.',
        'The Avengers: he wins the brawl with Captain America in Germany, then surrenders when Iron Man arrives; Thor beats him into submission.',
        'Thor: The Dark World: kills Kurse by trickery. Infinity War: Thanos kills him.'
      ],
      src: [W('Loki (MCU)', 'Loki_(MCU)'), X('Loki', 'Loki')]
    },
    {
      id: 'ultron', name: 'Ultron', alias: 'Ultron', team: 'Villains',
      film: 'Avengers: Age of Ultron, final body',
      look: { bg: '#6B7A8F', fg: '#E04B4B', skin: '#A9B3C2', front: ['ultronFace'], eyes: 'slit', ec: '#FF5A4A', mouth: false },
      stats: { str: 6, tou: 6, spd: 4, skl: 6, mnd: 8, sta: 9, heal: 3 },
      // metal 0.7: a body armoured in vibranium, a robot inside. Vibranium is not shown to be magnetic: our estimate.
      gear: { mob: 1.6, metal: 0.7 },
      style: { range: 'mid', kite: false },
      moves: [
        { n: 'Repulsor beam', k: 'energy', p: 6, r: 'far', t: 0.9, c: 6 },
        { n: 'Vibranium fist', k: 'phys', s: 'str', p: 0.5, r: 'close', t: 0.8, c: 4 },
        { n: 'Chitauri cannon', k: 'energy', p: 7, r: 'far', t: 1.5, c: 20, cd: 7 }
      ],
      proof: [
        'Age of Ultron: lifts a large part of Novi Grad with a machine; Vision destroys the last body; Wanda pulls out the heart of the main body.',
        'The page says the final body is vibranium-armoured, strong enough to overpower Thor and Vision, but its armour melted under the Mind Stone, repulsors and Mjolnir together.',
        'The moves are estimates; the pages name no attacks.'
      ],
      src: [W('Ultron (MCU draft)', 'Draft:Ultron_(Marvel_Cinematic_Universe)'), X('Ultron', 'Ultron'), W('Avengers: Age of Ultron', 'Avengers:_Age_of_Ultron')]
    },
    {
      id: 'hela', name: 'Hela', alias: 'Goddess of Death', team: 'Villains',
      film: 'Thor: Ragnarok',
      look: { bg: '#1E3A2F', fg: '#6EE7B7', skin: '#E6D3C6', hc: '#151515', back: ['antlers'], front: ['helaHood', 'smudge'], eyes: 'normal', ec: '#2E8A5E' },
      stats: { str: 8, tou: 7.5, spd: 4.5, skl: 9, mnd: 6, sta: 9, heal: 3 },
      // No resist.mind (was 2, an unverified guess): the pages show no mind control on Hela in either direction.
      gear: { mob: 1.3 },
      style: { range: 'mid', kite: false },
      moves: [
        { n: 'Necrosword volley', k: 'phys', p: 7.5, r: 25, t: 0.8, c: 8, acc: 0.8 },
        { n: 'Blade slash', k: 'phys', s: 'str', p: 0.5, r: 'close', t: 0.6, c: 4 },
        { n: 'Crushing grip', k: 'phys', s: 'str', p: 1, r: 'close', t: 1, c: 15, cd: 6, x: { stun: [0.3, 1.5] } }
      ],
      proof: [
        'Ragnarok: destroys Mjolnir in her hand, overpowers Thor on the Bifrost, in the palace and on the Rainbow Bridge, and takes his eye.',
        'Ragnarok: overpowers the Asgardian army, kills the Warriors Three and Skurge, throws Valkyrie aside; Surtur\'s sword impales her.',
        'The page says she draws her strength from Asgard and heals quickly from wounds.'
      ],
      src: [X('Hela', 'Hela'), W('Thor: Ragnarok', 'Thor:_Ragnarok')]
    },
    {
      id: 'redhulk', name: 'Red Hulk', alias: 'Thaddeus Ross', team: 'Villains',
      film: 'Captain America: Brave New World (2025), Harrison Ford',
      look: { bg: '#B91C1C', fg: '#7F1D1D', skin: '#C0392B', hc: '#2B1A14', brow: '#5B1111', front: ['spiky', 'heavyBrow', 'mustache'], eyes: 'normal', ec: '#F2C14E' },
      // Round 6: a little less toughness and power (the page says vibranium pierces his skin), a bit more strength,
      // speed and aim so he no longer beats Ultron 89% of the time. Ladder place 7.0 to 7.3. Estimates.
      stats: { str: 7.8, tou: 6.3, spd: 4.5, skl: 5.5, mnd: 3, sta: 8, heal: 5 },
      gear: { dodge: 0.05, mob: 1.6 },
      style: { range: 'close', kite: false },
      moves: [
        { n: 'Smash', k: 'phys', s: 'str', p: 0, r: 'close', t: 0.9, c: 5 },
        { n: 'Heat strike', k: 'energy', p: 6.3, r: 'close', t: 1, c: 10, cd: 4 },
        { n: 'Vehicle throw', k: 'phys', p: 6, r: 25, t: 1.2, c: 15, cd: 6 },
        { n: 'Grab and crush', k: 'phys', s: 'str', p: 1, r: 'close', t: 1.2, c: 20, cd: 8, x: { stun: [0.3, 2] } }
      ],
      proof: [
        'Brave New World: throws cars and a helicopter; gunfire and drone lasers do little to him.',
        'Brave New World: grabs Captain America by the head and starts to crush his helmet, and tears off a wing; Sam\'s vibranium blades pierce him, and Sam talks him back to Ross.',
        'The page says his skin can be pierced by vibranium weapons.'
      ],
      src: [X('Red Hulk', 'Red_Hulk'), X('Sam Wilson (the Captain America page)', 'Captain_America'), W('Captain America: Brave New World', 'Captain_America:_Brave_New_World')]
    },
    {
      id: 'silversurfer', name: 'Silver Surfer', alias: 'Shalla-Bal', team: 'Villains',
      film: 'The Fantastic Four: First Steps (2025), Julia Garner',
      look: { bg: '#94A3B8', fg: '#E2E8F0', skin: '#C9D1DB', front: ['chromeSheen'], eyes: 'slit', ec: '#7DD3FC', mouth: false },
      // Herald of Galactus: a fraction of the Power Cosmic. Fast past light speed; a force field and a neutron star still held her.
      // Tuning, round 3: first numbers made her beat Thor, Hela and Thanos too often (she is "a fraction" of the Power Cosmic,
      // and a neutron star trapped her). Slightly lower toughness and power, more dodge (too fast to track, phases through
      // solid things). Ladder place 8.4 to 8.2. Estimates.
      stats: { str: 6, tou: 6.8, spd: 7.5, skl: 5.5, mnd: 7, sta: 9, heal: 4 },
      // metal 0.1: the fandom page says a chrome-like coating, Wikipedia says a "space polymer". Our estimate.
      gear: { resist: { energy: 1 }, dodge: 0.3, mob: 2.5, metal: 0.1 },
      style: { range: 'mid', kite: true },
      moves: [
        { n: 'Cosmic blast', k: 'energy', p: 8, r: 'far', t: 0.9, c: 14 },
        { n: 'Board ram', k: 'phys', p: 6.5, r: 30, t: 0.9, c: 10, cd: 4 },
        { n: 'Phasing grab', k: 'phys', s: 'str', p: 1, r: 'close', t: 0.8, c: 8 },
        { n: 'Power Cosmic surge', k: 'energy', p: 8.8, r: 'far', t: 1.6, c: 30, cd: 10 }
      ],
      proof: [
        'First Steps: tosses Johnny off her board and throws him and Ben Grimm into a wall; Sue throws her into lava and she is unharmed.',
        'First Steps: a neutron star traps her; at the end she pushes Galactus into the portal (Wikipedia).',
        'The page says she is too fast to track and can phase through solid things.'
      ],
      src: [X('Silver Surfer', 'Silver_Surfer'), W('The Fantastic Four: First Steps', 'The_Fantastic_Four:_First_Steps')]
    }
  ];

  A.ROSTER = R;
  A.byId = {};
  R.forEach(function (f) { A.byId[f.id] = f; });
})();
