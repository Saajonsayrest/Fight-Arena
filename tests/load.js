'use strict';
// Loads the engine files in the same order as index.html and returns the Arena object.
const path = require('path');
const root = path.join(__dirname, '..', 'js');
[
  'engine/rules.js',
  'data/stones.js',
  'data/roster.js',
  'engine/fighter.js',
  'engine/fight.js',
  'engine/matchup.js',
  'engine/tournament.js'
].forEach(function (f) { require(path.join(root, f)); });

module.exports = globalThis.Arena;
