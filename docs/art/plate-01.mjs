// Signal Cartography — plate 01. Renders SVG geometry with sharp (librsvg)
// and sets type with the canvas-design font files via sharp's pango text.
import { createRequire } from "node:module";
const require = createRequire("C:/RC/rcintel-site/package.json");
const sharp = require("sharp");

const FONTS = "C:/Users/kotak/AppData/Local/Claude-Data/claude_pzs8sxrjxfjjc/local-agent-mode-sessions/skills-plugin/84dfb829-d519-44c6-993e-0a73869abc3d/b11be991-81b0-4b7e-8ff4-1fdf77493e5b/skills/canvas-design/canvas-fonts";
const OUT = process.argv[2];

const W = 1600, H = 2000, M = 120; // canvas + margin
const C = {
  night: "#1F2A36", deep: "#2B3A4C", blue: "#7393B3", blue3: "#9DB4CB",
  almond: "#E1D4C0", paper: "#F3EEE5", foil: "#C9B89A",
};

// ---- The chosen line: a circuit-like path (long straight, hairpin, chicane, sweeping exit)
const segs = [
  [[M + 40, 980], [520, 900], [980, 860], [1300, 980]],
  [[1300, 980], [1520, 1060], [1500, 1290], [1260, 1300]],
  [[1260, 1300], [1040, 1310], [980, 1180], [800, 1230]],
  [[800, 1230], [600, 1285], [700, 1440], [520, 1500]],
  [[520, 1500], [330, 1565], [260, 1700], [430, 1760]],
  [[430, 1760], [620, 1825], [1000, 1700], [W - M - 40, 1730]],
];
const bez = (p, t) => {
  const u = 1 - t;
  return [0, 1].map((k) => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]);
};
const pts = [];
for (const s of segs) for (let i = 0; i < 160; i++) pts.push(bez(s, i / 160));
pts.push(segs.at(-1)[3]);
// normals
const nrm = pts.map((p, i) => {
  const a = pts[Math.max(0, i - 2)], b = pts[Math.min(pts.length - 1, i + 2)];
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
  return [-dy / l, dx / l];
});
const f = (n) => n.toFixed(1);

let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
svg += `<rect width="${W}" height="${H}" fill="${C.night}"/>`;

// ---- Contour candidates: parallel offsets, fading in along the path (data becoming form)
const offsets = [];
for (let o = -66; o <= 66; o += 6) if (o !== 0) offsets.push(o);
for (const o of offsets) {
  const strength = 1 - Math.abs(o) / 72;
  let d = "";
  const N = pts.length;
  // split into short runs so opacity can rise along the line
  const RUN = 24;
  for (let r = 0; r < N - 1; r += RUN) {
    const prog = r / N;
    const alpha = (0.07 + 0.5 * Math.pow(prog, 1.2)) * Math.pow(strength, 1.5);
    let path = "";
    for (let i = r; i <= Math.min(N - 1, r + RUN); i++) {
      const x = pts[i][0] + nrm[i][0] * o, y = pts[i][1] + nrm[i][1] * o;
      path += (i === r ? "M" : "L") + f(x) + " " + f(y);
    }
    d += `<path d="${path}" fill="none" stroke="${C.blue3}" stroke-opacity="${alpha.toFixed(3)}" stroke-width="1.1" stroke-linecap="butt"/>`;
  }
  svg += d;
}

// ---- Lattice: measured points that lean toward the line as they descend
const cols = 40, top = 250, bottom = H - 300;
const step = (W - 2 * M) / (cols - 1);
const rows = Math.floor((bottom - top) / step) + 1;
let dots = "";
for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    let x = M + c * step, y = top + r * step;
    // nearest point on line
    let best = 1e12, bi = 0;
    for (let i = 0; i < pts.length; i += 2) {
      const dx = pts[i][0] - x, dy = pts[i][1] - y, d2 = dx * dx + dy * dy;
      if (d2 < best) { best = d2; bi = i; }
    }
    const d = Math.sqrt(best);
    const prog = Math.min(1, Math.max(0, (y - top) / (bottom - top)));
    const pull = Math.pow(prog, 1.8) * Math.exp(-d / 260) * 0.72;
    x += (pts[bi][0] - x) * pull;
    y += (pts[bi][1] - y) * pull;
    const nd = d * (1 - pull);
    if (nd < 14) continue; // keep the chosen line clean
    const near = Math.exp(-nd / 140);
    const rad = 1.5 + near * 1.4;
    const a = 0.16 + 0.42 * (1 - prog * 0.6) * (0.55 + 0.45 * near);
    dots += `<circle cx="${f(x)}" cy="${f(y)}" r="${rad.toFixed(2)}" fill="${C.blue3}" fill-opacity="${a.toFixed(3)}"/>`;
  }
}
svg += dots;

