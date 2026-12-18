import {
  CoilStateMap,
  DeviceBox,
  FunctionalTestCase,
  MotorRunState,
  QuestionSimResult,
  QuestionSnapResult,
  QuestionSpec,
  SimInputState,
  TerminalDef,
  Wire,
  getGroundWireGauge,
  getMainWireGauge,
} from '../data/questionTypes';

export interface DiagnosticItem {
  id: string;
  severity: 'error' | 'warning' | 'info' | 'success';
  title: string;
  detail: string;
  wireIds?: string[];
  terminalIds?: string[];
}

export interface GradingCategory {
  id: string;
  name: string;
  score: number;
  maxScore: number;
  summary: string;
  checks: Array<{ label: string; passed: boolean; note?: string }>;
}

export interface GradingReport {
  totalScore: number;
  maxScore: 100;
  passedExam: boolean;
  gradeLabel: string;
  categories: GradingCategory[];
  functionalTests: FunctionalTestCase[];
  diagnostics: DiagnosticItem[];
  wireCount: number;
  timestamp: number;
}

function addEdge(adj: Map<string, Set<string>>, a: string, b: string) {
  if (!adj.has(a)) adj.set(a, new Set());
  if (!adj.has(b)) adj.set(b, new Set());
  adj.get(a)!.add(b);
  adj.get(b)!.add(a);
}

function bfsReachable(adj: Map<string, Set<string>>, start: string): Set<string> {
  const visited = new Set<string>([start]);
  const queue: string[] = [start];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    const neighbors = adj.get(cur);
    if (!neighbors) continue;
    for (const next of neighbors) {
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }
  return visited;
}

function findShortestPath(adj: Map<string, Set<string>>, start: string, goal: string): string[] {
  const parent = new Map<string, string | null>([[start, null]]);
  const queue: string[] = [start];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur === goal) {
      const path: string[] = [];
      let p: string | null = goal;
      while (p !== null) {
        path.push(p);
        p = parent.get(p) ?? null;
      }
      return path.reverse();
    }
    const neighbors = adj.get(cur);
    if (!neighbors) continue;
    for (const next of neighbors) {
      if (!parent.has(next)) {
        parent.set(next, cur);
        queue.push(next);
      }
    }
  }
  return [];
}

function isTwoTerminalEnergized(
  t1: string,
  t2: string,
  live: Set<string>,
  neutral: Set<string>
): boolean {
  return (live.has(t1) && neutral.has(t2)) || (live.has(t2) && neutral.has(t1));
}

function getPhaseOf(
  node: string,
  pR: Set<string>,
  pS: Set<string>,
  pT: Set<string>
): 'R' | 'S' | 'T' | null {
  if (pR.has(node)) return 'R';
  if (pS.has(node)) return 'S';
  if (pT.has(node)) return 'T';
  return null;
}

function buildGraph(
  spec: QuestionSpec,
  wires: Wire[],
  inputs: SimInputState,
  coils: CoilStateMap,
  options?: { ignoreFuses?: boolean }
): Map<string, Set<string>> {
  const adj = new Map<string, Set<string>>();
  for (const w of wires) {
    if (w.from !== w.to) addEdge(adj, w.from, w.to);
  }
  // PE busbar internal bridges
  for (let i = 1; i < spec.peTerminals.length; i++) {
    addEdge(adj, spec.peTerminals[i - 1], spec.peTerminals[i]);
  }
  spec.addInternalEdges((a, b) => addEdge(adj, a, b), inputs, coils, options);
  return adj;
}

