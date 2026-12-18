import { sites, trail, type Point } from './game';
export type C = CanvasRenderingContext2D;
const ink = '#15284c',
  snow = '#f4fdff',
  ice = '#99cff5';
let c: C;
type Paint = string | CanvasGradient;
export function use(ctx: C) {
  c = ctx;
  c.lineJoin = c.lineCap = 'round';
}
function paint(p: Path2D, color: Paint, w: number, line: string) {
  if (color) {
    c.fillStyle = color;
    c.fill(p);
  }
  if (w) {
    c.lineWidth = w;
    c.strokeStyle = line;
    c.stroke(p);
  }
}
function path(d: string, color: Paint, w = 0, line = ink) {
  paint(new Path2D(d), color, w, line);
}
function e(x: number, y: number, a: number, b: number, color: Paint, w = 0, line = ink) {
  const p = new Path2D();
  p.ellipse(x, y, a, b, 0, 0, 7);
  paint(p, color, w, line);
}
function box(x: number, y: number, a: number, b: number, r: number, color: Paint, w = 0, line = ink) {
  const p = new Path2D();
  p.roundRect(x, y, a, b, r);
  paint(p, color, w, line);
}
function grad(y: number, h: number, ...colors: string[]) {
  const g = c.createLinearGradient(0, y, 0, y + h);
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
  return g;
}
export function glow(x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + '00');
  e(x, y, r, r, g);
}
export function at(x: number, y: number, s = 1) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
}
export function end() {
  c.restore();
}
export function shadow(w: number) {
  e(4, 4, w, w * 0.36, '#29488740');
  e(1, 1, w * 0.75, w * 0.26, '#1f448246');
}
export function star(x: number, y: number, s: number, color = snow) {
  at(x, y, s);
  path('M0 -9 Q1 -1 6 0 Q1 1 0 9 Q-1 1 -6 0 Q-1 -1 0 -9', color);
  end();
}
function pine(x: number, y: number, s: number, hue: number) {
  at(x, y, s);
  shadow(34);
  box(-7, -27, 14, 30, 4, '#71445b', 2);
  for (let i = 0; i < 3; i++) {
    at(0, -i * 24 - 8, 1 - i * 0.15);
    const d =
      'M-39 -9 Q-20 -29 -5 -63 Q0 -71 5 -63 Q18 -32 39 -9 Q43 -4 33 -3 Q30 5 15 0 Q5 11 -7 5 Q-16 8 -22 1 Q-36 3 -39 -9Z';
    path(d, grad(-40, 50, '#224074', hue > 0.5 ? '#10728b' : '#226994', '#17315b'), 2, '#204271');
    path(
      'M-37 -17 Q-17 -40 -6 -66 Q0 -74 6 -66 Q17 -41 37 -17 Q43 -9 30 -9 Q23 -2 14 -8 Q2 5 -10 -6 Q-21 -2 -24 -11 Q-43 -8 -37 -17Z',
      grad(-53, 51, '#f8feff', '#b3dcff', '#6298dd'),
      1,
      '#5587c8',
    );
    path(
      'M-37 -16 Q-15 -44 -5 -66 Q0 -74 5 -66 L13 -48 Q0 -42 0 -33 Q-7 -26 -9 -21 Q-16 -23 -21 -16 Q-29 -19 -37 -13Z',
      snow,
    );
    path('M11 -46 Q19 -33 28 -21 L16 -26 Q18 -20 11 -15 L6 -29Z', '#89bcf1');
    end();
  }
  end();
}
function rock(x: number, y: number, s: number) {
  at(x, y, s);
  shadow(24);
  path('M-23 -4L-15 -23L3 -29L19 -19L25 -4L12 3L-13 3Z', '#5577ac', 2, '#3b5f98');
  path('M10 1L12 -14L18 -19L24 -4Z', '#334877');
  path('M-23 -9L-17 -24L1 -31L20 -21L23 -13 Q13 -16 8 -8 L-4 -11 L-12 -7Z', grad(-26, 18, snow, ice));
  end();
}
function cabin(x: number, y: number, s: number) {
  at(x, y, s);
  shadow(47);
  box(-37, -44, 74, 45, 5, '#9b544c', 3);
  for (let Y = -37; Y < 0; Y += 9) box(-37, Y, 74, 4, 2, '#c87c54');
  box(12, -83, 13, 35, 2, '#975862', 3);
  e(18, -83, 10, 5, snow);
  path('M-42 -37L-21 -69H28L46 -37Z', '#b8414d', 3);
  path(
    'M-48 -40L-24 -76H27L47 -40Q34 -36 28 -40Q15 -30 5 -40Q-10 -36 -16 -39L-28 -35Z',
    grad(-60, 28, snow, ice),
    2,
    '#4368a1',
  );
  path('M-38 -32L-8 -63L19 -32Z', '#8c4949', 3);
  path('M-39 -33L-8 -65L20 -33', '', 9, ink);
  path('M-39 -36L-8 -68L20 -36', '', 7, snow);
  for (const i of [-20, 24]) {
    box(i - 7, -29, 14, 18, 3, '#ffec75', 2);
    box(i - 1, -29, 2, 18, 0, '#a7533b');
    glow(i, -20, 26, '#ffb430a6');
  }
  box(-7, -27, 18, 28, 8, '#74394b', 2);
  e(5, -11, 2, 2, '#ffd956');
  e(-23, 1, 18, 5, snow);
  e(28, 1, 14, 4, snow);
  end();
}
function lamp(x: number, y: number, s: number) {
  at(x, y, s);
  shadow(13);
  box(-4, -38, 8, 38, 3, '#90534b', 2);
  box(-9, -54, 18, 22, 4, '#ffb643', 3);
  box(-5, -52, 8, 16, 2, '#fff697');
  path('M-13 -53L0 -66L13 -53Z', '#644864', 3);
  path('M-13 -55Q0 -77 13 -55Q8 -51 1 -55Q-7 -49 -13 -55', snow);
  glow(0, -44, 39, '#ffba3baa');
  end();
}
function fence(x: number, y: number, s: number) {
  at(x, y, s);
  for (const j of [-7, -17]) {
    box(-2, j, 103, 7, 2, '#9b6152', 2);
    box(-2, j - 1, 103, 3, 1, snow);
  }
  for (let i = 0; i < 4; i++) {
    box(i * 32 - 5, -23, 10, 26, 2, '#ad7057', 2);
    e(i * 32, -22, 7, 4, snow);
  }
  end();
}
export function portal() {
  shadow(82);
  for (let i = 0; i < 9; i++) {
    const a = (-Math.PI * i) / 8;
    rock(Math.cos(a) * 62, Math.sin(a) * 67 - 6, 1.08 + Math.sin(7 * i) * 0.2);
  }
  path('M-57 0Q-53 -83 0 -83Q50 -83 56 0Z', grad(-70, 70, '#151337', '#351558', '#9940c1'), 5, '#394376');
  path('M-45 0Q-35 -70 0 -70Q32 -70 44 0', grad(-48, 56, '#180f35', '#6122a3', '#fe7df6'), 3, '#ac63f5');
  path('M-44 -52L-36 -27L-30 -61L-23 -48L-15 -69L-40 -69M25 -61L31 -38L38 -57L37 -69', ice);
  path(
    'M-58 -63Q-45 -95 -10 -95 Q15 -108 47 -80L55 -64Q43 -58 28 -70Q9 -66 0 -76 Q-25 -65 -36 -68 Q-47 -50 -58 -63',
    grad(-82, 24, snow, ice),
    2,
    '#557db0',
  );
  glow(0, -14, 68, '#ed62fc88');
  for (const x of [-14, 14]) {
    e(x, -34, 6, 9, '#ff527b');
    e(x, -35, 3, 6, '#ffe898');
  }
  for (const x of [-58, 58]) rock(x, 0, 0.8);
}
function turret(x: number, y: number, s: number) {
  at(x, y, s);
  box(-26, -74, 52, 80, 10, grad(-78, 90, '#fff1c1', '#c18c77'), 3);
  for (let j = 0; j < 3; j++) box(-22 + (j % 2) * 30, -11 - j * 12, 13, 6, 2, '#aa7263');
  box(-7, -55, 14, 26, 7, '#ffcf50', 3);
  box(-4, -51, 6, 17, 3, '#fffbb0');
  glow(0, -43, 27, '#ffcb5399');
  path('M-34 -73Q-18 -89 0 -131Q14 -96 34 -73Q5 -60 -34 -73Z', grad(-122, 55, '#ff774f', '#d5454d', '#862245'), 3);
  path('M-32 -77 Q-3 -72 30 -78 M-22 -90Q-3 -86 19 -91', '', 2, '#ff926b');
  path(
    'M-34 -77Q-16 -74 0 -78Q21 -73 34 -78L36 -69 Q19 -61 11 -68 Q-8 -60 -21 -68Q-39 -62 -34 -77',
    grad(-77, 13, snow, ice),
    2,
    '#557db0',
  );
  path('M-15 -100L-3 -131Q0 -137 4 -131L14 -105Q6 -110 2 -104L-3 -110Z', snow);
  e(0, -130, 5, 5, '#ffcc39', 2);
  end();
}
export function home() {
  shadow(94);
  turret(-21, -37, 0.94);
  path('M-21 -158v-40', '', 4);
  path('M-20 -196 Q-2 -206 25 -190 L14 -185L24 -173Q-3 -187 -20 -177Z', '#fa4955', 3);
  star(-3, -189, 1, '#ffe48c');
  box(-58, -80, 116, 85, 6, '#e5a56a', 4);
  for (let i = -48; i < 52; i += 12) box(i, -56, 6, 56, 1, '#b57255');
  box(-30, -51, 60, 58, 22, '#86454a', 4);
  box(-22, -45, 44, 51, 19, grad(-39, 38, '#ff9136', '#ffeb72'), 3);
  glow(0, 0, 65, '#ffda5277');
  turret(62, -5, 0.82);
  turret(-62, -5, 0.82);
  path('M-49 -66L0 -124L49 -66Z', '#a9463d', 4);
  path('M-53 -67L0 -125L53 -67', '', 15, ink);
  path('M-53 -69L0 -127L53 -69', '', 11, snow);
  e(0, -83, 14, 14, '#ffde5c', 3);
  path('M0 -96V-70M-13 -83H13', '', 3, '#8f5044');
  for (const i of [-1, 1]) {
    e(i * 65, 3, 26, 7, snow);
    lamp(i * 35, 12, 0.62);
  }
}
export function scene(w: number, h: number, map: (p: Point) => Point, portrait: boolean) {
  let seed = 1058;
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  box(-w, -h, 3 * w, 3 * h, 0, grad(0, h, '#5687cc', '#bfe6ff', '#93c5fc', '#689edc'));
  for (let i = 0; i < 550; i++) {
    const x = rand() * w,
      y = rand() * h;
    e(x, y, rand() * 44 + 5, rand() * 10 + 1, rand() > 0.5 ? '#5889dc1b' : '#ffffff21');
  }
  const points = trail.filter((_, i) => !(i % 8)).map(map);
  const pads = sites.map(map);
  const first = map(trail[0]!),
    last = map(trail.at(-1)!);
  const edge = (x: number, y: number) => Math.min(x, w - x, y, h - y);
  const free = (x: number, y: number, r: number) =>
    !points.some((p) => Math.hypot(p.x - x, p.y - y) < r + 41) &&
    !pads.some((p) => Math.hypot(p.x - x, p.y - y) < r + 48) &&
    Math.hypot(last.x - x, last.y - y) >= r + 100;
  const road = new Path2D();
  for (const p of points) road.lineTo(p.x, p.y);
  for (const [dy, width, color] of [
    [6, 92, '#416cbb66'],
    [1, 89, '#659ad6'],
    [0, 85, '#eefaff'],
    [-3, 76, '#b18c79'],
    [0, 73, '#e9b879'],
    [0, 60, '#f4cb90'],
  ] as const) {
    at(0, dy);
    paint(road, '', width, color);
    end();
  }
  for (let i = 0; i < points.length - 2; i++) {
    const p = points[i]!,
      q = points[i + 1]!;
    at(p.x, p.y);
    c.rotate(Math.atan2(q.y - p.y, q.x - p.x));
    for (let j = 0; j < 3; j++) {
      box(
        rand() * 8 - 4,
        rand() * 60 - 31,
        rand() * 10 + 2,
        rand() * 4 + 2,
        2,
        rand() > 0.45 ? '#ffe9b068' : '#b275464a',
      );
    }
    for (const sign of [-1, 1]) {
      if (rand() < 0.7) e(0, sign * 38, 4 + rand() * 12, rand() * 5 + 2, sign === 1 ? snow : '#d9efff');
      if (rand() < 0.26) e(0, sign * 45, 2 + rand() * 4, rand() * 2 + 1, '#719cce');
    }
    if (i % 27 === 15) path('M-6 -10L5 0L-6 10', '', 5, '#b7764880');
    end();
  }
  const trees: { x: number; y: number; s: number }[] = [];
  for (let i = 0; i < 4500; i++) {
    const x = rand() * (w + 650) - 325,
      y = rand() * (h + 540) - 270,
      s = 0.38 + rand() * 0.83;
    if (edge(x, y) > 55 && rand() < 0.94) continue;
    if (
      !free(x, y - 38 * s, 43 * s) ||
      !free(x, y, 30 * s) ||
      trees.some((t) => Math.hypot(x - t.x, (y - t.y) * 0.86) < 30 * (t.s + s))
    )
      continue;
    trees.push({ x, y, s });
  }
  for (let j = 0; j < 125; j++) {
    const x = rand() * w,
      y = rand() * h;
    if (free(x, y, 30) && rand() < 0.33) rock(x, y, rand() * 0.48 + 0.18);
  }
  for (const t of trees.sort((a, b) => a.y - b.y)) pine(t.x, t.y, t.s, rand());
  if (!portrait) {
    cabin(1111, 163, 0.91);
    cabin(1046, 176, 0.69);
    cabin(1164, 211, 0.62);
    fence(64, 391, 0.89);
    fence(1040, 480, 0.82);
    fence(648, 53, 0.81);
    lamp(154, 396, 0.95);
    lamp(1045, 484, 0.86);
    lamp(740, 61, 0.8);
  } else {
    cabin(210, 145, 0.88);
    cabin(134, 126, 0.66);
    lamp(262, 149, 0.75);
  }
  for (let j = 0; j < 110; j++) {
    const x = rand() * w,
      y = rand() * h;
    if (free(x, y, 2)) star(x, y, 0.2 + rand() * 0.61);
  }
  at(first.x, first.y, portrait ? 0.82 : 1);
  portal();
  end();
  at(last.x, last.y, portrait ? 0.83 : 1);
  home();
  end();
}
export function pad(active: boolean) {
  shadow(48);
  e(0, 0, 45, 33, '#5274a1', 3, '#3b5f8c');
  e(0, -6, 45, 32, grad(-40, 65, '#ffffff', '#d5ecff'), 3, '#476898');
  e(0, -6, 36, 25, active ? '#51af95' : '#789ed2', 2, '#5979ae');
  c.setLineDash([5, 6]);
  e(0, -6, 33, 22, '', 2, '#c7e9ff');
  c.setLineDash([]);
  path('M-12 -6H12 M0 -18V6', '', 11, '#3b5c94');
  path('M-12 -8H12 M0 -20V4', '', 8, snow);
}
export function tower(kind: number, level = 1) {
  const dark = ['#137064', '#4646bd', '#983549'][kind]!,
    light = ['#4fe29a', '#61defd', '#ff7045'][kind]!;
  shadow(43);
  e(0, 0, 42, 18, '#536897', 3);
  e(0, -5, 42, 17, ice, 2);
  box(-35, -45, 70, 44, 10, grad(-42, 45, '#f9ebc8', '#a77c74'), 3);
  for (const x of [-30, -14, 9, 23]) box(x, -22, 10, 6, 2, '#91655f');
  box(-9, -26, 18, 29, 8, '#472d4a', 2);
  for (let j = 0; j < level; j++) star((j - (level - 1) / 2) * 15, -12, 1, '#ffec72');
  box(-40, -52, 80, 24, 7, dark, 3);
  e(0, -50, 41, 18, light, 3);
  path(
    'M-39 -47Q-14 -36 2 -40Q21 -35 40 -47L40 -41Q32 -32 21 -34Q10 -26 0 -34Q-15 -28 -23 -37Q-40 -33 -39 -47',
    snow,
  );
  if (kind === 0) {
    box(-18, -79, 36, 35, 6, '#ac5934', 3);
    path('M-27 -70L-7 -94Q0 -102 7 -94L27 -70Q0 -62 -27 -70Z', light, 3);
    path('M-19 -82L0 -100L19 -82L0 -86Z', snow);
    at(0, -58);
    c.rotate(-0.43);
    path('M-32 19L0 -21L32 19Z', '', 2, ink);
    path('M-32 19Q-20 -5 0 0Q20 -5 32 19', '', 11, ink);
    path('M-32 19Q-20 -5 0 0Q20 -5 32 19', '', 6, '#ffae43');
    path('M0 -21V22', '', 6, ink);
    path('M0 -20V22', '', 3, '#ffe792');
    path('M0 33L-10 15H10Z', '#f4f6ff', 3);
    end();
  } else if (kind === 1) {
    glow(0, -76, 58, '#6fffffe6');
    for (const d of [-1, 1]) {
      at(d * 20, -65, 0.52);
      c.rotate(0.6 * d);
      path('M0 -35L19 0L0 28L-19 0Z', '#81ffff', 5, dark);
      end();
    }
    path('M0 -113L23 -78L0 -43L-23 -78Z', light, 3);
    path('M0 -110L-9 -78L0 -46L-20 -78Z', snow);
    path('M0 -46L19 -78H-9Z', '#5286ff');
    path('M0 -110L8 -78L0 -46L21 -78Z', '#3ba2e4');
    star(-10, -85, 1.3);
    star(28, -93, 0.85);
  } else {
    e(0, -58, 30, 27, light, 4);
    at(6, -68);
    c.rotate(0.6);
    box(-18, -13, 36, 45, 6, grad(-6, 35, '#192641', '#5a6c85'), 3);
    box(-22, -20, 44, 15, 4, '#ce673b', 3);
    e(0, -19, 22, 12, '#ffbe54', 3);
    e(0, -19, 14, 7, '#261e3c');
    end();
    e(-15, -50, 12, 12, light, 3);
    e(-15, -50, 5, 5, '#ffd165', 2);
  }
}
export function monster(k: number, t: number, flash = false, frozen = false) {
  const big = k === 2;
  const b = Math.sin(t * 9);
  at(0, 0, big ? 1.32 : k === 1 ? 0.79 : 1);
  shadow(22);
  for (const d of [-1, 1]) e(10 * d, -2 + b * d * 4, 7, 5, '#30244e', 2);
  c.translate(0, -Math.abs(b) * 4);
  for (const d of [-1, 1]) {
    at(14 * d, -28);
    c.scale(d, 1);
    path('M-6 2Q5 -4 9 -17Q16 -3 7 11Z', big ? '#ffd36b' : '#f9d5ff', 2);
    end();
  }
  path(
    'M-22 -13L-26 -14L-22 -22Q-20 -40 -6 -37L-9 -42L1 -39L6 -46L9 -38Q24 -35 23 -21L27 -14L22 -14Q25 1 4 -2Q-22 2 -22 -13Z',
    grad(-37, 35, flash ? snow : frozen ? '#65ffff' : ['#ad64e1', '#ef4d94', '#f55f4d'][k]!, '#402265'),
    2.6,
  );
  e(1, -19, 18, 12, '#241936');
  for (const d of [-1, 1]) {
    at(d * 8 + 1, -20);
    c.rotate(-0.39 * d);
    e(0, 0, 4, 6, '#ffda58');
    e(0, -2, 2, 2, snow);
    end();
  }
  path('M-5 -12L-2 -7L0 -12M5 -12L3 -7L1 -12', snow);
  if (big) path('M-20 -31L-24 -47L-9 -40L0 -53L10 -40L21 -46L18 -31Z', '#ffba43', 2);
  end();
}
