# Plan (as built)

**Goal.** A basic, clean website: pick fighters, press "Let's go", the computer works out the winner, and a short winner animation shows it. 1v1, a tournament, and the six Infinity Stones.

**Stack.** Plain HTML, CSS and JavaScript. No build step, no server, no packages. SVG faces drawn by code, animated with CSS. Tests use Node's built-in test runner.

**Decisions.**
- Marvel film (MCU) versions, each at their strongest on-screen form. The X-Men who return in Avengers: Doomsday use their own X-Men film version (2000 to 2006). Jean Grey is the MCU one. Falcon became Sam Wilson as Captain America.
- The roster grew from 28 to 48 fighters in one round, to cover the cast around Avengers: Doomsday. They sit in seven teams, and the picker shows the teams as groups.
- A new fighter's numbers come from the pages and are then fitted so the ladder holds. Magneto brings two new rules (metal that a magnet can grip, and a helmet that blocks the mind). Professor X brings one (a mind stun is resisted like control).
- The winner is whoever wins most of many hidden fights, so one lucky fight never decides.
- The same setup always gives the same winner (seeds come from the setup).
- Every stone has one holder. Mastery (full effect) only for the people the films show using it with skill. Everyone else gets 85%.
- No fight scenes, no play-by-play. A short face-off while it calculates, then a winner screen. The reasons stay on screen, and in a tournament every match opens in a sheet (see README, "Reading the results").
- Look: calm dark page, one font. Faces have signature parts and four moods (calm, ready, happy, beaten). All motion stops when the device asks for less motion.

**Built.**
1. Rules and numbers: `js/engine/rules.js`.
2. Stones: `js/data/stones.js`. Fighters: `js/data/roster.js` (48, in seven teams).
3. One fight: `js/engine/fight.js`. Many fights: `js/engine/matchup.js`. Tournament: `js/engine/tournament.js`.
4. Faces and gems: `js/ui/faces.js`. Screens: `js/ui/app.js`. Look: `css/style.css`.
5. Tests: rules, stones, tournament, faces, page flow. Tuning checks in `tests/expect.js`: film checks, stone checks, a power ladder for all 48 and a short list of counters (cap 15, one used).

**Not done on purpose.**
- Not yet looked at in a real browser. The page flow is tested with a fake page, and still images of each screen were checked,
  but the motion and phone sizes need a human look.
- Only 48 fighters. "All Marvel characters" is thousands. New fighters are one entry each. Doctor Doom is not in yet.
- Four checks still miss on purpose (F14, F24, F26, S11). Each has a written reason in `SOURCES.md`.
- Levels are estimates (see `SOURCES.md`).
