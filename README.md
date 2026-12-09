# Marvel Arena

A small website where you pick Marvel fighters, press **Let's go**, and see who wins.
There are no fight scenes. The fight is calculated in the background, and you see the winner with a short animation.

This is a fan project and a study clone, made for fun and learning. It is not affiliated with, endorsed by or sponsored by Marvel or Disney. Fights follow the Marvel films.
Most fighters use their MCU version. The X-Men who come back in Avengers: Doomsday (Professor X, Magneto, Cyclops, Storm, Mystique,
Nightcrawler, Beast) use the version from their own X-Men films, 2000 to 2006, played by the same actors. Jean Grey is the MCU one from
Spider-Man: Brand New Day. Wolverine, Deadpool and Gambit come from Deadpool & Wolverine.
All faces are our own simple SVG drawings. Names are used only to say who is who.

## Open it

Double-click `index.html`. It needs no install, no build and no server.

## What you can do

- **48 fighters in 7 teams**: Avengers, X-Men, Fantastic Four, Guardians, Wakanda and Talokan, Thunderbolts, and Villains.
  The picker shows them in these groups.
- **1v1**: pick two fighters, optionally give each some stones, press "Let's go".
- **Tournament**: pick 4 to 48 fighters, optionally give out stones, press "Let's go". One champion. Every match is on the result screen (see "Reading the results").
- **Infinity Stones**: Space, Mind, Reality, Power, Time and Soul. Any fighter can hold 0 to 6, each stone has one holder only, and all six together allow the Snap.
- Quick setups: Doctor Strange + Time, Black Widow + any two, Iron Man + all six, or a random pair.

After "Let's go" the two fighters face off while the result is worked out. Then the winner gets a short celebration,
and a bar shows how many of the fights each side won. Faces change with the moment: calm, ready, happy or beaten.

## Reading the results

Nothing on a result screen is hidden behind a small toggle, and everything you can read about a match can also be tapped.

- **Tournament.** Under the champion, round tabs switch between the rounds (the page opens on the Final) and an "All fighters" list, ordered by how far each one got.
  The tabs stay at the top of the screen while you scroll. A free pass shows as a plain note, because there is nothing to open.
- **Match sheet.** Tap a match card and a sheet opens with both fighters, how many of the fights each one won,
  one sentence about how it ended, and the reasons. "Previous match" and "Next match" step through the whole draw.
  On a phone the sheet comes up from the bottom edge. On a wide screen it opens in the middle.
- **Fighter profile.** Tap a fighter inside the sheet, or a card in "All fighters". You get their levels, moves and sources,
  and in a tournament their whole run, where every row opens that match. "Back" returns to where you were.
- **1v1.** The reasons sit under the winner, and the two fighters on the bar open the same profile.

The sheet is the browser's own `<dialog>`, so the keyboard stays inside it and Escape closes it. It needs Safari 15.4, Chrome 37 or Firefox 98 or newer.
Stopping the page from scrolling behind the sheet needs the CSS `:has()` rule (Safari 15.4, Chrome 105, Firefox 121). Older browsers still work and just let the page scroll behind it.

## How the winner is chosen

The computer runs the same fight many times (at least 200, at most 10,000) and the fighter who wins most of them is the winner.
It stops early when the lead is far too big to be luck. The same setup always gives the same winner, and A against B gives the same answer as B against A.
There are no draws.

One fight in short: time moves from action to action, faster fighters act more often, and each fighter keeps the distance it likes.
A hit has to land first (skill and speed). Damage grows four times for every level the attack is above the target's toughness,
and fades fast when it is more than two levels below. Armour takes hits first. No single hit removes more than half of full health.
Each fighter has a "form on the day", so close fighters trade wins. Three rounds of 60 seconds, with a knockout ending it at once,
and judges' points otherwise. Ten seconds of mind control or a time loop also ends a fight.
Magneto's moves hit metal harder (Wolverine's skeleton, Iron Man's suit) and can grip it. His helmet shuts out mind powers completely.

The stones are strong, as in the films: one stone lifts anyone by several levels, and the people the films show using a stone
with skill get a little more from it. Full numbers are in `js/engine/rules.js` and `js/data/stones.js`.
The scale and the stones are explained in `docs/LEVELS.md`.

## Be honest about the numbers

Every level is an **estimate**. No page gives strength or speed as a number. Wikipedia and the film wikis give fight results and feats,
so each level is placed so that the results the research confirmed come out right. Every fighter lists those results and its sources
(open "Levels, moves and sources" under a chosen fighter). The film wiki pages were read from a saved copy of the page text, and every
quote in a research report was checked against that text. Hela, who had no readable page in the first round, is verified now.
Some moves and numbers have a note in `js/data/roster.js` that says they are our guess. A later realism pass also read the comics (the Marvel Database
"Power Grid"), critics' rankings and what the film makers have said, as a second opinion. The film stays the main source. See `docs/SOURCES.md` for what was read and what was changed while tuning.

## Tests

```
npm test                 # unit tests, page flow, faces, and every tuning check
npm run calibrate        # prints the film checks, stone checks and power ladder with their numbers
npm run balance          # prints each fighter's win rate against everyone else
```

Node 20 or newer is enough. There are no packages to install.
Today 23 of 26 film checks, 12 of 13 stone checks and 1,126 ladder pairs pass. The other 2 pairs have their own counter checks
(Storm is not caught by the illusion that holds Professor X, and Vision ends a fight with Professor X before his holds work).
A close pair can no longer end in a 99% blowout, because the ladder now has a cap as well as a floor. Four checks still miss on purpose: Spider-Man against Doctor Strange,
Shuri against Namor, Red Hulk against Sam Wilson, and the check that one stone closes 40% of the gap for Hawkeye.
They are kept as visible "known misses" with a reason each in `docs/SOURCES.md`. `npm test` shows them as todo.

## Add a fighter

Add one entry to `js/data/roster.js` (copy a similar fighter, and give it a `team` from `A.TEAMS`). The face is drawn from `look`: colours, skin or mask,
hair, the parts behind and in front of the head, and the eye style (the list is in `js/ui/faces.js`).
The fight comes from `stats`, `gear` and `moves`. Then run `npm test`: it checks every entry, and add the new
fighter to the power ladder in `tests/expect.js`. Keep the "proof" lines and "src" honest: only what a page really says.

## Files

```
index.html            the page
css/style.css         the look
js/engine/            fight rules, one fight, many fights, tournament (no page code, tested in Node)
js/data/              fighters and stones
js/ui/                SVG faces and the screens
tests/                tests and the balance report
docs/                 plan, levels guide, sources
```