export function evaluateQuestionSnapshot(
  spec: QuestionSpec,
  wires: Wire[],
  inputs: SimInputState,
  coils: CoilStateMap,
  options?: { ignoreFuses?: boolean }
): QuestionSnapResult {
  const adj = buildGraph(spec, wires, inputs, coils, options);

  let shortCircuit = false;
  let shortPath: string[] = [];
  let liveNodes = new Set<string>();
  let neutralNodes = new Set<string>();
  let pR = new Set<string>();
  let pS = new Set<string>();
  let pT = new Set<string>();

  if (spec.powerSources.mode === '1p') {
    const srcL = spec.powerSources.L!;
    const srcN = spec.powerSources.N!;
    liveNodes = bfsReachable(adj, srcL);
    neutralNodes = bfsReachable(adj, srcN);
    pR = liveNodes;
    pT = neutralNodes;
    if (liveNodes.has(srcN)) {
      shortCircuit = true;
      shortPath = findShortestPath(adj, srcL, srcN);
    }
  } else {
    const srcR = spec.powerSources.R!;
    const srcS = spec.powerSources.S!;
    const srcT = spec.powerSources.T!;
    pR = bfsReachable(adj, srcR);
    pS = bfsReachable(adj, srcS);
    pT = bfsReachable(adj, srcT);
    // In Taiwan 3-phase 220V exams, control circuit is tapped across R and T
    liveNodes = pR;
    neutralNodes = pT;
    if (pR.has(srcS)) {
      shortCircuit = true;
      shortPath = findShortestPath(adj, srcR, srcS);
    } else if (pR.has(srcT)) {
      shortCircuit = true;
      shortPath = findShortestPath(adj, srcR, srcT);
    } else if (pS.has(srcT)) {
      shortCircuit = true;
      shortPath = findShortestPath(adj, srcS, srcT);
    }
  }

  if (shortCircuit) {
    const emptyCoils: CoilStateMap = {};
    for (const c of spec.coilDefs) emptyCoils[c.id] = false;
    const emptyLamps: Record<string, boolean> = {};
    for (const l of spec.lamps) emptyLamps[l.id] = false;
    const shortMotors: Record<string, MotorRunState> = {};
    for (const m of spec.motors) shortMotors[m.id] = 'fault-short';
    const emptyAux: Record<string, boolean> = {};
    for (const a of spec.auxLoads) emptyAux[a.id] = false;

    return {
      shortCircuit: true,
      shortPath,
      liveNodes,
      neutralNodes,
      phaseNodes: { R: pR, S: pS, T: pT },
      nextCoils: emptyCoils,
      lamps: emptyLamps,
      motors: shortMotors,
      auxLoads: emptyAux,
    };
  }

  const nextCoils: CoilStateMap = {};
  for (const c of spec.coilDefs) {
    nextCoils[c.id] = isTwoTerminalEnergized(c.t1, c.t2, liveNodes, neutralNodes);
  }

  const lamps: Record<string, boolean> = {};
  for (const l of spec.lamps) {
    lamps[l.id] = isTwoTerminalEnergized(l.t1, l.t2, liveNodes, neutralNodes);
  }

  const motors: Record<string, MotorRunState> = {};
  for (const m of spec.motors) {
    if (m.mode === 'single-phase-rev') {
      const [r1, r2, s1, s2] = m.terminals;
      const dirR =
        liveNodes.has(r1) && neutralNodes.has(r2)
          ? 1
          : neutralNodes.has(r1) && liveNodes.has(r2)
          ? -1
          : 0;
      const dirS =
        liveNodes.has(s1) && neutralNodes.has(s2)
          ? 1
          : neutralNodes.has(s1) && liveNodes.has(s2)
          ? -1
          : 0;
      if (dirR !== 0 && dirS !== 0) {
        motors[m.id] = dirR === dirS ? 'forward' : 'reverse';
      } else if (dirR !== 0 || dirS !== 0) {
        motors[m.id] = 'fault-phase';
      } else {
        motors[m.id] = 'stopped';
      }
    } else if (m.mode === 'three-phase' || m.mode === 'three-phase-rev') {
      const [u, v, w] = m.terminals;
      const pu = getPhaseOf(u, pR, pS, pT);
      const pv = getPhaseOf(v, pR, pS, pT);
      const pw = getPhaseOf(w, pR, pS, pT);
      if (!pu && !pv && !pw) {
        motors[m.id] = 'stopped';
      } else if (pu && pv && pw && pu !== pv && pv !== pw && pu !== pw) {
        // Positive cyclic sequence: RST, STR, TRS -> forward; Reverse: RTS, TSR, SRT -> reverse
        const seq = `${pu}${pv}${pw}`;
        if (seq === 'RST' || seq === 'STR' || seq === 'TRS') {
          motors[m.id] = 'forward';
        } else {
          motors[m.id] = m.mode === 'three-phase-rev' ? 'reverse' : 'forward';
        }
      } else {
        motors[m.id] = 'fault-phase';
      }
    } else if (m.mode === 'three-phase-yd') {
      const [u, v, w, x, y, z] = m.terminals;
      const pu = getPhaseOf(u, pR, pS, pT);
      const pv = getPhaseOf(v, pR, pS, pT);
      const pw = getPhaseOf(w, pR, pS, pT);
      const headPowered = Boolean(pu && pv && pw && pu !== pv && pv !== pw && pu !== pw);
      if (!headPowered) {
        motors[m.id] = pu || pv || pw ? 'fault-phase' : 'stopped';
      } else {
        // Check Y connection: X, Y, Z are connected together as an isolated neutral star point (not tied to R/S/T)
        const px = getPhaseOf(x, pR, pS, pT);
        const py = getPhaseOf(y, pR, pS, pT);
        const pz = getPhaseOf(z, pR, pS, pT);
        const xReach = bfsReachable(adj, x);
        const isStar = !px && !py && !pz && xReach.has(y) && xReach.has(z);
        // Check Delta connection: X, Y, Z are powered with 3 distinct phases (R, S, T)
        const isDelta = Boolean(px && py && pz && px !== py && py !== pz && px !== pz);
        if (isStar) motors[m.id] = 'running-y';
        else if (isDelta) motors[m.id] = 'running-delta';
        else motors[m.id] = 'fault-phase';
      }
    }
  }

  const auxLoads: Record<string, boolean> = {};
  for (const a of spec.auxLoads) {
    if (a.kind === 'heater' && a.terminals.length === 3) {
      const [h1, h2, h3] = a.terminals;
      const p1 = getPhaseOf(h1, pR, pS, pT);
      const p2 = getPhaseOf(h2, pR, pS, pT);
      const p3 = getPhaseOf(h3, pR, pS, pT);
      auxLoads[a.id] = Boolean(p1 && p2 && p3 && p1 !== p2 && p2 !== p3 && p1 !== p3);
    } else if (a.terminals.length >= 2) {
      auxLoads[a.id] = isTwoTerminalEnergized(a.terminals[0], a.terminals[1], liveNodes, neutralNodes);
    } else {
      auxLoads[a.id] = false;
    }
  }

  return {
    shortCircuit: false,
    shortPath: [],
    liveNodes,
    neutralNodes,
    phaseNodes: { R: pR, S: pS, T: pT },
    nextCoils,
    lamps,
    motors,
    auxLoads,
  };
}

