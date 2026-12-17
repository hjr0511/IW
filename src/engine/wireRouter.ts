import type { DeviceBox, TerminalDef } from '../data/questionTypes';

export interface WireEndPair {
  id: string;
  a: TerminalDef;
  b: TerminalDef;
}

export interface WireRoute {
  d: string;
  midX: number;
  midY: number;
}

/** 導線與器具外框的間距。窄縫塞不下時會改走貼邊的備援路徑。 */
const PAD = 4;

interface Obs {
  id: string;
  x: number;
  y: number;
  r: number;
  b: number;
}

interface Pt {
  x: number;
  y: number;
}

interface Bounds {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

interface BlockedEdges {
  h: Uint8Array;
  v: Uint8Array;
  xN: number;
  yN: number;
}

const ri = (n: number) => Math.round(n);

function visualBox(d: DeviceBox): Obs {
  const top = d.kind === 'lamp' || d.kind === 'tb-bridge' ? 18 : 0;
  return { id: d.id, x: d.x, y: d.y - top, r: d.x + d.w, b: d.y + d.h };
}

function grow(o: Obs, pad: number): Obs {
  return { id: o.id, x: o.x - pad, y: o.y - pad, r: o.r + pad, b: o.b + pad };
}

function hits(x1: number, y1: number, x2: number, y2: number, obs: Obs[], skip?: Set<string>): boolean {
  if (x1 !== x2 && y1 !== y2) return true;
  if (x1 === x2 && y1 === y2) return false;
  const horizontal = y1 === y2;
  for (const o of obs) {
    if (skip?.has(o.id)) continue;
    if (horizontal) {
      if (y1 <= o.y || y1 >= o.b) continue;
      const lo = Math.min(x1, x2);
      const hi = Math.max(x1, x2);
      if (hi > o.x && lo < o.r) return true;
    } else if (x1 > o.x && x1 < o.r) {
      const lo = Math.min(y1, y2);
      const hi = Math.max(y1, y2);
      if (hi > o.y && lo < o.b) return true;
    }
  }
  return false;
}

function inside(p: Pt, obs: Obs[], skip?: Set<string>): boolean {
  for (const o of obs) {
    if (skip?.has(o.id)) continue;
    if (p.x > o.x && p.x < o.r && p.y > o.y && p.y < o.b) return true;
  }
  return false;
}

function inBounds(p: Pt, bounds: Bounds): boolean {
  return p.x >= bounds.x0 && p.x <= bounds.x1 && p.y >= bounds.y0 && p.y <= bounds.y1;
}

function segKey(x1: number, y1: number, x2: number, y2: number): string {
  if (x1 < x2 || (x1 === x2 && y1 <= y2)) return `${x1},${y1},${x2},${y2}`;
  return `${x2},${y2},${x1},${y1}`;
}

function geom(pts: Pt[]): number {
  let sum = 0;
  for (let i = 1; i < pts.length; i++) {
    sum += Math.abs(pts[i].x - pts[i - 1].x) + Math.abs(pts[i].y - pts[i - 1].y);
  }
  return sum;
}

function dedupe(pts: Pt[]): Pt[] {
  const out: Pt[] = [];
  for (const p of pts) {
    const prev = out[out.length - 1];
    if (prev && prev.x === p.x && prev.y === p.y) continue;
    out.push(p);
  }
  return out;
}

function simplify(pts: Pt[]): Pt[] {
  if (pts.length <= 2) return pts;
  const out: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = out[out.length - 1];
    const b = pts[i];
    const c = pts[i + 1];
    const straight = (a.x === b.x && b.x === c.x) || (a.y === b.y && b.y === c.y);
    if (!straight) out.push(b);
  }
  out.push(pts[pts.length - 1]);
  return out;
}

function toPath(pts: Pt[]): string {
  return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
}

function labelPoint(pts: Pt[]): Pt {
  let best = -1;
  let mid = pts[0];
  for (let i = 0; i < pts.length - 1; i++) {
    const len = Math.abs(pts[i + 1].x - pts[i].x) + Math.abs(pts[i + 1].y - pts[i].y);
    const stub = i === 0 || i === pts.length - 2;
    const score = len * (stub ? 0.2 : 1);
    if (score > best) {
      best = score;
      mid = { x: (pts[i].x + pts[i + 1].x) / 2, y: (pts[i].y + pts[i + 1].y) / 2 };
    }
  }
  return mid;
}

