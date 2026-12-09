/* faces.js
 * Draws every fighter as a small SVG face, and the six stones as SVG gems.
 * The shapes are our own simple drawings (no official logos or art).
 *
 * A face is built from parts, back to front:
 *   halo (the fighter's colour) > back parts (long hair, ears, horns, wings, collar)
 *   > head (skin or mask colour) > front parts (hair, cowl, faceplate, beard, marks)
 *   > eyes > mouth.
 * Four moods: idle, ready (before the fight), win, lose. Masked fighters show the
 * mood with their lenses, like comic-book masks do.
 * It is plain text (an SVG string), so it works in the page and in tests.
 * The page's CSS moves the parts: blink, glance, breathe, win hop (css/style.css).
 */
(function () {
  'use strict';
  const A = (globalThis.Arena = globalThis.Arena || {});

  const INK = '#12141A';
  const WHITE = '#FFFFFF';

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); }
  function n(x) { return String(Math.round(x * 10) / 10); }
  function path(d, fill, extra) { return '<path d="' + d + '" fill="' + fill + '"' + (extra || '') + '/>'; }
  function line(d, color, w, extra) {
    return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '/>';
  }

  // ---------- parts behind the head ----------

  const BACK = {
    hairLong: function (L) { return path('M26 58 Q17 94 28 114 L92 114 Q103 94 94 58 Z', L.hc); },
    hairBob: function (L) { return path('M25 60 Q19 86 29 99 L91 99 Q101 86 95 60 Z', L.hc); },
    catEars: function (L) { return path('M31 47 L28 17 L52 33 Z', L.skin) + path('M89 47 L92 17 L68 33 Z', L.skin); },
    raccoonEars: function (L) {
      return path('M29 48 L24 16 L50 32 Z', L.skin) + path('M91 48 L96 16 L70 32 Z', L.skin) +
             path('M31 42 L29 24 L44 33 Z', '#5A4636') + path('M89 42 L91 24 L76 33 Z', '#5A4636');
    },
    fins: function (L) { return path('M33 46 Q12 32 18 6 Q30 28 47 34 Z', L.fg) + path('M87 46 Q108 32 102 6 Q90 28 73 34 Z', L.fg); },
    horns: function (L) { return path('M40 38 Q16 22 22 0 Q32 20 52 28 Z', L.fg) + path('M80 38 Q104 22 98 0 Q88 20 68 28 Z', L.fg); },
    antlers: function (L) {
      return '<g fill="none" stroke="' + L.fg + '" stroke-width="4" stroke-linecap="round">' +
        '<path d="M42 34 L30 8 M36 22 L20 17 M30 8 L37 1"/><path d="M78 34 L90 8 M84 22 L100 17 M90 8 L83 1"/></g>';
    },
    wings: function (L) {
      return path('M28 70 L2 50 L9 70 L0 84 L26 82 Z', L.fg) + path('M92 70 L118 50 L111 70 L120 84 L94 82 Z', L.fg) +
             line('M6 60 L24 72 M4 76 L24 78', '#7E8896', 1.5) + line('M114 60 L96 72 M116 76 L96 78', '#7E8896', 1.5);
    },
    collar: function () { return path('M14 104 Q22 74 38 88 L60 104 L82 88 Q98 74 106 104 L102 120 L18 120 Z', '#B3262E'); },
    antennae: function () {
      return line('M44 34 Q36 16 28 8 M76 34 Q84 16 92 8', '#C9CED6', 3) +
             '<circle cx="28" cy="8" r="3.5" fill="#C9CED6"/><circle cx="92" cy="8" r="3.5" fill="#C9CED6"/>';
    },
    rings: function (L) {
      let s = '';
      for (let i = 0; i < 7; i++) {
        const a = Math.PI * (1.08 + (0.84 * i) / 6);
        s += '<circle cx="' + n(60 + 50 * Math.cos(a)) + '" cy="' + n(62 + 46 * Math.sin(a)) + '" r="5.5" fill="none" stroke="' + L.fg + '" stroke-width="3"/>';
      }
      return s;
    },
    // Round 2: the X-Men, the Fantastic Four, the Thunderbolts and the rest.
    pointEars: function (L) { return path('M27 64 L4 38 L32 49 Z', L.skin) + path('M93 64 L116 38 L88 49 Z', L.skin); },
    // A thick coat of fur all around the head (Beast).
    mane: function (L) {
      return path('M60 20 Q74 12 82 25 Q96 20 99 37 Q113 42 107 58 Q117 72 105 84 Q107 101 90 103 Q80 117 60 109 Q40 117 30 103 Q13 101 15 84 Q3 72 13 58 Q7 42 21 37 Q24 20 38 25 Q46 12 60 20 Z', L.hc);
    },
    // Tongues of fire around the head (Human Torch).
    flame: function (L) {
      return path('M28 50 Q10 30 22 6 Q34 24 44 30 Q42 8 58 -2 Q62 18 70 27 Q80 6 98 4 Q92 26 92 50 Z', L.fg) +
             path('M40 50 Q36 32 45 20 Q52 30 58 28 Q60 18 68 12 Q68 30 80 50 Z', '#FFE08A');
    },
    // Two soft rings around the head: a force field (Invisible Woman).
    forceField: function (L) {
      return '<circle cx="60" cy="62" r="55" fill="none" stroke="' + L.fg + '" stroke-width="2.5" stroke-dasharray="3 5" opacity="0.8"/>' +
             '<circle cx="60" cy="62" r="49" fill="' + L.fg + '" opacity="0.12"/>';
    },
    ponytail: function (L) { return path('M89 48 Q113 50 111 77 Q107 92 96 89 Q103 72 92 63 Z', L.hc); },
    // Straight light rays behind the head (Sentry).
    rays: function (L) {
      let s = '';
      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * 2 * i) / 12 + 0.26;
        s += line('M' + n(60 + 45 * Math.cos(a)) + ' ' + n(62 + 45 * Math.sin(a)) + ' L' + n(60 + 58 * Math.cos(a)) + ' ' + n(62 + 58 * Math.sin(a)), L.fg, 3.5);
      }
      return s;
    },
    // Two wheel rims at the bottom corners (Professor X).
    wheelArcs: function (L) {
      return '<circle cx="17" cy="104" r="14" fill="none" stroke="' + L.fg + '" stroke-width="3"/><circle cx="103" cy="104" r="14" fill="none" stroke="' + L.fg + '" stroke-width="3"/>' +
             line('M17 91 L17 117 M4 104 L30 104 M103 91 L103 117 M90 104 L116 104', L.fg, 1.2, ' opacity="0.7"');
    },
    coatCollar: function (L) { return path('M14 104 Q22 74 38 88 L60 104 L82 88 Q98 74 106 104 L102 120 L18 120 Z', L.fg); }
  };

  // ---------- parts in front of the head ----------

  const FRONT = {
    // hair
    short: function (L) { return path('M25 58 Q22 27 60 26 Q98 27 95 58 Q88 41 60 41 Q32 41 25 58 Z', L.hc); },
    long: function (L) { return path('M25 68 Q19 26 60 26 Q101 26 95 68 Q92 44 72 38 Q60 48 34 46 Q28 54 25 68 Z', L.hc); },
    bob: function (L) { return path('M24 72 Q19 26 60 26 Q101 26 96 72 Q94 46 76 40 Q58 50 31 44 Q26 56 24 72 Z', L.hc); },
    swept: function (L) {
      // Grey at the temples.
      return path('M25 56 Q24 25 60 24 Q96 25 95 56 Q90 36 60 37 Q30 36 25 56 Z', L.hc) +
             path('M25.5 55 Q26 44 32 39 L35 45 Q30 48 29 57 Z', '#B8BEC8') + path('M94.5 55 Q94 44 88 39 L85 45 Q90 48 91 57 Z', '#B8BEC8');
    },
    mohawk: function (L) {
      return path('M26 56 Q24 31 60 28 Q96 31 94 56 Q86 42 60 42 Q34 42 26 56 Z', L.hc) +
             path('M45 40 Q47 22 60 20 Q73 22 75 40 Z', L.hc);
    },
    spiky: function (L) {
      return path('M25 56 Q22 28 60 26 Q98 28 95 56 L88 46 L82 53 L76 44 L68 51 L60 42 L52 51 L44 44 L38 53 L32 46 Z', L.hc);
    },
    // beards and chins
    beard: function (L) {
      return path('M27 68 Q24 110 60 113 Q96 110 93 68 Q88 92 60 95 Q32 92 27 68 Z', L.hc) +
             path('M45 82 Q60 75 75 82 Q60 79 45 82 Z', L.hc);
    },
    goatee: function (L) {
      return path('M46 81 Q60 74 74 81 Q67 78.5 60 80 Q53 78.5 46 81 Z', L.hc) + path('M53 93 Q60 104 67 93 Q60 96.5 53 93 Z', L.hc);
    },
    ridges: function () { return line('M45 87 Q47 94 48 100 M53 91 L54 101 M67 91 L66 101 M75 87 Q73 94 72 100', '#5E3C86', 2.5); },
    // helmets and masks
    // Follows the head circle over the top, open around the eyes and the lower face.
    cowl: function (L) {
      return path('M26.1 76 A36 36 0 1 1 93.9 76 L86 76 Q84 55 60 53 Q36 55 34 76 Z', L.bg) +
             line('M53 49 L60 33 L67 49 M55.5 43.5 L64.5 43.5', WHITE, 3.5) +
             path('M27 57 L12 49 L27 67 Z', WHITE) + path('M93 57 L108 49 L93 67 Z', WHITE);
    },
    twists: function (L) {
      let s = path('M26 56 Q24 30 60 28 Q96 30 94 56 Q86 42 60 42 Q34 42 26 56 Z', L.hc);
      [[35, 37], [43, 31], [51.5, 27.5], [60, 26.5], [68.5, 27.5], [77, 31], [85, 37]].forEach(function (p) {
        s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5" fill="' + L.hc + '"/>';
      });
      return s;
    },
    faceplate: function (L) {
      return path('M33 50 Q60 41 87 50 L86 76 Q82 94 60 100 Q38 94 34 76 Z', L.fg) +
             line('M50 89 L70 89', '#B48A2C', 2.5) + line('M60 42 L60 54', '#B48A2C', 2);
    },
    web: function () {
      const c = INK, o = ' opacity="0.5"';
      return '<g' + o + '>' + line('M60 28 L60 100 M24 64 L96 64 M35 39 L85 89 M85 39 L35 89', c, 1.3) +
             '<circle cx="60" cy="64" r="13" fill="none" stroke="' + c + '" stroke-width="1.3"/>' +
             '<circle cx="60" cy="64" r="25" fill="none" stroke="' + c + '" stroke-width="1.3"/></g>';
    },
    pantherTrim: function (L) {
      return line('M60 34 L60 52 M44 52 Q60 46 76 52', L.fg, 2.5) + line('M36 82 Q60 92 84 82', L.fg, 2, ' opacity="0.7"');
    },
    wolverineMask: function () {
      return path('M28 78 Q31 101 60 102 Q89 101 92 78 Q76 85 60 82 Q44 85 28 78 Z', '#E9BC93') +
             path('M27 58 Q43 46 57 58 L60 63 L63 58 Q77 46 93 58 L91 75 Q76 70 62 74 L60 70 L58 74 Q44 70 29 75 Z', INK);
    },
    deadpoolPatches: function () {
      return path('M22 66 Q34 40 60 57 Q56 86 30 82 Z', INK) + path('M98 66 Q86 40 60 57 Q64 86 90 82 Z', INK) +
             line('M60 30 L60 100', INK, 2, ' opacity="0.35"');
    },
    antGrill: function () {
      return path('M38 80 Q60 73 82 80 L77 97 Q60 104 43 97 Z', '#B8BEC8') + line('M45 85 L75 85 M46 91 L74 91', '#7E8693', 1.6) +
             line('M30 52 Q60 40 90 52', '#7E8693', 2);
    },
    starlordMask: function () {
      return line('M60 30 L60 50 M42 34 L48 48 M78 34 L72 48', '#8E97A8', 2.5) +
             path('M40 82 Q60 76 80 82 L76 96 Q60 101 44 96 Z', '#3B414D') + line('M46 88 L74 88', '#8E97A8', 1.5);
    },
    ultronFace: function () {
      return line('M60 30 L60 46 M40 46 Q60 37 80 46', '#6B7486', 2) +
             path('M44 84 Q60 80 76 84 L72 92 Q60 95 48 92 Z', '#FF4D4D', ' opacity="0.85"') + line('M48 87 L72 87', '#7A1F1F', 1.4);
    },
    raccoon: function () {
      return path('M25 63 Q43 51 60 62 Q77 51 95 63 Q93 76 77 75 Q60 70 43 75 Q27 76 25 63 Z', '#3B2F27') +
             '<ellipse cx="60" cy="87" rx="17" ry="12" fill="#F2E8D5"/><ellipse cx="60" cy="80" rx="4.5" ry="3.2" fill="' + INK + '"/>';
    },
    nebulaPlate: function () {
      return path('M25 52 Q29 33 47 29 L48 60 Q37 62 25 60 Z', '#8F9AAB') +
             '<circle cx="34" cy="44" r="1.6" fill="#5E6878"/><circle cx="41" cy="37" r="1.6" fill="#5E6878"/><circle cx="41" cy="52" r="1.6" fill="#5E6878"/>' +
             line('M48 30 L48 60', '#5E6878', 1.5);
    },
    gamoraMarks: function () { return line('M33 72 Q38 80 35 88 M87 72 Q82 80 85 88', '#E8E8F0', 2); },
    okoyeTattoo: function (L) { return line('M38 36 Q60 26 82 36 M43 42 Q60 34 77 42', L.fg, 2.5); },
    visionLines: function () { return line('M37 42 Q60 31 83 42 M31 57 Q39 50 44 59 M89 57 Q81 50 76 59', '#E8C14A', 2); },
    mindGem: function () { return path('M60 33 L68 42 L60 54 L52 42 Z', '#F7D33E', ' stroke="#8C6A10" stroke-width="1.5"'); },
    tiara: function (L) { return path('M35 45 L43 31 L51 41 L60 21 L69 41 L77 31 L85 45 Q60 37 35 45 Z', L.bg); },
    lokiBand: function (L) { return path('M29 50 Q60 33 91 50 L89 41 Q60 25 31 41 Z', L.fg); },
    helaHood: function (L) {
      return path('M22 72 Q17 22 60 21 Q103 22 98 72 Q95 46 77 40 Q60 49 43 40 Q25 46 22 72 Z', '#1A1F1C') +
             line('M30 60 Q36 42 52 38 M90 60 Q84 42 68 38', L.fg, 1.6, ' opacity="0.8"');
    },
    smudge: function () { return path('M27 59 Q60 51 93 59 L93 72 Q60 65 27 72 Z', INK, ' opacity="0.5"'); },
    heavyBrow: function (L, mood) {
      if (mood === 'win') return '';
      return line(mood === 'lose' ? 'M35 54 L54 52 M85 54 L66 52' : 'M34 54 L56 60 M86 54 L64 60', L.brow || '#2F6A2A', 6);
    },

    // ---- Round 2 ----
    // Magneto's helmet: a cap with a crest and two side fins, open around the eyes.
    magnetoHelm: function (L) {
      return path('M25 62 Q22 20 60 19 Q98 20 95 62 L85 57 Q60 40 35 57 Z', L.bg) +
             path('M24 52 L5 38 L23 67 Z', L.fg) + path('M96 52 L115 38 L97 67 Z', L.fg) + path('M55 22 L60 3 L65 22 Z', L.fg);
    },
    // Small scales on the cheeks and forehead (Mystique).
    scales: function (L) {
      let s = '';
      [[30, 74], [38, 80], [31, 86], [40, 91], [46, 40], [54, 36], [66, 36], [74, 40], [82, 74], [74, 80], [83, 86], [74, 91]].forEach(function (p) {
        s += line('M' + p[0] + ' ' + p[1] + ' q3 3.5 6 0', L.fg, 1.8, ' opacity="0.85"');
      });
      return s;
    },
    // Fine pattern lines on the forehead and cheeks (Nightcrawler).
    markings: function (L) {
      return line('M43 41 Q60 34 77 41 M48 47 Q60 42 72 47', L.fg, 1.8, ' opacity="0.9"') + line('M30 74 L37 81 M90 74 L83 81 M29 84 L35 90 M91 84 L85 90', L.fg, 1.8, ' opacity="0.9"');
    },
    stubble: function () {
      let s = '<g fill="' + INK + '" opacity="0.4">';
      [[40, 86], [46, 90], [52, 93], [60, 95], [68, 93], [74, 90], [80, 86], [36, 80], [84, 80]].forEach(function (p) {
        s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.2"/>';
      });
      return s + '</g>';
    },
    // Grey patches at the temples over short hair (Reed Richards).
    greyTemples: function () {
      return path('M25 58 Q25 43 33 37 L38 45 Q31 49 30 59 Z', '#C3C9D2') + path('M95 58 Q95 43 87 37 L82 45 Q89 49 90 59 Z', '#C3C9D2');
    },
    // Rough orange rock plates on the forehead, cheeks and chin (The Thing).
    rockPlates: function (L) {
      const st = ' stroke="' + INK + '" stroke-opacity="0.5" stroke-width="1.5" stroke-linejoin="round"';
      return path('M31 47 L45 35 L60 40 L75 35 L89 47 L82 57 L60 50 L38 57 Z', L.fg, st) +
             path('M25 70 L36 61 L41 77 L30 86 Z', L.fg, st) + path('M95 70 L84 61 L79 77 L90 86 Z', L.fg, st) +
             path('M44 92 L60 101 L76 92 L70 98 L50 98 Z', L.fg, st);
    },
    waveMarks: function (L) { return line('M31 75 Q35 71 39 75 T47 75 M73 75 Q77 71 81 75 T89 75', L.fg, 2.2); },
    // A headband with a star (U.S. Agent).
    starBand: function (L) {
      return path('M25 50 Q60 35 95 50 L94 59 Q60 44 26 59 Z', L.bg) +
             path('M60 38 L62 43.4 L67.6 43.6 L63.2 47 L64.8 52.4 L60 49.2 L55.2 52.4 L56.8 47 L52.4 43.6 L58 43.4 Z', L.fg);
    },
    mustache: function (L) { return path('M43 81 Q52 74 60 79 Q68 74 77 81 Q68 85 60 83 Q52 85 43 81 Z', L.hc); },
    // Bright streaks on smooth metal skin (Silver Surfer).
    chromeSheen: function () {
      return path('M35 46 Q50 33 66 36 L59 47 Q46 47 37 58 Z', WHITE, ' opacity="0.6"') + line('M77 40 Q85 47 87 57', WHITE, 3, ' opacity="0.55"');
    },
    // Thought waves at the temples (Jean Grey).
    psiMark: function (L) {
      return line('M21 50 Q14 64 21 78 M12 44 Q4 64 12 84', L.fg, 2.5, ' opacity="0.85"') + line('M99 50 Q106 64 99 78 M108 44 Q116 64 108 84', L.fg, 2.5, ' opacity="0.85"');
    },
    bolt: function (L) { return path('M64 29 L53 44 L60 44 L55 55 L68 39 L61 39 Z', L.fg); },
    // Three small beads along the jaw (Shuri's kimoyo beads).
    kimoyo: function (L) {
      return '<circle cx="40" cy="89" r="2.8" fill="' + L.fg + '"/><circle cx="60" cy="95" r="2.8" fill="' + L.fg + '"/><circle cx="80" cy="89" r="2.8" fill="' + L.fg + '"/>';
    },
    whiteBrows: function () { return line('M35 56 Q46 51 55 56 M65 56 Q74 51 85 56', '#E5E7EB', 3.5); }
  };

  // ---------- eyes ----------

  function brows(color, mood, w) {
    if (mood === 'ready') return line('M37 55 L54 60 M83 55 L66 60', color, w || 3.5);
    if (mood === 'lose') return line('M38 56 L53 51 M82 56 L67 51', color, w || 3.5);
    return '';
  }

  function eyesNormal(L, mood, hasBrow) {
    const iris = L.ec || INK;
    const bc = L.hc || INK;
    if (mood === 'win') return line('M37 68 Q46 57 55 68 M65 68 Q74 57 83 68', INK, 4.5);
    if (mood === 'lose') return (hasBrow ? '' : brows(bc, mood)) + line('M37 64 Q46 71 55 64 M65 64 Q74 71 83 64', INK, 4);
    return (hasBrow ? '' : brows(bc, mood)) +
      '<g class="eyes"><ellipse cx="46" cy="66" rx="6.8" ry="7.8" fill="' + WHITE + '"/><ellipse cx="74" cy="66" rx="6.8" ry="7.8" fill="' + WHITE + '"/>' +
      '<g class="pupils"><circle cx="47" cy="67" r="3.9" fill="' + iris + '"/><circle cx="75" cy="67" r="3.9" fill="' + iris + '"/>' +
      '<circle cx="48.4" cy="65.3" r="1.2" fill="' + WHITE + '"/><circle cx="76.4" cy="65.3" r="1.2" fill="' + WHITE + '"/></g></g>';
  }

  function eyesLens(L, mood) {
    const fill = L.lens || '#F4F7FB', edge = L.edge || INK;
    const st = ' stroke="' + edge + '" stroke-width="3" stroke-linejoin="round"';
    let l, r;
    if (mood === 'win') { l = 'M31 70 Q44 52 57 70 Q44 63 31 70 Z'; r = 'M89 70 Q76 52 63 70 Q76 63 89 70 Z'; }
    else if (mood === 'ready') { l = 'M31 62 Q45 60 57 66 Q53 75 41 75 Q30 73 31 62 Z'; r = 'M89 62 Q75 60 63 66 Q67 75 79 75 Q90 73 89 62 Z'; }
    else if (mood === 'lose') { l = 'M31 66 Q41 57 57 61 Q53 72 42 74 Q31 75 31 66 Z'; r = 'M89 66 Q79 57 63 61 Q67 72 78 74 Q89 75 89 66 Z'; }
    else { l = 'M31 60 Q44 51 57 62 Q53 75 41 75 Q29 73 31 60 Z'; r = 'M89 60 Q76 51 63 62 Q67 75 79 75 Q91 73 89 60 Z'; }
    return '<g class="eyes">' + path(l, fill, st) + path(r, fill, st) + '</g>';
  }

  function eyesSlit(L, mood) {
    const c = L.ec || '#D9F6FF';
    let d;
    if (mood === 'win') d = 'M37 67 Q45.5 58 54 67 M66 67 Q74.5 58 83 67';
    else if (mood === 'lose') d = 'M37 62 Q45.5 70 54 62 M66 62 Q74.5 70 83 62';
    else if (mood === 'ready') d = 'M37 61 L54 66 M83 61 L66 66';
    else d = 'M37 64 L54 64 M66 64 L83 64';
    return '<g class="eyes">' + line(d, c, 10, ' opacity="0.25"') + line(d, c, 5) + '</g>';
  }

  function eyesShades(L, mood) {
    const c = L.ec || '#3D2E5C';
    const g = path('M31 59 H56 Q56 73 45 73 Q32 73 31 59 Z', c) + path('M89 59 H64 Q64 73 75 73 Q88 73 89 59 Z', c) +
              line('M56 61 L64 61', c, 3) + line('M36 62 L42 62', WHITE, 2, ' opacity="0.45"');
    return mood === 'lose' ? '<g transform="rotate(6 60 66)">' + g + '</g>' : g;
  }

  function eyesGoggles(L, mood) {
    const c = L.ec || '#E04848';
    return line('M24 64 L96 64', '#3A3F4B', 4) +
      '<circle cx="45" cy="65" r="10" fill="' + c + '" opacity="0.9" stroke="#3A3F4B" stroke-width="2.5"/>' +
      '<circle cx="75" cy="65" r="10" fill="' + c + '" opacity="0.9" stroke="#3A3F4B" stroke-width="2.5"/>' +
      line('M40 61 L44 59', WHITE, 2, ' opacity="0.6"') + line('M70 61 L74 59', WHITE, 2, ' opacity="0.6"') +
      (mood === 'ready' || mood === 'lose' ? brows(L.hc || INK, mood) : '');
  }

  // Normal eyes with a soft coloured glow around them (power users: Wanda, Carol).
  function eyesGlow(L, mood, hasBrow) {
    const g = L.gc || '#FFD36B';
    return '<g class="glow" opacity="0.4"><circle cx="46" cy="66" r="11" fill="' + g + '"/><circle cx="74" cy="66" r="11" fill="' + g + '"/></g>' +
      eyesNormal(L, mood, hasBrow);
  }

  // One red band across the eyes (Cyclops).
  function eyesVisor(L, mood) {
    const c = L.ec || '#C23B3B';
    const band = path('M26 57 H94 Q97 70 88 75 H32 Q23 70 26 57 Z', c, ' stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"') +
                 line('M32 66 H88', WHITE, 3, ' opacity="0.7"');
    return '<g class="eyes">' + (mood === 'lose' ? '<g transform="rotate(5 60 66)">' + band + '</g>' : band) + '</g>';
  }

  const EYES = { normal: eyesNormal, glow: eyesGlow, lens: eyesLens, slit: eyesSlit, shades: eyesShades, goggles: eyesGoggles, visor: eyesVisor };

  // ---------- mouth ----------

  function mouth(mood, dy) {
    const t = dy ? ' transform="translate(0 ' + dy + ')"' : '';
    let s;
    if (mood === 'win') s = path('M43 82 Q60 104 77 82 Z', INK) + path('M51 93 Q60 99 69 93 Q60 89 51 93 Z', '#E86A6A');
    else if (mood === 'lose') s = line('M49 93 Q60 84 71 93', INK, 4);
    else if (mood === 'ready') s = line('M50 87 Q60 85 70 87', INK, 4);
    else s = line('M50 85 Q60 91 70 85', INK, 4);
    return '<g class="mouth"' + t + '>' + s + '</g>';
  }

  // ---------- the face ----------

  // look: { bg (main colour), fg (second colour), skin (skin or mask), hc? (hair and brows), brow? (heavyBrow colour),
  //         back?: [BACK parts], front?: [FRONT parts], eyes (an EYES name), ec? (iris or glow colour),
  //         gc? (glow colour), lens?, edge? (mask lenses), mouth?: false (masks), mouthDy? (move the mouth down) }
  // mood: 'idle' | 'ready' | 'win' | 'lose'.
  // opts: { size (px), label (for screen readers), delay (seconds, so faces do not blink together) }
  function svg(look, mood, opts) {
    opts = opts || {};
    mood = mood || 'idle';
    const L = look;
    const size = opts.size ? ' width="' + opts.size + '" height="' + opts.size + '"' : '';
    const delay = ' style="--d:' + (opts.delay || 0) + 's"';
    const label = opts.label ? ' role="img" aria-label="' + esc(opts.label) + '"' : ' aria-hidden="true"';
    const front = L.front || [];
    const hasBrow = front.indexOf('heavyBrow') >= 0;
    const eyes = (EYES[L.eyes] || eyesNormal)(L, mood, hasBrow);
    return '<svg class="face face-' + mood + '" viewBox="0 0 120 120"' + size + delay + label + ' xmlns="http://www.w3.org/2000/svg">' +
      '<circle class="halo" cx="60" cy="62" r="56" fill="' + L.bg + '" opacity="0.2"/>' +
      '<g class="body">' +
        (L.back || []).map(function (p) { return BACK[p](L, mood); }).join('') +
        '<circle class="head" cx="60" cy="64" r="36" fill="' + L.skin + '"/>' +
        '<ellipse cx="47" cy="47" rx="13" ry="8" fill="' + WHITE + '" opacity="0.13"/>' +
        front.map(function (p) { return FRONT[p](L, mood); }).join('') +
        eyes +
        (L.mouth === false ? '' : mouth(mood, L.mouthDy)) +
        '<circle cx="60" cy="64" r="36" fill="none" stroke="' + INK + '" stroke-opacity="0.22" stroke-width="2"/>' +
      '</g></svg>';
  }

  // A stone as a small gem. color from A.STONES. pulse = true adds the soft glow animation.
  function gem(color, opts) {
    opts = opts || {};
    const size = opts.size ? ' width="' + opts.size + '" height="' + opts.size + '"' : '';
    return '<svg class="gem' + (opts.pulse ? ' gem-pulse' : '') + '" viewBox="0 0 24 24"' + size + ' aria-hidden="true" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M12 2 L21 9 L12 22 L3 9 Z" fill="' + color + '"/>' +
      '<path d="M12 2 L21 9 L12 12 L3 9 Z" fill="#FFFFFF" opacity="0.22"/>' +
      '<path d="M3 9 H21 M8 9 L12 2 L16 9 L12 22 Z" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="1" fill="none" stroke-linejoin="round"/>' +
      '</svg>';
  }

  // A simple hash so each fighter blinks at its own time.
  function delayFor(id) { return -((A.hash(id) % 50) / 10); }

  A.faces = { BACK: Object.keys(BACK), FRONT: Object.keys(FRONT), EYES: Object.keys(EYES), svg: svg, gem: gem, delayFor: delayFor, INK: INK };
})();