type PhaseName = 'R' | 'S' | 'T';

/** 雙連通塊樹上，從電源到負載端點的路徑；岔出去的支線不算迴路。 */
function verticesOnSimplePaths(
  adj: Map<string, Set<string>>,
  allowed: Set<string>,
  source: string,
  targets: Set<string>
): Set<string> {
  const result = new Set<string>();
  if (!allowed.has(source) || targets.size === 0) return result;
  if (targets.has(source)) result.add(source);

  let timer = 0;
  const disc = new Map<string, number>();
  const low = new Map<string, number>();
  const parent = new Map<string, string>();
  const edgeStack: Array<[string, string]> = [];
  const blocks: Array<Set<string>> = [];

  const dfs = (u: string) => {
    disc.set(u, timer);
    low.set(u, timer);
    timer += 1;
    let children = 0;
    for (const v of adj.get(u) ?? []) {
      if (!allowed.has(v)) continue;
      if (!disc.has(v)) {
        children += 1;
        parent.set(v, u);
        edgeStack.push([u, v]);
        dfs(v);
        low.set(u, Math.min(low.get(u)!, low.get(v)!));
        const closesBlock = (u === source && children > 1) || (u !== source && low.get(v)! >= disc.get(u)!);
        if (closesBlock) {
          const block = new Set<string>();
          while (edgeStack.length > 0) {
            const edge = edgeStack.pop()!;
            block.add(edge[0]);
            block.add(edge[1]);
            if (edge[0] === u && edge[1] === v) break;
          }
          blocks.push(block);
        }
      } else if (v !== parent.get(u) && disc.get(v)! < disc.get(u)!) {
        edgeStack.push([u, v]);
        low.set(u, Math.min(low.get(u)!, disc.get(v)!));
      }
    }
  };

  dfs(source);
  if (edgeStack.length > 0) {
    const block = new Set<string>();
    while (edgeStack.length > 0) {
      const edge = edgeStack.pop()!;
      block.add(edge[0]);
      block.add(edge[1]);
    }
    blocks.push(block);
  }

  const membership = new Map<string, number[]>();
  for (let i = 0; i < blocks.length; i++) {
    for (const vertex of blocks[i]) {
      const list = membership.get(vertex);
      if (list) list.push(i);
      else membership.set(vertex, [i]);
    }
  }
  const cuts = new Set<string>();
  for (const [vertex, list] of membership) {
    if (list.length > 1) cuts.add(vertex);
  }

  const tree = new Map<string, Set<string>>();
  const link = (a: string, b: string) => {
    if (!tree.has(a)) tree.set(a, new Set());
    if (!tree.has(b)) tree.set(b, new Set());
    tree.get(a)!.add(b);
    tree.get(b)!.add(a);
  };
  for (const cut of cuts) {
    for (const blockId of membership.get(cut) ?? []) link(`c:${cut}`, `b:${blockId}`);
  }

  const locate = (vertex: string) => {
    if (cuts.has(vertex)) return `c:${vertex}`;
    const blocksOfVertex = membership.get(vertex);
    return blocksOfVertex && blocksOfVertex.length > 0 ? `b:${blocksOfVertex[0]}` : '';
  };

  const addBlock = (key: string) => {
    if (key.startsWith('b:')) {
      for (const vertex of blocks[Number(key.slice(2))]) result.add(vertex);
    } else if (key.startsWith('c:')) {
      result.add(key.slice(2));
    }
  };

  for (const target of targets) {
    if (!allowed.has(target) || !membership.has(target)) continue;
    const start = locate(source);
    const goal = locate(target);
    if (!start || !goal) continue;
    if (start === goal) {
      addBlock(start);
      result.add(source);
      result.add(target);
      continue;
    }
    const prev = new Map<string, string | null>();
    const queue = [start];
    prev.set(start, null);
    let found = false;
    while (queue.length > 0) {
      const cur = queue.shift()!;
      if (cur === goal) {
        found = true;
        break;
      }
      for (const next of tree.get(cur) ?? []) {
        if (prev.has(next)) continue;
        prev.set(next, cur);
        queue.push(next);
      }
    }
    if (!found) continue;
    let cur: string | null = goal;
    while (cur) {
      addBlock(cur);
      cur = prev.get(cur) ?? null;
    }
  }

  return result;
}

