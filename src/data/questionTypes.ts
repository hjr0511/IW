export type QuestionId = 'q1' | 'q2' | 'q3' | 'q4' | 'q5' | 'q6' | 'q7';

/** public/ 裡的檔案。base 為相對路徑時，雙擊 dist/index.html 也能載入圖檔。 */
export function publicAsset(file: string): string {
  const base = import.meta.env.BASE_URL ?? './';
  return `${base}${file.replace(/^\/+/, '')}`;
}

export type WireKind =
  | 'main-l'
  | 'main-n'
  | 'main-load'
  | 'control'
  | 'ground';

export type ZoneType = 'panel' | 'door' | 'tb-left' | 'tb-right';

export type DeviceStyleKind =
  | 'breaker'
  | 'contactor'
  | 'overload'
  | 'relay'
  | 'fuse'
  | 'terminal'
  | 'tb-bridge'
  | 'ground'
  | 'lamp'
  | 'button'
  | 'selector'
  | 'sensor'
  | 'special';

export interface DeviceBox {
  id: string;
  label: string;
  subtitle?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: DeviceStyleKind;
  lampColor?: 'red' | 'amber' | 'green' | 'white';
  /** 外殼色。同一顆器具共用；燈罩仍用 lampColor。 */
  tone?: 'sky' | 'green';
  coilId?: string;
  lampId?: string;
  rows?: string[]; // For TB bridge rows a..l
  /** 第六、七題接觸器：線圈 A1 在右上、A2 在右下，銘牌放在中間空位。 */
  face?: 'side-coil';
}

export interface TerminalDef {
  id: string;
  deviceId: string;
  label: string;
  x: number;
  y: number;
  zone: ZoneType;
  role: string;
  detail: string;
  circuitGroup: 'main' | 'control' | 'ground' | 'bridge';
}

export interface Wire {
  id: string;
  from: string;
  to: string;
  kind: WireKind;
  netLabel?: string;
}

export interface GuidedStep {
  id: string;
  stage: 1 | 2 | 3 | 4;
  stageName: string;
  netCode: string;
  from: string;
  to: string;
  kind: WireKind;
  title: string;
  explanation: string;
  tip?: string;
}

export interface ControlWidgetSpec {
  id: string;
  label: string;
  sublabel: string;
  kind: 'toggle' | 'momentary' | 'selector';
  options?: Array<{ value: string; label: string }>;
  tone: 'emerald' | 'sky' | 'red' | 'amber' | 'indigo' | 'slate';
}

export interface LampSpec {
  id: string;
  label: string;
  role: string;
  color: 'red' | 'amber' | 'green' | 'white';
  t1: string;
  t2: string;
}

export interface MotorOutputSpec {
  id: string;
  name: string;
  subtitle: string;
  mode: 'single-phase-rev' | 'three-phase' | 'three-phase-rev' | 'three-phase-yd';
  terminals: string[]; // e.g. [R1,R2,S1,S2] or [U,V,W] or [U,V,W,X,Y,Z]
}

export interface AuxLoadSpec {
  id: string;
  name: string;
  kind: 'heater' | 'buzzer' | 'solenoid' | 'counter';
  terminals: string[]; // 2 terminals for buzzer/solenoid/counter, 3 for 3-phase heater
}

export type SimInputState = Record<string, boolean | string>;
export type CoilStateMap = Record<string, boolean>;

export interface FunctionalTestCase {
  id: string;
  step: number;
  name: string;
  expected: string;
  actual: string;
  passed: boolean;
  points: number;
  maxPoints: number;
}

