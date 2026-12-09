# Sources and what could not be read

Research was done by helpers that read the web, then every report was read before use.
Version used for every fighter: the strongest form shown in the Marvel Cinematic Universe films.

## What the helpers could open

**Round 1 (28 fighters): Wikipedia only.** These pages were read (the fighter pages list their own sources in the page too):

- Tony Stark (MCU), Iron Man armor, Steve Rogers (MCU), Captain America's shield, Thor (MCU), Hulk (MCU)
- Natasha Romanoff (MCU), Black Widow (2021 film), Clint Barton (MCU), Peter Parker (MCU), Black Panther (film), Captain America: Civil War
- Stephen Strange (MCU), Doctor Strange in the Multiverse of Madness, Scarlet Witch (MCU), Wanda Maximoff, Vision (MCU), Carol Danvers (MCU), Captain Marvel (film)
- Ant-Man (film), Ant-Man and the Wasp: Quantumania, The Falcon and the Winter Soldier, Captain America: The Winter Soldier, Shang-Chi and the Legend of the Ten Rings, Shang-Chi
- Star-Lord, Guardians of the Galaxy, Guardians of the Galaxy Vol. 2 and Vol. 3, Gamora, Nebula (MCU), Avengers: Infinity War, Avengers: Endgame
- Logan (film character), Wade Wilson (film character), Thanos (MCU), Loki (MCU), Infinity Stones
- Ultron (MCU draft page), Erik Killmonger, Okoye (character)

**Round 2 (20 new fighters, and a second look at the first 28): the two film wikis on Fandom.**
`marvelcinematicuniverse.fandom.com` (the MCU wiki) and `xmenmovies.fandom.com` (the wiki of the X-Men films, 2000 to 2019).
Each fighter has its own page in `src` in `js/data/roster.js`. Wikipedia pages for the new films (Thunderbolts*,
The Fantastic Four: First Steps, Captain America: Brave New World, Spider-Man: Brand New Day, X2, X-Men: The Last Stand) were read as summaries.

How a page was read, so that nothing was made up:

1. A helper opened one wiki page and the page text was saved as plain text.
2. A second helper read only that saved text and wrote a report. Every fact in the report carries a quote.
3. A small script checked each quote against the saved text. A quote that is not in the text counts as not found.
   All 48 reports passed this check in the end. Helpers often changed the words inside a quote, and the script caught that every time.
4. Lines marked as summaries come from Wikipedia and are not checked by the script.

Because of step 3, the "proof" lines in `js/data/roster.js` say only what a page says. The levels built on them are still estimates.

## What was blocked