// ---- The decided line, in foil
let main = "";
pts.forEach((p, i) => (main += (i ? "L" : "M") + f(p[0]) + " " + f(p[1])));
svg += `<path d="${main}" fill="none" stroke="${C.foil}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
// start / finish marks
const [sx, sy] = pts[0], [ex, ey] = pts.at(-1);
svg += `<circle cx="${sx}" cy="${sy}" r="7" fill="none" stroke="${C.foil}" stroke-width="2"/>`;
svg += `<rect x="${ex - 4}" y="${ey - 14}" width="8" height="28" fill="${C.foil}"/>`;

// ---- Frame furniture: hairline rules + 8-stage scale ticks on the right margin
svg += `<line x1="${M}" y1="${M + 70}" x2="${W - M}" y2="${M + 70}" stroke="${C.blue3}" stroke-opacity="0.28" stroke-width="1"/>`;
svg += `<line x1="${M}" y1="${H - M - 70}" x2="${W - M}" y2="${H - M - 70}" stroke="${C.blue3}" stroke-opacity="0.28" stroke-width="1"/>`;
const ledCols = [C.foil, C.foil, C.foil, C.foil, C.blue, C.blue, C.deep, C.deep];
ledCols.forEach((col, i) => {
  const y = 520 + i * 150;
  svg += `<rect x="${W - M + 40}" y="${y}" width="10" height="26" rx="3" fill="${col}"/>`;
  svg += `<line x1="${W - M + 30}" y1="${y + 13}" x2="${W - M + 34}" y2="${y + 13}" stroke="${C.blue3}" stroke-opacity="0.4"/>`;
});
// left margin ticks every 4 lattice rows
for (let r = 0; r < rows; r += 4) {
  const y = top + r * step;
  svg += `<line x1="${M - 46}" y1="${y}" x2="${M - 30}" y2="${y}" stroke="${C.blue3}" stroke-opacity="0.35" stroke-width="1"/>`;
}
svg += `</svg>`;

// ---- Typography layers (pango, real font files)
const label = (text, font, file, size, color, x, y, opts = {}) => ({
  input: {
    text: {
      text: `<span foreground="${color}" letter_spacing="${opts.ls ?? 0}">${text}</span>`,
      font: `${font} ${size}`,
      fontfile: `${FONTS}/${file}`,
      rgba: true,
      dpi: 72,
    },
  },
  left: x,
  top: y,
  ...(opts.gravity ? { gravity: opts.gravity } : {}),
});

const layers = [
  label("Plate 01", "Jura Light", "Jura-Light.ttf", 26, C.blue3, M, M + 18, { ls: 2048 }),
  label("Signal, into form", "Jura Light", "Jura-Light.ttf", 26, C.blue3, 0, M + 18, { ls: 2048 }),
  label("Racing", "Italiana", "Italiana-Regular.ttf", 64, C.almond, M, H - M - 40),
  label("data", "Jura Light", "Jura-Light.ttf", 22, C.blue3, M, M + 92, { ls: 3072 }),
  label("line", "Jura Light", "Jura-Light.ttf", 22, C.foil, 0, 0, { ls: 3072 }),
  label("RC / 2027", "Jura Medium", "Jura-Medium.ttf", 24, C.foil, 0, H - M - 22, { ls: 2048 }),
  label("+", "Jura Light", "Jura-Light.ttf", 44, C.foil, 0, H - M - 26),
  label("Intelligence", "Italiana", "Italiana-Regular.ttf", 64, C.almond, 0, H - M - 40),
];

// measure right-aligned labels
const sizeOf = async (l) => (await sharp(l.input).metadata());
const right = async (l, edge) => { const m = await sizeOf(l); l.left = Math.round(edge - m.width); };
await right(layers[1], W - M);
await right(layers[5], W - M);
// title: Racing + Intelligence, with the plus set in Jura so it reads at size
{ const a = await sizeOf(layers[2]); const p = await sizeOf(layers[6]);
  layers[6].left = Math.round(M + a.width + 26); layers[7].left = Math.round(layers[6].left + p.width + 26); }
// "line" label sits just past the finish mark, below the path
{ const m = await sizeOf(layers[4]); layers[4].left = Math.round(ex - m.width); layers[4].top = Math.round(ey + 34); }

const base = sharp(Buffer.from(svg)).png();
await sharp(await base.toBuffer())
  .composite(layers.map(({ gravity, ...l }) => l))
  .png({ compressionLevel: 9, palette: false })
  .toFile(OUT);
console.log("wrote", OUT);