export interface QuestionSpec {
  id: QuestionId;
  numberLabel: string;
  code: string;
  title: string;
  shortTitle: string;
  powerSpec: string;
  accentHex: string;
  schematicImg: string;
  layoutImg: string;
  tbSplitX: number; // X coordinate separating panel & door zones
  powerSources: {
    mode: '1p' | '3p';
    L?: string;
    N?: string;
    R?: string;
    S?: string;
    T?: string;
  };
  peTerminals: string[];
  requiredGroundTargets: Array<{ terminal: string; label: string }>;
  devices: DeviceBox[];
  terminals: TerminalDef[];
  guidedSteps: GuidedStep[];
  standardWires: Wire[];
  wireCodeRef: Array<{
    code: string;
    section: '接地' | '主電路' | '控制電路';
    description: string;
  }>;
  examTips: Array<{ title: string; body: string }>;
  coilDefs: Array<{ id: string; t1: string; t2: string }>;
  lamps: LampSpec[];
  motors: MotorOutputSpec[];
  auxLoads: AuxLoadSpec[];
  controls: ControlWidgetSpec[];
  defaultInputs: SimInputState;
  mainPowerBreakerKey: string;
  tbRows: string[];
  addInternalEdges: (
    add: (a: string, b: string) => void,
    inputs: SimInputState,
    coils: CoilStateMap,
    options?: { ignoreFuses?: boolean }
  ) => void;
  /** Optional custom diagnostic rules for question-specific pitfalls */
  customDiagnose?: (wires: Wire[]) => Array<{
    id: string;
    severity: 'error' | 'warning';
    title: string;
    detail: string;
    wireIds?: string[];
    terminalIds?: string[];
  }>;
  /** Runs 5-6 automated test scenarios for this question (totalling 20 points) */
  runTests: (
    wires: Wire[],
    simFn: (
      wires: Wire[],
      inputs: SimInputState,
      prevCoils?: CoilStateMap
    ) => QuestionSimResult
  ) => FunctionalTestCase[];
  /** Checks main circuit & control circuit rubric milestones */
  gradeCustom: (
    wires: Wire[],
    simFn: (
      wires: Wire[],
      inputs: SimInputState,
      prevCoils?: CoilStateMap
    ) => QuestionSimResult,
    evalSnapFn: (
      wires: Wire[],
      inputs: SimInputState,
      coils: CoilStateMap,
      opts?: { ignoreFuses?: boolean }
    ) => QuestionSnapResult,
    tests: FunctionalTestCase[]
  ) => {
    mainScore: number;
    mainSummary: string;
    mainChecks: Array<{ label: string; passed: boolean; note?: string }>;
    ctrlScore: number;
    ctrlSummary: string;
    ctrlChecks: Array<{ label: string; passed: boolean; note?: string }>;
  };
}

export type MotorRunState =
  | 'stopped'
  | 'forward'
  | 'reverse'
  | 'running-y'
  | 'running-delta'
  | 'fault-phase'
  | 'fault-short';

export interface QuestionSnapResult {
  shortCircuit: boolean;
  shortPath: string[];
  liveNodes: Set<string>;
  neutralNodes: Set<string>;
  phaseNodes: {
    R: Set<string>;
    S: Set<string>;
    T: Set<string>;
  };
  nextCoils: CoilStateMap;
  lamps: Record<string, boolean>;
  motors: Record<string, MotorRunState>;
  auxLoads: Record<string, boolean>;
}

export interface QuestionSimResult {
  coils: CoilStateMap;
  lamps: Record<string, boolean>;
  motors: Record<string, MotorRunState>;
  auxLoads: Record<string, boolean>;
  shortCircuit: boolean;
  shortPath: string[];
  energizedLiveNodes: Set<string>;
  energizedNeutralNodes: Set<string>;
  energizedPhaseS: Set<string>;
}

export const WIRE_KIND_META: Record<
  WireKind,
  {
    label: string;
    shortLabel: string;
    gauge: string;
    color: string;
    strokeWidth: number;
    description: string;
  }
> = {
  'main-l': {
    label: '主電路 R相/火線 (紅)',
    shortLabel: '主線 紅',
    gauge: '3.5mm²',
    color: '#DC2626',
    strokeWidth: 3.8,
    description: '主電路 R 相 / L 火線導線（3.5mm² 黑色）',
  },
  'main-n': {
    label: '主電路 S相/中性線 (藍)',
    shortLabel: '主線 藍',
    gauge: '3.5mm²',
    color: '#2563EB',
    strokeWidth: 3.8,
    description: '主電路 S 相 / N 中性線導線（3.5mm² 黑色）',
  },
  'main-load': {
    label: '主電路 T相/負載線 (黑)',
    shortLabel: '主線 黑',
    gauge: '3.5mm²',
    color: '#1E293B',
    strokeWidth: 3.8,
    description: '主電路 T 相（3.5mm² 黑色）',
  },
  control: {
    label: '控制電路 (琥珀黃)',
    shortLabel: '控制 黃',
    gauge: '1.25mm²',
    color: '#D97706',
    strokeWidth: 2.5,
    description: '控制迴路與箱門端子台導線（1.25mm² 黃色）',
  },
  ground: {
    label: '接地線 (翠綠)',
    shortLabel: '接地 綠',
    gauge: '3.5mm²',
    color: '#16A34A',
    strokeWidth: 3.6,
    description: 'PE 接地銅板至設備與箱體接地導線（3.5mm² 綠色）',
  },
};

