# Fight Arena

Who wins, Wolverine or Captain America? What if Iron Man held all six Infinity Stones? Pick your fighters, press **Let's go**, and find out.

There are no fight scenes. The computer plays the fight many times in the background, then shows you the winner with a short celebration and the reasons why.

> This is a fan project and a study clone, made for fun and learning. It is not affiliated with, endorsed by or sponsored by Marvel or Disney. Names are used only to say who is who. Every face is our own simple SVG drawing.

## Try it

**Play it online:** https://saajonsayrest.github.io/Fight-Arena/ (works on phones too).

Or run it on your own computer. Double-click `index.html`. That is all. No install, no build, no server.

## What you can do

- **1v1.** Pick two fighters, give each some Infinity Stones if you like, and press **Let's go**.
- **Tournament.** Pick 4 to 48 fighters and get one champion. Every match is on the result screen, and you can tap any of them for the full story.
- **Infinity Stones.** Space, Mind, Reality, Power, Time and Soul. A fighter can hold anywhere from 0 to 6, each stone has only one holder, and all six together allow the Snap.
- **Quick setups.** Doctor Strange with Time, Black Widow with any two stones, Iron Man with all six, or a random pair.

There are 48 fighters in 7 teams: Avengers, X-Men, Fantastic Four, Guardians, Wakanda and Talokan, Thunderbolts, and Villains.

## How the winner is picked

One fight can go either way on a lucky day. So the computer does not trust a single fight. It plays the same match from 200 up to 10,000 times, and whoever wins most of them is the winner. It stops early once the lead is too big to be luck.

```mermaid
flowchart LR
    A["Pick fighters"] --> B["Add stones (optional)"]
    B --> C["Press Let's go"]
    C --> D["Many hidden fights"]
    D --> E["Most wins is the winner"]
```

Some things you can count on:

- The same setup always gives the same winner.
- A against B gives the same answer as B against A.
- There are no draws.

## Inside one fight

Each hidden fight is a small loop. Time jumps from one action to the next, and faster fighters act more often.

```mermaid
flowchart TD
    A["Next action"] --> B{"Does the hit land?"}
    B -->|No| A
    B -->|Yes| C["Damage hits armour first, then health"]
    C --> D{"Knocked out?"}
    D -->|No| A
    D -->|Yes| E["Fight over"]
```

A few more rules, in plain words:

- Every fighter has a **level** for strength, toughness and so on. An attack does much more damage for each level it sits above the target's toughness, and almost none when it is far below.
- No single hit can take away more than half of someone's full health.
- Each fighter has a "form on the day", so two close fighters trade wins instead of one always winning.
- A fight is three rounds of 60 seconds. A knockout ends it at once, otherwise judges' points decide. Ten seconds of mind control or a time loop also ends it.
- Magneto's moves hit metal harder, like Wolverine's skeleton or Iron Man's suit, and his helmet blocks mind powers completely.
- The stones are strong, like in the films. One stone lifts anyone by several levels, and people the films show using a stone with skill get a little more from it.

## Tournaments

Fighters are drawn into a bracket. If the number is odd, someone gets a free pass.

```mermaid
flowchart LR
    A["Early rounds"] --> B["Quarterfinals"]
    B --> C["Semifinals"]
    C --> D["Final"]
    D --> E["Champion"]
```

The result screen opens on the Final. Round tabs let you go back through the draw, and an "All fighters" tab lists everyone by how far they got. Tap a match to open a sheet with both fighters, how many of the fights each one won, one sentence about how it ended, and the reasons. Tap a fighter to see their levels, moves and sources.

## Which version of each hero?

Most fighters are their Marvel Cinematic Universe version, at their strongest on screen. The exceptions:

- The X-Men who return in Avengers: Doomsday (Professor X, Magneto, Cyclops, Storm, Mystique, Nightcrawler, Beast) use the version from their own X-Men films, 2000 to 2006, played by the same actors.
- Jean Grey is the MCU one from Spider-Man: Brand New Day.
- Wolverine, Deadpool and Gambit come from Deadpool & Wolverine.

## About the numbers

Every level is an **estimate**. No film or wiki page says "strength 7.2". What the pages do give are fight results and feats, so each level is placed so that those results come out right. Each fighter lists the results and sources behind their levels, under "Levels, moves and sources" on their profile.

Film is the main source. A later pass also checked the comics, critics' rankings and what the film makers have said, as a second opinion. If you disagree with a result, you are probably not alone. `docs/SOURCES.md` shows what was read and what was changed, and `docs/LEVELS.md` explains the scale and the stones.

## Tests

```
npm test                 # unit tests, page flow, faces and the tuning checks
npm run calibrate        # prints the film checks, stone checks and power ladder
npm run balance          # prints each fighter's win rate against everyone else
```

Node 20 or newer is enough, and there is nothing to install. Right now 79 tests pass and 4 film checks are kept on purpose as known misses, each with a written reason in `docs/SOURCES.md`: Spider-Man against Doctor Strange, Shuri against Namor, Red Hulk against Sam Wilson, and the one-stone check for Hawkeye. `npm test` lists them as todo.

## Add a fighter

1. Add one entry to `js/data/roster.js`. Copy a similar fighter and give it a `team`.
2. Draw the face with `look`: colours, skin or mask, hair and eye style. The options are in `js/ui/faces.js`.
3. Set the fight with `stats`, `gear` and `moves`.
4. Add the fighter to the power ladder in `tests/expect.js` and run `npm test`.

Keep the "proof" and "src" lines honest. Write only what a page really says.

## Project map

```
index.html            the page
css/style.css         the look
js/engine/            rules, one fight, many fights, tournament (no page code)
js/data/              fighters and stones
js/ui/                SVG faces and the screens
tests/                tests and the balance report
docs/                 plan, levels guide, sources
```

The result sheet uses the browser's own `<dialog>`, so it needs Safari 15.4, Chrome 37 or Firefox 98 or newer.
