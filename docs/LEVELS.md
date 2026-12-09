# Levels guide

Every fighter has seven levels from 1 to 10: Strength, Toughness, Speed, Skill, Mind, Stamina and Healing.
Strength, Toughness and the power of an attack share one scale, so they can be compared.
**All levels are estimates.** They are placed so that the results the research confirmed come out right (see the anchors below).

## The scale for strength, toughness and attack power

A hit at the same level as the target's toughness removes about 2% of full health.
Each level above that is four times more: one level above removes 8%, two levels above 32%.
No single hit removes more than half of full health.
Below the target's toughness a hit shrinks the same way, and from two levels below it fades fast
(twelve times less for every further level). That is why a pistol does nothing to Hulk.

| Level | Plain meaning | Fighters placed here |
|---|---|---|
| 1 to 2 | Ordinary or trained human | Hawkeye, Rocket, Black Widow, Okoye, Sam Wilson, Star-Lord, Yelena Belova. Tony Stark, Doctor Strange and Wanda without their suits or magic. Professor X and Jean Grey have weak bodies (strength 1 to 1.5). Their power is in the mind. |
| 3 to 4 | Super-soldier, enhanced or armoured | Captain America, Winter Soldier, Gamora, Shang-Chi, Ant-Man, Black Panther, Killmonger, Nebula, Loki, Wolverine, Deadpool, Cyclops, Storm, Nightcrawler, Gambit, Mystique, Beast, Shuri, Mister Fantastic, Invisible Woman, Human Torch, U.S. Agent |
| 5 to 6 | Superhuman or machine | Spider-Man (strength 5.8), Ultron, Iron Man's suit (5.5), Vision's strength, Silver Surfer's strength, Magneto's toughness |
| 7 to 8 | Hulk or Thor class | Thor, Hulk, Hela, Namor, The Thing, Red Hulk, Sentry, Vision's toughness |
| 8 | Thanos class | Thanos, Captain Marvel |
| 8.5 and up | The biggest spells and the stones | Scarlet Witch's chaos bolt and Thor's lightning (8.5), Strange's Darkhold spell (8.6), Jean Grey's mind blasts (8.5), Magneto's metal storm (8.5) and bridge-ripping surge (9.6). The Power Stone adds 2.5 to every attack. |

The 20 fighters added for Avengers: Doomsday follow the same scale. Their levels are estimates fitted to the same kind of results
(see `docs/SOURCES.md`). Where the fitting moved a number away from a first reading of the pages, `js/data/roster.js` has a note beside it.