function loopDisplayNodes(
  spec: QuestionSpec,
  adj: Map<string, Set<string>>,
  snap: QuestionSnapResult,
  shown: Pick<QuestionSimResult, 'coils' | 'lamps' | 'motors' | 'auxLoads' | 'shortCircuit'>
): { live: Set<string>; neutral: Set<string>; phaseS: Set<string> } {
  const live = new Set<string>();
  const neutral = new Set<string>();
  const phaseS = new Set<string>();
  const phaseOf = (node: string): PhaseName | null =>
    getPhaseOf(node, snap.phaseNodes.R, snap.phaseNodes.S, snap.phaseNodes.T);

  const sourceOf = (phase: PhaseName): string | undefined => {
    if (spec.powerSources.mode === '1p') {
      if (phase === 'R') return spec.powerSources.L;
      if (phase === 'T') return spec.powerSources.N;
      return undefined;
    }
    if (phase === 'R') return spec.powerSources.R;
    if (phase === 'S') return spec.powerSources.S;
    return spec.powerSources.T;
  };

  if (shown.shortCircuit) {
    const pairs: Array<[string, string]> = [];
    if (spec.powerSources.mode === '1p') {
      pairs.push([spec.powerSources.L!, spec.powerSources.N!]);
    } else {
      const srcR = spec.powerSources.R!;
      const srcS = spec.powerSources.S!;
      const srcT = spec.powerSources.T!;
      if (snap.phaseNodes.R.has(srcS)) pairs.push([srcR, srcS]);
      if (snap.phaseNodes.R.has(srcT)) pairs.push([srcR, srcT]);
      if (snap.phaseNodes.S.has(srcT)) pairs.push([srcS, srcT]);
    }
    const allowed = new Set<string>([
      ...snap.phaseNodes.R,
      ...snap.phaseNodes.S,
      ...snap.phaseNodes.T,
    ]);
    for (const [from, to] of pairs) {
      for (const node of verticesOnSimplePaths(adj, allowed, from, new Set([to]))) live.add(node);
    }
    return { live, neutral, phaseS };
  }

  const targets: Record<PhaseName, Set<string>> = {
    R: new Set<string>(),
    S: new Set<string>(),
    T: new Set<string>(),
  };
  const consider = (a: string, b: string) => {
    const phaseA = phaseOf(a);
    const phaseB = phaseOf(b);
    if (!phaseA || !phaseB || phaseA === phaseB) return;
    targets[phaseA].add(a);
    targets[phaseB].add(b);
  };

  for (const coil of spec.coilDefs) {
    if (shown.coils[coil.id]) consider(coil.t1, coil.t2);
  }
  for (const lamp of spec.lamps) {
    if (shown.lamps[lamp.id]) consider(lamp.t1, lamp.t2);
  }
  for (const aux of spec.auxLoads) {
    if (!shown.auxLoads[aux.id]) continue;
    if (aux.terminals.length === 2) consider(aux.terminals[0], aux.terminals[1]);
    if (aux.terminals.length >= 3) {
      const phases = aux.terminals.map((terminal) => phaseOf(terminal));
      if (phases[0] && phases[1] && phases[2] && new Set(phases).size === 3) {
        aux.terminals.forEach((terminal, index) => targets[phases[index]!].add(terminal));
      }
    }
  }
  for (const motor of spec.motors) {
    if (motor.mode === 'single-phase-rev') {
      consider(motor.terminals[0], motor.terminals[1]);
      consider(motor.terminals[2], motor.terminals[3]);
      continue;
    }
    if (motor.mode === 'three-phase-yd') {
      const [u, v, w, x, y, z] = motor.terminals;
      const head = [phaseOf(u), phaseOf(v), phaseOf(w)];
      if (head[0] && head[1] && head[2] && new Set(head).size === 3) {
        targets[head[0]].add(u);
        targets[head[1]].add(v);
        targets[head[2]].add(w);
        const tail = [phaseOf(x), phaseOf(y), phaseOf(z)];
        const reached = bfsReachable(adj, x);
        const isStar = !tail[0] && !tail[1] && !tail[2] && reached.has(y) && reached.has(z);
        const isDelta = Boolean(tail[0] && tail[1] && tail[2] && new Set(tail).size === 3);
        if (isDelta) {
          targets[tail[0]!].add(x);
          targets[tail[1]!].add(y);
          targets[tail[2]!].add(z);
        } else if (isStar) {
          const starAllowed = new Set<string>();
          for (const node of reached) {
            if (!phaseOf(node)) starAllowed.add(node);
          }
          for (const node of verticesOnSimplePaths(adj, starAllowed, x, new Set([y, z]))) neutral.add(node);
        }
      }
      continue;
    }
    const [u, v, w] = motor.terminals;
    const phases = [phaseOf(u), phaseOf(v), phaseOf(w)];
    if (phases[0] && phases[1] && phases[2] && new Set(phases).size === 3) {
      targets[phases[0]].add(u);
      targets[phases[1]].add(v);
      targets[phases[2]].add(w);
    }
  }

  const paint = (phase: PhaseName, bucket: Set<string>) => {
    const source = sourceOf(phase);
    if (!source) return;
    for (const node of verticesOnSimplePaths(adj, snap.phaseNodes[phase], source, targets[phase])) {
      bucket.add(node);
    }
  };
  paint('R', live);
  paint('T', neutral);
  paint('S', phaseS);
  // 未動作的線圈、燈、馬達與附載，自己的接點不跟著共同回線變色。
  // 例如正轉時 MCR 沒有 L→N 回路，A2 雖串在線 16 上仍維持原色。
  for (const id of inactiveLoadTerminals(spec, shown)) {
    live.delete(id);
    neutral.delete(id);
    phaseS.delete(id);
  }
  // 沒有閉合的接點，螺絲即使串在其他回路的導線上也不變色。
  // 例如 KM1 未吸合時，13-14 開路，13 雖串在線 3 上仍維持原色。
  for (const id of openContactTerminals(spec, adj)) {
    live.delete(id);
    neutral.delete(id);
    phaseS.delete(id);
  }
  // 接點已閉合時，兩端電位相同。回路只經過其中一端時，另一端螺絲也要變色。
  // 例如第五題手動走一號機時，電流從 MR 4 號經過，共用端 1 仍與 4 號導通。
  shareClosedContactColor(spec, adj, live, neutral, phaseS);
  return { live, neutral, phaseS };
}