- Round 1: `marvelcinematicuniverse.fandom.com` answered **HTTP 402** for the pages tried then (Hulk, Mjolnir, Captain America's shield, Doctor Strange, Wolverine, Thanos, Hela, Infinity Gauntlet, and more). Round 2 reached it through a different route, so those pages are now read.
- `marvel.com` "on-screen" character pages answered **HTTP 403**.
- `wikiwand.com` (Hela) answered **403**. `hero.fandom.com` answered **402**.

The helpers were not allowed to open a browser, and this project does not drive your browser without your yes.

## What that means for the numbers

- The pages give results of fights and plot, not strength or speed figures. **Every level is an estimate** (shown grey and italic on the page).
- Many move names are estimates too. Examples that came only from search snippets and were not opened: Iron Man's "unibeam", Hawkeye's trick arrows, Black Panther's kinetic pulse, Ultron's Chitauri cannon. Professor X's "Psychic strike" is also our guess (X2 only says he gets "close to hurting" the mutants).
- **Hela is verified now.** Her page was read in round 2. The films do not show Thor beating her. Surtur does it.
- The `metal` numbers (how much a magnet can grip) are estimates. The pages only name Wolverine's adamantium skeleton, Ultron's and Vision's vibranium bodies, and Nebula's metal arm. The rest are small guesses, and vibranium is not shown to be magnetic.
- Some pages disagree. Gamora against Nebula: the 2014 plot says Gamora won at the Dark Aster, the Nebula page says Nebula won in Vol. 2. Hawkeye on Vormir: the two pages tell it differently. Neither is used as a check.
- Spider-Man stays the No Way Home version, because check F14 is about it. Brand New Day shows him stronger. This is noted here and not used.
- Winter Soldier: the vibranium arm came after Civil War, so the Civil War fighter has the Hydra metal arm (still metal for magnets). The entry was corrected.
- Sam Wilson replaces Falcon as Captain America (Brave New World). His wingsuit and shield are vibranium, and the fight levels were set from that film.
- The Soul Stone is never used in a fight on screen, so it stays small and is marked as an estimate.

## How the tuning is checked (tests/expect.js)

There are three kinds of checks. `npm test` runs them all, and `npm run calibrate` prints every number.

1. **Film checks (F1 to F26).** Only fights where the versions match and a helper read the result.
   Where the film names no winner, the check only says "neither side dominates". F18 to F26 are new. They cover
   Magneto against Professor X (F18) and Wolverine (F19), the Silver Surfer against Human Torch (F20) and Invisible Woman (F21),
   Sentry against U.S. Agent (F22), Yelena against Natasha (F23), Shuri against Namor (F24), Jean Grey against Hulk (F25)
   and Red Hulk against Sam Wilson (F26). F21, F24, F25 and F26 are marked "soft" because the films show no clean winner.
2. **Stone checks (S1 to S13).** What the films show the stones doing, for example Thanos with the Reality Stone
   beating the Guardians, Stark dying from his Snap and Hulk surviving his. Two are our own targets, not film facts:
   one stone must close 40% of the gap to a perfect record (Soul 20%), and Black Widow with any two stones must beat
   75% of the roster.
3. **The power ladder.** Our written order for all 48 fighters without stones. Every one of the 1,128 pairs is checked:
   the bigger the gap in the order, the more clearly the higher fighter must win. A gap of 0.4 to 0.8 is also capped at 98%.
4. **Counters (cap 15).** A pair that skips the ladder band and gets its own check. There are two:
   - C1, Professor X against Storm. In X2 Storm is the one who is not caught by the illusion that holds Xavier,
     so he does not beat her as clearly as the gap in the ladder says (35 to 80%, he gets about 57%).
   - C2, Vision against Professor X. This one is our own reasoning, not a page. Xavier's body is frail and his holds need ten seconds
     in a row, so Vision flies in and ends it first (85% or more, he gets about 100%). Without this counter the new cap would reject it.

Results now: 19 of 22 film checks (4 more are blind, see below), 12 of 13 stone checks, 2 of 2 counter checks, and 1,126 of 1,126 ladder pairs.
With the blind checks the film total is 23 of 26. The misses are the four "known misses" below.

**Blind checks.** Round 1 wrote four checks before tuning and did not look at them while tuning (F11, F14, S8, S13).
They were run once. One mistake in the order: that run should have come last, but some shared rules changed
after it (6-second spell shields and half-speed binding while working on F14, and a final fix for S7, Strange
with the Time Stone). F11, S8 and S13 passed that run and still pass. F14 missed.
Round 2 wrote four more (F18, F20, F22, F23) and ran them once at the end with `node tests/calibrate.js --blind`.
All four passed. They were not looked at during tuning, and the shared rules did not change after that run.

**Known misses.** Each stays a visible miss (a "todo" in `npm test`) instead of a bent target.

- **F14, Spider-Man against Doctor Strange.** In No Way Home, Peter traps Strange in the Mirror Dimension,
  so Spider-Man should have a real chance (10 to 45%). He gets about 4%. Two shared rule changes lifted him from 0%
  (spell shields last 6 seconds, bound fighters act at half speed), but no more than that. Our Strange carries the
  Darkhold, which is stronger than the Strange Peter tricked.
- **F24, Shuri against Namor.** Shuri wins on the page only with a ship, heat rays and dry land. The arena has none of these,
  and in plain combat the pages say she was no match. The ladder (Namor 7.6, Shuri 6.2) asks Namor for 85% or more,
  so this soft check cannot hold at the same time. Shuri gets 0%.
- **F26, Red Hulk against Sam Wilson.** Sam ends that fight by talking Ross down, and a fight calculation has no talking.
  A 5.0 fighter against a 7.3 one needs 85% or more on the ladder, so Red Hulk gets about 100%, above this soft check's 95% cap.
- **S11, one stone closes 40% of the gap.** With 48 fighters, Magneto's helmet, Professor X and Jean Grey shut out the control and loop
  that the Mind and Time stones bring. Hawkeye with either stone ends 1.5 to 3 points short (about 40% and 39% against a 41.8% limit).
  The stones were not changed. Raising the stone aura to 0.9 closed nothing and broke S7, so it was put back to 0.8.

**Targets that were changed, and why:**

- F15, Iron Man against Hulk, was loosened once from "15 to 45%" to "5 to 45%". That film win used a special
  anti-Hulk armour, and our Iron Man wears the Mark 85, which is not that suit.
- The ladder bands were changed once. The old ones asked a gap of 0.1 to be a coin flip and let a gap of 0.6 be
  100%, which no film supports. Now: a gap of 1.5 or more needs 85%, 0.8 or more needs 62%, 0.4 or more needs 45%,
  and smaller gaps only need to stay between 15 and 85%.
- Round 2: Falcon became Sam Wilson at 5.0 (he was 4.5). The picks list gave a first guess for each new fighter, and the research and
  the tuning moved them. The old 28 kept their numbers. Where a note in `js/data/roster.js` gives a reason, it is repeated here:

| Fighter | Ladder | Why |
|---|---|---|
| Sentry | 8.9 | One page puts his strength above the whole Avengers, but the film only shows him beating the Thunderbolts. First numbers beat Captain Marvel, Hela and Thanos too often, so his strength, toughness and power were lowered and his place moved from 8.4 to 8.6. The realism pass moved it to 8.9 (see below). |
| Silver Surfer | 8.2 | "A fraction" of the Power Cosmic. A force field and a neutron star still held her. Moved from 8.4 to 8.2. |
| Magneto | 8.0 | The pages show feats like carrying the Golden Gate Bridge, but every film fight he has ends with two heroes stopping him. Moved from 8.2 to 8.0. |
| Invisible Woman | 7.7 | Her force field is her armour and regrows. It holds back the Silver Surfer in the page. Moved from 7.4 to 7.7. |
| Jean Grey | 7.5 | Takes over the Hulk (Brand New Day), but she is still learning her powers. Moved from 7.6 to 7.5. |
| Namor | 7.6 | Beats M'Baku and the new Black Panther until dry land and Shuri's technology stop him. Moved from 7.0 to 7.3 while tuning and to 7.6 in the realism pass (see below). |
| Red Hulk | 7.3 | Crushes Sam Wilson's helmet, but the page says vibranium pierces his skin. Moved from 7.0 to 7.3. |
| Professor X | 7.0 | The strongest mind in the films, in a frail body. First numbers had every fighter who reached him win in about 6 seconds, so his holds were made longer. |
| Shuri | 6.2 | The same suit tools as T'Challa, but a normal body. Moved from 6.4 to 6.2. |
| The Thing | 6.8 | Survives a throw above the atmosphere (First Steps), but is slow (speed 2.5) and only stopped by the Android and Galactus's mind. Moved from 6.6 to 6.8 in the realism pass (see below). |
| Cyclops | 5.9 | He takes a wall of hits at Liberty Island. Moved from 5.6 to 5.9. |
| Storm | 5.7 | Walks through gunfire and holds her footing in her own storm. Moved from 6.0 to 5.7. |
| Human Torch | 5.7 | Fast and hard to hit, but a robot beat him with fire extinguishers and Galactus was not slowed. Moved from 5.6 to 5.7. |
| Mister Fantastic | 5.7 | Most of his wins come from plans, not blows. Moved from 5.5 to 5.7. |
| Beast | 5.3 | In the fight only in bursts (berserker rage, one cure injection). Moved from 5.2 to 5.3. |
| Gambit | 5.1 | The Russian's hammer sends him flying, and he gets back up. Moved from 5.0 to 5.1. |
| Sam Wilson | 5.0 | Vibranium wingsuit and shield. Up from the old Falcon (4.5). |
| U.S. Agent | 5.0 | A super-soldier with a shield. Sentry bends his shield and tosses him aside (F22), and Sam and Bucky together beat him. |
| Mystique | 5.0 | A trained fighter with a thin body. Moved from 4.8 to 5.0. |
| Nightcrawler | 5.0 | Teleports away from soldiers and out of a missile-torn jet, so he is hard to pin down. First numbers made him the weakest of his group. |
| Yelena Belova | 4.2 | Fights Natasha to a standstill (F23), but Natasha stays the stronger name. Moved from 4.0 to 4.2. |

The "moved" numbers are in the comment at the top of the ladder in `tests/expect.js`. The numbers in the reasons are fitted
by tuning, so they are estimates too.

## Round 3: the realism pass

Trigger: a tournament showed Thanos with no stones beating Captain Marvel 68 to 33. The question was whether that is right.

**What was read.** Eight helpers read for comics and for critics and film makers, then two more read full rankings and "who wins" articles.
- Comics: the Marvel Database "Power Grid" pages (a fan wiki that copies the Official Handbook, not the printed book). Some pages gave numbers
  from 1 to 7, some gave only word labels, and some had no grid. Fighters in the comics are not the film versions, so this was only a check on the order.
- Critics: Screen Rant, CBR, Looper, SlashFilm, ComicBook.com, The Direct, WhatCulture and WatchMojo lists, and a few smaller sites.
- Film makers: Joe Russo and Stephen McFeely on Thanos and Hulk, Kevin Feige on Captain Marvel, Ryan Coogler on Namor.

**How much to trust it.** Helpers could not open every page, and most quotes came through a short summary of the page, not the page text.
I could not open the web pages myself. So nothing from this round moved a number alone. A fighter moved only when the film already
leaned the same way, or when the comics, the critics and the engine's own results agreed. Most lists rank cosmic beings (Eternity,
Galactus, Franklin Richards) and have very few fighters from this game. The "strongest" lists disagree a lot with each other.