Armour and shields have their own toughness and a pool that breaks. Iron Man's nanotech suit has toughness 5.5,
a pool as big as his full health, and repairs a little every second. After the pool is gone, the body's own toughness counts.
Spell shields (Strange's Shields of the Seraphim, for example) are a separate layer that lasts 6 seconds.

**Form on the day.** In every fight, each fighter's attack level and aim move a little up or down (about half a level).
So the stronger fighter does not win every single fight. The many fights behind one result average this out.

## Other levels

- **Speed**: every level means 15% more actions. Speed 5 acts about 1.75 times as often as speed 1. Speed also sets how far a fighter moves.
  Every move takes 1.6 times its listed seconds, so fights last long enough for skill to matter.
- **Skill**: every level of difference changes the chance to hit.
- **Mind**: used for mind control and the Time loop, and for resisting them. Each level of difference moves the chance by 10 points.
- **Stamina**: how fast energy comes back. Strong moves cost energy, and a tired fighter is slower and hits softer.
- **Healing**: share of full health that returns each second: level 4 is 0.4%, level 7 is 3%, level 8 is 5%, level 9 is 8%, level 10 is 15%.
  Fast healers (level 8 and up) cannot lose more than 35% of full health to one hit.

## Anchors: results the research confirmed (these decide the order)

Each line is a result a helper read on a page named in `docs/SOURCES.md`.

- Thanos beats Hulk (Infinity War), so Thanos is clearly above Hulk. He holds two stones in that fight, but the writers say he is not using them.
- Hulk beats Loki (The Avengers) and beats the Abomination (The Incredible Hulk).
- Thor wounds Thanos with Stormbreaker while Thanos holds all six stones (Infinity War). So Stormbreaker hits hard enough to hurt Thanos. How hard is our own reading.
- In Endgame Thor beheads the 2018 Thanos, who was already wounded and had used up the stones. That is not a fair stone-free fight, so Thanos is not placed from it. A stone-free Thanos is placed from the 2014 one, who beats Stark, Rogers and Thor with his sword.
- Wanda nearly kills Thanos (Endgame), so her chaos magic is about Thanos's toughness.
- Thanos overpowers Captain Marvel and seizes the gauntlet (Endgame), but with no stones she and Banner put him in a headlock. So without stones they are close, with Captain Marvel a little ahead. With the Power Stone Thanos is far ahead.
- Vision lifts Mjolnir and destroys Ultron (Age of Ultron). He also kills Corvus Glaive (Infinity War).
- Black Panther and Killmonger win one fight each (Black Panther). They wear the same suit, so they have the same tools.
- Wolverine and Deadpool knock each other out and nobody wins (Deadpool & Wolverine).
- Captain America proves worthy to wield Mjolnir (Endgame).
- Natasha survives falls and a shot through the shoulder. Hawkeye is the one Avenger Wanda's powers do not touch in Johannesburg.
- The Hulkbuster armour is needed to stop Hulk (Age of Ultron).

The 20 new fighters come with their own anchors, listed as "proof" lines in `js/data/roster.js`. A few examples:

- Magneto pins Wolverine by his adamantium skeleton, and the films need two heroes to stop him (X-Men: The Last Stand).
- Professor X holds Sabretooth and Toad with his mind, but Magneto's helmet blocks his telepathy (X-Men).
- Jean Grey takes over the Hulk until Spider-Man calms him (Spider-Man: Brand New Day).
- Red Hulk crushes Sam Wilson's helmet and tears off a wing (Captain America: Brave New World).

Between these anchors, `tests/expect.js` keeps a written power order for all 48 fighters. It is our judgement, built on the
results above, and every pair of fighters is checked against it (see `docs/SOURCES.md`).

## The Infinity Stones

The films show the stones as the strongest things there are: one stone lets Ronan threaten a planet and lets Thanos beat
the Guardians alone. So one stone lifts anyone by several levels. Every stone also adds 0.8 to its holder's toughness.

| Stone | What it gives |
|---|---|
| Space | Much harder to hit, moves 1.5 times as far, a portal step, and a Tesseract blast (power 9) |
| Mind | Strong resistance to mind control, better aim, mind control, and a mind blast (power 8.5) |
| Reality | Cancels half of the damage coming in, a little harder to hit, and a Reality warp (power 9.5) that traps the enemy for a moment |
| Power | +2.5 to every attack, +2 toughness, and a Power blast (power 10.5) |
| Time | Acts 1.7 times as often, can rewind a bad moment, and a Time loop that freezes the enemy |
| Soul (our estimate) | A little harder to hit, better aim, some mind resistance, and a Soul drain (power 9.5) that heals the holder |

Numbers are for a master. Everyone else gets 85% of each effect (see Mastery below).

## Rules that are our own choices

These are not shown on screen. They are choices made to keep the game fair and understandable.

- **Mastery**: people the films show using a stone with skill get its full effect. These are Strange with Time, Vision, Wanda and Loki with Mind, Captain Marvel and Loki with Space, and Thanos with all of them. Everyone else gets 85%, because the films show beginners doing great damage with them too (Ronan, Loki, Red Skull, Stark).
- **One holder per stone**: the films show one of each.
- **Mind control and the Time loop**: a fighter who spends 10 seconds of one fight under control or caught in a loop loses that fight. Strange held Dormammu in a loop until he gave up.
- **Bound fighters** (webs, magic bands, Reality traps) act at half speed until they break free.
- **Mind stun**: a stun or bind that comes from a mind move (Professor X's Mental freeze) is resisted like mind control. A high Mind and mind resistance make it fail more often. Stuns from fists, spells or tech are not affected.
- **Magnets and `metal`**: every fighter has a `metal` number from 0 to 1. It says how much of the body or kit a magnet can grip. Wolverine's skeleton is 0.8 and Iron Man's suit is 0.8. A move that carries `magnet [power bonus, bind chance]` hits harder by the bonus times the target's `metal`. It can also grip the target for 2.5 seconds with the bind chance times `metal`. Magneto is the only fighter with these moves. Fighters with `metal` 0 are not affected.
- **Helmets**: mind resistance of 10 or more is a helmet. Control, loops and mental stuns then have no chance at all. Only Magneto has one. Everyone else has a smaller number, so strong minds can still get through (Vision, Jean Grey, Thanos).
- **The Snap needs all six stones.** It takes 1.2 seconds, because Stark snapped as soon as the gauntlet formed. The enemy gets one try to stop it by grabbing the arm. That try works better when the enemy is strong and close. A hit does not stop the Snap, because Thor's axe did not in Infinity War. Being stunned, controlled or looped does.
- **The Snap's backlash** goes through the body like a level 7.5 hit. Only the body's own toughness and energy resistance count, not suits or stones. Thanos, Hulk and Captain Marvel survive. A normal human, like Tony Stark, does not.
- **Soul Stone**: never used in a fight on screen, so its effect is marked as our estimate.
- Fights start 20 metres apart, at full power, with no helpers and no preparation.