export function getMainWireGauge(questionId: QuestionId): '2.0mm²' | '3.5mm²' {
  return questionId === 'q6' || questionId === 'q7' ? '2.0mm²' : '3.5mm²';
}

export function getGroundWireGauge(questionId: QuestionId): '2.0mm²' | '3.5mm²' {
  return getMainWireGauge(questionId);
}

export function getWireKindMetaForQuestion(questionId: QuestionId, kind: WireKind) {
  const base = WIRE_KIND_META[kind];
  if (kind === 'main-l' || kind === 'main-n' || kind === 'main-load') {
    const mainGauge = getMainWireGauge(questionId);
    const strokeWidth = mainGauge === '3.5mm²' ? 3.8 : 3.2;
    const descMap: Record<'main-l' | 'main-n' | 'main-load', string> = {
      'main-l': `主電路 R 相 / L 火線導線（${mainGauge} 黑色）`,
      'main-n': `主電路 S 相 / N 中性線導線（${mainGauge} 黑色）`,
      'main-load': `主電路 T 相（${mainGauge} 黑色）`,
    };
    return {
      ...base,
      gauge: mainGauge,
      strokeWidth,
      description: descMap[kind],
    };
  }
  if (kind === 'ground') {
    const groundGauge = getGroundWireGauge(questionId);
    return {
      ...base,
      gauge: groundGauge,
      strokeWidth: groundGauge === '3.5mm²' ? 3.6 : 3.0,
      description: `PE 接地銅板至設備與箱體接地導線（${groundGauge} 綠色）`,
    };
  }
  return base;
}

export function motorRunLabel(status: MotorRunState): string {
  switch (status) {
    case 'forward':
      return '正轉運轉 (CW)';
    case 'reverse':
      return '反轉運轉 (CCW)';
    case 'running-y':
      return 'Y 降壓起動中';
    case 'running-delta':
      return '△ 全壓運轉中';
    case 'stopped':
      return '停止';
    case 'fault-phase':
      return '缺相／異常供電';
    case 'fault-short':
      return '短路跳脫';
  }
}

/** Shared helper to create 8-pin relay/timer socket terminals (OMRON MK2P / H3Y / PF083A) */
export function make8PinRelayTerminals(
  deviceId: string,
  originX: number,
  originY: number,
  rolePrefix: string
): TerminalDef[] {
  const pins = [
    { pin: '6', dx: 20, dy: 24, role: '第2組 NO (a)', detail: `${rolePrefix} 8腳座第2組常開（共用腳 8）` },
    { pin: '5', dx: 52, dy: 24, role: '第2組 NC (b)', detail: `${rolePrefix} 8腳座第2組常閉（共用腳 8）` },
    { pin: '4', dx: 84, dy: 24, role: '第1組 NC (b)', detail: `${rolePrefix} 8腳座第1組常閉（共用腳 1）` },
    { pin: '3', dx: 116, dy: 24, role: '第1組 NO (a)', detail: `${rolePrefix} 8腳座第1組常開（共用腳 1）` },
    { pin: '7', dx: 20, dy: 124, role: '線圈 Coil', detail: `${rolePrefix} 線圈電源端 7（與 2 成對）` },
    { pin: '8', dx: 52, dy: 124, role: '第2組 共用 COM', detail: `${rolePrefix} 第2組共用腳（8-5 常閉、8-6 常開）` },
    { pin: '1', dx: 84, dy: 124, role: '第1組 共用 COM', detail: `${rolePrefix} 第1組共用腳（1-4 常閉、1-3 常開）` },
    { pin: '2', dx: 116, dy: 124, role: '線圈 Coil', detail: `${rolePrefix} 線圈電源端 2（與 7 成對）` },
  ];
  return pins.map((p) => ({
    id: `${deviceId}:${p.pin}`,
    deviceId,
    label: p.pin,
    x: originX + p.dx,
    y: originY + p.dy,
    zone: 'panel',
    role: p.role,
    detail: p.detail,
    circuitGroup: 'control',
  }));
}