**What it found about Thanos.** There are three Thanos in the films, and the game uses the second.
1. Holding stones: he beats Hulk with the Power and Space Stones in hand, but McFeely says he was not even using one. Joe Russo calls him
   "unbeatable in one-on-one battle" and "a much more polished fighter" than Hulk, Thor and Loki. So that check (F1) is kept.
2. The 2014 Thanos in Endgame, with no stones: he beats Stark, Rogers with Mjolnir and Thor. Wanda nearly kills him, and Captain Marvel
   and Banner in the Hulkbuster put him in a headlock. He overpowers Captain Marvel only when he holds the gauntlet.
3. The 2018 Thanos that Thor beheads: already wounded by Stormbreaker, and the stones were gone. This is not a stone-free baseline.
   It is not used as a check, because no page gives a number for how weak he was.

So Thanos without stones is strong, but not above Captain Marvel. Feige calls her the most powerful character in the films, and
CBR and Screen Rant both give her the edge over him without the gauntlet. WatchMojo puts Thanos higher and Nerdsnack puts him lower,
so the critics split.

**Changes made.**
- F6 was wrong. It tested Thanos with no stones against Captain Marvel and asked him to win 50 to 85%. It now asks for 30 to 55%
  (a close fight, leaning to her side). Thanos now gets 50%. It was rewritten after the engine showed 68%, so it is not a blind check.