class MinHeap {
  private a: { p: number; k: number }[] = [];
  get size() {
    return this.a.length;
  }
  push(p: number, k: number) {
    const a = this.a;
    a.push({ p, k });
    let i = a.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (a[parent].p <= a[i].p) break;
      const tmp = a[parent];
      a[parent] = a[i];
      a[i] = tmp;
      i = parent;
    }
  }
  pop(): number {
    const a = this.a;
    const top = a[0].k;
    const last = a.pop()!;
    if (a.length > 0) {
      a[0] = last;
      let i = 0;
      for (;;) {
        const l = i * 2 + 1;
        const r = l + 1;
        let m = i;
        if (l < a.length && a[l].p < a[m].p) m = l;
        if (r < a.length && a[r].p < a[m].p) m = r;
        if (m === i) break;
        const tmp = a[m];
        a[m] = a[i];
        a[i] = tmp;
        i = m;
      }
    }
    return top;
  }
}

function buildAxis(values: number[], lo: number, hi: number): number[] {
  const base = [...new Set(values.map(ri))].filter((v) => v >= lo && v <= hi).sort((a, b) => a - b);
  if (base.length > 160) return base;
  const out = new Set(base);
  for (let i = 0; i < base.length - 1; i++) {
    const gap = base[i + 1] - base[i];
    if (gap < 12) continue;
    const slots = Math.min(5, Math.floor(gap / 7));
    for (let k = 1; k < slots; k++) out.add(base[i] + Math.round((gap * k) / slots));
  }
  return [...out].sort((a, b) => a - b);
}

function buildBlocked(xs: number[], ys: number[], obs: Obs[]): BlockedEdges {
  const xN = xs.length;
  const yN = ys.length;
  const h = new Uint8Array((xN - 1) * yN);
  const v = new Uint8Array(xN * (yN - 1));
  for (let j = 0; j < yN; j++) {
    for (let i = 0; i < xN - 1; i++) {
      if (hits(xs[i], ys[j], xs[i + 1], ys[j], obs)) h[j * (xN - 1) + i] = 1;
    }
  }
  for (let i = 0; i < xN; i++) {
    for (let j = 0; j < yN - 1; j++) {
      if (hits(xs[i], ys[j], xs[i], ys[j + 1], obs)) v[i * (yN - 1) + j] = 1;
    }
  }
  return { h, v, xN, yN };
}

function exitsFor(term: TerminalDef, box: Obs, blockers: Obs[], bounds: Bounds, pad: number): Pt[] {
  const skip = new Set([box.id]);
  const pts = [
    { x: ri(term.x), y: ri(box.y - pad) },
    { x: ri(term.x), y: ri(box.b + pad) },
    { x: ri(box.x - pad), y: ri(term.y) },
    { x: ri(box.r + pad), y: ri(term.y) },
  ];
  return pts
    .filter(
      (p) =>
        inBounds(p, bounds) &&
        !inside(p, blockers, skip) &&
        !hits(ri(term.x), ri(term.y), p.x, p.y, blockers, skip)
    )
    .sort(
      (p, q) =>
        Math.abs(term.x - p.x) + Math.abs(term.y - p.y) - (Math.abs(term.x - q.x) + Math.abs(term.y - q.y))
    );
}