/** Shared helper to create 11-pin relay socket terminals (OMRON MK3P-I / PF113A) */
export function make11PinRelayTerminals(
  deviceId: string,
  originX: number,
  originY: number,
  rolePrefix: string
): TerminalDef[] {
  const pins = [
    { pin: '8', dx: 22, dy: 24, role: '第3組 NC (b)', detail: `${rolePrefix} 第3組常閉（共用 11）` },
    { pin: '7', dx: 56, dy: 24, role: '第2組 NO (a)', detail: `${rolePrefix} 第2組常開（共用 6）` },
    { pin: '6', dx: 90, dy: 24, role: '第2組 COM', detail: `${rolePrefix} 第2組共用（6-5 b、6-7 a）` },
    { pin: '5', dx: 120, dy: 24, role: '第2組 NC (b)', detail: `${rolePrefix} 第2組常閉（共用 6）` },
    { pin: '4', dx: 120, dy: 64, role: '第1組 NC (b)', detail: `${rolePrefix} 第1組常閉（共用 1）` },
    { pin: '3', dx: 120, dy: 126, role: '第1組 NO (a)', detail: `${rolePrefix} 第1組常開（共用 1）` },
    { pin: '9', dx: 22, dy: 126, role: '第3組 NO (a)', detail: `${rolePrefix} 第3組常開（共用 11）` },
    { pin: '10', dx: 22, dy: 168, role: '線圈 Coil', detail: `${rolePrefix} 激磁線圈 10（與 2 成對）` },
    { pin: '11', dx: 56, dy: 168, role: '第3組 COM', detail: `${rolePrefix} 第3組共用（11-8 b、11-9 a）` },
    { pin: '1', dx: 90, dy: 168, role: '第1組 COM', detail: `${rolePrefix} 第1組共用（1-4 b、1-3 a）` },
    { pin: '2', dx: 120, dy: 168, role: '線圈 Coil', detail: `${rolePrefix} 激磁線圈 2（與 10 成對）` },
  ];
  return pins.map((p) => ({
    id: `${deviceId}:${p.pin}`,
    deviceId,
    label: p.pin,
    x: originX + p.dx,
    y: originY + p.dy,
    zone: 'panel',
    role: p.role,
    detail: p.detail,
    circuitGroup: 'control',
  }));
}