const CONTACT_PAIRS_BY_KIND: Partial<Record<DeviceBox['kind'], ReadonlyArray<readonly [string, string]>>> = {
  contactor: [
    ['13', '14'],
    ['21', '22'],
    ['31', '32'],
    ['43', '44'],
    ['53', '54'],
    ['55', '56'],
    ['57', '58'],
    ['65', '66'],
    ['67', '68'],
    ['83', '84'],
  ],
  relay: [
    ['1', '3'],
    ['1', '4'],
    ['8', '5'],
    ['8', '6'],
    ['6', '5'],
    ['6', '7'],
    ['11', '8'],
    ['11', '9'],
  ],
  overload: [
    ['95', '96'],
    ['97', '98'],
  ],
};

function contactMates(spec: QuestionSpec): Map<string, string[]> {
  const kindByDevice = new Map(spec.devices.map((device) => [device.id, device.kind]));
  const terminalsByDevice = new Map<string, Set<string>>();
  for (const terminal of spec.terminals) {
    const ids = terminalsByDevice.get(terminal.deviceId) ?? new Set<string>();
    ids.add(terminal.id);
    terminalsByDevice.set(terminal.deviceId, ids);
  }

  const coilPins = new Set<string>();
  for (const coil of spec.coilDefs) {
    coilPins.add(coil.t1);
    coilPins.add(coil.t2);
  }

  const labelByDevice = new Map<string, Map<string, string>>();
  for (const terminal of spec.terminals) {
    const labels = labelByDevice.get(terminal.deviceId) ?? new Map<string, string>();
    labels.set(terminal.label, terminal.id);
    labelByDevice.set(terminal.deviceId, labels);
  }

  const mates = new Map<string, string[]>();
  for (const [deviceId, ids] of terminalsByDevice) {
    const pairs = CONTACT_PAIRS_BY_KIND[kindByDevice.get(deviceId) ?? 'breaker'];
    const labels = labelByDevice.get(deviceId);
    if (!pairs || !labels) continue;
    for (const [a, b] of pairs) {
      const idA = labels.get(a);
      const idB = labels.get(b);
      if (!idA || !idB || !ids.has(idA) || !ids.has(idB)) continue;
      // 8 腳電驛的 7 是線圈，11 腳電驛的 7 才是常開接點。線圈腳不列入接點。
      if (coilPins.has(idA) || coilPins.has(idB)) continue;
      const matesA = mates.get(idA) ?? [];
      matesA.push(idB);
      mates.set(idA, matesA);
      const matesB = mates.get(idB) ?? [];
      matesB.push(idA);
      mates.set(idB, matesB);
    }
  }
  return mates;
}

function openContactTerminals(spec: QuestionSpec, adj: Map<string, Set<string>>): Set<string> {
  const hidden = new Set<string>();
  for (const [id, matesOf] of contactMates(spec)) {
    const closed = matesOf.some((mate) => adj.get(id)?.has(mate));
    if (!closed) hidden.add(id);
  }
  return hidden;
}