function astar(
  xs: number[],
  ys: number[],
  xIndex: Map<number, number>,
  yIndex: Map<number, number>,
  blocked: BlockedEdges,
  start: Pt,
  goal: Pt,
  occ: Map<string, number>
): Pt[] | null {
  const si = xIndex.get(start.x);
  const sj = yIndex.get(start.y);
  const gi = xIndex.get(goal.x);
  const gj = yIndex.get(goal.y);
  if (si === undefined || sj === undefined || gi === undefined || gj === undefined) return null;

  const yN = ys.length;
  const xN = xs.length;
  const keyOf = (i: number, j: number) => i * yN + j;
  const startK = keyOf(si, sj);
  const goalK = keyOf(gi, gj);
  if (startK === goalK) return [start];

  const total = xN * yN;
  const gScore = new Float64Array(total);
  gScore.fill(Number.POSITIVE_INFINITY);
  const parent = new Int32Array(total);
  parent.fill(-1);
  const cameDir = new Int8Array(total);
  cameDir.fill(-1);
  const closed = new Uint8Array(total);
  gScore[startK] = 0;

  const heap = new MinHeap();
  const h0 = Math.abs(xs[gi] - xs[si]) + Math.abs(ys[gj] - ys[sj]);
  heap.push(h0, startK);

  const hStride = xN - 1;
  const vStride = yN - 1;
  let guard = 0;
  const limit = total * 6;

  while (heap.size > 0 && guard++ < limit) {
    const cur = heap.pop();
    if (closed[cur]) continue;
    closed[cur] = 1;
    if (cur === goalK) break;
    const i = Math.floor(cur / yN);
    const j = cur % yN;
    const base = gScore[cur];
    const prevDir = cameDir[cur];
    const steps: Array<[number, number, number]> = [
      [i - 1, j, 0],
      [i + 1, j, 1],
      [i, j - 1, 2],
      [i, j + 1, 3],
    ];
    for (const [ni, nj, nd] of steps) {
      if (ni < 0 || nj < 0 || ni >= xN || nj >= yN) continue;
      let blockedEdge = false;
      if (nj === j) {
        const lo = Math.min(i, ni);
        blockedEdge = blocked.h[j * hStride + lo] === 1;
      } else {
        const lo = Math.min(j, nj);
        blockedEdge = blocked.v[i * vStride + lo] === 1;
      }
      if (blockedEdge) continue;
      const nk = keyOf(ni, nj);
      if (closed[nk]) continue;
      const x1 = xs[i];
      const y1 = ys[j];
      const x2 = xs[ni];
      const y2 = ys[nj];
      const len = Math.abs(x2 - x1) + Math.abs(y2 - y1);
      const crowd = occ.get(segKey(x1, y1, x2, y2)) ?? 0;
      const turn = prevDir >= 0 && prevDir !== nd ? 12 : 0;
      const capped = Math.min(crowd, 5);
      const step = len + capped * len * 0.8 + Math.min(crowd, 6) * 5 + turn;
      const ng = base + step;
      if (ng >= gScore[nk]) continue;
      gScore[nk] = ng;
      parent[nk] = cur;
      cameDir[nk] = nd;
      const h = Math.abs(xs[gi] - x2) + Math.abs(ys[gj] - y2);
      heap.push(ng + h, nk);
    }
  }

  if (parent[goalK] < 0 && startK !== goalK) return null;
  const pts: Pt[] = [];
  let c = goalK;
  pts.push({ x: xs[gi], y: ys[gj] });
  while (c !== startK) {
    c = parent[c];
    if (c < 0) return null;
    const i = Math.floor(c / yN);
    const j = c % yN;
    pts.push({ x: xs[i], y: ys[j] });
  }
  pts.reverse();
  return pts;
}

function polylineHits(pts: Pt[], obs: Obs[]): boolean {
  for (let i = 1; i < pts.length; i++) {
    if (hits(pts[i - 1].x, pts[i - 1].y, pts[i].x, pts[i].y, obs)) return true;
  }
  return false;
}

function raceway(ea: Pt, eb: Pt, obs: Obs[], bounds: Bounds): Pt[] | null {
  const options = [
    [ea, { x: ea.x, y: bounds.y0 }, { x: eb.x, y: bounds.y0 }, eb],
    [ea, { x: ea.x, y: bounds.y1 }, { x: eb.x, y: bounds.y1 }, eb],
    [ea, { x: bounds.x0, y: ea.y }, { x: bounds.x0, y: eb.y }, eb],
    [ea, { x: bounds.x1, y: ea.y }, { x: bounds.x1, y: eb.y }, eb],
  ];
  for (const pts of options) {
    const clean = dedupe(pts);
    if (!polylineHits(clean, obs)) return clean;
  }
  return null;
}

function legacy(a: TerminalDef, b: TerminalDef): Pt[] {
  if (Math.abs(a.x - b.x) >= Math.abs(a.y - b.y)) {
    const mx = ri((a.x + b.x) / 2);
    return [
      { x: ri(a.x), y: ri(a.y) },
      { x: mx, y: ri(a.y) },
      { x: mx, y: ri(b.y) },
      { x: ri(b.x), y: ri(b.y) },
    ];
  }
  const my = ri((a.y + b.y) / 2);
  return [
    { x: ri(a.x), y: ri(a.y) },
    { x: ri(a.x), y: my },
    { x: ri(b.x), y: my },
    { x: ri(b.x), y: ri(b.y) },
  ];
}

function finish(full: Pt[]): WireRoute {
  const pts = simplify(dedupe(full));
  const mid = labelPoint(pts);
  return { d: toPath(pts), midX: mid.x, midY: mid.y };
}

/**
 * 每條導線先從螺絲走到該器具外緣，再沿著器具之間的空隙以水平、垂直線連到對面。
 * 同一條縫裡的線會互相錯開，避免全部疊成一條。
 */