/** Shared helper for standard 3-pole contactor with coil A1/A2 and aux 13/14, 21/22 (and optional 53/54 or timer 55/56, 67/68) */
export function make3PoleContactorTerminals(
  deviceId: string,
  originX: number,
  originY: number,
  desc: string,
  extraAux?: 'no5354' | 'timer-yd'
): TerminalDef[] {
  const base: TerminalDef[] = [
    { id: `${deviceId}:A1`, deviceId, label: 'A1', x: originX + 52, y: originY + 16, zone: 'panel', role: '線圈 A1', detail: `${desc} 線圈 A1`, circuitGroup: 'control' },
    { id: `${deviceId}:A2`, deviceId, label: 'A2', x: originX + 90, y: originY + 16, zone: 'panel', role: '線圈 A2', detail: `${desc} 線圈 A2`, circuitGroup: 'control' },
    { id: `${deviceId}:L1`, deviceId, label: 'L1', x: originX + 24, y: originY + 54, zone: 'panel', role: '主接點 1(R)', detail: `${desc} 主接點第1極上端`, circuitGroup: 'main' },
    { id: `${deviceId}:L2`, deviceId, label: 'L2', x: originX + 60, y: originY + 54, zone: 'panel', role: '主接點 3(S)', detail: `${desc} 主接點第2極上端`, circuitGroup: 'main' },
    { id: `${deviceId}:L3`, deviceId, label: 'L3', x: originX + 96, y: originY + 54, zone: 'panel', role: '主接點 5(T)', detail: `${desc} 主接點第3極上端`, circuitGroup: 'main' },
    { id: `${deviceId}:T1`, deviceId, label: 'T1', x: originX + 24, y: originY + 154, zone: 'panel', role: '主接點 2(U)', detail: `${desc} 主接點第1極下端`, circuitGroup: 'main' },
    { id: `${deviceId}:T2`, deviceId, label: 'T2', x: originX + 60, y: originY + 154, zone: 'panel', role: '主接點 4(V)', detail: `${desc} 主接點第2極下端`, circuitGroup: 'main' },
    { id: `${deviceId}:T3`, deviceId, label: 'T3', x: originX + 96, y: originY + 154, zone: 'panel', role: '主接點 6(W)', detail: `${desc} 主接點第3極下端`, circuitGroup: 'main' },
    { id: `${deviceId}:13`, deviceId, label: '13', x: originX + 130, y: originY + 54, zone: 'panel', role: '輔助 NO (13)', detail: `${desc} 常開輔助接點 13-14`, circuitGroup: 'control' },
    { id: `${deviceId}:21`, deviceId, label: '21', x: originX + 130, y: originY + 87, zone: 'panel', role: '輔助 NC (21)', detail: `${desc} 常閉輔助接點 21-22`, circuitGroup: 'control' },
    { id: `${deviceId}:22`, deviceId, label: '22', x: originX + 130, y: originY + 120, zone: 'panel', role: '輔助 NC (22)', detail: `${desc} 常閉輔助接點 21-22`, circuitGroup: 'control' },
    { id: `${deviceId}:14`, deviceId, label: '14', x: originX + 130, y: originY + 154, zone: 'panel', role: '輔助 NO (14)', detail: `${desc} 常開輔助接點 13-14`, circuitGroup: 'control' },
  ];

  if (extraAux === 'no5354') {
    base.push(
      { id: `${deviceId}:53`, deviceId, label: '53', x: originX + 156, y: originY + 82, zone: 'panel', role: '輔助 NO (53)', detail: `${desc} 第2組常開接點 53-54（供指示燈）`, circuitGroup: 'control' },
      { id: `${deviceId}:54`, deviceId, label: '54', x: originX + 156, y: originY + 124, zone: 'panel', role: '輔助 NO (54)', detail: `${desc} 第2組常開接點 53-54（供指示燈）`, circuitGroup: 'control' }
    );
  } else if (extraAux === 'timer-yd') {
    base.push(
      { id: `${deviceId}:55`, deviceId, label: '55', x: originX + 158, y: originY + 54, zone: 'panel', role: '限時 NC (55)', detail: `${desc} 限時常閉 55-56（Y 起動切斷用）`, circuitGroup: 'control' },
      { id: `${deviceId}:56`, deviceId, label: '56', x: originX + 158, y: originY + 88, zone: 'panel', role: '限時 NC (56)', detail: `${desc} 限時常閉 55-56（Y 起動切斷用）`, circuitGroup: 'control' },
      { id: `${deviceId}:67`, deviceId, label: '67', x: originX + 158, y: originY + 122, zone: 'panel', role: '限時 NO (67)', detail: `${desc} 限時常開 67-68（△ 切換投入用）`, circuitGroup: 'control' },
      { id: `${deviceId}:68`, deviceId, label: '68', x: originX + 158, y: originY + 154, zone: 'panel', role: '限時 NO (68)', detail: `${desc} 限時常開 67-68（△ 切換投入用）`, circuitGroup: 'control' }
    );
  }
  return base;
}

/**
 * 第六、七題配置圖的接觸器面：
 * 上排主接點，A1 在右上，A2 在右下，下排主接點。
 * 主接點標示仍用 L1–L3 / T1–T3。
 */