function shareClosedContactColor(
  spec: QuestionSpec,
  adj: Map<string, Set<string>>,
  live: Set<string>,
  neutral: Set<string>,
  phaseS: Set<string>,
): void {
  const bucketOf = (id: string): Set<string> | null => {
    if (live.has(id)) return live;
    if (phaseS.has(id)) return phaseS;
    if (neutral.has(id)) return neutral;
    return null;
  };
  const seen = new Set<string>();
  for (const [id, matesOf] of contactMates(spec)) {
    for (const mate of matesOf) {
      const key = id < mate ? `${id}|${mate}` : `${mate}|${id}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (!adj.get(id)?.has(mate)) continue;
      const bucketA = bucketOf(id);
      const bucketB = bucketOf(mate);
      if (bucketA && !bucketB) bucketA.add(mate);
      else if (bucketB && !bucketA) bucketB.add(id);
    }
  }
}

function inactiveLoadTerminals(
  spec: QuestionSpec,
  shown: Pick<QuestionSimResult, 'coils' | 'lamps' | 'motors' | 'auxLoads'>
): Set<string> {
  const hidden = new Set<string>();
  for (const coil of spec.coilDefs) {
    if (!shown.coils[coil.id]) {
      hidden.add(coil.t1);
      hidden.add(coil.t2);
    }
  }
  for (const lamp of spec.lamps) {
    if (!shown.lamps[lamp.id]) {
      hidden.add(lamp.t1);
      hidden.add(lamp.t2);
    }
  }
  for (const aux of spec.auxLoads) {
    if (!shown.auxLoads[aux.id]) {
      for (const terminal of aux.terminals) hidden.add(terminal);
    }
  }
  for (const motor of spec.motors) {
    const state = shown.motors[motor.id];
    if (!state || state === 'stopped') {
      for (const terminal of motor.terminals) hidden.add(terminal);
    }
  }
  return hidden;
}

export function simulateQuestion(
  spec: QuestionSpec,
  wires: Wire[],
  inputs: SimInputState,
  prevCoils: CoilStateMap = {}
): QuestionSimResult {
  const breakerOn = Boolean(inputs[spec.mainPowerBreakerKey]);
  const emptyCoils: CoilStateMap = {};
  for (const c of spec.coilDefs) emptyCoils[c.id] = Boolean(prevCoils[c.id]);

  const present = (
    coilState: CoilStateMap,
    snap: QuestionSnapResult,
    shown: Omit<QuestionSimResult, 'energizedLiveNodes' | 'energizedNeutralNodes' | 'energizedPhaseS'>
  ): QuestionSimResult => {
    const adj = buildGraph(spec, wires, inputs, coilState);
    const loops = loopDisplayNodes(spec, adj, snap, shown);
    return {
      ...shown,
      energizedLiveNodes: loops.live,
      energizedNeutralNodes: loops.neutral,
      energizedPhaseS: loops.phaseS,
    };
  };

  if (!breakerOn) {
    const coilState: CoilStateMap = {};
    const snap = evaluateQuestionSnapshot(spec, wires, inputs, coilState);
    return present(coilState, snap, {
      coils: Object.fromEntries(spec.coilDefs.map((c) => [c.id, false])),
      lamps: snap.lamps,
      motors: snap.motors,
      auxLoads: snap.auxLoads,
      shortCircuit: snap.shortCircuit,
      shortPath: snap.shortPath,
    });
  }

  let current: CoilStateMap = { ...emptyCoils };
  let lastSnap = evaluateQuestionSnapshot(spec, wires, inputs, current);

  for (let iter = 0; iter < 14; iter++) {
    lastSnap = evaluateQuestionSnapshot(spec, wires, inputs, current);
    if (lastSnap.shortCircuit) {
      return present(current, lastSnap, {
        coils: Object.fromEntries(spec.coilDefs.map((c) => [c.id, false])),
        lamps: lastSnap.lamps,
        motors: lastSnap.motors,
        auxLoads: lastSnap.auxLoads,
        shortCircuit: true,
        shortPath: lastSnap.shortPath,
      });
    }

    const same = spec.coilDefs.every((c) => Boolean(lastSnap.nextCoils[c.id]) === Boolean(current[c.id]));
    if (same) {
      return present(current, lastSnap, {
        coils: current,
        lamps: lastSnap.lamps,
        motors: lastSnap.motors,
        auxLoads: lastSnap.auxLoads,
        shortCircuit: false,
        shortPath: [],
      });
    }
    current = { ...lastSnap.nextCoils };
  }

  return present(current, lastSnap, {
    coils: current,
    lamps: lastSnap.lamps,
    motors: lastSnap.motors,
    auxLoads: lastSnap.auxLoads,
    shortCircuit: false,
    shortPath: [],
  });
}

export function isDirectDoorBypass(
  termMap: Record<string, TerminalDef>,
  fromId: string,
  toId: string
): boolean {
  const a = termMap[fromId];
  const b = termMap[toId];
  if (!a || !b) return false;
  const aPanel = a.zone === 'panel' || a.zone === 'tb-left';
  const bPanel = b.zone === 'panel' || b.zone === 'tb-left';
  const aDoor = a.zone === 'door' || a.zone === 'tb-right';
  const bDoor = b.zone === 'door' || b.zone === 'tb-right';
  return (aPanel && bDoor) || (aDoor && bPanel);
}

export function diagnoseQuestionWiring(spec: QuestionSpec, wires: Wire[]): DiagnosticItem[] {
  const items: DiagnosticItem[] = [];
  if (wires.length === 0) {
    return [
      {
        id: 'empty',
        severity: 'info',
        title: `尚未開始「${spec.numberLabel}」配線`,
        detail: '請點擊任兩個螺絲端子建立導線，建議依「接地線 → NFB 電源進線 → 控制電路 → 主電路」順序施工。',
      },
    ];
  }

  const termMap = Object.fromEntries(spec.terminals.map((t) => [t.id, t]));

  // 1. Short-circuit probe with breaker ON
  const onInputs: SimInputState = { ...spec.defaultInputs, [spec.mainPowerBreakerKey]: true };
  const probeCoils: CoilStateMap[] = [
    {},
    ...spec.coilDefs.slice(0, 3).map((c) => ({ [c.id]: true })),
  ];
  for (const pc of probeCoils) {
    const snap = evaluateQuestionSnapshot(spec, wires, onInputs, pc);
    if (snap.shortCircuit) {
      items.push({
        id: 'short-circuit',
        severity: 'error',
        title: '嚴重電源短路警告！',
        detail: `偵測到電源相間直接短路！短路路徑：${snap.shortPath.join(' → ')}，請立即檢查並修正。`,
        terminalIds: snap.shortPath,
      });
      break;
    }
  }

  // 2. Grounding shorted to power
  const adjOn = buildGraph(spec, wires, onInputs, {});
  const peReach = bfsReachable(adjOn, spec.peTerminals[0]);
  const powerNodes = [
    spec.powerSources.L,
    spec.powerSources.N,
    spec.powerSources.R,
    spec.powerSources.S,
    spec.powerSources.T,
  ].filter(Boolean) as string[];
  if (powerNodes.some((p) => peReach.has(p))) {
    items.push({
      id: 'pe-power-short',
      severity: 'error',
      title: '接地線誤接至電源迴路',
      detail: '箱內接地銅板 (PE) 與電源線路導通，將導致漏電跳脫！PE 僅可連接設備 PE 與箱體接地 ⏚。',
      terminalIds: spec.peTerminals,
    });
  }

  // 3. Panel-to-Door direct bypass without TB
  const bypassWires = wires.filter((w) => isDirectDoorBypass(termMap, w.from, w.to));
  if (bypassWires.length > 0) {
    items.push({
      id: 'tb-bypass',
      severity: 'error',
      title: `跨箱門未經端子台 TB（共 ${bypassWires.length} 條）`,
      detail: `器具板與箱門元件之間必須經由過渡端子台左右側轉接！違規導線：${bypassWires
        .map((w) => `${w.from}↔${w.to}`)
        .join('、')}`,
      wireIds: bypassWires.map((w) => w.id),
    });
  }

  // 4. Question-specific pitfalls
  if (spec.customDiagnose) {
    items.push(...spec.customDiagnose(wires));
  }

  // 5. Duplicate wires
  const seenPairs = new Map<string, Wire[]>();
  for (const w of wires) {
    const key = [w.from, w.to].sort().join('--');
    if (!seenPairs.has(key)) seenPairs.set(key, []);
    seenPairs.get(key)!.push(w);
  }
  const dupWires: Wire[] = [];
  for (const list of seenPairs.values()) {
    if (list.length > 1) dupWires.push(...list.slice(1));
  }
  if (dupWires.length > 0) {
    items.push({
      id: 'duplicate-wires',
      severity: 'warning',
      title: `偵測到重複導線（${dupWires.length} 條）`,
      detail: `相同端子間重複壓接導線：${dupWires.map((w) => `${w.from}↔${w.to}`).join('、')}。`,
      wireIds: dupWires.map((w) => w.id),
    });
  }

  // 6. Crowded screw terminals (>2 wires)
  const counts = getTerminalWireCounts(spec, wires);
  const crowded = Array.from(counts.entries()).filter(([, c]) => c > 2);
  if (crowded.length > 0) {
    items.push({
      id: 'crowded-pins',
      severity: 'warning',
      title: `單一螺絲接點超過 2 條線（${crowded.length} 處）`,
      detail: `術科規範單點建議最多壓接 2 條線，請改採串接分散：${crowded.map(([k, c]) => `${k}(${c}條)`).join('、')}。`,
      terminalIds: crowded.map(([k]) => k),
    });
  }

  // 7. Wire color compliance
  const badGroundColor = wires.filter((w) => {
    const a = termMap[w.from];
    const b = termMap[w.to];
    return (a?.circuitGroup === 'ground' || b?.circuitGroup === 'ground') && w.kind !== 'ground';
  });
  if (badGroundColor.length > 0) {
    const groundGauge = getGroundWireGauge(spec.id);
    items.push({
      id: 'ground-color',
      severity: 'warning',
      title: '接地線未使用綠色導線',
      detail: `本題連接 PE 銅板、設備 PE 與箱體接地 ⏚ 的導線須選用 ${groundGauge} 綠色接地線。`,
      wireIds: badGroundColor.map((w) => w.id),
    });
  }

  const badMainColor = wires.filter((w) => {
    const a = termMap[w.from];
    const b = termMap[w.to];
    return a?.circuitGroup === 'main' && b?.circuitGroup === 'main' && (w.kind === 'control' || w.kind === 'ground');
  });
  if (badMainColor.length > 0) {
    const mainGauge = getMainWireGauge(spec.id);
    items.push({
      id: 'main-color',
      severity: 'warning',
      title: `主電路建議使用 ${mainGauge} 主線線色`,
      detail: `本題主電路大電流迴路應選用 ${mainGauge} 黑色主線。圖上以紅、藍、黑區分相別。`,
      wireIds: badMainColor.map((w) => w.id),
    });
  }

  // 8. Positive milestones
  const allGroundOk =
    !powerNodes.some((p) => peReach.has(p)) &&
    spec.requiredGroundTargets.every((g) => peReach.has(g.terminal));
  if (allGroundOk) {
    items.push({
      id: 'ok-ground',
      severity: 'success',
      title: '接地系統配線完整正確',
      detail: `已正確連接 ${spec.requiredGroundTargets.map((g) => g.terminal).join('、')} 至箱內接地銅板。`,
    });
  }

  const tests = spec.runTests(wires, (w, inp, prev) => simulateQuestion(spec, w, inp, prev));
  if (tests.every((t) => t.passed)) {
    items.push({
      id: 'ok-all-tests',
      severity: 'success',
      title: `全數 ${tests.length} 項送電動作測試通過！`,
      detail: '您的接線已完全符合檢定動作要求，歡迎前往「送電測試」或點擊「立即評分」檢視總成績。',
    });
  }

  return items;
}

export function gradeQuestionWiring(spec: QuestionSpec, wires: Wire[]): GradingReport {
  const diagnostics = diagnoseQuestionWiring(spec, wires);
  const simFn = (w: Wire[], inp: SimInputState, prev?: CoilStateMap) =>
    simulateQuestion(spec, w, inp, prev);
  const evalSnapFn = (
    w: Wire[],
    inp: SimInputState,
    coils: CoilStateMap,
    opts?: { ignoreFuses?: boolean }
  ) => evaluateQuestionSnapshot(spec, w, inp, coils, opts);

  const functionalTests = spec.runTests(wires, simFn);
  const termMap = Object.fromEntries(spec.terminals.map((t) => [t.id, t]));

  // Category 1: Grounding (10 points)
  const onInputs: SimInputState = { ...spec.defaultInputs, [spec.mainPowerBreakerKey]: true };
  const adjOn = buildGraph(spec, wires, onInputs, {});
  const peReach = bfsReachable(adjOn, spec.peTerminals[0]);
  const powerNodes = [
    spec.powerSources.L,
    spec.powerSources.N,
    spec.powerSources.R,
    spec.powerSources.S,
    spec.powerSources.T,
  ].filter(Boolean) as string[];
  const peSafe = !powerNodes.some((p) => peReach.has(p));

  const groundChecks = spec.requiredGroundTargets.map((g) => ({
    label: g.label,
    passed: peSafe && peReach.has(g.terminal),
  }));
  const groundTargetsPassed = groundChecks.filter((c) => c.passed).length;
  const groundColorOk =
    wires.some((w) => w.kind === 'ground') &&
    !diagnostics.some((d) => d.id === 'ground-color');
  const cat1Score =
    Math.round((groundTargetsPassed / spec.requiredGroundTargets.length) * 8) +
    (groundTargetsPassed === spec.requiredGroundTargets.length && groundColorOk ? 2 : 0);

  // Category 2 & 3: Main (25) & Control (35)
  const custom = spec.gradeCustom(wires, simFn, evalSnapFn, functionalTests);

  // Category 4: Functional Tests (20)
  const cat4Score = functionalTests.reduce((acc, t) => acc + t.points, 0);

  // Category 5: Workmanship & Safety (10)
  const hasAny = wires.length > 0;
  const hasShort = diagnostics.some((d) => d.id === 'short-circuit' || d.id === 'pe-power-short');
  const noBypass = !wires.some((w) => isDirectDoorBypass(termMap, w.from, w.to));
  const noCrowded = !diagnostics.some((d) => d.id === 'crowded-pins');
  const colorsOk = !diagnostics.some((d) => d.id === 'ground-color' || d.id === 'main-color');
  const cat5Score = hasAny
    ? (hasShort ? 0 : 4) + (noBypass ? 3 : 0) + (noCrowded ? 2 : 0) + (colorsOk ? 1 : 0)
    : 0;

  const totalScore = Math.min(100, cat1Score + custom.mainScore + custom.ctrlScore + cat4Score + cat5Score);
  const passedExam = totalScore >= 70 && !hasShort;

  const gradeLabel =
    totalScore >= 95
      ? '術科特優（完全符合檢定標準）'
      : totalScore >= 85
      ? '熟練及格（具備應考水準）'
      : totalScore >= 70
      ? '基本及格（仍有工藝細節可優化）'
      : totalScore >= 40
      ? '部分完成（請修正紅字錯誤後再測）'
      : '尚未完成配線';

  const categories: GradingCategory[] = [
    {
      id: 'grounding',
      name: '接地系統配線',
      score: cat1Score,
      maxScore: 10,
      summary: cat1Score === 10 ? '接地系統與線色規範完全正確' : '接地線尚未完整連接',
      checks: [
        ...groundChecks,
        {
          label: `全段使用 ${getGroundWireGauge(spec.id)} 綠色接地線`,
          passed: groundTargetsPassed === spec.requiredGroundTargets.length && groundColorOk,
        },
      ],
    },
    {
      id: 'main',
      name: '主電路配線',
      score: custom.mainScore,
      maxScore: 25,
      summary: custom.mainSummary,
      checks: custom.mainChecks,
    },
    {
      id: 'control',
      name: '控制電路與保護配線',
      score: custom.ctrlScore,
      maxScore: 35,
      summary: custom.ctrlSummary,
      checks: custom.ctrlChecks,
    },
    {
      id: 'functional',
      name: '自動動作功能實測',
      score: cat4Score,
      maxScore: 20,
      summary: `通過 ${functionalTests.filter((t) => t.passed).length} / ${functionalTests.length} 項送電動作測試`,
      checks: functionalTests.map((t) => ({
        label: `${t.step}. ${t.name}`,
        passed: t.passed,
        note: t.passed ? undefined : t.actual,
      })),
    },
    {
      id: 'workmanship',
      name: '工藝與安全規範',
      score: cat5Score,
      maxScore: 10,
      summary: cat5Score === 10 ? '完全符合工業配線施工規範' : '存在安全或施工規範扣分項',
      checks: [
        { label: '無電源短路或接地誤接故障', passed: hasAny && !hasShort },
        { label: '箱門所有導線皆經由端子台 TB 過門', passed: hasAny && noBypass },
        { label: '單一螺絲接點壓接不超過 2 條線', passed: hasAny && noCrowded },
        { label: '主線、控制線、接地線線色符合規範', passed: hasAny && colorsOk },
      ],
    },
  ];

  return {
    totalScore,
    maxScore: 100,
    passedExam,
    gradeLabel,
    categories,
    functionalTests,
    diagnostics,
    wireCount: wires.length,
    timestamp: Date.now(),
  };
}

export function isStepCompleted(wires: Wire[], from: string, to: string): boolean {
  return wires.some(
    (w) => (w.from === from && w.to === to) || (w.from === to && w.to === from)
  );
}

export function getTerminalWireCounts(spec: QuestionSpec, wires: Wire[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const t of spec.terminals) map.set(t.id, 0);
  for (const w of wires) {
    map.set(w.from, (map.get(w.from) ?? 0) + 1);
    map.set(w.to, (map.get(w.to) ?? 0) + 1);
  }
  return map;
}