export function routeWires(pairs: WireEndPair[], devices: DeviceBox[]): Map<string, WireRoute> {
  const out = new Map<string, WireRoute>();
  if (pairs.length === 0) return out;

  const visual = devices.map(visualBox);
  const padded = visual.map((o) => grow(o, PAD));
  const byId = new Map(visual.map((o) => [o.id, o]));

  let minX = Infinity;
  let maxX = 0;
  let maxY = 0;
  for (const o of visual) {
    minX = Math.min(minX, o.x);
    maxX = Math.max(maxX, o.r);
    maxY = Math.max(maxY, o.b);
  }
  const bounds: Bounds = {
    x0: Math.max(12, minX - 20),
    y0: 14,
    x1: maxX + 18,
    y1: maxY + 16,
  };

  const xVals = [bounds.x0, bounds.x1];
  const yVals = [bounds.y0, bounds.y1];
  for (const o of visual) {
    xVals.push(o.x, o.r, o.x - PAD, o.r + PAD);
    yVals.push(o.y, o.b, o.y - PAD, o.b + PAD);
  }
  for (const p of pairs) {
    xVals.push(p.a.x, p.b.x);
    yVals.push(p.a.y, p.b.y);
  }
  const xs = buildAxis(xVals, bounds.x0, bounds.x1);
  const ys = buildAxis(yVals, bounds.y0, bounds.y1);
  const xIndex = new Map(xs.map((x, i) => [x, i]));
  const yIndex = new Map(ys.map((y, i) => [y, i]));
  const blockedPad = buildBlocked(xs, ys, padded);
  const blockedRaw = buildBlocked(xs, ys, visual);
  const occ = new Map<string, number>();

  const ordered = [...pairs].sort((p, q) => {
    const dp = Math.abs(p.a.x - p.b.x) + Math.abs(p.a.y - p.b.y);
    const dq = Math.abs(q.a.x - q.b.x) + Math.abs(q.a.y - q.b.y);
    return dq - dp;
  });

  const search = (pad: number, a: TerminalDef, b: TerminalDef, fanout: number) => {
    const blockers = pad === PAD ? padded : visual;
    const blocked = pad === PAD ? blockedPad : blockedRaw;
    const boxA = byId.get(a.deviceId) ?? null;
    const boxB = byId.get(b.deviceId) ?? null;
    const ea = boxA ? exitsFor(a, boxA, blockers, bounds, pad) : [{ x: ri(a.x), y: ri(a.y) }];
    const eb = boxB ? exitsFor(b, boxB, blockers, bounds, pad) : [{ x: ri(b.x), y: ri(b.y) }];
    if (ea.length === 0 || eb.length === 0) return null;
    let best: { full: Pt[]; grid: Pt[] } | null = null;
    let bestLen = Infinity;
    const nA = Math.min(fanout, ea.length);
    const nB = Math.min(fanout, eb.length);
    for (let i = 0; i < nA; i++) {
      for (let j = 0; j < nB; j++) {
        const grid = astar(xs, ys, xIndex, yIndex, blocked, ea[i], eb[j], occ);
        if (!grid) continue;
        const full = dedupe([{ x: ri(a.x), y: ri(a.y) }, ...grid, { x: ri(b.x), y: ri(b.y) }]);
        const len = geom(full);
        if (len < bestLen) {
          bestLen = len;
          best = { full, grid };
        }
      }
    }
    return best;
  };

  for (const pair of ordered) {
    const direct = Math.abs(pair.a.x - pair.b.x) + Math.abs(pair.a.y - pair.b.y);
    let chosen = search(PAD, pair.a, pair.b, 1);
    const spacedLen = chosen ? geom(chosen.full) : Infinity;
    if (!chosen || spacedLen > direct * 1.8 + 36) {
      const alt = search(PAD, pair.a, pair.b, 2);
      if (alt && (!chosen || geom(alt.full) < spacedLen)) chosen = alt;
    }
    const chosenLen = chosen ? geom(chosen.full) : Infinity;
    if (!chosen || chosenLen > direct * 2.4 + 48) {
      const tight = search(0, pair.a, pair.b, 1);
      if (tight && (!chosen || geom(tight.full) + 12 < chosenLen)) chosen = tight;
    }
    if (!chosen) {
      const boxA = byId.get(pair.a.deviceId);
      const boxB = byId.get(pair.b.deviceId);
      const ea = boxA
        ? exitsFor(pair.a, boxA, visual, bounds, 0)[0]
        : { x: ri(pair.a.x), y: ri(pair.a.y) };
      const eb = boxB
        ? exitsFor(pair.b, boxB, visual, bounds, 0)[0]
        : { x: ri(pair.b.x), y: ri(pair.b.y) };
      const around = ea && eb ? raceway(ea, eb, visual, bounds) : null;
      const full = around
        ? dedupe([{ x: ri(pair.a.x), y: ri(pair.a.y) }, ...around, { x: ri(pair.b.x), y: ri(pair.b.y) }])
        : legacy(pair.a, pair.b);
      chosen = { full, grid: around ?? [] };
    }
    for (let i = 1; i < chosen.grid.length; i++) {
      const prev = chosen.grid[i - 1];
      const next = chosen.grid[i];
      const key = segKey(prev.x, prev.y, next.x, next.y);
      occ.set(key, (occ.get(key) ?? 0) + 1);
    }
    out.set(pair.id, finish(chosen.full));
  }

  return out;
}