export function makeExamContactorTerminals(
  deviceId: string,
  originX: number,
  originY: number,
  desc: string,
  extraAux?: 'no5354' | 'timer-yd',
): TerminalDef[] {
  const pin = (
    label: string,
    x: number,
    y: number,
    role: string,
    detail: string,
    circuitGroup: 'main' | 'control',
  ): TerminalDef => ({
    id: `${deviceId}:${label}`,
    deviceId,
    label,
    x: originX + x,
    y: originY + y,
    zone: 'panel',
    role,
    detail,
    circuitGroup,
  });

  if (extraAux === 'timer-yd') {
    return [
      pin('L1', 58, 24, '主接點 1(R)', `${desc} 主接點第1極上端`, 'main'),
      pin('L2', 106, 24, '主接點 3(S)', `${desc} 主接點第2極上端`, 'main'),
      pin('L3', 154, 24, '主接點 5(T)', `${desc} 主接點第3極上端`, 'main'),
      pin('55', 58, 100, '限時 NC (55)', `${desc} 限時常閉 55-56（Y 起動切斷用）`, 'control'),
      pin('13', 82, 62, '輔助 NO (13)', `${desc} 常開輔助接點 13-14`, 'control'),
      pin('21', 130, 62, '輔助 NC (21)', `${desc} 常閉輔助接點 21-22`, 'control'),
      pin('A1', 182, 62, '線圈 A1', `${desc} 線圈 A1`, 'control'),
      pin('67', 182, 100, '限時 NO (67)', `${desc} 限時常開 67-68（△ 切換投入用）`, 'control'),
      pin('56', 58, 188, '限時 NC (56)', `${desc} 限時常閉 55-56（Y 起動切斷用）`, 'control'),
      pin('68', 182, 188, '限時 NO (68)', `${desc} 限時常開 67-68（△ 切換投入用）`, 'control'),
      pin('14', 82, 226, '輔助 NO (14)', `${desc} 常開輔助接點 13-14`, 'control'),
      pin('22', 130, 226, '輔助 NC (22)', `${desc} 常閉輔助接點 21-22`, 'control'),
      pin('A2', 182, 226, '線圈 A2', `${desc} 線圈 A2`, 'control'),
      pin('T1', 58, 258, '主接點 2(U)', `${desc} 主接點第1極下端`, 'main'),
      pin('T2', 106, 258, '主接點 4(V)', `${desc} 主接點第2極下端`, 'main'),
      pin('T3', 154, 258, '主接點 6(W)', `${desc} 主接點第3極下端`, 'main'),
    ];
  }

  if (extraAux === 'no5354') {
    return [
      pin('L1', 36, 24, '主接點 1(R)', `${desc} 主接點第1極上端`, 'main'),
      pin('L2', 88, 24, '主接點 3(S)', `${desc} 主接點第2極上端`, 'main'),
      pin('L3', 140, 24, '主接點 5(T)', `${desc} 主接點第3極上端`, 'main'),
      pin('13', 56, 60, '輔助 NO (13)', `${desc} 常開輔助接點 13-14`, 'control'),
      pin('21', 108, 60, '輔助 NC (21)', `${desc} 常閉輔助接點 21-22`, 'control'),
      pin('A1', 164, 60, '線圈 A1', `${desc} 線圈 A1`, 'control'),
      pin('53', 56, 96, '輔助 NO (53)', `${desc} 第2組常開接點 53-54（供指示燈）`, 'control'),
      pin('61', 108, 96, '輔助 NC (61)', `${desc} 第2組常閉接點 61-62（本題未使用）`, 'control'),
      pin('54', 56, 176, '輔助 NO (54)', `${desc} 第2組常開接點 53-54（供指示燈）`, 'control'),
      pin('62', 108, 176, '輔助 NC (62)', `${desc} 第2組常閉接點 61-62（本題未使用）`, 'control'),
      pin('14', 56, 212, '輔助 NO (14)', `${desc} 常開輔助接點 13-14`, 'control'),
      pin('22', 108, 212, '輔助 NC (22)', `${desc} 常閉輔助接點 21-22`, 'control'),
      pin('A2', 164, 212, '線圈 A2', `${desc} 線圈 A2`, 'control'),
      pin('T1', 36, 246, '主接點 2(U)', `${desc} 主接點第1極下端`, 'main'),
      pin('T2', 88, 246, '主接點 4(V)', `${desc} 主接點第2極下端`, 'main'),
      pin('T3', 140, 246, '主接點 6(W)', `${desc} 主接點第3極下端`, 'main'),
    ];
  }

  return [
    pin('L1', 58, 24, '主接點 1(R)', `${desc} 主接點第1極上端`, 'main'),
    pin('L2', 106, 24, '主接點 3(S)', `${desc} 主接點第2極上端`, 'main'),
    pin('L3', 154, 24, '主接點 5(T)', `${desc} 主接點第3極上端`, 'main'),
    pin('13', 82, 62, '輔助 NO (13)', `${desc} 常開輔助接點 13-14`, 'control'),
    pin('21', 130, 62, '輔助 NC (21)', `${desc} 常閉輔助接點 21-22`, 'control'),
    pin('A1', 182, 62, '線圈 A1', `${desc} 線圈 A1`, 'control'),
    pin('14', 82, 226, '輔助 NO (14)', `${desc} 常開輔助接點 13-14`, 'control'),
    pin('22', 130, 226, '輔助 NC (22)', `${desc} 常閉輔助接點 21-22`, 'control'),
    pin('A2', 182, 226, '線圈 A2', `${desc} 線圈 A2`, 'control'),
    pin('T1', 58, 258, '主接點 2(U)', `${desc} 主接點第1極下端`, 'main'),
    pin('T2', 106, 258, '主接點 4(V)', `${desc} 主接點第2極下端`, 'main'),
    pin('T3', 154, 258, '主接點 6(W)', `${desc} 主接點第3極下端`, 'main'),
  ];
}

