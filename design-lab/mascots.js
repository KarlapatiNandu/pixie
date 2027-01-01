/* Pixie design lab: four mascots, six moods each, drawn as code (ADR 0011).
 * Every mascot has its own construction, eyes, limbs and acting. Nothing is a shared face template.
 *   Ledger  notepad creature   ink-dot eyes over brass half-specs, noodle limbs, the page itself talks
 *   Pixie   gremlin sprite     huge amber eyes, ears wider than its body, wings, one fang
 *   Audit   British Shorthair  copper eyes under heavy lids, acts with whole-body poses
 *   Barb    potted cactus      tiny bead eyes and one unibrow, acts with arms, spines and flower
 * draw(mood, {mini}) returns SVG markup in a 200 x 200 box. mini is the Dynamic Island cut:
 * head crop, no props or fine detail. Pixie also has 'writing', for the moment after a log is sent, and 'holding', for carrying an hour.
 * Accent-colored parts follow the active palette.
 */
(function (root) {
  'use strict';
  const MOODS = ['supervising', 'pleased', 'suspicious', 'disappointed', 'roasting', 'sleepy'];
  const ACC = 'var(--accent,#FFC53D)';
  let uid = 0;

  const f = (d, fill, x = '') => `<path d="${d}" style="fill:${fill}" ${x}/>`;
  const s = (d, stroke, w, x = '') =>
    `<path d="${d}" style="fill:none;stroke:${stroke};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round" ${x}/>`;
  const el = (cx, cy, rx, ry, fill, x = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" style="fill:${fill}" ${x}/>`;
  const g = (inner, t = '', cls = '', origin = '') => {
    const body = cls ? `<g class="${cls}"${origin ? ` style="transform-origin:${origin}"` : ''}>${inner}</g>` : inner;
    return t ? `<g transform="${t}">${body}</g>` : body;
  };
  const mirror = (inner, axis) => `<g transform="translate(${axis * 2} 0) scale(-1 1)">${inner}</g>`;
  const shadow = (cx, rx, y = 188, cls = '') => el(cx, y, rx, 5, 'rgba(0,0,0,.38)', `class="m-shadow ${cls}"`);
  const zzz = (x, y, c) => [[0, 0, 7, 0], [13, -15, 10, .5], [30, -34, 13, 1]].map(([dx, dy, k, d]) =>
    s(`M${x + dx} ${y + dy} h${k} l${-k} ${k} h${k}`, c, 3.4, 'class="m-z"')
      .replace('style="fill:none', `style="animation-delay:${d}s;fill:none`)).join('');

  /* An eyeball with real lids: everything is clipped to the ball so lids never spill. */
  function eye(o) {
    const id = 'mc' + (++uid);
    const { cx, cy, rx, ry, ball, pupil, px = 0, py = 0, prx, pry, shine = 0, lid, top = 0, bottom = 0, tilt = 0, rim } = o;
    const T = cy - ry - 8, topH = 8 + ry * 2 * top, botY = cy + ry - ry * 2 * bottom;
    return `<clipPath id="${id}"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/></clipPath>
      <g class="m-blink" style="transform-origin:${cx}px ${cy}px"><g clip-path="url(#${id})">
      ${el(cx, cy, rx, ry, ball)}<g class="m-look">${el(cx + px, cy + py, prx, pry, pupil)}${shine ? el(cx + px - prx * .3, cy + py - pry * .42, shine, shine, '#fff') : ''}</g>
      ${top ? `<rect x="${cx - rx - 12}" y="${T}" width="${rx * 2 + 24}" height="${topH}" transform="rotate(${tilt} ${cx} ${T + topH})" style="fill:${lid}"/>` : ''}
      ${top && rim ? `<rect x="${cx - rx - 12}" y="${T + topH - 1.5}" width="${rx * 2 + 24}" height="3" transform="rotate(${tilt} ${cx} ${T + topH})" style="fill:${rim}"/>` : ''}
      ${bottom ? `<rect x="${cx - rx - 12}" y="${botY}" width="${rx * 2 + 24}" height="${ry * 2}" style="fill:${lid}"/>` : ''}
      </g></g>`;
  }

  /* ───────────────────────── 1. Ledger, the notepad ───────────────────────── */
  function ledger(m, mini) {
    const ink = '#2A2833', paper = '#F8EDD6', line = '#CDBB95', edge = '#E2D0A8', cover = '#8C5A3C', red = '#D9432F', brass = '#C98A1E';
    const rot = { supervising: 0, pleased: -4, suspicious: 7, disappointed: 5, roasting: -7, sleepy: 9 }[m];

    const pencil = (x, y, r, cls = '', o = '') => g(
      f('M-6 -44 H6 V22 H-6 Z', ACC) + f('M1.5 -44 H6 V22 H1.5 Z', 'rgba(0,0,0,.16)') +
      f('M-6 -52 H6 V-44 H-6 Z', '#B9BEC9') + f('M-6 -56 Q-6 -63 0 -63 Q6 -63 6 -56 V-52 H-6 Z', '#F08C84') +
      f('M-6 22 H6 L0 38 Z', '#F1D3A2') + f('M-2.4 31.6 H2.4 L0 38 Z', ink), `translate(${x} ${y}) rotate(${r})`, cls, o);

    const eyes = {
      supervising: el(85, 85, 5.2, 6.4, ink) + el(117, 85, 5.2, 6.4, ink) + el(83.4, 82.6, 1.7, 2, '#fff') + el(115.4, 82.6, 1.7, 2, '#fff'),
      pleased: s('M77 87 Q84 77 91 87', ink, 4.4) + s('M109 87 Q116 77 123 87', ink, 4.4),
      suspicious: f('M78 82 H93 Q92 91 85.5 91 Q79 91 78 82Z', ink) + f('M110 79 H124 Q124 91 117 91 Q110 91 110 79Z', ink) + el(82.5, 85, 1.6, 1.6, '#fff') + el(114, 83, 1.7, 1.7, '#fff'),
      disappointed: el(83, 92, 4.8, 5.4, ink) + el(114, 92, 4.8, 5.4, ink) + s('M75 86 Q83 83 91 88', ink, 3.4) + s('M107 88 Q115 83 123 86', ink, 3.4),
      roasting: el(86, 85, 5.4, 6.6, ink) + el(116, 85, 5.4, 6.6, ink) + el(84.4, 82.4, 1.8, 2.1, '#fff') + el(114.4, 82.4, 1.8, 2.1, '#fff'),
      sleepy: s('M77 86 Q84 92 91 86', ink, 4) + s('M109 86 Q116 92 123 86', ink, 4)
    }[m];
    const brows = {
      supervising: s('M77 72 Q84 68 91 71', ink, 4) + s('M110 71 Q117 68 124 72', ink, 4),
      pleased: s('M76 70 Q83 64 91 68', ink, 4) + s('M109 68 Q117 64 124 70', ink, 4),
      suspicious: s('M76 77 L93 79', ink, 4.6) + s('M108 68 Q117 61 126 68', ink, 4.6),
      disappointed: s('M75 78 L89 71', ink, 4) + s('M111 71 L125 78', ink, 4),
      roasting: s('M75 68 L92 76', ink, 5) + s('M109 76 L127 65', ink, 5),
      sleepy: s('M78 75 Q84 72 90 75', ink, 3) + s('M110 75 Q116 72 122 75', ink, 3)
    }[m];
    const sy = { supervising: 94, pleased: 93, suspicious: 94, disappointed: 99, roasting: 94, sleepy: 98 }[m];
    const specs = ['84', '117'].map(x => `<path d="M${x - 13} ${sy} a13 11 0 0 0 26 0 Z" style="fill:rgba(255,255,255,.38);stroke:${brass};stroke-width:3.2;stroke-linejoin:round"/>`).join('') +
      s(`M97 ${sy + 1} Q100.5 ${sy - 3} 104 ${sy + 1}`, brass, 3.2);
    const mouth = {
      supervising: s('M93 114 H109', ink, 4),
      pleased: s('M88 111 Q101 124 114 110', ink, 4.4),
      suspicious: s('M91 116 Q97 111 102 115 T113 112', ink, 4),
      disappointed: s('M90 120 Q101 111 112 120', ink, 4.2),
      roasting: f('M84 109 Q101 113 120 105 Q119 127 102 127 Q87 127 84 109Z', ink) + f('M93 121 Q102 115 112 120 Q108 127 102 127 Q96 127 93 121Z', '#E8685A') + f('M88 110.5 Q101 113.5 116 108 L115.5 112 Q102 116.5 89 114Z', '#fff'),
      sleepy: el(101, 116, 4.6, 5.4, ink)
    }[m];
    const page = {
      supervising: [134, 144, 154].map((y, i) => s(`M80 ${y} H${[128, 118, 104][i]}`, line, 3)).join('') + [134, 144].map(y => s(`M66 ${y - 1} l3 3.5 l5 -7`, red, 2.8)).join(''),
      pleased: s('M82 144 L95 156 L120 129', '#2F9E63', 8),
      suspicious: [136, 146].map((y, i) => s(`M66 ${y} H${[100, 92][i]}`, line, 3)).join('') + s('M112 135 Q113 127 121 128 Q129 130 126 138 Q123 142 119 145', red, 4.6) + el(118, 153, 2.9, 2.9, red),
      disappointed: [134, 144, 154].map((y, i) => s(`M66 ${y} H${[126, 114, 104][i]}`, line, 3) + s(`M63 ${y + 1} l${[66, 54, 44][i]} -3`, red, 2.6)).join(''),
      roasting: s('M66 141 Q70 133 77 136 M66 141 Q66 156 75 155 Q84 153 82 142 Q80 134 73 136', red, 4) + s('M98 133 L88 158', red, 4) + s('M104 138 L109 134 V156', red, 4) + s('M124 135 Q116 137 117 146 Q118 156 125 154 Q132 150 130 142 Q129 135 124 135', red, 4),
      sleepy: s('M66 136 H96 Q104 136 106 141 Q110 152 122 150', line, 3.2)
    }[m];

    const body =
      (mini ? f('M60 42 H146 Q156 42 156 52 V134 Q156 144 146 144 H66 Z', cover) + f('M54 54 Q54 44 64 44 H138 Q148 44 148 54 V130 Q148 140 138 140 H64 Q54 140 54 130 Z', paper) :
      f('M58 42 H146 Q156 42 156 52 V158 Q156 168 146 168 H66 Z', cover) +
      f('M56 46 H142 Q152 46 152 56 V156 Q152 166 142 166 H62 Q54 166 54 158 Z', edge) +
      f('M54 54 Q54 44 64 44 H138 Q148 44 148 54 V138 L124 164 H64 Q54 164 54 154 Z', paper)) +
      (mini ? '' : f('M148 138 L124 164 Q129 150 126 143 Q136 144 148 138Z', '#CDB98C')) +
      (mini ? '' : page) +
      [66, 83.5, 101, 118.5, 136].map(x => el(x, 56, 3.4, 3.4, '#5A4A3A') + `<rect x="${x - 3}" y="33" width="6" height="24" rx="3" style="fill:#D5D9E2"/><rect x="${x + .6}" y="34" width="2" height="22" rx="1" style="fill:#8D93A3"/>`).join('') +
      eyes + specs + brows + mouth +
      (m === 'pleased' ? el(72, 104, 6, 4, 'rgba(232,104,90,.42)') + el(130, 104, 6, 4, 'rgba(232,104,90,.42)') : '');

    if (mini) return g(body, `rotate(${rot * .6} 100 100)`);

    const limb = '#F8EDD6';
    const leg = (d, sx, sy2, flip) => s(d, limb, 5.6) + f(`M${sx - 7} ${sy2 + 5} Q${sx - 7} ${sy2 - 5} ${sx + 1} ${sy2 - 4} Q${sx + 12} ${sy2 - 3} ${sx + 13} ${sy2 + 5} Z`, cover, flip ? `transform="translate(${sx * 2} 0) scale(-1 1)"` : '');
    const hand = (x, y) => el(x, y, 6.8, 6.4, paper);
    const legs = m === 'sleepy'
      ? leg('M80 164 Q70 172 58 180', 54, 182, true) + leg('M120 164 Q132 172 142 180', 146, 182)
      : m === 'roasting' ? leg('M78 160 Q72 172 66 180', 64, 182, true) + leg('M118 162 Q126 170 130 180', 132, 182)
        : leg('M82 160 V180', 80, 182, true) + leg('M118 160 V180', 120, 182);
    const acts = {
      supervising: [s('M56 118 Q36 128 42 142 Q46 148 58 144', limb, 5.6) + hand(59, 143),
        s('M150 116 Q172 120 168 104', limb, 5.6) + pencil(169, 92, 14, 'm-tap', '0px 6px') + hand(168, 102)],
      pleased: [s('M56 114 Q34 110 30 88', limb, 5.6) + hand(30, 86),
        s('M150 112 Q172 104 174 84', limb, 5.6) + pencil(175, 72, 24, 'm-tap', '0px 6px') + hand(174, 82)],
      suspicious: [s('M56 120 Q36 124 40 140 Q44 148 58 142', limb, 5.6) + hand(59, 141),
        s('M150 122 Q172 134 176 116', limb, 5.6) + pencil(172, 106, 28) + hand(175, 112)],
      disappointed: [s('M55 118 Q38 134 40 156', limb, 5.6) + hand(40, 158),
        s('M150 118 Q168 134 166 152', limb, 5.6) + pencil(167, 146, 6) + hand(166, 154)],
      roasting: [s('M56 118 Q34 122 40 138 Q46 146 58 138', limb, 5.6) + hand(58, 138),
        s('M150 114 Q182 108 182 80', limb, 5.6) + pencil(184, 66, 192, 'm-jab', '0px 0px') + hand(182, 76)],
      sleepy: [s('M56 122 Q42 138 48 156', limb, 5.6) + hand(48, 158),
        s('M152 126 Q170 142 164 160', limb, 5.6) + hand(164, 162) + pencil(152, 183, 84)]
    }[m];
    return shadow(100, 54) + legs +
      g(acts[0] + body, `rotate(${rot} 100 168)`, m === 'roasting' ? 'm-bounce' : 'm-breathe', '100px 168px') + acts[1] +
      (m === 'sleepy' ? zzz(166, 48, paper) : '') +
      (m === 'roasting' ? s('M30 64 L18 54 M24 82 L10 80 M42 48 L36 34', red, 4.6) : '') +
      (m === 'pleased' ? s('M28 62 v-12 M22 56 h12', ACC, 3.6) + s('M46 40 v-8 M42 36 h8', ACC, 3) : '');
  }

  /* ───────────────────────── 2. Pixie, the gremlin ───────────────────────── */
  function pixie(m, mini) {
    const skin = '#D94F8C', dark = '#A32F6B', deep = '#5E1740', light = '#F58DB4', belly = '#F9B4CB', amber = '#FFE27A', night = '#2B0F24';
    const earL = { supervising: 0, pleased: 20, suspicious: 26, disappointed: -38, roasting: 8, sleepy: -46, writing: -8, holding: 12 }[m];
    const earR = { supervising: 0, pleased: 20, suspicious: -22, disappointed: -38, roasting: 8, sleepy: -46, writing: -8, holding: 12 }[m];
    const ear = (r, cls) => g(f('M72 70 C50 50 26 44 4 48 C10 58 13 62 21 67 C20 72 24 77 32 80 C34 88 48 100 70 102 Z', skin) +
      f('M66 78 C50 62 34 56 18 54 C26 66 44 88 66 94 Z', dark), `rotate(${r} 68 86)`, cls, '68px 86px');
    const ears = ear(earL, 'm-ear') + mirror(ear(earR, 'm-ear'), 100);

    const wingShape = f('M0 0 C-6 -26 -40 -52 -62 -42 C-80 -32 -58 -2 0 0Z', 'rgba(178,244,232,.8)') + s('M-6 -5 C-24 -18 -40 -28 -56 -32 M-20 -14 C-34 -14 -44 -18 -58 -22', 'rgba(255,255,255,.75)', 1.8) +
      f('M0 2 C-26 -2 -58 10 -54 26 C-48 42 -14 26 0 2Z', 'rgba(140,222,214,.72)') + s('M-6 6 C-22 10 -36 16 -46 24', 'rgba(255,255,255,.65)', 1.8);
    const wr = { supervising: 0, pleased: 14, suspicious: -6, disappointed: -16, roasting: 20, sleepy: -20, writing: -4, holding: 18 }[m];
    const speed = { supervising: 'm-flap', pleased: 'm-flap', suspicious: 'm-flap', disappointed: 'm-flap slow', roasting: 'm-flap fast', sleepy: '', writing: 'm-flap', holding: 'm-flap fast' }[m];
    const wing = g(wingShape, `translate(92 136) rotate(${wr})`, speed, '0px 0px');

    const E = o => eye(Object.assign({ cy: 88, rx: 17, ry: 18, ball: amber, pupil: night, prx: 8.5, pry: 11, shine: 3.4, lid: skin, rim: dark }, o));
    const eyes = {
      supervising: E({ cx: 80, top: .16, py: 1 }) + E({ cx: 120, top: .16, py: 1 }),
      pleased: E({ cx: 80, prx: 11.5, pry: 13.5, shine: 4.6, bottom: .24 }) + E({ cx: 120, prx: 11.5, pry: 13.5, shine: 4.6, bottom: .24 }),
      suspicious: E({ cx: 80, top: .5, px: 6, py: 4, prx: 6.5, pry: 8, bottom: .12, shine: 2.4 }) + E({ cx: 120, top: .2, px: 6, py: 2, prx: 6.5, pry: 8, shine: 2.4 }),
      disappointed: E({ cx: 80, top: .42, tilt: -16, py: 7, px: -2, prx: 8, pry: 9, shine: 2.6 }) + E({ cx: 120, top: .42, tilt: 16, py: 7, px: -2, prx: 8, pry: 9, shine: 2.6 }),
      roasting: E({ cx: 80, top: .3, tilt: 17, prx: 4.5, pry: 6.5, shine: 1.8 }) + E({ cx: 120, top: .3, tilt: -17, prx: 4.5, pry: 6.5, shine: 1.8 }),
      sleepy: el(80, 88, 17, 18, '#C9447F') + el(120, 88, 17, 18, '#C9447F') + s('M64 92 Q80 104 96 92', deep, 4) + s('M104 92 Q120 104 136 92', deep, 4),
      writing: E({ cx: 80, top: .36, px: -1, py: 8, prx: 8.5, pry: 9.5, shine: 3 }) + E({ cx: 120, top: .36, px: -5, py: 8, prx: 8.5, pry: 9.5, shine: 3 }),
      holding: E({ cx: 80, top: .1, tilt: 12, prx: 10.5, pry: 12.5, shine: 4, bottom: .14 }) + E({ cx: 120, top: .1, tilt: -12, prx: 10.5, pry: 12.5, shine: 4, bottom: .14 })
    }[m];
    const fang = (x, y) => f(`M${x - 3.6} ${y} h7.2 l-3.6 8.5 Z`, '#FFF8EE');
    const mouth = {
      supervising: s('M88 114 Q100 119 113 111', deep, 4) + fang(108, 113),
      pleased: f('M80 109 Q100 116 120 109 Q117 128 100 128 Q83 128 80 109Z', deep) + f('M90 122 Q100 116 110 122 Q106 128 100 128 Q94 128 90 122Z', '#FF9DB0') + fang(89, 111.5) + fang(111, 111.5),
      suspicious: s('M90 116 Q101 110 112 115', deep, 4) + fang(107, 113),
      disappointed: s('M89 119 Q100 110 111 119', deep, 4),
      roasting: f('M74 106 Q100 114 126 104 Q126 131 101 131 Q78 131 74 106Z', deep) + f('M88 124 Q101 116 114 123 Q110 131 101 131 Q93 131 88 124Z', '#FF7E96') + fang(83, 109) + fang(94, 110.5) + fang(107, 110) + fang(118, 107.5),
      sleepy: el(100, 115, 4.5, 4, deep),
      holding: f('M82 108 Q100 114 118 108 Q115 124 100 124 Q85 124 82 108Z', deep) + fang(90, 110) + fang(110, 110),
      writing: f('M103 113 Q104 123 109.5 122 Q114 120 111.5 111Z', '#FF9DB0') + s('M89 113 Q101 118 113 110', deep, 4) + fang(94, 114)
    }[m];
    const head =
      f('M58 86 C56 58 76 46 100 46 C124 46 144 58 142 86 C141 112 122 128 100 128 C78 128 59 112 58 86Z', skin) +
      f('M66 74 C72 58 86 52 100 52 C90 56 76 62 66 74Z', light, 'opacity=".75"') +
      eyes + mouth + f('M97 101 q3 -3 6 0 q-1 3.5 -3 3.5 t-3 -3.5Z', dark) +
      (mini ? '' : [[68, 109], [73, 113], [66, 115], [132, 109], [127, 113], [134, 115]].map(([x, y]) => el(x, y, 1.5, 1.5, dark)).join(''));
    const tuft = f({
      disappointed: 'M84 52 C82 40 92 36 102 38 C116 36 124 42 128 50 C120 46 116 48 114 54 Z',
      sleepy: 'M84 52 C82 40 92 36 102 38 C116 36 124 42 128 50 C120 46 116 48 114 54 Z',
      roasting: 'M78 54 C70 38 80 30 78 16 C88 22 90 30 93 32 C96 24 98 14 104 4 C110 16 108 26 112 32 C116 28 120 22 128 18 C126 32 130 42 120 54 Z'
    }[m] || 'M84 52 C78 38 88 32 88 20 C96 24 98 30 100 32 C104 26 104 18 112 12 C114 26 122 38 114 53 Z', deep);
    const face = tuft + head;
    if (mini) { const e = g(ear(earL, ''), 'translate(20 22) scale(.74)'); const e2 = g(ear(earR, ''), 'translate(20 22) scale(.74)'); return e + mirror(e2, 100) + face; }

    const clip = (x, y, r, sheet) => g(`<rect x="-14" y="-18" width="28" height="36" rx="4" style="fill:#7A4B2E"/><rect x="-10.5" y="-12" width="21" height="27" rx="2" style="fill:#FFF8EE"/><rect x="-6" y="-21" width="12" height="7" rx="2.5" style="fill:${ACC}"/>` + sheet, `translate(${x} ${y}) rotate(${r})`);
    const lines = s('M-6 -5 H6 M-6 1 H4 M-6 7 H6', '#C9A8B8', 2.2);
    const hand = (x, y) => el(x, y, 6, 5.6, skin);
    /* Writing: the pad is held up, the body stays still, only the hand works. The pencil tip and the three lines share one 2.4 s loop
     * (lab.css, m-write). Timing after Google's animated writing hand emoji: short quick strokes, a lift back to the left, a pause. */
    const writing = () => g(`<rect x="-15" y="-18" width="30" height="37" rx="4" style="fill:#7A4B2E"/><rect x="-11.5" y="-12.5" width="23" height="28.5" rx="2" style="fill:#FFF8EE"/><rect x="-6" y="-21" width="12" height="7" rx="2.5" style="fill:${ACC}"/>` +
      ['M-8 -5 q2 -3 4 0 t4 0 t4 0 t4 0', 'M-8 2 q2 -3 4 0 t4 0 t4 0', 'M-8 9 q2 -3 4 0 t4 0 t4 0 t4 0'].map((d, k) => s(d, dark, 1.9, `pathLength="1" class="m-ink ink${k + 1}"`)).join('') +
      el(-15, 3, 5.2, 4.8, skin) + `<g class="m-arm">${s('M5 -5 Q19 3 19 -13', skin, 5.8)}</g>` +
      `<g class="m-write">${g(f('M0 0 L-2.4 -5 L2.4 -5Z', night) + `<rect x="-2.4" y="-21" width="4.8" height="16" style="fill:#FFC53D"/><rect x="-2.4" y="-24.5" width="4.8" height="4.5" rx="1.6" style="fill:${light}"/>`, 'rotate(32)')}${el(5.2, -6.5, 4.9, 4.6, skin)}</g>`, 'translate(88 156) rotate(-7) scale(1.46)');
    const arms = {
      supervising: s('M86 138 Q72 146 78 154', skin, 7) + clip(70, 156, -10, lines) + hand(80, 156) + s('M114 138 Q130 144 138 134', skin, 7) + hand(139, 133) + s('M139 133 L146 122', skin, 5),
      pleased: s('M86 138 Q66 138 58 150', skin, 7) + clip(52, 160, -24, s('M-6 1 l4 5 l8 -11', '#2F9E63', 3.6)) + hand(60, 151) + s('M114 138 Q134 138 142 150', skin, 7) + hand(143, 151),
      suspicious: s('M86 138 Q80 150 92 151', skin, 7) + s('M114 138 Q122 148 106 150', skin, 7) + clip(100, 156, 0, s('M-3.5 -5 Q-2 -9 1.5 -8 Q5 -6 2 -2 L0 1 M0 6 v.2', '#D9432F', 3)) + hand(86, 152) + hand(114, 152),
      disappointed: s('M86 138 Q74 150 74 162', skin, 7) + clip(72, 172, -14, s('M-6 -5 H6 M-6 1 H4 M-6 7 H6', '#C9A8B8', 2.2) + s('M-8 9 L8 -8', '#D9432F', 2.6)) + hand(74, 162) + s('M114 138 Q126 150 126 162', skin, 7) + hand(126, 163),
      roasting: s('M86 138 Q66 148 72 160', skin, 7) + hand(73, 160) + s('M114 138 Q136 142 150 134', skin, 7) + hand(151, 133) + s('M152 132 L166 128', skin, 5.5),
      sleepy: s('M88 146 Q84 160 98 162', skin, 7) + s('M112 146 Q118 160 104 162', skin, 7),
      writing: s('M86 138 Q60 142 67 158', skin, 7) + writing(),
      holding: s('M86 134 Q66 134 70 150', skin, 7) + hand(71, 152) + s('M114 134 Q134 134 130 150', skin, 7) + hand(129, 152)   // both hands on an hour; the app draws the hour itself
    }[m];
    const foot = (x, y, r) => g(f('M-5 -8 C-5 -2 -12 0 -12 5 Q-12 8 -8 8 H6 Q8 2 5 -8Z', skin) + s('M-7 7.5 v-3 M-3 7.5 v-3', dark, 1.4), `translate(${x} ${y}) rotate(${r})`);
    const feet = m === 'sleepy'
      ? foot(80, 178, 0) + mirror(foot(80, 178, 0), 100)
      : m === 'pleased' || m === 'holding' ? foot(82, 170, 26) + mirror(foot(82, 170, 26), 100)
        : m === 'roasting' ? foot(88, 172, 14) + mirror(foot(78, 168, 34), 100) : foot(89, 172, 4) + mirror(foot(89, 174, 4), 100);
    const torso = f('M84 122 C74 144 78 166 100 167 C122 166 126 144 116 122Z', skin) + f('M90 134 C84 150 88 162 100 162 C112 162 116 150 110 134Z', belly);
    const dy = { supervising: -2, pleased: -12, suspicious: 0, disappointed: 8, roasting: -6, sleepy: 4, writing: -2, holding: -4 }[m];
    const tilt = { writing: -5, suspicious: 9, disappointed: -4, sleepy: -10, roasting: -4, pleased: 4 }[m] || 0;
    const headG = g(ears + face, `rotate(${tilt} 100 126)`, m === 'writing' ? 'm-nod' : '', '100px 126px');
    return shadow(100, m === 'sleepy' ? 44 : m === 'pleased' ? 20 : 30, 189) +
      g(wing + mirror(wing, 100) + feet + torso + headG + arms, `translate(0 ${dy})`, m === 'sleepy' || m === 'writing' ? 'm-breathe' : m === 'roasting' ? 'm-hover fast' : 'm-hover', '100px 180px') +
      (m === 'sleepy' ? zzz(146, 46, light) : '') +
      (m === 'roasting' ? s('M170 108 l12 -6 M172 120 h13 M168 132 l12 7', ACC, 4) : '') +
      (m === 'pleased' ? [[24, 34, 5], [176, 28, 6], [160, 12, 3.5]].map(([x, y, r]) => f(`M${x} ${y - r * 1.7} Q${x} ${y} ${x + r * 1.7} ${y} Q${x} ${y} ${x} ${y + r * 1.7} Q${x} ${y} ${x - r * 1.7} ${y} Q${x} ${y} ${x} ${y - r * 1.7}Z`, ACC, 'class="m-twinkle"')).join('') : '');
  }

  /* ───────────────────────── 3. Audit, the cat ───────────────────────── */
  function audit(m, mini) {
    const fur = '#8791B0', shade = '#6B7494', deep = '#454C68', pale = '#B4BCD3', copper = '#F59B2E', pup = '#1D1A26', nose = '#3A3F57';
    /* Head is drawn around (0,0): wide, heavy-cheeked, short-eared. */
    const head = (mood, back) => {
      const flat = mood === 'roasting', side = mood === 'suspicious';
      const earUp = f('M-47 -16 C-50 -34 -50 -47 -45 -55 C-43 -58 -40 -58 -37 -56 C-26 -50 -16 -42 -9 -33 Z', fur) + (back ? '' : f('M-41 -26 C-43 -37 -43 -43 -41 -48 C-33 -43 -26 -38 -20 -32 Z', '#C98FA0'));
      const earFlat = f('M-40 -22 C-54 -30 -66 -32 -74 -28 C-77 -26 -76 -23 -74 -21 C-66 -10 -56 -4 -44 -2 Z', fur) + f('M-46 -20 C-56 -26 -62 -27 -68 -25 C-62 -17 -56 -12 -48 -10 Z', '#C98FA0');
      const L = flat ? earFlat : earUp, R = flat ? earFlat : side ? g(earUp, 'rotate(-26 -34 -28)') : earUp;
      const skull = f('M-52 2 C-54 -28 -32 -42 0 -42 C32 -42 54 -28 52 2 C51 27 31 39 0 39 C-31 39 -51 27 -52 2Z', fur);
      const ears = L + mirror(R, 0);
      if (back) return ears + skull + s('M-10 -34 V-20 M0 -36 V-18 M10 -34 V-20', shade, 5);
      const E = o => eye(Object.assign({ cy: -3, rx: 14.5, ry: 13.5, ball: copper, pupil: pup, prx: 4.5, pry: 10, shine: 2.4, lid: fur, rim: deep }, o));
      const eyes = {
        supervising: E({ cx: -23, top: .42 }) + E({ cx: 23, top: .42 }),
        pleased: s('M-37 -4 Q-23 9 -9 -4', deep, 4.6) + s('M9 -4 Q23 9 37 -4', deep, 4.6),
        suspicious: E({ cx: -23, top: .5, bottom: .2, px: 8, prx: 3.4 }) + E({ cx: 23, top: .36, bottom: .2, px: 8, prx: 3.4 }),
        disappointed: E({ cx: -23, top: .56, px: -8, py: 3, prx: 5 }) + E({ cx: 23, top: .56, px: -8, py: 3, prx: 5 }),
        roasting: E({ cx: -23, top: .22, tilt: 15, prx: 2.6, pry: 9 }) + E({ cx: 23, top: .22, tilt: -15, prx: 2.6, pry: 9 }),
        sleepy: s('M-36 2 H-11', deep, 4.6) + s('M11 2 H36', deep, 4.6)
      }[mood];
      const mz = el(-10.5, 20, 13.5, 11, pale) + el(10.5, 20, 13.5, 11, pale);
      const nz = f('M-6 9 Q0 6.5 6 9 Q4 15.5 0 16 Q-4 15.5 -6 9Z', nose);
      const mouth = {
        supervising: s('M-10 26 Q-4 20 0 20 Q4 20 10 26', nose, 3),
        pleased: s('M-12 20 Q-7 27 0 20 Q7 27 12 20', nose, 3),
        suspicious: s('M-9 25 Q0 19 10 23', nose, 3),
        disappointed: s('M-11 28 Q0 18 11 28', nose, 3.2),
        roasting: f('M-13 19 Q0 23 13 19 Q14 37 0 38 Q-14 37 -13 19Z', '#3A1526') + f('M-7 32 Q0 27 7 32 Q4 37.5 0 37.5 Q-4 37.5 -7 32Z', '#E77C8E') + f('M-10 20.5 h6 l-3 8Z M4 20.5 h6 l-3 8Z', '#fff'),
        sleepy: s('M-8 23 Q-4 27 0 22 Q4 27 8 23', nose, 2.8)
      }[mood];
      const wh = mini ? '' : [[-1], [1]].map(([k]) => s(`M${k * 26} 18 L${k * 60} ${flat ? 8 : 13} M${k * 26} 23 L${k * 60} ${flat ? 24 : 25}`, 'rgba(232,236,248,.65)', 1.7)).join('');
      return ears + skull + s('M-9 -33 V-24 M0 -35 V-22 M9 -33 V-24', shade, 4.5) + eyes + mz + nz + mouth + wh;
    };
    if (mini) return g(head(m), m === 'roasting' ? 'translate(100 96) scale(.96)' : 'translate(100 104) scale(1.12)');

    const collar = (x, y, w) => s(`M${x - w} ${y} Q${x} ${y + 12} ${x + w} ${y}`, ACC, 7) + el(x, y + 13, 6, 6, '#F7E3A8') + el(x, y + 14, 1.8, 1.8, '#8A6A1E');
    const paw = (x, y) => el(x, y, 15, 8.5, pale) + s(`M${x - 4.5} ${y + 1} v5 M${x + 4.5} ${y + 1} v5`, shade, 2);
    const loaf = f('M26 184 C10 180 14 146 26 128 C40 106 76 98 112 100 C156 102 186 124 186 156 C186 176 176 186 160 186 H36 Q30 186 26 184Z', fur) +
      f('M118 186 C160 182 172 164 166 134 C180 144 186 152 186 160 C185 178 176 186 160 186Z', shade);
    const tail = (d, cls, o) => g(s(d, shade, 15), '', cls, o);

    if (m === 'supervising') return shadow(100, 88, 187) + g(loaf, '', 'm-breathe', '100px 186px') + tail('M176 172 C168 190 132 188 118 179', 'm-tail', '176px 172px') +
      paw(58, 179) + paw(92, 179) + collar(76, 124, 30) + g(head(m), 'translate(76 92)');
    if (m === 'suspicious') return shadow(100, 88, 187) + tail('M170 172 C196 170 192 138 176 128', 'm-tail fast', '170px 172px') + g(loaf, 'translate(0 24) scale(1 .87)') +
      paw(58, 180) + paw(92, 180) + g(head(m), 'translate(76 118) rotate(-7)');
    if (m === 'pleased') return shadow(98, 62, 187) + tail('M134 176 C178 178 180 136 164 112 C154 94 168 78 180 86', 'm-tail', '134px 176px') +
      g(f('M50 186 C40 150 56 112 92 110 C132 110 146 150 140 186Z', fur) + f('M74 122 C66 150 70 172 92 176 C114 172 118 150 110 122Z', pale), '', 'm-breathe', '96px 186px') +
      paw(76, 180) + paw(108, 180) + collar(92, 112, 28) + g(head(m), 'translate(92 78) rotate(-5)');
    if (m === 'disappointed') return shadow(98, 66, 187) +
      g(f('M44 186 C30 146 58 104 98 104 C140 104 166 146 152 186Z', fur) + f('M98 104 C140 104 166 146 152 186 H128 C140 150 128 118 98 104Z', shade) + s('M80 128 Q98 134 116 128 M74 146 Q98 153 122 146', shade, 5), '', 'm-breathe', '98px 186px') +
      tail('M118 180 C84 194 48 188 26 176', 'm-tail', '118px 180px') +
      g(head(m, true), 'translate(96 78) rotate(5)', 'm-sulk', '0px 40px') + s('M66 111 Q96 122 126 113', ACC, 6);
    if (m === 'roasting') {
      const mug = g(f('M-13 -14 H13 L11 14 Q10 17 7 17 H-7 Q-10 17 -11 14Z', '#F4EFE6') + s('M13 -7 Q23 -6 21 3 Q19 9 11 8', '#F4EFE6', 4.5) + f('M-13 -14 H13 L12.5 -9 H-12.5Z', '#8A5636'), 'translate(171 150) rotate(26)', 'm-tip', '0px 0px');
      return f('M10 186 H156 V194 Q156 196 153 196 H13 Q10 196 10 194Z', '#6B4A38') +
        tail('M50 178 C20 180 10 156 18 138', 'm-tail fast', '50px 178px') +
        f('M36 187 C28 152 44 112 78 110 C116 110 130 150 124 187Z', fur) + f('M62 124 C56 150 60 172 80 178 C100 172 102 150 96 124Z', pale) +
        paw(64, 181) + mug + g(s('M108 146 Q126 158 143 153', fur, 17) + el(147, 152, 10.5, 9, pale) + s('M151 148 h5 M152 153 h5', shade, 1.8), '', 'm-push', '108px 146px') +
        collar(78, 112, 28) + g(head(m), 'translate(80 78) rotate(4)') +
        el(182, 116, 3, 4.2, '#8A5636') + el(191, 128, 2.2, 3.2, '#8A5636');
    }
    return shadow(100, 86, 187) + g(f('M18 160 C16 124 58 108 104 108 C152 108 186 128 184 158 C183 180 158 188 100 188 C44 188 19 182 18 160Z', fur) + f('M112 188 C160 186 172 164 160 126 C178 136 185 148 184 160 C182 180 158 188 112 188Z', shade), '', 'm-breathe', '100px 188px') +
      g(head(m), 'translate(66 146) rotate(-8) scale(.86)') + s('M178 160 C178 188 132 188 88 182', shade, 15) + zzz(120, 82, pale);
  }

  /* ───────────────────────── 4. Barb, the cactus ───────────────────────── */
  function barb(m, mini) {
    const green = '#3E9F68', dark = '#2A7A4E', light = '#74C48F', deep = '#123F29', spine = '#F3EBC8', clay = '#CC6B49', clayD = '#A34E33', clayL = '#E48B66';
    const arms = mini ? {   // short arms only: long ones read as legs at 28 pt
      supervising: ['M126 104 H138 Q149 104 149 93 V80'], pleased: ['M74 108 H62 Q51 108 51 97 V80', 'M126 108 H138 Q149 108 149 97 V80'],
      suspicious: ['M126 104 H138 Q149 104 149 93 V80'], disappointed: ['M74 98 H64 Q54 98 54 108 V114', 'M126 98 H136 Q146 98 146 108 V114'], roasting: [], sleepy: []
    }[m] : {
      supervising: ['M74 116 H56 Q44 116 44 104 V90', 'M126 102 H144 Q156 102 156 90 V72'],
      pleased: ['M74 110 H54 Q42 110 40 98 L34 64', 'M126 110 H146 Q158 110 160 98 L166 64'],
      suspicious: ['M74 108 H50 Q38 110 42 122 L56 134', 'M126 102 H144 Q156 102 156 90 V74'],
      disappointed: ['M74 104 H60 Q48 104 47 116 V130', 'M126 104 H140 Q152 104 153 116 V130'],
      roasting: ['M74 108 H48 Q36 110 41 122 L56 134', 'M126 108 H152 Q164 110 159 122 L144 134'],
      sleepy: ['M74 110 H62 Q50 110 50 120 V126', 'M126 110 H138 Q150 110 150 120 V126']
    }[m];
    const lean = { supervising: 0, pleased: 0, suspicious: 8, disappointed: -9, roasting: 0, sleepy: 11 }[m];
    const arm = (d) => s(d, green, 21);
    const armHi = (d) => s(d, light, 2.6, 'opacity=".55"');
    const long = m === 'roasting';
    const spines = [[71, 58, -1], [69, 76, -1], [70, 126, -1], [129, 58, 1], [131, 76, 1], [130, 126, 1]]
      .map(([x, y, k]) => long ? s(`M${x} ${y} l${k * 17} -7 M${x} ${y + 3} l${k * 18} 3`, spine, 3) : s(`M${x} ${y} l${k * 6} -3.5 M${x} ${y + 1} l${k * 6.5} 1.5`, spine, 2.2)).join('') +
      (long ? s('M78 44 L68 30 M88 37 L83 20 M112 37 L117 20 M122 44 L132 30', spine, 3) : '');

    const petal = (r, len, w, c) => `<g transform="rotate(${r})">${f(`M0 0 C${-w} ${-len * .4} ${-w * .8} ${-len} 0 ${-len} C${w * .8} ${-len} ${w} ${-len * .4} 0 0Z`, c)}</g>`;
    const bloom = (spread, len, w) => spread.map((r, i) => petal(r, len, w, i % 2 ? '#FF8FB1' : '#F2648F')).join('') + el(0, -3, 5, 4.5, '#FFD15C');
    const flower = {
      supervising: g(bloom([-58, 58, -30, 30, 0], 19, 8), 'translate(100 37)'),
      pleased: g(bloom([-100, 100, -68, 68, -34, 34, 0], 25, 10), 'translate(100 36)', 'm-bloom', '0px 0px'),
      suspicious: g(bloom([-26, 26, 0], 18, 7), 'translate(100 37)'),
      disappointed: s('M100 38 Q98 22 80 25', dark, 4) + g(bloom([-40, 40, -18, 18, 0], 17, 7), 'translate(80 25) rotate(-150)'),
      roasting: g(bloom([-84, 84, -56, 56, -28, 28, 0], 21, 8.5), 'translate(100 37)'),
      sleepy: g(petal(-12, 18, 7, '#C94A74') + petal(12, 18, 7, '#C94A74') + petal(0, 19, 6, '#F2648F') + f('M-7 0 Q-7 -8 0 -8 Q7 -8 7 0Z', dark), 'translate(100 38)')
    }[m];

    const bead = (cx, px, py, r = 7.5) => g(el(cx, 78, r, r, '#fff') + el(cx + px, 78 + py, 3.9, 3.9, deep), '', 'm-blink', `${cx}px 78px`);
    const brow = d => s(d, deep, 6.5);
    const face = {
      supervising: bead(87, 0, 1) + bead(113, 0, 1) + brow('M78 69.5 H122') + s('M93 97 H107', deep, 4),
      pleased: bead(87, 0, -1) + bead(113, 0, -1) + brow('M78 64 Q100 58 122 64') + s('M90 94 Q101 103 112 92', deep, 4.2) + el(77, 90, 5, 3.5, 'rgba(255,143,177,.55)') + el(123, 90, 5, 3.5, 'rgba(255,143,177,.55)'),
      suspicious: bead(87, 3.5, 1) + bead(113, 3.5, 1) + brow('M78 73 L100 71 Q112 60 123 62') + s('M92 98 L109 95', deep, 4),
      disappointed: bead(87, -1, 3.5) + bead(113, -1, 3.5) + brow('M77 74 Q88 65 100 65 Q112 65 123 74') + s('M91 101 Q100 93 109 101', deep, 4),
      roasting: f('M74 69 H126 Q127 69 127 71 L124 82 Q122 90 113 90 Q105 90 103 80 L101.5 76 H98.5 L97 80 Q95 90 87 90 Q78 90 76 82 L73 71 Q73 69 74 69Z', '#15131C') + s('M81 74 L87 84 M108 74 L114 84', 'rgba(255,255,255,.75)', 3) + s('M89 101 Q103 105 113 95', deep, 4.6),
      sleepy: s('M80 79 Q87 85 94 79', deep, 3.8) + s('M106 79 Q113 85 120 79', deep, 3.8) + brow('M80 68 Q100 71 120 68') + el(100, 97, 3.6, 3.2, deep)
    }[m];

    const stem = mini ? f('M69 112 V70 C69 47 82 35 100 35 C118 35 131 47 131 70 V112 Q131 128 115 128 H85 Q69 128 69 112Z', green) + f('M112 37 C124 42 131 53 131 70 V112 Q131 128 115 128 H113 Q117 122 117 112 V70 C117 55 116 44 112 37Z', dark) : f('M69 150 V70 C69 47 82 35 100 35 C118 35 131 47 131 70 V150Z', green) + f('M112 37 C124 42 131 53 131 70 V150 H117 V70 C117 55 116 44 112 37Z', dark) +
      s('M81 58 V63 M81 108 V136 M94 112 V138 M107 112 V138', light, 2.6, 'opacity=".7"');
    const plant = arms.map(arm).join('') + arms.map(armHi).join('') +
      (mini ? '' : g(spines, '', long ? 'm-spines' : '', '100px 90px')) + stem + face + flower;
    if (mini) return g(plant, `rotate(${lean * .6} 100 100)`);

    const pot = f('M63 150 H137 L129 184 Q128 189 122 189 H78 Q72 189 71 184Z', clay) + f('M118 150 H137 L129 184 Q128 189 122 189 H110 Q116 172 118 150Z', clayD) +
      s('M70 170 l7.5 -7 l7.5 7 l7.5 -7 l7.5 7 l7.5 -7 l7.5 7 l7.5 -7 l7 7', ACC, 3.4) +
      `<rect x="57" y="138" width="86" height="16" rx="5" style="fill:${clayL}"/><path d="M118 138 H138 Q143 138 143 143 V149 Q143 154 138 154 H116Z" style="fill:${clay}"/>`;
    return shadow(100, 44, 190) + g(plant, `rotate(${lean} 100 148)`, m === 'roasting' ? 'm-bounce' : m === 'pleased' ? 'm-sway' : 'm-breathe', '100px 148px') + pot +
      (m === 'disappointed' ? g(petal(70, 12, 5, '#F2648F'), 'translate(44 182)') + g(petal(-60, 12, 5, '#FF8FB1'), 'translate(30 187)') : '') +
      (m === 'sleepy' ? zzz(150, 52, light) : '');
  }

  const LIST = {
    ledger: { name: 'Ledger', kind: 'Notepad creature', role: 'Fussy clerk', draw: ledger, crop: '46 31 118 118',
      pitch: 'Reads you over its glasses and writes it down. The page on its belly shows what it thinks.',
      risk: 'Needs its specs and rings to read at small sizes. Anyone who remembers Clippy will mention Clippy.',
      lines: {
        supervising: ['Noted. Everything is noted.', 'Pencil’s sharp. What was that hour?', 'I left a blank line. It’s for your excuse.'],
        pleased: ['Three solid hours. I used the good ink.', 'Three hours. I’ve underlined it twice.', 'Three clean hours. Suspicious, but filed.'],
        suspicious: ['“Research.” I’ll use quotation marks.', '“Research” took 55 minutes. Of what?', '“Research” is doing heavy lifting here.'],
        disappointed: ['I’ve crossed out the plan. Want a new one?', 'I had such a neat page planned.', 'I’m running out of red pencil.'],
        roasting: ['Two hours off the books. Steer back?', 'Two hours of “quick break”. I’ve run out of margin.', '0/10. The scroll had better structure than your day.'],
        sleepy: ['Closing the book. Good night.', 'Ledger’s shut. Go to bed.', 'Even my lines are lying down.'] } },
    pixie: { name: 'Pixie', kind: 'Gremlin sprite', role: 'Gleeful pest', draw: pixie, crop: '30 -3 140 140',
      pitch: 'It is the app’s name with teeth. Ears and wings act out the mood before the face does.',
      risk: 'The widest silhouette, so it shrinks the most in the Dynamic Island.',
      lines: {
        supervising: ['Hi. It’s been an hour. Hi.', 'Hour’s up. Spill it.', 'I’ll keep buzzing. I have wings and time.'],
        pleased: ['Look at you go. I’m buzzing.', 'Three real hours? I had insults ready.', 'Fine. Impressive. Don’t make it weird.'],
        suspicious: ['Hmm. Say “research” again, slower.', '“Research”, was it? My ears went up.', '“Research.” With autoplay on.'],
        disappointed: ['My wings went limp. Shall we restart?', 'I flew all the way here for this.', 'I’ve seen moths with more follow-through.'],
        roasting: ['Two hours gone. Catch the next one?', 'Two hours of “quick break”. Fascinating stamina.', 'Two hours. The couch has filed for co-authorship.'],
        sleepy: ['Wings off. Night.', 'I’m off duty. Behave.', 'Sleep. I’ll be insufferable again at six.'] } },
    audit: { name: 'Audit', kind: 'British Shorthair', role: 'Silent judge', draw: audit, crop: '36 29 128 128',
      pitch: 'Says little. When you waste the day it turns its back; when you waste two hours it goes for your mug.',
      risk: 'Cats are common in apps. This one lives or dies on the heavy lids and the poses.',
      lines: {
        supervising: ['I’m watching. Carry on.', 'You may report now.', 'I saw that hour. I want to hear you say it.'],
        pleased: ['Slow blink. That’s a compliment.', 'Acceptable. You may sit near me.', 'Three hours. I’ll allow your mug to live.'],
        suspicious: ['“Research.” I see.', '“Research” had a laugh track.', 'I’ve watched you “research” that sofa.'],
        disappointed: ['I’m facing the wall for a bit.', 'I can’t look at this timeline.', 'I nap sixteen hours and got more done.'],
        roasting: ['Two hours. Your mug looks nervous.', 'Two hours on the sofa. That’s my job.', 'Two hours idle. Say goodbye to the mug.'],
        sleepy: ['Day’s over. Lights.', 'Move. That’s my side.', 'I’m asleep. Your excuses aren’t.'] } },
    barb: { name: 'Barb', kind: 'Potted cactus', role: 'Dry wit', draw: barb, crop: '44 16 112 112',
      pitch: 'Barely moves its face. The arms, spines and flower do the talking, so roasts land deadpan.',
      risk: 'Rooted in a pot: it can’t walk around the interface like the others.',
      lines: {
        supervising: ['Still here. Still upright. You?', 'I haven’t moved in an hour. Your turn.', 'I’m literally rooted. What’s your excuse?'],
        pleased: ['Look, I bloomed. Your doing.', 'Three hours’ work. I flowered. Don’t stare.', 'I bloom once a year. You’re welcome.'],
        suspicious: ['“Research.” Bit dry, even for me.', '“Research.” I photosynthesise more honestly.', '“Research.” And I’m a fern.'],
        disappointed: ['Dropped a petal. It’s fine.', 'I’ve wilted. In a desert plant, that’s notable.', 'I survive on nothing. This was less.'],
        roasting: ['Two hours lost. Want to turn it round?', 'Two hours still. And I’m the plant.', 'Two hours. I’ve had livelier soil.'],
        sleepy: ['Petals shut. Good night.', 'Closed for the night.', 'Go to bed. One of us needs water.'] } }
  };

  /* Pixie's other lines. `lock` is shown on a locked phone, so it says nothing about the day (ADR 0020, docs/design/VOICE.md). */
  const MORE = {
    morning: 'Blank page. I brought a pen.', opening: 'Finding today’s page.', sorting: 'Writing that down.', answered: 'Noted. We’re all caught up.',
    lock: ['Hour’s up. Spill it.', 'Hi. It’s been an hour. Hi.', 'I’ll keep buzzing. I have wings and time.', 'Clipboard’s out. Go.', 'The short version is fine.'],
    notes: 'I took notes.', unroll: 'Unrolling your day.', noProjects: 'No projects yet. Name one and I’ll keep its diary.', projects: 'Fetching the diaries.',
    /* End-of-day verdicts: gentle, sarcastic, savage. They only claim what the data shows, and leave the numbers to the lanes.
     * The line break belongs to the joke, so it's stored with the line. */
    verdict: {
      blank: ['Nothing logged today.\nI kept the page open.', 'An empty page.\nBold artistic choice.', 'I sharpened a pencil\nfor this.'],
      gaps: ['Half the page is blank.\nFill me in?', 'So many blanks.\nIs this a crossword?', 'I’ve seen alibis\nwith fewer holes.'],
      good: ['That was a proper day.\nSleep well.', 'Nothing to complain about.\nI checked twice.', 'A good day. I had a whole\nspeech ready. Rude.'],
      slacked: ['Today drifted.\nTomorrow’s page is blank.', 'Slacking had a very\nproductive day.', 'The work called.\nIt went to voicemail.'],
      mixed: ['Good work in there.\nSome drifting, too.', 'Solid work, with some\nsuspiciously long breaks.', 'Half a hero. The other half\nwas on a break.']
    }
  };

  function svg(id, mood, o = {}) {
    const m = LIST[id];
    const box = o.mini ? m.crop : '-6 -6 212 212';
    const label = o.label === false ? 'aria-hidden="true"' : `role="img" aria-label="${m.name}, ${mood}"`;
    return `<svg class="mascot ${o.mini ? 'mini' : ''} ${o.still || o.mini ? 'still' : ''}" viewBox="${box}" ${label}>${m.draw(mood, !!o.mini)}</svg>`;
  }
  root.PixieMascots = { MOODS, LIST, MORE, svg };
})(typeof window !== 'undefined' ? window : globalThis);