- Captain Marvel: aim 7 to 7.5, blasts 8.3 to 8.6 and 9 to 9.4. Thanos: aim 8 to 7.5. Ladder: Captain Marvel 8.9 to 9.1, Thanos 9.2 to 9.0.
  Thanos still beats Hulk 86% (F1), Stark and Rogers 100% and Thor 70% (F8), and Wanda beats him 87% (F7). His stone checks are unchanged.
- Sentry 8.6 to 8.9. The engine already put him third. Nerdsnack ranks him above Thor and Captain Marvel, The Direct puts him 5th of 10 rising
  threats, and Captain Marvel over Sentry was failing the ladder at 26%. Comic Basics gives Thor the win, so this is a lean, not a fact.
- Namor 7.3 to 7.6. Coogler says "he's as strong as Thor, and if he's around enough water he can be as strong as the Hulk". He stays
  below Hulk (7.7), because the arena is dry and the film shows heat and dry land hurting him.
- Doctor Strange 7.8 to 7.5. The engine had him 14th of 48, Looper puts Hulk above him (Nerdsnack puts him above Hulk, so the critics split),
  and F14 already says our Strange is too strong.
- Loki 6.0 to 5.7. Screen Rant (2021): "Compared to the superheroes he's gone up against ... Loki's power is insignificant". Hulk beats him in the films (F2).
- Ant-Man 5.2 to 5.0. Looper and WatchMojo rank him near the bottom of the Avengers.
- Vision 7.5 to 7.6, The Thing 6.6 to 6.8, Ultron 6.9 to 6.7. The comics grid has the Thing at strength 6 and toughness 6 (Captain America 3 and 3).
  Vision beats Iron Man and Captain America in Looper's order. Ultron was weaker than his number in the engine, and Vision and Wanda destroy him (F5, F13).