export function makeTbBridgeTerminals(
  rows: string[],
  tbId: string,
  originX: number,
  originY: number,
  rowHeight = 38
): TerminalDef[] {
  return rows.flatMap((row, idx) => {
    const y = originY + 20 + idx * rowHeight;
    return [
      {
        id: `${tbId}:${row}L`,
        deviceId: tbId,
        label: `${row}左`,
        x: originX + 18,
        y,
        zone: 'tb-left',
        role: `${tbId} 端子 ${row}（器具板側）`,
        detail: `過渡端子台 ${tbId} 第 ${row} 排左側（內部與 ${row}右 導通）`,
        circuitGroup: 'bridge',
      },
      {
        id: `${tbId}:${row}R`,
        deviceId: tbId,
        label: `${row}右`,
        x: originX + 70,
        y,
        zone: 'tb-right',
        role: `${tbId} 端子 ${row}（箱門側）`,
        detail: `過渡端子台 ${tbId} 第 ${row} 排右側（內部與 ${row}左 導通）`,
        circuitGroup: 'bridge',
      },
    ];
  });
}

const SUPPLY_TERMINAL = /^TB1:(L|N|R|S|T)$/;
const BREAKER_LINE_TERMINAL = /^(NFB|NFB1|Q1|MCCB):(L1|L2|L3|N1)$/;

/** 引導順序：接地 → 電源進 NFB／斷路器上端 → 控制電路 → 主電路。 */
export function arrangeTeachingOrder(steps: GuidedStep[]): GuidedStep[] {
  const ground: GuidedStep[] = [];
  const powerIn: GuidedStep[] = [];
  const control: GuidedStep[] = [];
  const main: GuidedStep[] = [];

  for (const step of steps) {
    const touchesSupply = SUPPLY_TERMINAL.test(step.from) || SUPPLY_TERMINAL.test(step.to);
    const touchesBreakerLine =
      BREAKER_LINE_TERMINAL.test(step.from) || BREAKER_LINE_TERMINAL.test(step.to);
    if (step.kind === 'ground') ground.push(step);
    else if (step.kind !== 'control' && touchesSupply && touchesBreakerLine) powerIn.push(step);
    else if (step.kind === 'control') control.push(step);
    else main.push(step);
  }

  const phase = (list: GuidedStep[], stage: 1 | 2 | 3 | 4, stageName: string) =>
    list.map((step) => ({ ...step, stage, stageName }));

  return [
    ...phase(ground, 1, '階段一：接地線'),
    ...phase(powerIn, 2, '階段二：NFB 電源進線'),
    ...phase(control, 3, '階段三：控制電路'),
    ...phase(main, 4, '階段四：主電路'),
  ];
}

export function stepsToStandardWires(steps: GuidedStep[]): Wire[] {
  return steps.map((s) => ({
    id: `std-${s.id}`,
    from: s.from,
    to: s.to,
    kind: s.kind,
    netLabel: s.netCode,
  }));
}
