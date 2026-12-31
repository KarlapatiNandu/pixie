/* Pixie design lab: six dark palettes and the bucket color ramp.
 * Buckets are dynamic (ADR 0002), so colors belong to ramp SLOTS, never to bucket names. The first four
 * slots go to the seeded buckets; new buckets take the next free slot. After slot 12 the ramp repeats, which
 * is why a bucket always carries an icon or a label as well as a color. */
(function (root) {
  'use strict';
  const toLin = c => (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4);
  const toGam = c => (c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055);
  function oklch(L, C, h) {
    const a = h * Math.PI / 180;
    for (let c = C; ; c -= .004) {            // lower chroma until the color fits sRGB
      const A = c * Math.cos(a), B = c * Math.sin(a);
      const l = (L + .3963377774 * A + .2158037573 * B) ** 3, m = (L - .1055613458 * A - .0638541728 * B) ** 3, s = (L - .0894841775 * A - 1.291485548 * B) ** 3;
      const rgb = [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
      if (c <= 0 || rgb.every(v => v >= -.0005 && v <= 1.0005)) return '#' + rgb.map(v => Math.round(toGam(Math.min(1, Math.max(0, v))) * 255).toString(16).padStart(2, '0')).join('');
    }
  }
  const rgb = hex => [1, 3, 5].map(i => toLin(parseInt(hex.slice(i, i + 2), 16) / 255));
  function oklab(hex) {
    const [r, g, b] = rgb(hex);
    const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .8086757660 * s];
  }
  const delta = (a, b) => Math.hypot(...oklab(a).map((v, i) => v - oklab(b)[i]));
  const lum = hex => { const [r, g, b] = rgb(hex); return .2126 * r + .7152 * g + .0722 * b; };
  const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };

  /* Seeds are hand-picked per palette as [L, C, hue]. The other eight slots are chosen automatically: from a pool
   * in the palette's own lightness and chroma range, always take the color furthest from everything already used.
   * So the first bucket the analyzer invents gets the most distinct color left. */
  function ramp(seeds, tiers, chroma) {
    const out = seeds.map(s => oklch(...s)), pool = [];
    for (const L of tiers) for (let h = 0; h < 360; h += 12) pool.push(oklch(L, chroma, h));
    while (out.length < 12) {
      let best, far = -1;
      for (const c of pool) { const d = Math.min(...out.map(x => delta(x, c))); if (d > far) { far = d; best = c; } }
      out.push(best);
    }
    return out;
  }

  const P = {
    mint: { name: 'Mint Terminal', feel: 'Quiet, technical, a little nocturnal. Closest to HabitTick.', bg: '#0A0D0C', s1: '#131917', s2: '#1E2623', line: '#2C3733', ink: '#EAF1ED', mid: '#A9B7B0', dim: '#83928B', accent: '#74E0B0', on: '#06130D', ramp: ramp([[.78, .14, 158], [.74, .11, 235], [.88, .03, 120], [.72, .15, 25]], [.70, .84], .13) },
    ember: { name: 'Ember', feel: 'Warm charcoal, one hot orange. Closest to YPT.', bg: '#121110', s1: '#1D1B19', s2: '#292623', line: '#3A3531', ink: '#F5F0EA', mid: '#BDB3A8', dim: '#978C81', accent: '#FF8438', on: '#1D0C00', ramp: ramp([[.77, .16, 60], [.75, .09, 195], [.88, .03, 75], [.68, .19, 8]], [.69, .84], .14) },
    violet: { name: 'Ultraviolet', feel: 'Playful and late-night. The most character per pixel.', bg: '#0E0C1A', s1: '#191629', s2: '#25213A', line: '#363051', ink: '#F0EDFB', mid: '#B8B1D4', dim: '#918AB0', accent: '#A98BFF', on: '#130A2E', ramp: ramp([[.73, .16, 293], [.80, .11, 205], [.90, .025, 300], [.72, .19, 355]], [.70, .85], .15) },
    paper: { name: 'Night Paper', feel: 'Lamp light on cream, slacking in red pencil. Handmade, not techy.', bg: '#17130F', s1: '#221D17', s2: '#2F2820', line: '#44392D', ink: '#F6EBD6', mid: '#C4B59B', dim: '#9E8F77', accent: '#F3D9A0', on: '#241A08', ramp: ramp([[.73, .1, 138], [.71, .085, 245], [.87, .035, 80], [.67, .16, 30]], [.66, .82], .095) },
    water: { name: 'Deep Water', feel: 'Calm navy, clear cyan. The least shouty.', bg: '#07111D', s1: '#0F1C2C', s2: '#182A3E', line: '#263D56', ink: '#E8F1FA', mid: '#A6B9CD', dim: '#7F94AB', accent: '#4CC9F0', on: '#03141D', ramp: ramp([[.80, .12, 215], [.75, .12, 285], [.91, .02, 245], [.74, .15, 40]], [.70, .86], .125) },
    acid: { name: 'Acid OLED', feel: 'True black, loud lime. Brutally clear on the 16 Pro.', bg: '#000000', s1: '#101010', s2: '#1C1C1C', line: '#303030', ink: '#FFFFFF', mid: '#B8B8B8', dim: '#8C8C8C', accent: '#CCFF3D', on: '#0E1400', ramp: ramp([[.90, .21, 124], [.78, .15, 225], [.76, 0, 0], [.67, .24, 18]], [.72, .88], .20) }
  };
  const vars = id => { const p = P[id]; return ['bg', 's1', 's2', 'line', 'ink', 'mid', 'dim', 'accent', 'on'].map(k => `--${k}:${p[k]}`).concat(p.ramp.map((c, i) => `--b${i}:${c}`)).join(';'); };
  root.PixiePalettes = { P, vars, contrast, delta };
})(typeof window !== 'undefined' ? window : globalThis);