- New cap on the ladder: a gap of 0.4 to 0.8 may not end above 98%. Before, only a floor existed. Seven pairs broke the cap, and the moves above fixed six.
  The seventh became counter C2 (Vision against Professor X).

**Checked and left alone.**
- The order inside the X-Men: critics put Jean Grey and Professor X above Magneto, but they mean the comics Phoenix and Xavier. In the films Magneto's
  helmet beats Xavier (F18, passed blind), and our Jean is the early MCU one.
- Storm above Cyclops (two critics) and Gamora above Nebula (CBR, Looper): one kind of source only, and the gaps are 0.1 to 0.2, so no move.
- Red Hulk below Hulk: ComicBook.com's power list puts Banner's Hulk above Ross. The film makers call it "up for debate".
- Thor against Captain Marvel: critics split. Captain Marvel now wins about 59%.

**One thing this pass did not change.** The engine makes a clear gap a near certain win: for a gap of 0.8 to 1.2, 66 of 161 pairs end at 97% or more.
That comes from the damage rule (four times more damage per level) and was set in round 1 so that fights are not coin flips. Changing it would mean tuning
all 48 fighters again, so it was left. The new cap only protects gaps under 0.8.

**Shared rule changes made while tuning.** They live in `rules.js` or `fight.js`, and none is a per-fighter trick.

- Damage grows four times per level instead of ten, and fades fast from two levels below the target's toughness.
  With ten times, fights ended in one or two seconds and most results were 0 or 100%.
- Each fighter has a "form on the day" in every fight, so close fighters trade wins.
- Every stone adds toughness, and the stone moves are much stronger. A beginner gets 85% of a stone, not 60%.
- The Time loop counts toward the 10 seconds of control that end a fight.
- Spell shields are a separate layer that lasts 6 seconds. Before, one shield made Strange too tough to hurt for the rest of the fight.
- Bound fighters act at half speed.
- The Snap takes 1.2 seconds, and its backlash ignores suits and stones, so Stark still dies from it in a stronger suit.
- Round 2, mental stun: a stun or bind on a mind move is resisted like mind control (the target's Mind and mind resistance count).
  Before, only control and loops were resisted. Only Professor X's Mental freeze uses it, and the old fighters' numbers did not change.
- Round 2, helmet: mind resistance of 10 or more (`HELMET_MIND` in `rules.js`) gives control, loops and mental stuns no chance. The pages say
  Magneto's helmet blocks telepathy, and the film shows Professor X helpless against it. A test checks that 9 still lets control through.
- Round 2, magnetism: a fighter's `gear.metal` (0 to 1) says how much a magnet can grip. A move with `magnet [power bonus, bind chance]`
  adds the bonus times `metal` to its power and can hold the target for `MAGNET_BIND_SECONDS` (2.5). Only Magneto's moves have it.
- Thanos got mind resistance 2. Lower values broke F7 (Wanda's hex on Thanos) and S7 (Strange's Time Stone against Thanos), because the
  new mind powers shift the numbers around them. The page shows no resistance, so 2 is the lowest value that keeps both checks inside their bands.
- Hela lost her old mind resistance (2). It was an unverified guess, and the pages show none.

Fighter entries were changed too. Each change has a short note beside it in `js/data/roster.js`.
Earlier, two entries were corrected because they broke their own evidence: Killmonger got the same moves as T'Challa,
because they wear the same suit, and Thanos lost a moon throw that needed the Power Stone.
