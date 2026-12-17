import {
  GuidedStep,
  QuestionSpec,
  TerminalDef,
  make11PinRelayTerminals,
  make3PoleContactorTerminals,
  make8PinRelayTerminals,
  makeTbBridgeTerminals,
  motorRunLabel,
  arrangeTeachingOrder,
  publicAsset,
  stepsToStandardWires,
} from './questionTypes';

/* ============================================================================
 * 第二題：乾燥桶控制電路 (01300-104302B)
 * ========================================================================== */
const q2Steps: GuidedStep[] = [
  // Stage 1: Grounding
  { id: 'q2-m', stage: 1, stageName: '階段一：接地系統', netCode: 'M', from: 'PE:1', to: 'GND:1', kind: 'ground', title: '線 M：PE 銅板 → 箱體接地', explanation: '將箱內接地銅板連接至金屬箱體接地端子 ⏚。' },
  { id: 'q2-n', stage: 1, stageName: '階段一：接地系統', netCode: 'N', from: 'PE:2', to: 'TB1:PE', kind: 'ground', title: '線 N：PE 銅板 → TB1(PE)', explanation: '將箱內接地銅板連接至風車馬達接地端子 TB1:PE。' },
  // Stage 2: Main 3-Phase Circuit (Fan M1F/M1R + Heater MC2)
  { id: 'q2-a1', stage: 2, stageName: '階段二：三相主電路（風車與電熱器）', netCode: 'A', from: 'NFB1:T1', to: 'M1F:L1', kind: 'main-l', title: '線 A-1：NFB1(R下) → M1F(L1)', explanation: '三相 R 相由 NFB1 下端接入風車正轉接觸器 M1F(L1)。' },
  { id: 'q2-a2', stage: 2, stageName: '階段二：三相主電路（風車與電熱器）', netCode: 'A', from: 'M1F:L1', to: 'M1R:L1', kind: 'main-l', title: '線 A-2：M1F(L1) → M1R(L1)', explanation: 'R 相跨接至風車反轉接觸器 M1R(L1)。' },
  { id: 'q2-a3', stage: 2, stageName: '階段二：三相主電路（風車與電熱器）', netCode: 'A', from: 'M1R:L1', to: 'MC2:L1', kind: 'main-l', title: '線 A-3：M1R(L1) → MC2(L1)', explanation: 'R 相跨接至電熱器接觸器 MC2(L1)。' },
  { id: 'q2-b1', stage: 2, stageName: '階段二：三相主電路（風車與電熱器）', netCode: 'B', from: 'NFB1:T2', to: 'M1F:L2', kind: 'main-n', title: '線 B-1：NFB1(S下) → M1F(L2)', explanation: 'S 相接入 M1F 中極 L2。' },
  { id: 'q2-b2', stage: 2, stageName: '階段二：三相主電路（風車與電熱器）', netCode: 'B', from: 'M1F:L2', to: 'M1R:L2', kind: 'main-n', title: '線 B-2：M1F(L2) → M1R(L2)', explanation: 'S 相跨接至 M1R 中極 L2。' },
  { id: 'q2-b3', stage: 2, stageName: '階段二：三相主電路（風車與電熱器）', netCode: 'B', from: 'M1R:L2', to: 'MC2:L2', kind: 'main-n', title: '線 B-3：M1R(L2) → MC2(L2)', explanation: 'S 相跨接至 MC2 中極 L2。' },
  { id: 'q2-c1', stage: 2, stageName: '階段二：三相主電路（風車與電熱器）', netCode: 'C', from: 'NFB1:T3', to: 'M1F:L3', kind: 'main-load', title: '線 C-1：NFB1(T下) → M1F(L3)', explanation: 'T 相接入 M1F 右極 L3。' },
  { id: 'q2-c2', stage: 2, stageName: '階段二：三相主電路（風車與電熱器）', netCode: 'C', from: 'M1F:L3', to: 'M1R:L3', kind: 'main-load', title: '線 C-2：M1F(L3) → M1R(L3)', explanation: 'T 相跨接至 M1R 右極 L3。' },
  { id: 'q2-c3', stage: 2, stageName: '階段二：三相主電路（風車與電熱器）', netCode: 'C', from: 'M1R:L3', to: 'MC2:L3', kind: 'main-load', title: '線 C-3：M1R(L3) → MC2(L3)', explanation: 'T 相跨接至 MC2 右極 L3。' },
  { id: 'q2-d1', stage: 2, stageName: '階段二：三相主電路（風車與電熱器）', netCode: 'D', from: 'M1F:T1', to: 'THRY:1', kind: 'main-l', title: '線 D-1：M1F(T1) → TH-RY(1)', explanation: 'M1F 左極出線進入 TH-RY 第 1 極。' },
  { id: 'q2-d2', stage: 2, stageName: '階段二：三相主電路（風車與電熱器）', netCode: 'D', from: 'M1F:T1', to: 'M1R:T3', kind: 'main-l', title: '線 D-2：M1F(T1) → M1R(T3)', explanation: '與 M1R 右極對調相序達成三相風車反轉！', tip: '三相馬達換向須將 R 與 T 兩相對調（M1F:T1↔M1R:T3、M1F:T3↔M1R:T1）。' },
  { id: 'q2-e1', stage: 2, stageName: '階段二：三相主電路（風車與電熱器）', netCode: 'E', from: 'M1F:T2', to: 'THRY:3', kind: 'main-n', title: '線 E-1：M1F(T2) → TH-RY(3)', explanation: 'M1F 中極進入 TH-RY 第 2 極。' },
  { id: 'q2-e2', stage: 2, stageName: '階段二：三相主電路（風車與電熱器）', netCode: 'E', from: 'M1F:T2', to: 'M1R:T2', kind: 'main-n', title: '線 E-2：M1F(T2) → M1R(T2)', explanation: 'S 相保持直通。' },
  { id: 'q2-f1', stage: 2, stageName: '階段二：三相主電路（風車與電熱器）', netCode: 'F', from: 'M1F:T3', to: 'THRY:5', kind: 'main-load', title: '線 F-1：M1F(T3) → TH-RY(5)', explanation: 'M1F 右極進入 TH-RY 第 3 極。' },
  { id: 'q2-f2', stage: 2, stageName: '階段二：三相主電路（風車與電熱器）', netCode: 'F', from: 'M1F:T3', to: 'M1R:T1', kind: 'main-load', title: '線 F-2：M1F(T3) → M1R(T1)', explanation: '對調至 M1R 左極完成三相換向。' },
  { id: 'q2-g', stage: 2, stageName: '階段二：三相主電路（風車與電熱器）', netCode: 'G', from: 'THRY:2', to: 'TB1:U', kind: 'main-l', title: '線 G：TH-RY(2) → TB1(U)', explanation: '送往風車馬達 U 相。' },
  { id: 'q2-h', stage: 2, stageName: '階段二：三相主電路（風車與電熱器）', netCode: 'H', from: 'THRY:4', to: 'TB1:V', kind: 'main-n', title: '線 H：TH-RY(4) → TB1(V)', explanation: '送往風車馬達 V 相。' },
  { id: 'q2-i', stage: 2, stageName: '階段二：三相主電路（風車與電熱器）', netCode: 'I', from: 'THRY:6', to: 'TB1:W', kind: 'main-load', title: '線 I：TH-RY(6) → TB1(W)', explanation: '送往風車馬達 W 相。' },
  { id: 'q2-j', stage: 2, stageName: '階段二：三相主電路（風車與電熱器）', netCode: 'J', from: 'MC2:T1', to: 'TB2:H1', kind: 'main-l', title: '線 J：MC2(T1) → TB2(H1)', explanation: '送往三相 4kW 電熱器 H1。' },
  { id: 'q2-k', stage: 2, stageName: '階段二：三相主電路（風車與電熱器）', netCode: 'K', from: 'MC2:T2', to: 'TB2:H2', kind: 'main-n', title: '線 K：MC2(T2) → TB2(H2)', explanation: '送往電熱器 H2。' },
  { id: 'q2-l', stage: 2, stageName: '階段二：三相主電路（風車與電熱器）', netCode: 'L', from: 'MC2:T3', to: 'TB2:H3', kind: 'main-load', title: '線 L：MC2(T3) → TB2(H3)', explanation: '送往電熱器 H3。' },
  // Stage 3: Control Power & Door TB
  { id: 'q2-1', stage: 3, stageName: '階段三：控制電源、燈號與保護', netCode: '1', from: 'NFB1:T1', to: 'NFB2:L1', kind: 'control', title: '線 1：NFB1(R下) → NFB2(上左)', explanation: '由 R 相分接控制電源至 NFB2 2P 保護開關。' },
  { id: 'q2-13', stage: 3, stageName: '階段三：控制電源、燈號與保護', netCode: '13', from: 'NFB1:T3', to: 'NFB2:N1', kind: 'control', title: '線 13：NFB1(T下) → NFB2(上右)', explanation: '由 T 相分接控制電源至 NFB2（AC 220V 控制電壓）。' },
  { id: 'q2-2a', stage: 3, stageName: '階段三：控制電源、燈號與保護', netCode: '2', from: 'NFB2:L2', to: 'M1F:13', kind: 'control', title: '線 2：NFB2(下左) → M1F(13)', explanation: '控制電源進入正轉輔助接點 M1F(13)，確保風車運轉才可加熱。' },
  { id: 'q2-2b', stage: 3, stageName: '階段三：控制電源、燈號與保護', netCode: '2', from: 'NFB2:L2', to: 'TB:aL', kind: 'control', title: '線 2：NFB2(下左) → TB(a左)', explanation: '控制電源經 TB(a) 送往箱門燈號與選擇開關。' },
  { id: 'q2-2c', stage: 3, stageName: '階段三：控制電源、燈號與保護', netCode: '2', from: 'TB:aR', to: 'WL:1', kind: 'control', title: '線 2：TB(a右) → WL(上)', explanation: '接入電源白燈 WL。' },
  { id: 'q2-2d', stage: 3, stageName: '階段三：控制電源、燈號與保護', netCode: '2', from: 'WL:1', to: 'RL:1', kind: 'control', title: '線 2：WL(上) → RL(上)', explanation: '並接過載紅燈 RL。' },
  { id: 'q2-2e', stage: 3, stageName: '階段三：控制電源、燈號與保護', netCode: '2', from: 'RL:1', to: 'COS1:b1', kind: 'control', title: '線 2：RL(上) → COS1(b上)', explanation: '接入選擇開關 COS1 的 b 切段進線。' },
  { id: 'q2-2f', stage: 3, stageName: '階段三：控制電源、燈號與保護', netCode: '2', from: 'COS1:b1', to: 'COS1:a1', kind: 'control', title: '線 2：COS1(b上) → COS1(a上)', explanation: '並接 COS1 的 a 切段進線。' },
  { id: 'q2-3a', stage: 3, stageName: '階段三：控制電源、燈號與保護', netCode: '3', from: 'RL:2', to: 'TB:bR', kind: 'control', title: '線 3：RL(下) → TB(b右)', explanation: '風扇過載紅燈出線經 TB(b) 返回器具板。' },
  { id: 'q2-3b', stage: 3, stageName: '階段三：控制電源、燈號與保護', netCode: '3', from: 'TB:bL', to: 'THRY:97', kind: 'control', title: '線 3：TB(b左) → TH-RY(97 NO)', explanation: '接至積熱電驛常開接點 97（過載時 97-98 閉合點亮 RL）。' },
  { id: 'q2-12a', stage: 3, stageName: '階段三：控制電源、燈號與保護', netCode: '12', from: 'NFB2:N2', to: 'THRY:96', kind: 'control', title: '線 12：NFB2(下右) → TH-RY(96)', explanation: '控制回線 12 串接 TH-RY 96。' },
  { id: 'q2-12b', stage: 3, stageName: '階段三：控制電源、燈號與保護', netCode: '12', from: 'THRY:96', to: 'THRY:98', kind: 'control', title: '線 12：TH-RY(96) → TH-RY(98)', explanation: '並接過載常開 98 共同回線。' },
  { id: 'q2-12c', stage: 3, stageName: '階段三：控制電源、燈號與保護', netCode: '12', from: 'THRY:98', to: 'MC2:A2', kind: 'control', title: '線 12：TH-RY(98) → MC2(A2)', explanation: '串接電熱器接觸器線圈 MC2(A2)。' },
  { id: 'q2-12d', stage: 3, stageName: '階段三：控制電源、燈號與保護', netCode: '12', from: 'MC2:A2', to: 'Temp:7', kind: 'control', title: '線 12：MC2(A2) → Temp(7)', explanation: '串接溫控器電源腳 7。' },
  { id: 'q2-12e', stage: 3, stageName: '階段三：控制電源、燈號與保護', netCode: '12', from: 'Temp:7', to: 'TB:fL', kind: 'control', title: '線 12：Temp(7) → TB(f左)', explanation: '共同回線經 TB(f) 送往箱門 WL、YL。' },
  { id: 'q2-12f', stage: 3, stageName: '階段三：控制電源、燈號與保護', netCode: '12', from: 'TB:fR', to: 'WL:2', kind: 'control', title: '線 12：TB(f右) → WL(下)', explanation: '接至電源白燈 WL 下端。' },
  { id: 'q2-12g', stage: 3, stageName: '階段三：控制電源、燈號與保護', netCode: '12', from: 'WL:2', to: 'YL:2', kind: 'control', title: '線 12：WL(下) → YL(下)', explanation: '並接加熱黃燈 YL 下端。' },
  // Stage 4: Selector, Interlock & Temperature Control
  { id: 'q2-4', stage: 4, stageName: '階段四：選擇開關、互鎖與溫控', netCode: '4', from: 'COS1:b2', to: 'COS2:1', kind: 'control', title: '線 4：COS1(b下) → COS2(上)', explanation: 'COS1 切至 b 段時，串接 COS2 選擇開關控制風車反轉。' },
  { id: 'q2-5a', stage: 4, stageName: '階段四：選擇開關、互鎖與溫控', netCode: '5', from: 'COS2:2', to: 'TB:cR', kind: 'control', title: '線 5：COS2(下) → TB(c右)', explanation: '反轉啟動信號經 TB(c) 回器具板。' },
  { id: 'q2-5b', stage: 4, stageName: '階段四：選擇開關、互鎖與溫控', netCode: '5', from: 'TB:cL', to: 'M1F:21', kind: 'control', title: '線 5：TB(c左) → M1F(21 互鎖)', explanation: '進入正轉接觸器常閉互鎖接點 M1F(21)。' },
  { id: 'q2-6', stage: 4, stageName: '階段四：選擇開關、互鎖與溫控', netCode: '6', from: 'M1F:22', to: 'M1R:A1', kind: 'control', title: '線 6：M1F(22) → M1R(A1)', explanation: '驅動風車反轉接觸器 M1R 線圈。' },
  { id: 'q2-7a', stage: 4, stageName: '階段四：選擇開關、互鎖與溫控', netCode: '7', from: 'COS1:a2', to: 'TB:dR', kind: 'control', title: '線 7：COS1(a下) → TB(d右)', explanation: 'COS1 切至 a 段時，正轉加熱信號經 TB(d) 回器具板。' },
  { id: 'q2-7b', stage: 4, stageName: '階段四：選擇開關、互鎖與溫控', netCode: '7', from: 'TB:dL', to: 'M1R:21', kind: 'control', title: '線 7：TB(d左) → M1R(21 互鎖)', explanation: '進入反轉接觸器常閉互鎖接點 M1R(21)。' },
  { id: 'q2-8', stage: 4, stageName: '階段四：選擇開關、互鎖與溫控', netCode: '8', from: 'M1R:22', to: 'M1F:A1', kind: 'control', title: '線 8：M1R(22) → M1F(A1)', explanation: '驅動風車正轉接觸器 M1F 線圈。' },
  { id: 'q2-9a', stage: 4, stageName: '階段四：選擇開關、互鎖與溫控', netCode: '9', from: 'M1F:A2', to: 'M1R:A2', kind: 'control', title: '線 9：M1F(A2) → M1R(A2)', explanation: '匯合風車正反轉線圈共同端。' },
  { id: 'q2-9b', stage: 4, stageName: '階段四：選擇開關、互鎖與溫控', netCode: '9', from: 'M1R:A2', to: 'THRY:95', kind: 'control', title: '線 9：M1R(A2) → TH-RY(95)', explanation: '經積熱電驛 95-96 常閉接點保護風車過載。' },
  { id: 'q2-10a', stage: 4, stageName: '階段四：選擇開關、互鎖與溫控', netCode: '10', from: 'M1F:14', to: 'Temp:2', kind: 'control', title: '線 10：M1F(14) → Temp(2 線圈)', explanation: '風車正轉吸磁後，供電啟動溫控器 Temp。' },
  { id: 'q2-10b', stage: 4, stageName: '階段四：選擇開關、互鎖與溫控', netCode: '10', from: 'Temp:2', to: 'Temp:1', kind: 'control', title: '線 10：Temp(2) → Temp(1 COM)', explanation: '同時供給溫控器輸出接點共用端 1。' },
  { id: 'q2-11a', stage: 4, stageName: '階段四：選擇開關、互鎖與溫控', netCode: '11', from: 'Temp:4', to: 'MC2:A1', kind: 'control', title: '線 11：Temp(4 NC) → MC2(A1)', explanation: '未達設定溫度時 Temp(1-4) 閉合，驅動電熱器 MC2 加熱。', tip: '溫控器加熱輸出接常閉腳 1-4（達溫跳脫斷開加熱）。' },
  { id: 'q2-11b', stage: 4, stageName: '階段四：選擇開關、互鎖與溫控', netCode: '11', from: 'MC2:A1', to: 'TB:eL', kind: 'control', title: '線 11：MC2(A1) → TB(e左)', explanation: '加熱燈信號經 TB(e) 送往箱門。' },
  { id: 'q2-11c', stage: 4, stageName: '階段四：選擇開關、互鎖與溫控', netCode: '11', from: 'TB:eR', to: 'YL:1', kind: 'control', title: '線 11：TB(e右) → YL(上)', explanation: '點亮加熱黃燈 YL，完成第二題全盤配線！' },
];

export const Q2_SPEC: QuestionSpec = {
  id: 'q2',
  numberLabel: '第二題',
  code: '01300-104302B',
  title: '乾燥桶控制電路',
  shortTitle: '乾燥桶控制',
  powerSpec: '3Ø 3W AC220V 60Hz',
  accentHex: '#D97706',
  schematicImg: publicAsset('assets/q2_schematic.png'),
  layoutImg: publicAsset('assets/q2_layout.png'),
  tbSplitX: 868,
  powerSources: { mode: '3p', R: 'NFB1:L1', S: 'NFB1:L2', T: 'NFB1:L3' },
  peTerminals: ['PE:1', 'PE:2', 'PE:3', 'PE:4'],
  requiredGroundTargets: [
    { terminal: 'GND:1', label: '線 M：PE 銅板 → 箱體接地 ⏚' },
    { terminal: 'TB1:PE', label: '線 N：PE 銅板 → TB1:PE (風車外殼)' },
  ],
  devices: [
    { id: 'NFB1', label: 'NFB1', subtitle: '3P 20AT 總開關', x: 46, y: 52, w: 128, h: 112, kind: 'breaker' },
    { id: 'NFB2', label: 'NFB2', subtitle: '2P 3A 控制', x: 214, y: 52, w: 88, h: 112, kind: 'breaker' },
    { id: 'Temp', label: 'Temp', subtitle: '溫控器 (8腳)', x: 586, y: 52, w: 136, h: 148, kind: 'relay', coilId: 'Temp' },
    { id: 'M1F', label: 'M1F', subtitle: '風車正轉', x: 34, y: 242, w: 152, h: 184, kind: 'contactor', coilId: 'M1F' },
    { id: 'M1R', label: 'M1R', subtitle: '風車反轉', x: 206, y: 242, w: 152, h: 184, kind: 'contactor', coilId: 'M1R' },
    { id: 'MC2', label: 'MC2', subtitle: '電熱器 4kW', x: 378, y: 242, w: 152, h: 184, kind: 'contactor', coilId: 'MC2' },
    { id: 'TH-RY', label: 'TH-RY', subtitle: '風車過載電驛', x: 162, y: 454, w: 280, h: 100, kind: 'overload' },
    { id: 'PE', label: 'PE', subtitle: '箱內接地銅板', x: 34, y: 594, w: 152, h: 48, kind: 'ground' },
    { id: 'TB1', label: 'TB1', subtitle: '風車馬達', x: 206, y: 584, w: 192, h: 66, kind: 'terminal' },
    { id: 'GND', label: '⏚', subtitle: '箱體接地', x: 422, y: 594, w: 48, h: 48, kind: 'ground' },
    { id: 'TB2', label: 'TB2', subtitle: '電熱器出線', x: 500, y: 584, w: 148, h: 66, kind: 'terminal' },
    { id: 'TB', label: 'TB', subtitle: '過渡端子台', x: 824, y: 310, w: 88, h: 256, kind: 'tb-bridge', rows: ['a', 'b', 'c', 'd', 'e', 'f'] },
    { id: 'WL', label: 'WL', subtitle: '電源 白', x: 948, y: 124, w: 78, h: 68, kind: 'lamp', lampColor: 'white', lampId: 'WL' },
    { id: 'RL', label: 'RL', subtitle: '過載 紅', x: 1048, y: 124, w: 78, h: 68, kind: 'lamp', lampColor: 'red', lampId: 'RL' },
    { id: 'YL', label: 'YL', subtitle: '加熱 黃', x: 948, y: 224, w: 78, h: 68, kind: 'lamp', lampColor: 'amber', lampId: 'YL' },
    { id: 'COS1-a', label: 'COS1(a)', subtitle: '加熱正轉', x: 948, y: 344, w: 78, h: 70, kind: 'selector' },
    { id: 'COS1-b', label: 'COS1(b)', subtitle: '排濕反轉', x: 1048, y: 344, w: 78, h: 70, kind: 'selector' },
    { id: 'COS2', label: 'COS2', subtitle: '反轉ON/OFF', x: 948, y: 454, w: 78, h: 70, kind: 'selector' },
  ],
  terminals: [
    // NFB1 3P (inputs L1/L2/L3 = R/S/T)
    { id: 'NFB1:L1', deviceId: 'NFB1', label: 'R上', x: 70, y: 72, zone: 'panel', role: '電源 R 相', detail: '3Ø 220V R 相電源端', circuitGroup: 'main' },
    { id: 'NFB1:L2', deviceId: 'NFB1', label: 'S上', x: 110, y: 72, zone: 'panel', role: '電源 S 相', detail: '3Ø 220V S 相電源端', circuitGroup: 'main' },
    { id: 'NFB1:L3', deviceId: 'NFB1', label: 'T上', x: 150, y: 72, zone: 'panel', role: '電源 T 相', detail: '3Ø 220V T 相電源端', circuitGroup: 'main' },
    { id: 'NFB1:T1', deviceId: 'NFB1', label: 'R下', x: 70, y: 146, zone: 'panel', role: 'NFB1 R出', detail: '線 A 主電路與線 1 控制電源', circuitGroup: 'main' },
    { id: 'NFB1:T2', deviceId: 'NFB1', label: 'S下', x: 110, y: 146, zone: 'panel', role: 'NFB1 S出', detail: '線 B 主電路', circuitGroup: 'main' },
    { id: 'NFB1:T3', deviceId: 'NFB1', label: 'T下', x: 150, y: 146, zone: 'panel', role: 'NFB1 T出', detail: '線 C 主電路與線 13 控制電源', circuitGroup: 'main' },
    // NFB2 2P
    { id: 'NFB2:L1', deviceId: 'NFB2', label: '上左', x: 236, y: 72, zone: 'panel', role: 'NFB2 進線R', detail: '接線 1', circuitGroup: 'control' },
    { id: 'NFB2:N1', deviceId: 'NFB2', label: '上右', x: 280, y: 72, zone: 'panel', role: 'NFB2 進線T', detail: '接線 13', circuitGroup: 'control' },
    { id: 'NFB2:L2', deviceId: 'NFB2', label: '下左', x: 236, y: 146, zone: 'panel', role: 'NFB2 出線2', detail: '控制正排線 2', circuitGroup: 'control' },
    { id: 'NFB2:N2', deviceId: 'NFB2', label: '下右', x: 280, y: 146, zone: 'panel', role: 'NFB2 出線12', detail: '控制共同回線 12', circuitGroup: 'control' },
    ...make8PinRelayTerminals('Temp', 586, 52, 'Temp 溫控器'),
    ...make3PoleContactorTerminals('M1F', 34, 242, 'M1F 風車正轉'),
    ...make3PoleContactorTerminals('M1R', 206, 242, 'M1R 風車反轉'),
    ...make3PoleContactorTerminals('MC2', 378, 242, 'MC2 電熱器'),
    // TH-RY (3 main poles + 95/96/97/98)
    { id: 'THRY:1', deviceId: 'TH-RY', label: '1', x: 186, y: 476, zone: 'panel', role: '主1極上', detail: '接線 D', circuitGroup: 'main' },
    { id: 'THRY:2', deviceId: 'TH-RY', label: '2', x: 186, y: 534, zone: 'panel', role: '主1極下', detail: '接線 G 往 TB1:U', circuitGroup: 'main' },
    { id: 'THRY:3', deviceId: 'TH-RY', label: '3', x: 224, y: 476, zone: 'panel', role: '主2極上', detail: '接線 E', circuitGroup: 'main' },
    { id: 'THRY:4', deviceId: 'TH-RY', label: '4', x: 224, y: 534, zone: 'panel', role: '主2極下', detail: '接線 H 往 TB1:V', circuitGroup: 'main' },
    { id: 'THRY:5', deviceId: 'TH-RY', label: '5', x: 262, y: 476, zone: 'panel', role: '主3極上', detail: '接線 F', circuitGroup: 'main' },
    { id: 'THRY:6', deviceId: 'TH-RY', label: '6', x: 262, y: 534, zone: 'panel', role: '主3極下', detail: '接線 I 往 TB1:W', circuitGroup: 'main' },
    { id: 'THRY:98', deviceId: 'TH-RY', label: '98', x: 306, y: 506, zone: 'panel', role: '過載 NO 98', detail: '過載常開 97-98（接線 12）', circuitGroup: 'control' },
    { id: 'THRY:97', deviceId: 'TH-RY', label: '97', x: 342, y: 506, zone: 'panel', role: '過載 NO 97', detail: '過載常開 97-98（接線 3 往 RL）', circuitGroup: 'control' },
    { id: 'THRY:95', deviceId: 'TH-RY', label: '95', x: 378, y: 506, zone: 'panel', role: '過載 NC 95', detail: '過載常閉 95-96（接線 9）', circuitGroup: 'control' },
    { id: 'THRY:96', deviceId: 'TH-RY', label: '96', x: 414, y: 506, zone: 'panel', role: '過載 NC 96', detail: '過載常閉 95-96（接線 12）', circuitGroup: 'control' },
    // PE, TB1, GND, TB2
    { id: 'PE:1', deviceId: 'PE', label: 'E1', x: 54, y: 618, zone: 'panel', role: '接地銅板 #1', detail: '接線 M 至箱體接地', circuitGroup: 'ground' },
    { id: 'PE:2', deviceId: 'PE', label: 'E2', x: 92, y: 618, zone: 'panel', role: '接地銅板 #2', detail: '接線 N 至 TB1:PE', circuitGroup: 'ground' },
    { id: 'PE:3', deviceId: 'PE', label: 'E3', x: 130, y: 618, zone: 'panel', role: '接地銅板 #3', detail: '預留接地孔', circuitGroup: 'ground' },
    { id: 'PE:4', deviceId: 'PE', label: 'E4', x: 168, y: 618, zone: 'panel', role: '接地銅板 #4', detail: '預留接地孔', circuitGroup: 'ground' },
    { id: 'TB1:U', deviceId: 'TB1', label: 'U', x: 230, y: 604, zone: 'panel', role: '風車 U', detail: '風車馬達 U 相', circuitGroup: 'main' },
    { id: 'TB1:V', deviceId: 'TB1', label: 'V', x: 278, y: 604, zone: 'panel', role: '風車 V', detail: '風車馬達 V 相', circuitGroup: 'main' },
    { id: 'TB1:W', deviceId: 'TB1', label: 'W', x: 326, y: 604, zone: 'panel', role: '風車 W', detail: '風車馬達 W 相', circuitGroup: 'main' },
    { id: 'TB1:PE', deviceId: 'TB1', label: 'PE', x: 374, y: 604, zone: 'panel', role: '風車 PE', detail: '風車外殼接地', circuitGroup: 'ground' },
    { id: 'GND:1', deviceId: 'GND', label: '⏚', x: 446, y: 618, zone: 'panel', role: '箱體接地', detail: '器具板接地端子', circuitGroup: 'ground' },
    { id: 'TB2:H1', deviceId: 'TB2', label: 'H1', x: 526, y: 604, zone: 'panel', role: '電熱 H1', detail: '三相電熱器 H1', circuitGroup: 'main' },
    { id: 'TB2:H2', deviceId: 'TB2', label: 'H2', x: 574, y: 604, zone: 'panel', role: '電熱 H2', detail: '三相電熱器 H2', circuitGroup: 'main' },
    { id: 'TB2:H3', deviceId: 'TB2', label: 'H3', x: 622, y: 604, zone: 'panel', role: '電熱 H3', detail: '三相電熱器 H3', circuitGroup: 'main' },
    ...makeTbBridgeTerminals(['a', 'b', 'c', 'd', 'e', 'f'], 'TB', 824, 310, 42),
    // Door Lamps & Selectors
    { id: 'WL:1', deviceId: 'WL', label: '上', x: 968, y: 142, zone: 'door', role: 'WL 電源白燈上', detail: '線 2', circuitGroup: 'control' },
    { id: 'WL:2', deviceId: 'WL', label: '下', x: 968, y: 174, zone: 'door', role: 'WL 電源白燈下', detail: '線 12', circuitGroup: 'control' },
    { id: 'RL:1', deviceId: 'RL', label: '上', x: 1068, y: 142, zone: 'door', role: 'RL 過載紅燈上', detail: '線 2', circuitGroup: 'control' },
    { id: 'RL:2', deviceId: 'RL', label: '下', x: 1068, y: 174, zone: 'door', role: 'RL 過載紅燈下', detail: '線 3 至 TH-RY 97', circuitGroup: 'control' },
    { id: 'YL:1', deviceId: 'YL', label: '上', x: 968, y: 242, zone: 'door', role: 'YL 加熱黃燈上', detail: '線 11 與 MC2 並聯', circuitGroup: 'control' },
    { id: 'YL:2', deviceId: 'YL', label: '下', x: 968, y: 274, zone: 'door', role: 'YL 加熱黃燈下', detail: '線 12', circuitGroup: 'control' },
    { id: 'COS1:a1', deviceId: 'COS1-a', label: 'a上', x: 968, y: 364, zone: 'door', role: 'COS1(a) 進線', detail: '切至 a(加熱) 導通', circuitGroup: 'control' },
    { id: 'COS1:a2', deviceId: 'COS1-a', label: 'a下', x: 968, y: 396, zone: 'door', role: 'COS1(a) 出線', detail: '線 7 往 M1F 正轉', circuitGroup: 'control' },
    { id: 'COS1:b1', deviceId: 'COS1-b', label: 'b上', x: 1068, y: 364, zone: 'door', role: 'COS1(b) 進線', detail: '切至 b(排濕) 導通', circuitGroup: 'control' },
    { id: 'COS1:b2', deviceId: 'COS1-b', label: 'b下', x: 1068, y: 396, zone: 'door', role: 'COS1(b) 出線', detail: '線 4 往 COS2', circuitGroup: 'control' },
    { id: 'COS2:1', deviceId: 'COS2', label: '上', x: 968, y: 474, zone: 'door', role: 'COS2 進線', detail: '接線 4', circuitGroup: 'control' },
    { id: 'COS2:2', deviceId: 'COS2', label: '下', x: 968, y: 506, zone: 'door', role: 'COS2 出線', detail: '切至 ON 時經線 5 啟動 M1R', circuitGroup: 'control' },
  ],
  guidedSteps: arrangeTeachingOrder(q2Steps),
  standardWires: stepsToStandardWires(q2Steps),
  wireCodeRef: [
    { code: 'A / B / C', section: '主電路', description: 'NFB1 3P 出線 → M1F、M1R、MC2 上端' },
    { code: 'D~I', section: '主電路', description: 'M1F/M1R(對調R/T換相) → TH-RY → TB1(U,V,W) 風車' },
    { code: 'J / K / L', section: '主電路', description: 'MC2 → TB2(H1,H2,H3) 三相 4kW 電熱器' },
    { code: 'M / N', section: '接地', description: 'PE 銅板 → 箱體接地 ⏚ 與 TB1:PE' },
    { code: '1 / 13 / 2 / 12', section: '控制電路', description: 'NFB2 控制電源 220V 匯流排與共同回線' },
    { code: '3 / 9', section: '控制電路', description: 'TH-RY 97-98 驅動過載紅燈 RL；95-96 保護 M1F/M1R' },
    { code: '4~8 / 10~11', section: '控制電路', description: 'COS1/COS2 切換正反轉；M1F(13-14) 啟動 Temp 控溫加熱 MC2+YL' },
  ],
  examTips: [
    { title: '三相正反轉須對調 R、T 兩相', body: 'M1F:T1 接 M1R:T3、M1F:T3 接 M1R:T1，S 相 (T2) 保持直通。' },
    { title: '電熱器 MC2 必須受 M1F(13-14) 連鎖', body: '唯有風車正轉時才能對溫控器與電熱器送電，防止乾燒危險！' },
    { title: '溫控器 Temp 加熱接常閉腳 1-4', body: '溫度低於設定值時 1-4 導通加熱，達溫時自動跳開切斷 MC2 與 YL。' },
    { title: '跨箱門 6 條線對應 TB (a~f)', body: '線 2、3、5、7、11、12 共 6 條剛好對應 TB 6 排端子。' },
  ],
  coilDefs: [
    { id: 'M1F', t1: 'M1F:A1', t2: 'M1F:A2' },
    { id: 'M1R', t1: 'M1R:A1', t2: 'M1R:A2' },
    { id: 'MC2', t1: 'MC2:A1', t2: 'MC2:A2' },
    { id: 'Temp', t1: 'Temp:2', t2: 'Temp:7' },
  ],
  lamps: [
    { id: 'WL', label: 'WL 電源', role: '白燈', color: 'white', t1: 'WL:1', t2: 'WL:2' },
    { id: 'RL', label: 'RL 過載', role: '紅燈', color: 'red', t1: 'RL:1', t2: 'RL:2' },
    { id: 'YL', label: 'YL 加熱', role: '黃燈', color: 'amber', t1: 'YL:1', t2: 'YL:2' },
  ],
  motors: [
    { id: 'FAN', name: '乾燥桶風車馬達', subtitle: '3Ø AC220V 1/2HP (U/V/W)', mode: 'three-phase-rev', terminals: ['TB1:U', 'TB1:V', 'TB1:W'] },
  ],
  auxLoads: [
    { id: 'HEATER', name: '乾燥桶電熱器 (3Ø 4kW)', kind: 'heater', terminals: ['TB2:H1', 'TB2:H2', 'TB2:H3'] },
  ],
  controls: [
    { id: 'nfb1On', label: 'NFB1 & NFB2 電源', sublabel: '3Ø 220V 總開關', kind: 'toggle', tone: 'emerald' },
    {
      id: 'cos1',
      label: 'COS1 模式切換',
      sublabel: 'a:加熱正轉 / OFF / b:排濕反轉',
      kind: 'selector',
      options: [
        { value: 'a', label: 'a 加熱' },
        { value: 'off', label: 'OFF' },
        { value: 'b', label: 'b 排濕' },
      ],
      tone: 'sky',
    },
    { id: 'cos2On', label: 'COS2 反轉開關', sublabel: 'b 段時開啟風車反轉', kind: 'toggle', tone: 'indigo' },
    { id: 'tempReached', label: '溫度到達設定值', sublabel: '模擬 Temp 跳脫停加熱', kind: 'toggle', tone: 'amber' },
    { id: 'thryTripped', label: 'TH-RY 過載跳脫', sublabel: '停風車並亮過載紅燈 RL', kind: 'toggle', tone: 'red' },
  ],
  defaultInputs: { nfb1On: false, cos1: 'a', cos2On: false, tempReached: false, thryTripped: false },
  mainPowerBreakerKey: 'nfb1On',
  tbRows: ['a', 'b', 'c', 'd', 'e', 'f'],
  addInternalEdges(add, inputs, coils) {
    for (const row of ['a', 'b', 'c', 'd', 'e', 'f']) add(`TB:${row}L`, `TB:${row}R`);
    if (inputs.nfb1On) {
      add('NFB1:L1', 'NFB1:T1');
      add('NFB1:L2', 'NFB1:T2');
      add('NFB1:L3', 'NFB1:T3');
      add('NFB2:L1', 'NFB2:L2');
      add('NFB2:N1', 'NFB2:N2');
    }
    add('THRY:1', 'THRY:2');
    add('THRY:3', 'THRY:4');
    add('THRY:5', 'THRY:6');
    if (inputs.thryTripped) add('THRY:97', 'THRY:98');
    else add('THRY:95', 'THRY:96');

    if (inputs.cos1 === 'a') add('COS1:a1', 'COS1:a2');
    if (inputs.cos1 === 'b') add('COS1:b1', 'COS1:b2');
    if (inputs.cos2On) add('COS2:1', 'COS2:2');

    // Temp controller contact: closed 1-4 while below setpoint (energized & !tempReached)
    if (coils.Temp && inputs.tempReached) {
      add('Temp:1', 'Temp:3');
      add('Temp:8', 'Temp:6');
    } else {
      add('Temp:1', 'Temp:4');
      add('Temp:8', 'Temp:5');
    }

    for (const mc of ['M1F', 'M1R', 'MC2']) {
      if (coils[mc]) {
        add(`${mc}:L1`, `${mc}:T1`);
        add(`${mc}:L2`, `${mc}:T2`);
        add(`${mc}:L3`, `${mc}:T3`);
        add(`${mc}:13`, `${mc}:14`);
      } else {
        add(`${mc}:21`, `${mc}:22`);
      }
    }
  },
  runTests(wires, sim) {
    const s1 = sim(wires, { nfb1On: true, cos1: 'off', cos2On: false, tempReached: false, thryTripped: false });
    const t1 = !s1.shortCircuit && s1.lamps.WL && !s1.lamps.RL && !s1.lamps.YL && s1.motors.FAN === 'stopped';
    const s2 = sim(wires, { nfb1On: true, cos1: 'a', cos2On: false, tempReached: false, thryTripped: false });
    const t2 = !s2.shortCircuit && s2.motors.FAN === 'forward' && s2.auxLoads.HEATER && s2.lamps.YL;
    const s3 = sim(wires, { nfb1On: true, cos1: 'a', cos2On: false, tempReached: true, thryTripped: false }, s2.coils);
    const t3 = !s3.shortCircuit && s3.motors.FAN === 'forward' && !s3.auxLoads.HEATER && !s3.lamps.YL;
    const s4 = sim(wires, { nfb1On: true, cos1: 'b', cos2On: true, tempReached: false, thryTripped: false });
    const t4 = !s4.shortCircuit && s4.motors.FAN === 'reverse' && !s4.auxLoads.HEATER && !s4.lamps.YL;
    const s5 = sim(wires, { nfb1On: true, cos1: 'a', cos2On: false, tempReached: false, thryTripped: true });
    const t5 = !s5.shortCircuit && s5.motors.FAN === 'stopped' && !s5.auxLoads.HEATER && s5.lamps.RL;

    return [
      { id: 'q2-t1', step: 1, name: '送電待機指示', expected: 'WL 電源白燈亮，風車與電熱器停止', actual: `WL:${s1.lamps.WL ? '亮' : '滅'} / 風車:${motorRunLabel(s1.motors.FAN)}`, passed: t1, points: t1 ? 4 : 0, maxPoints: 4 },
      { id: 'q2-t2', step: 2, name: 'COS1 切至 a 加熱正轉', expected: '風車正轉、電熱器加熱、YL 黃燈亮', actual: `風車:${motorRunLabel(s2.motors.FAN)} / 加熱:${s2.auxLoads.HEATER ? 'ON' : 'OFF'} / YL:${s2.lamps.YL ? '亮' : '滅'}`, passed: t2, points: t2 ? 4 : 0, maxPoints: 4 },
      { id: 'q2-t3', step: 3, name: '溫度到達自動停加熱', expected: '電熱器與 YL 停止，風車持續正轉', actual: `風車:${motorRunLabel(s3.motors.FAN)} / 加熱:${s3.auxLoads.HEATER ? 'ON' : 'OFF'}`, passed: t3, points: t3 ? 4 : 0, maxPoints: 4 },
      { id: 'q2-t4', step: 4, name: 'COS1(b)+COS2(ON) 排濕反轉', expected: '風車反轉、電熱器不動作', actual: `風車:${motorRunLabel(s4.motors.FAN)} / 加熱:${s4.auxLoads.HEATER ? 'ON' : 'OFF'}`, passed: t4, points: t4 ? 4 : 0, maxPoints: 4 },
      { id: 'q2-t5', step: 5, name: 'TH-RY 風車過載保護', expected: '風車與電熱器均停機，RL 紅燈亮', actual: `風車:${motorRunLabel(s5.motors.FAN)} / RL:${s5.lamps.RL ? '亮' : '滅'}`, passed: t5, points: t5 ? 4 : 0, maxPoints: 4 },
    ];
  },
  gradeCustom(wires, _sim, evalSnap, tests) {
    const fwd = evalSnap(wires, { nfb1On: true, cos1: 'off', cos2On: false, tempReached: false, thryTripped: false }, { M1F: true });
    const rev = evalSnap(wires, { nfb1On: true, cos1: 'off', cos2On: false, tempReached: false, thryTripped: false }, { M1R: true });
    const heat = evalSnap(wires, { nfb1On: true, cos1: 'off', cos2On: false, tempReached: false, thryTripped: false }, { MC2: true });
    const mainFwdOk = !fwd.shortCircuit && fwd.motors.FAN === 'forward';
    const mainRevOk = !rev.shortCircuit && rev.motors.FAN === 'reverse';
    const mainHeatOk = !heat.shortCircuit && heat.auxLoads.HEATER;
    const mainScore = (mainFwdOk ? 9 : 0) + (mainRevOk ? 8 : 0) + (mainHeatOk ? 8 : 0);

    const interlock = evalSnap(wires, { nfb1On: true, cos1: 'a', cos2On: true, tempReached: false, thryTripped: false }, { M1R: true });
    const interlockOk = !interlock.nextCoils.M1F && wires.some((w) => w.from === 'M1R:21' || w.to === 'M1R:21');
    const ctrlScore =
      (tests[0].passed ? 7 : 0) +
      (tests[1].passed ? 7 : 0) +
      (tests[2].passed ? 7 : 0) +
      (tests[3].passed ? 7 : 0) +
      (tests[4].passed && interlockOk ? 7 : 0);

    return {
      mainScore,
      mainSummary: mainFwdOk && mainRevOk && mainHeatOk ? '三相風車正反轉與電熱主電路正確' : '請檢查風車換相與 MC2 出線',
      mainChecks: [
        { label: 'M1F 吸磁時三相風車正轉', passed: mainFwdOk },
        { label: 'M1R 吸磁時三相風車反轉 (R/T 對調)', passed: mainRevOk },
        { label: 'MC2 吸磁時 4kW 三相電熱器供電', passed: mainHeatOk },
      ],
      ctrlScore,
      ctrlSummary: ctrlScore === 35 ? '溫控連鎖、選擇開關與過載保護完全正確' : '部分控制迴路尚未通過',
      ctrlChecks: [
        { label: 'WL 電源指示與待機正常', passed: tests[0].passed },
        { label: 'COS1(a) 正轉並連鎖啟動 Temp / MC2 加熱', passed: tests[1].passed },
        { label: '達溫時 Temp 自動切斷加熱', passed: tests[2].passed },
        { label: 'COS1(b)+COS2 反轉排濕不加熱', passed: tests[3].passed },
        { label: 'M1F/M1R 互鎖與 TH-RY 95-96 / 97-98 保護', passed: tests[4].passed && interlockOk },
      ],
    };
  },
};

/* ============================================================================
 * 第三題：電動空壓機控制電路 (01300-104303B)
 * ========================================================================== */
const q3Steps: GuidedStep[] = [
  { id: 'q3-j', stage: 1, stageName: '階段一：接地系統', netCode: 'J', from: 'PE:1', to: 'GND:1', kind: 'ground', title: '線 J：PE 銅板 → 箱體接地', explanation: '連接器具板金屬接地端子 ⏚。' },
  { id: 'q3-k', stage: 1, stageName: '階段一：接地系統', netCode: 'K', from: 'PE:2', to: 'TB2:PE', kind: 'ground', title: '線 K：PE 銅板 → TB2(PE)', explanation: '連接空壓機馬達外殼接地端子。' },
  // Main 3-phase
  { id: 'q3-r', stage: 2, stageName: '階段二：三相主電路與欠逆相保護', netCode: 'R', from: 'TB1:R', to: 'Q1:L1', kind: 'main-l', title: 'R相：TB1(R) → Q1(R上)', explanation: '三相電源 R 相接入斷路器 Q1。' },
  { id: 'q3-s', stage: 2, stageName: '階段二：三相主電路與欠逆相保護', netCode: 'S', from: 'TB1:S', to: 'Q1:L2', kind: 'main-n', title: 'S相：TB1(S) → Q1(S上)', explanation: '三相電源 S 相接入斷路器 Q1。' },
  { id: 'q3-t', stage: 2, stageName: '階段二：三相主電路與欠逆相保護', netCode: 'T', from: 'TB1:T', to: 'Q1:L3', kind: 'main-load', title: 'T相：TB1(T) → Q1(T上)', explanation: '三相電源 T 相接入斷路器 Q1。' },
  { id: 'q3-a', stage: 2, stageName: '階段二：三相主電路與欠逆相保護', netCode: 'A', from: 'Q1:T1', to: 'KM1:L1', kind: 'main-l', title: '線 A：Q1(R下) → KM1(L1)', explanation: 'R 相進入空壓機接觸器 KM1。' },
  { id: 'q3-b', stage: 2, stageName: '階段二：三相主電路與欠逆相保護', netCode: 'B', from: 'Q1:T2', to: 'KM1:L2', kind: 'main-n', title: '線 B：Q1(S下) → KM1(L2)', explanation: 'S 相進入接觸器 KM1。' },
  { id: 'q3-c', stage: 2, stageName: '階段二：三相主電路與欠逆相保護', netCode: 'C', from: 'Q1:T3', to: 'KM1:L3', kind: 'main-load', title: '線 C：Q1(T下) → KM1(L3)', explanation: 'T 相進入接觸器 KM1。' },
  { id: 'q3-d', stage: 2, stageName: '階段二：三相主電路與欠逆相保護', netCode: 'D', from: 'KM1:T1', to: 'F1:1', kind: 'main-l', title: '線 D：KM1(T1) → F1(1)', explanation: '進入積熱電驛 F1 第 1 極。' },
  { id: 'q3-e', stage: 2, stageName: '階段二：三相主電路與欠逆相保護', netCode: 'E', from: 'KM1:T2', to: 'F1:3', kind: 'main-n', title: '線 E：KM1(T2) → F1(3)', explanation: '進入積熱電驛 F1 第 2 極。' },
  { id: 'q3-f', stage: 2, stageName: '階段二：三相主電路與欠逆相保護', netCode: 'F', from: 'KM1:T3', to: 'F1:5', kind: 'main-load', title: '線 F：KM1(T3) → F1(5)', explanation: '進入積熱電驛 F1 第 3 極。' },
  { id: 'q3-g', stage: 2, stageName: '階段二：三相主電路與欠逆相保護', netCode: 'G', from: 'F1:2', to: 'TB2:U', kind: 'main-l', title: '線 G：F1(2) → TB2(U)', explanation: '輸出至空壓機馬達 U。' },
  { id: 'q3-h', stage: 2, stageName: '階段二：三相主電路與欠逆相保護', netCode: 'H', from: 'F1:4', to: 'TB2:V', kind: 'main-n', title: '線 H：F1(4) → TB2(V)', explanation: '輸出至空壓機馬達 V。' },
  { id: 'q3-i', stage: 2, stageName: '階段二：三相主電路與欠逆相保護', netCode: 'I', from: 'F1:6', to: 'TB2:W', kind: 'main-load', title: '線 I：F1(6) → TB2(W)', explanation: '輸出至空壓機馬達 W。' },
  // APR & Fuses
  { id: 'q3-1a', stage: 3, stageName: '階段三：欠逆相保護與啟動自保持', netCode: '1', from: 'Q1:T1', to: 'APR:1', kind: 'control', title: '線 1：Q1(R下) → APR(1)', explanation: 'R 相接入欠逆相電驛 APR 檢出端 1（兼接點共點）。' },
  { id: 'q3-19', stage: 3, stageName: '階段三：欠逆相保護與啟動自保持', netCode: '19', from: 'Q1:T2', to: 'APR:2', kind: 'control', title: '線 19：Q1(S下) → APR(2)', explanation: 'S 相接入 APR 相序檢出端 2。' },
  { id: 'q3-18a', stage: 3, stageName: '階段三：欠逆相保護與啟動自保持', netCode: '18', from: 'Q1:T3', to: 'APR:7', kind: 'control', title: '線 18：Q1(T下) → APR(7)', explanation: 'T 相接入 APR 相序檢出端 7。' },
  { id: 'q3-18b', stage: 3, stageName: '階段三：欠逆相保護與啟動自保持', netCode: '18', from: 'APR:7', to: 'DF2:1', kind: 'control', title: '線 18：APR(7) → DF2(上)', explanation: 'T 相送入控制保險絲 DF2。' },
  { id: 'q3-2', stage: 3, stageName: '階段三：欠逆相保護與啟動自保持', netCode: '2', from: 'APR:3', to: 'DF1:1', kind: 'control', title: '線 2：APR(3 NO) → DF1(上)', explanation: '三相相序正常時 APR(1-3) 導通送電至 DF1。' },
  // Hot rail 3
  { id: 'q3-3a', stage: 3, stageName: '階段三：欠逆相保護與啟動自保持', netCode: '3', from: 'DF1:2', to: 'KA1:1', kind: 'control', title: '線 3：DF1(下) → KA1(1 COM)', explanation: '線 3 供給 KA1 停機燈 b 接點與自保持 a 接點共用端 1。' },
  { id: 'q3-3b', stage: 3, stageName: '階段三：欠逆相保護與啟動自保持', netCode: '3', from: 'KA1:1', to: 'KM1:13', kind: 'control', title: '線 3：KA1(1) → KM1(13)', explanation: '供給馬達運轉燈 KM1(13-14)。' },
  { id: 'q3-3c', stage: 3, stageName: '階段三：欠逆相保護與啟動自保持', netCode: '3', from: 'KM1:13', to: 'KA2:8', kind: 'control', title: '線 3：KM1(13) → KA2(8 COM)', explanation: '供給過熱紅燈接點 KA2(8-6)。' },
  { id: 'q3-3d', stage: 3, stageName: '階段三：欠逆相保護與啟動自保持', netCode: '3', from: 'KA2:8', to: 'TB:aL', kind: 'control', title: '線 3：KA2(8) → TB(a左)', explanation: '線 3 經 TB(a) 送往箱門 PB1 與 TS 溫控開關。' },
  { id: 'q3-3e', stage: 3, stageName: '階段三：欠逆相保護與啟動自保持', netCode: '3', from: 'TB:aR', to: 'PB1:1', kind: 'control', title: '線 3：TB(a右) → PB1(上)', explanation: '接至啟動按鈕 PB1。' },
  { id: 'q3-3f', stage: 3, stageName: '階段三：欠逆相保護與啟動自保持', netCode: '3', from: 'PB1:1', to: 'TS:T1', kind: 'control', title: '線 3：PB1(上) → TS(T1)', explanation: '並接溫度開關電源端 TS(T1)。' },
  { id: 'q3-3g', stage: 3, stageName: '階段三：欠逆相保護與啟動自保持', netCode: '3', from: 'TS:T1', to: 'TS:c', kind: 'control', title: '線 3：TS(T1) → TS(c)', explanation: '並接溫度開關接點共用端 TS(c)。' },
  // Neutral rail 17
  { id: 'q3-17a', stage: 3, stageName: '階段三：欠逆相保護與啟動自保持', netCode: '17', from: 'DF2:2', to: 'F1:96', kind: 'control', title: '線 17：DF2(下) → F1(96)', explanation: '共同回線 17 接積熱電驛常閉 96。' },
  { id: 'q3-17b', stage: 3, stageName: '階段三：欠逆相保護與啟動自保持', netCode: '17', from: 'F1:96', to: 'KA1:7', kind: 'control', title: '線 17：F1(96) → KA1(7)', explanation: '串接 KA1 線圈腳 7。' },
  { id: 'q3-17c', stage: 3, stageName: '階段三：欠逆相保護與啟動自保持', netCode: '17', from: 'KA1:7', to: 'KA2:7', kind: 'control', title: '線 17：KA1(7) → KA2(7)', explanation: '串接 KA2 線圈腳 7。' },
  { id: 'q3-17d', stage: 3, stageName: '階段三：欠逆相保護與啟動自保持', netCode: '17', from: 'KA2:7', to: 'KA3:7', kind: 'control', title: '線 17：KA2(7) → KA3(7)', explanation: '串接待機計時電驛 KA3 線圈腳 7。' },
  { id: 'q3-17e', stage: 3, stageName: '階段三：欠逆相保護與啟動自保持', netCode: '17', from: 'KA3:7', to: 'TB:lL', kind: 'control', title: '線 17：KA3(7) → TB(l左)', explanation: '共同回線 17 經 TB(l) 送往箱門全部指示燈與計時器。' },
  { id: 'q3-17f', stage: 3, stageName: '階段三：欠逆相保護與啟動自保持', netCode: '17', from: 'TB:lR', to: 'PL1:2', kind: 'control', title: '線 17：TB(l右) → PL1(下)', explanation: '串接箱門 PL1 下端。' },
  { id: 'q3-17g', stage: 3, stageName: '階段三：欠逆相保護與啟動自保持', netCode: '17', from: 'PL1:2', to: 'PL2:2', kind: 'control', title: '線 17：PL1(下) → PL2(下)', explanation: '串接 PL2 下端。' },
  { id: 'q3-17h', stage: 3, stageName: '階段三：欠逆相保護與啟動自保持', netCode: '17', from: 'PL2:2', to: 'PL3:2', kind: 'control', title: '線 17：PL2(下) → PL3(下)', explanation: '串接 PL3 下端。' },
  { id: 'q3-17i', stage: 3, stageName: '階段三：欠逆相保護與啟動自保持', netCode: '17', from: 'PL3:2', to: 'PL4:2', kind: 'control', title: '線 17：PL3(下) → PL4(下)', explanation: '串接 PL4 下端。' },
  { id: 'q3-17j', stage: 3, stageName: '階段三：欠逆相保護與啟動自保持', netCode: '17', from: 'PL4:2', to: 'PL5:2', kind: 'control', title: '線 17：PL4(下) → PL5(下)', explanation: '串接 PL5 下端。' },
  { id: 'q3-17k', stage: 3, stageName: '階段三：欠逆相保護與啟動自保持', netCode: '17', from: 'PL5:2', to: 'PL6:2', kind: 'control', title: '線 17：PL5(下) → PL6(下)', explanation: '串接 PL6 下端。' },
  { id: 'q3-17l', stage: 3, stageName: '階段三：欠逆相保護與啟動自保持', netCode: '17', from: 'PL6:2', to: 'TS:T2', kind: 'control', title: '線 17：PL6(下) → TS(T2)', explanation: '串接溫度開關電源回線 TS(T2)。' },
  { id: 'q3-17m', stage: 3, stageName: '階段三：欠逆相保護與啟動自保持', netCode: '17', from: 'TS:T2', to: 'HC:2', kind: 'control', title: '線 17：TS(T2) → HC(下)', explanation: '串接運轉累積計時器 HC 下端。' },
  // Stage 4: Full Compressor Logic
  { id: 'q3-4a', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '4', from: 'KA1:4', to: 'TB:bL', kind: 'control', title: '線 4：KA1(4 NC) → TB(b左)', explanation: '停機紅燈信號經 TB(b) 送往箱門。' },
  { id: 'q3-4b', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '4', from: 'TB:bR', to: 'PL1:1', kind: 'control', title: '線 4：TB(b右) → PL1(上)', explanation: '點亮停機紅燈 PL1。' },
  { id: 'q3-5a', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '5', from: 'KM1:14', to: 'TB:cL', kind: 'control', title: '線 5：KM1(14 NO) → TB(c左)', explanation: '馬達運轉燈信號經 TB(c)。' },
  { id: 'q3-5b', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '5', from: 'TB:cR', to: 'PL2:1', kind: 'control', title: '線 5：TB(c右) → PL2(上)', explanation: '點亮電動機運轉綠燈 PL2。' },
  { id: 'q3-6a', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '6', from: 'PB1:2', to: 'PB2:1', kind: 'control', title: '線 6：PB1(下) → PB2(上)', explanation: '啟動按鈕串接停止按鈕 PB2。' },
  { id: 'q3-6b', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '6', from: 'PB2:1', to: 'TB:dR', kind: 'control', title: '線 6：PB2(上) → TB(d右)', explanation: '線 6 經 TB(d) 連接 KA1 自保持接點。' },
  { id: 'q3-6c', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '6', from: 'TB:dL', to: 'KA1:3', kind: 'control', title: '線 6：TB(d左) → KA1(3 NO)', explanation: '與 KA1(1-3) 構成啟動自保持迴路。' },
  { id: 'q3-7a', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '7', from: 'PB2:2', to: 'TB:eR', kind: 'control', title: '線 7：PB2(下) → TB(e右)', explanation: '運轉主控制匯流排線 7 經 TB(e) 返回器具板。' },
  { id: 'q3-7b', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '7', from: 'TB:eL', to: 'KA1:2', kind: 'control', title: '線 7：TB(e左) → KA1(2 線圈)', explanation: '激磁主運轉電驛 KA1。' },
  { id: 'q3-7c', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '7', from: 'KA1:2', to: 'KA3:1', kind: 'control', title: '線 7：KA1(2) → KA3(1 COM)', explanation: '線 7 同時接 KA3 限時接點共用腳 1（分出 4 驅動馬達與 3 亮暫停燈）。', tip: '善用 KA3 共點 1 同時分出 4(限時NC) 與 3(限時NO)！' },
  { id: 'q3-7d', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '7', from: 'KA3:1', to: 'PS:c', kind: 'control', title: '線 7：KA3(1) → PS(c 壓力共點)', explanation: '接入壓力開關 PS 共用端 c（切換空車 b 與重車 a）。' },
  { id: 'q3-8a', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '8', from: 'KA3:3', to: 'TB:fL', kind: 'control', title: '線 8：KA3(3 限時NO) → TB(f左)', explanation: '空車待機計時時間到時，經 TB(f) 點亮暫停黃燈 PL3。' },
  { id: 'q3-8b', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '8', from: 'TB:fR', to: 'PL3:1', kind: 'control', title: '線 8：TB(f右) → PL3(上)', explanation: '點亮暫停黃燈 PL3。' },
  { id: 'q3-9a', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '9', from: 'PS:b', to: 'KA3:2', kind: 'control', title: '線 9：PS(b 高壓空車) → KA3(2)', explanation: '壓力達上限切至空車，啟動待機計時器 KA3。' },
  { id: 'q3-9b', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '9', from: 'KA3:2', to: 'TB:gL', kind: 'control', title: '線 9：KA3(2) → TB(g左)', explanation: '空車運轉燈信號經 TB(g)。' },
  { id: 'q3-9c', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '9', from: 'TB:gR', to: 'PL4:1', kind: 'control', title: '線 9：TB(g右) → PL4(上)', explanation: '點亮空車運轉白燈 PL4。' },
  { id: 'q3-10', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '10', from: 'PS:a', to: 'KM1:53', kind: 'control', title: '線 10：PS(a 低壓重車) → KM1(53)', explanation: '低壓重車時經 KM1 常開接點 53-54 啟動進氣閥與重車燈。' },
  { id: 'q3-11a', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '11', from: 'KM1:54', to: 'TB:hL', kind: 'control', title: '線 11：KM1(54) → TB(h左)', explanation: '重車運轉信號經 TB(h) 送往箱門 PL5。' },
  { id: 'q3-11b', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '11', from: 'TB:hR', to: 'PL5:1', kind: 'control', title: '線 11：TB(h右) → PL5(上)', explanation: '點亮重車運轉綠燈 PL5（並聯進氣閥門 SOL）。' },
  { id: 'q3-12', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '12', from: 'KA3:4', to: 'KA2:1', kind: 'control', title: '線 12：KA3(4 限時NC) → KA2(1)', explanation: '由 KA3 限時常閉串接過熱電驛 KA2(1-4) 常閉保護。' },
  { id: 'q3-13a', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '13', from: 'KA2:4', to: 'KM1:A1', kind: 'control', title: '線 13：KA2(4 NC) → KM1(A1)', explanation: '驅動空壓機馬達主接觸器 KM1。' },
  { id: 'q3-13b', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '13', from: 'KM1:A1', to: 'TB:iL', kind: 'control', title: '線 13：KM1(A1) → TB(i左)', explanation: '經 TB(i) 驅動箱門運轉累積計時器 HC。' },
  { id: 'q3-13c', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '13', from: 'TB:iR', to: 'HC:1', kind: 'control', title: '線 13：TB(i右) → HC(上)', explanation: '馬達運轉時同步驅動 HC 計時。' },
  { id: 'q3-14', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '14', from: 'KM1:A2', to: 'F1:95', kind: 'control', title: '線 14：KM1(A2) → F1(95 NC)', explanation: 'KM1 線圈回線經積熱電驛 F1 95-96 過載保護。' },
  { id: 'q3-15a', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '15', from: 'TS:a', to: 'TB:jR', kind: 'control', title: '線 15：TS(a 過熱NO) → TB(j右)', explanation: '溫度過熱時 TS(c-a) 閉合，經 TB(j) 回器具板。' },
  { id: 'q3-15b', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '15', from: 'TB:jL', to: 'KA2:2', kind: 'control', title: '線 15：TB(j左) → KA2(2 線圈)', explanation: '激磁過熱保護電驛 KA2 切斷馬達運轉。' },
  { id: 'q3-16a', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '16', from: 'KA2:6', to: 'TB:kL', kind: 'control', title: '線 16：KA2(6 NO) → TB(k左)', explanation: '過熱警報燈信號經 TB(k) 送往箱門。' },
  { id: 'q3-16b', stage: 4, stageName: '階段四：空壓機重車/空車與過熱邏輯', netCode: '16', from: 'TB:kR', to: 'PL6:1', kind: 'control', title: '線 16：TB(k右) → PL6(上)', explanation: '點亮溫度過熱紅燈 PL6，完成第三題全盤接線！' },
];

export const Q3_SPEC: QuestionSpec = {
  id: 'q3',
  numberLabel: '第三題',
  code: '01300-104303B',
  title: '電動空壓機控制電路',
  shortTitle: '電動空壓機',
  powerSpec: '3Ø 3W AC220V 60Hz',
  accentHex: '#0F766E',
  schematicImg: publicAsset('assets/q3_schematic.png'),
  layoutImg: publicAsset('assets/q3_layout.png'),
  tbSplitX: 848,
  powerSources: { mode: '3p', R: 'TB1:R', S: 'TB1:S', T: 'TB1:T' },
  peTerminals: ['PE:1', 'PE:2', 'PE:3', 'PE:4'],
  requiredGroundTargets: [
    { terminal: 'GND:1', label: '線 J：PE 銅板 → 箱體接地 ⏚' },
    { terminal: 'TB2:PE', label: '線 K：PE 銅板 → TB2:PE (空壓機馬達)' },
  ],
  devices: [
    { id: 'TB1', label: 'TB1', subtitle: '3Ø 電源', x: 34, y: 40, w: 120, h: 46, kind: 'terminal' },
    { id: 'Q1', label: 'Q1', subtitle: '3P 斷路器', x: 34, y: 102, w: 120, h: 102, kind: 'breaker' },
    { id: 'DF1', label: 'DF1', subtitle: '保險絲', x: 174, y: 102, w: 42, h: 102, kind: 'fuse' },
    { id: 'DF2', label: 'DF2', subtitle: '保險絲', x: 224, y: 102, w: 42, h: 102, kind: 'fuse' },
    { id: 'APR', label: 'APR', subtitle: '欠逆相保護', x: 282, y: 80, w: 136, h: 146, kind: 'special' },
    { id: 'KA1', label: 'KA1', subtitle: '運轉電驛', x: 438, y: 80, w: 136, h: 146, kind: 'relay', coilId: 'KA1' },
    { id: 'KA2', label: 'KA2', subtitle: '過熱電驛', x: 594, y: 80, w: 136, h: 146, kind: 'relay', coilId: 'KA2' },
    { id: 'KM1', label: 'KM1', subtitle: '空壓機接觸器', x: 34, y: 242, w: 174, h: 184, kind: 'contactor', coilId: 'KM1' },
    { id: 'PS', label: 'PS', subtitle: '壓力開關', x: 264, y: 318, w: 136, h: 68, kind: 'sensor' },
    { id: 'KA3', label: 'KA3', subtitle: '待機計時', x: 486, y: 292, w: 136, h: 146, kind: 'relay', coilId: 'KA3' },
    { id: 'F1', label: 'F1', subtitle: '積熱電驛', x: 34, y: 452, w: 274, h: 96, kind: 'overload' },
    { id: 'TB2', label: 'TB2', subtitle: '馬達出線', x: 34, y: 584, w: 192, h: 66, kind: 'terminal' },
    { id: 'GND', label: '⏚', subtitle: '箱體接地', x: 266, y: 594, w: 48, h: 48, kind: 'ground' },
    { id: 'PE', label: 'PE', subtitle: '接地銅板', x: 356, y: 594, w: 160, h: 48, kind: 'ground' },
    { id: 'TB', label: 'TB', subtitle: '12P 端子台', x: 804, y: 184, w: 88, h: 486, kind: 'tb-bridge', rows: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l'] },
    { id: 'TS', label: 'TS', subtitle: '溫度開關', x: 924, y: 120, w: 120, h: 68, kind: 'sensor' },
    { id: 'HC', label: 'HC', subtitle: '計時器', x: 1058, y: 120, w: 72, h: 68, kind: 'special' },
    { id: 'PL1', label: 'PL1', subtitle: '停機 紅', x: 924, y: 224, w: 66, h: 66, kind: 'lamp', lampColor: 'red', lampId: 'PL1' },
    { id: 'PL2', label: 'PL2', subtitle: '運轉 綠', x: 996, y: 224, w: 66, h: 66, kind: 'lamp', lampColor: 'green', lampId: 'PL2' },
    { id: 'PL3', label: 'PL3', subtitle: '暫停 黃', x: 1068, y: 224, w: 66, h: 66, kind: 'lamp', lampColor: 'amber', lampId: 'PL3' },
    { id: 'PL4', label: 'PL4', subtitle: '空車 白', x: 924, y: 316, w: 66, h: 66, kind: 'lamp', lampColor: 'white', lampId: 'PL4' },
    { id: 'PL5', label: 'PL5', subtitle: '重車 綠', x: 996, y: 316, w: 66, h: 66, kind: 'lamp', lampColor: 'green', lampId: 'PL5' },
    { id: 'PL6', label: 'PL6', subtitle: '過熱 紅', x: 1068, y: 316, w: 66, h: 66, kind: 'lamp', lampColor: 'red', lampId: 'PL6' },
    { id: 'PB1', label: 'PB1(a)', subtitle: '啟動按鈕', x: 936, y: 446, w: 80, h: 70, kind: 'button' },
    { id: 'PB2', label: 'PB2(b)', subtitle: '停止按鈕', x: 1044, y: 446, w: 80, h: 70, kind: 'button' },
  ],
  terminals: [
    { id: 'TB1:R', deviceId: 'TB1', label: 'R', x: 56, y: 66, zone: 'panel', role: '電源 R', detail: 'AC 220V R 相', circuitGroup: 'main' },
    { id: 'TB1:S', deviceId: 'TB1', label: 'S', x: 94, y: 66, zone: 'panel', role: '電源 S', detail: 'AC 220V S 相', circuitGroup: 'main' },
    { id: 'TB1:T', deviceId: 'TB1', label: 'T', x: 132, y: 66, zone: 'panel', role: '電源 T', detail: 'AC 220V T 相', circuitGroup: 'main' },
    { id: 'Q1:L1', deviceId: 'Q1', label: 'R上', x: 56, y: 120, zone: 'panel', role: 'Q1 電源R', detail: '斷路器上端 R', circuitGroup: 'main' },
    { id: 'Q1:L2', deviceId: 'Q1', label: 'S上', x: 94, y: 120, zone: 'panel', role: 'Q1 電源S', detail: '斷路器上端 S', circuitGroup: 'main' },
    { id: 'Q1:L3', deviceId: 'Q1', label: 'T上', x: 132, y: 120, zone: 'panel', role: 'Q1 電源T', detail: '斷路器上端 T', circuitGroup: 'main' },
    { id: 'Q1:T1', deviceId: 'Q1', label: 'R下', x: 56, y: 186, zone: 'panel', role: 'Q1 負載R', detail: '線 A 與線 1', circuitGroup: 'main' },
    { id: 'Q1:T2', deviceId: 'Q1', label: 'S下', x: 94, y: 186, zone: 'panel', role: 'Q1 負載S', detail: '線 B 與線 19', circuitGroup: 'main' },
    { id: 'Q1:T3', deviceId: 'Q1', label: 'T下', x: 132, y: 186, zone: 'panel', role: 'Q1 負載T', detail: '線 C 與線 18', circuitGroup: 'main' },
    { id: 'DF1:1', deviceId: 'DF1', label: '上', x: 195, y: 120, zone: 'panel', role: 'DF1 進線', detail: '線 2 (經 APR)', circuitGroup: 'control' },
    { id: 'DF1:2', deviceId: 'DF1', label: '下', x: 195, y: 186, zone: 'panel', role: 'DF1 出線', detail: '控制正排線 3', circuitGroup: 'control' },
    { id: 'DF2:1', deviceId: 'DF2', label: '上', x: 245, y: 120, zone: 'panel', role: 'DF2 進線', detail: '線 18', circuitGroup: 'control' },
    { id: 'DF2:2', deviceId: 'DF2', label: '下', x: 245, y: 186, zone: 'panel', role: 'DF2 出線', detail: '控制回線 17', circuitGroup: 'control' },
    ...make8PinRelayTerminals('APR', 282, 80, 'APR 欠逆相保護'),
    ...make8PinRelayTerminals('KA1', 438, 80, 'KA1 運轉記憶'),
    ...make8PinRelayTerminals('KA2', 594, 80, 'KA2 過熱保護'),
    ...make8PinRelayTerminals('KA3', 486, 292, 'KA3 待機計時器'),
    ...make3PoleContactorTerminals('KM1', 34, 242, 'KM1 空壓機接觸器', 'no5354'),
    // PS pressure switch (a, b, c)
    { id: 'PS:a', deviceId: 'PS', label: 'a', x: 292, y: 362, zone: 'panel', role: 'PS 重車端 a', detail: '低壓重車時 c-a 閉合（線 10）', circuitGroup: 'control' },
    { id: 'PS:b', deviceId: 'PS', label: 'b', x: 332, y: 362, zone: 'panel', role: 'PS 空車端 b', detail: '高壓空車時 c-b 閉合（線 9）', circuitGroup: 'control' },
    { id: 'PS:c', deviceId: 'PS', label: 'c', x: 372, y: 362, zone: 'panel', role: 'PS 共用端 c', detail: '壓力開關共用端（線 7）', circuitGroup: 'control' },
    // F1 TH-RY
    { id: 'F1:1', deviceId: 'F1', label: '1', x: 56, y: 472, zone: 'panel', role: '主1極上', detail: '線 D', circuitGroup: 'main' },
    { id: 'F1:2', deviceId: 'F1', label: '2', x: 56, y: 528, zone: 'panel', role: '主1極下', detail: '線 G', circuitGroup: 'main' },
    { id: 'F1:3', deviceId: 'F1', label: '3', x: 94, y: 472, zone: 'panel', role: '主2極上', detail: '線 E', circuitGroup: 'main' },
    { id: 'F1:4', deviceId: 'F1', label: '4', x: 94, y: 528, zone: 'panel', role: '主2極下', detail: '線 H', circuitGroup: 'main' },
    { id: 'F1:5', deviceId: 'F1', label: '5', x: 132, y: 472, zone: 'panel', role: '主3極上', detail: '線 F', circuitGroup: 'main' },
    { id: 'F1:6', deviceId: 'F1', label: '6', x: 132, y: 528, zone: 'panel', role: '主3極下', detail: '線 I', circuitGroup: 'main' },
    { id: 'F1:98', deviceId: 'F1', label: '98', x: 176, y: 500, zone: 'panel', role: '過載 NO 98', detail: '本題未使用', circuitGroup: 'control' },
    { id: 'F1:97', deviceId: 'F1', label: '97', x: 212, y: 500, zone: 'panel', role: '過載 NO 97', detail: '本題未使用', circuitGroup: 'control' },
    { id: 'F1:95', deviceId: 'F1', label: '95', x: 248, y: 500, zone: 'panel', role: '過載 NC 95', detail: '線 14 (KM1 A2)', circuitGroup: 'control' },
    { id: 'F1:96', deviceId: 'F1', label: '96', x: 284, y: 500, zone: 'panel', role: '過載 NC 96', detail: '線 17 共同回線', circuitGroup: 'control' },
    // TB2, GND, PE
    { id: 'TB2:U', deviceId: 'TB2', label: 'U', x: 58, y: 604, zone: 'panel', role: '馬達 U', detail: '線 G', circuitGroup: 'main' },
    { id: 'TB2:V', deviceId: 'TB2', label: 'V', x: 106, y: 604, zone: 'panel', role: '馬達 V', detail: '線 H', circuitGroup: 'main' },
    { id: 'TB2:W', deviceId: 'TB2', label: 'W', x: 154, y: 604, zone: 'panel', role: '馬達 W', detail: '線 I', circuitGroup: 'main' },
    { id: 'TB2:PE', deviceId: 'TB2', label: 'PE', x: 202, y: 604, zone: 'panel', role: '馬達 PE', detail: '線 K', circuitGroup: 'ground' },
    { id: 'GND:1', deviceId: 'GND', label: '⏚', x: 290, y: 618, zone: 'panel', role: '箱體接地', detail: '線 J', circuitGroup: 'ground' },
    { id: 'PE:1', deviceId: 'PE', label: 'E1', x: 376, y: 618, zone: 'panel', role: '接地銅板 #1', detail: '線 J', circuitGroup: 'ground' },
    { id: 'PE:2', deviceId: 'PE', label: 'E2', x: 416, y: 618, zone: 'panel', role: '接地銅板 #2', detail: '線 K', circuitGroup: 'ground' },
    { id: 'PE:3', deviceId: 'PE', label: 'E3', x: 456, y: 618, zone: 'panel', role: '接地銅板 #3', detail: '預留', circuitGroup: 'ground' },
    { id: 'PE:4', deviceId: 'PE', label: 'E4', x: 496, y: 618, zone: 'panel', role: '接地銅板 #4', detail: '預留', circuitGroup: 'ground' },
    ...makeTbBridgeTerminals(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l'], 'TB', 804, 184, 40),
    // Door TS, HC, PL1..PL6, PB1, PB2
    { id: 'TS:T1', deviceId: 'TS', label: 'T1', x: 942, y: 168, zone: 'door', role: 'TS 電源 T1', detail: '線 3', circuitGroup: 'control' },
    { id: 'TS:T2', deviceId: 'TS', label: 'T2', x: 970, y: 168, zone: 'door', role: 'TS 電源 T2', detail: '線 17', circuitGroup: 'control' },
    { id: 'TS:c', deviceId: 'TS', label: 'c', x: 998, y: 168, zone: 'door', role: 'TS 共點 c', detail: '線 3', circuitGroup: 'control' },
    { id: 'TS:a', deviceId: 'TS', label: 'a', x: 1026, y: 168, zone: 'door', role: 'TS 過熱 NO a', detail: '過熱閉合（線 15）', circuitGroup: 'control' },
    { id: 'HC:1', deviceId: 'HC', label: '上', x: 1080, y: 168, zone: 'door', role: 'HC 計時器上', detail: '線 13', circuitGroup: 'control' },
    { id: 'HC:2', deviceId: 'HC', label: '下', x: 1110, y: 168, zone: 'door', role: 'HC 計時器下', detail: '線 17', circuitGroup: 'control' },
    { id: 'PL1:1', deviceId: 'PL1', label: '上', x: 944, y: 242, zone: 'door', role: 'PL1 停機紅上', detail: '線 4', circuitGroup: 'control' },
    { id: 'PL1:2', deviceId: 'PL1', label: '下', x: 944, y: 274, zone: 'door', role: 'PL1 停機紅下', detail: '線 17', circuitGroup: 'control' },
    { id: 'PL2:1', deviceId: 'PL2', label: '上', x: 1016, y: 242, zone: 'door', role: 'PL2 運轉綠上', detail: '線 5', circuitGroup: 'control' },
    { id: 'PL2:2', deviceId: 'PL2', label: '下', x: 1016, y: 274, zone: 'door', role: 'PL2 運轉綠下', detail: '線 17', circuitGroup: 'control' },
    { id: 'PL3:1', deviceId: 'PL3', label: '上', x: 1088, y: 242, zone: 'door', role: 'PL3 暫停黃上', detail: '線 8', circuitGroup: 'control' },
    { id: 'PL3:2', deviceId: 'PL3', label: '下', x: 1088, y: 274, zone: 'door', role: 'PL3 暫停黃下', detail: '線 17', circuitGroup: 'control' },
    { id: 'PL4:1', deviceId: 'PL4', label: '上', x: 944, y: 334, zone: 'door', role: 'PL4 空車白上', detail: '線 9', circuitGroup: 'control' },
    { id: 'PL4:2', deviceId: 'PL4', label: '下', x: 944, y: 366, zone: 'door', role: 'PL4 空車白下', detail: '線 17', circuitGroup: 'control' },
    { id: 'PL5:1', deviceId: 'PL5', label: '上', x: 1016, y: 334, zone: 'door', role: 'PL5 重車綠上', detail: '線 11', circuitGroup: 'control' },
    { id: 'PL5:2', deviceId: 'PL5', label: '下', x: 1016, y: 366, zone: 'door', role: 'PL5 重車綠下', detail: '線 17', circuitGroup: 'control' },
    { id: 'PL6:1', deviceId: 'PL6', label: '上', x: 1088, y: 334, zone: 'door', role: 'PL6 過熱紅上', detail: '線 16', circuitGroup: 'control' },
    { id: 'PL6:2', deviceId: 'PL6', label: '下', x: 1088, y: 366, zone: 'door', role: 'PL6 過熱紅下', detail: '線 17', circuitGroup: 'control' },
    { id: 'PB1:1', deviceId: 'PB1', label: 'a上', x: 956, y: 466, zone: 'door', role: 'PB1 啟動常開上', detail: '線 3', circuitGroup: 'control' },
    { id: 'PB1:2', deviceId: 'PB1', label: 'a下', x: 956, y: 498, zone: 'door', role: 'PB1 啟動常開下', detail: '線 6', circuitGroup: 'control' },
    { id: 'PB2:1', deviceId: 'PB2', label: 'b上', x: 1064, y: 466, zone: 'door', role: 'PB2 停止常閉上', detail: '線 6', circuitGroup: 'control' },
    { id: 'PB2:2', deviceId: 'PB2', label: 'b下', x: 1064, y: 498, zone: 'door', role: 'PB2 停止常閉下', detail: '線 7', circuitGroup: 'control' },
  ],
  guidedSteps: arrangeTeachingOrder(q3Steps),
  standardWires: stepsToStandardWires(q3Steps),
  wireCodeRef: [
    { code: 'A~I', section: '主電路', description: 'Q1 → KM1 → F1(積熱) → TB2(U,V,W) 空壓機馬達' },
    { code: 'J / K', section: '接地', description: 'PE 銅板 → 箱體接地 ⏚ 與 TB2:PE' },
    { code: '1 / 19 / 18 / 2', section: '控制電路', description: '三相入 APR 欠逆相保護，正常時經 DF1/DF2 供控制電源' },
    { code: '3~7', section: '控制電路', description: 'PB1/PB2 啟動自保持 KA1；PL1(停機)、PL2(運轉)' },
    { code: '8~14', section: '控制電路', description: 'PS 切換重車(PL5/SOL)與空車(PL4/KA3計時)；計時到停機亮 PL3' },
    { code: '15~17', section: '控制電路', description: 'TS 溫度過熱驅動 KA2 切斷馬達並點亮過熱紅燈 PL6' },
  ],
  examTips: [
    { title: 'APR 欠逆相保護必須接滿三相 R、S、T', body: '若缺相或逆相，APR(1-3) 切斷控制電源，防止空壓機逆轉損壞。' },
    { title: '善用 KA3 共用腳 1 連接線 7', body: '線 7 接於 KA3 腳 1，未計時到時經 4(NC) 運轉馬達，計時到切換 3(NO) 點亮暫停黃燈 PL3。' },
    { title: '壓力開關 PS 負責重車與空車切換', body: '低壓重車 (c-a) 開啟進氣閥與 PL5；高壓空車 (c-b) 亮 PL4 並開始 KA3 待機計時。' },
    { title: '過熱保護 KA2 獨立由線 3 供電', body: '過熱時 TS(c-a) 激磁 KA2，立即切斷 KM1 並點亮 PL6 紅燈。' },
  ],
  coilDefs: [
    { id: 'KM1', t1: 'KM1:A1', t2: 'KM1:A2' },
    { id: 'KA1', t1: 'KA1:2', t2: 'KA1:7' },
    { id: 'KA2', t1: 'KA2:2', t2: 'KA2:7' },
    { id: 'KA3', t1: 'KA3:2', t2: 'KA3:7' },
  ],
  lamps: [
    { id: 'PL1', label: 'PL1 停機', role: '紅燈', color: 'red', t1: 'PL1:1', t2: 'PL1:2' },
    { id: 'PL2', label: 'PL2 運轉', role: '綠燈', color: 'green', t1: 'PL2:1', t2: 'PL2:2' },
    { id: 'PL3', label: 'PL3 暫停', role: '黃燈', color: 'amber', t1: 'PL3:1', t2: 'PL3:2' },
    { id: 'PL4', label: 'PL4 空車', role: '白燈', color: 'white', t1: 'PL4:1', t2: 'PL4:2' },
    { id: 'PL5', label: 'PL5 重車', role: '綠燈', color: 'green', t1: 'PL5:1', t2: 'PL5:2' },
    { id: 'PL6', label: 'PL6 過熱', role: '紅燈', color: 'red', t1: 'PL6:1', t2: 'PL6:2' },
  ],
  motors: [
    { id: 'COMP', name: '電動空壓機馬達', subtitle: '3Ø AC220V (U/V/W)', mode: 'three-phase', terminals: ['TB2:U', 'TB2:V', 'TB2:W'] },
  ],
  auxLoads: [
    { id: 'HC', name: '運轉累積計時器 HC', kind: 'counter', terminals: ['HC:1', 'HC:2'] },
  ],
  controls: [
    { id: 'q1On', label: 'Q1 總斷路器', sublabel: '3Ø AC220V 送電', kind: 'toggle', tone: 'emerald' },
    { id: 'pb1Pressed', label: 'PB1 啟動按鈕', sublabel: '按壓啟動自保持', kind: 'momentary', tone: 'sky' },
    { id: 'pb2Pressed', label: 'PB2 停止按鈕', sublabel: '按壓切斷停機', kind: 'momentary', tone: 'slate' },
    {
      id: 'psMode',
      label: 'PS 壓力開關狀態',
      sublabel: '切換低壓重車 / 高壓空車',
      kind: 'selector',
      options: [
        { value: 'load', label: '低壓重車' },
        { value: 'unload', label: '高壓空車' },
      ],
      tone: 'indigo',
    },
    { id: 'ka3TimedOut', label: 'KA3 待機計時到', sublabel: '空車超時自動暫停', kind: 'toggle', tone: 'amber' },
    { id: 'overTemp', label: 'TS 溫度過熱觸發', sublabel: '跳停並亮 PL6 紅燈', kind: 'toggle', tone: 'red' },
  ],
  defaultInputs: { q1On: false, pb1Pressed: false, pb2Pressed: false, psMode: 'load', ka3TimedOut: false, overTemp: false },
  mainPowerBreakerKey: 'q1On',
  tbRows: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l'],
  addInternalEdges(add, inputs, coils, options) {
    for (const row of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l']) add(`TB:${row}L`, `TB:${row}R`);
    if (inputs.q1On) {
      add('Q1:L1', 'Q1:T1');
      add('Q1:L2', 'Q1:T2');
      add('Q1:L3', 'Q1:T3');
    }
    add('F1:1', 'F1:2');
    add('F1:3', 'F1:4');
    add('F1:5', 'F1:6');
    add('F1:95', 'F1:96');

    if (!options?.ignoreFuses) {
      add('DF1:1', 'DF1:2');
      add('DF2:1', 'DF2:2');
    }
    // APR closes 1-3 when breaker is ON (phase normal)
    if (inputs.q1On) add('APR:1', 'APR:3');

    if (inputs.pb1Pressed) add('PB1:1', 'PB1:2');
    if (!inputs.pb2Pressed) add('PB2:1', 'PB2:2');

    if (inputs.psMode === 'load') add('PS:c', 'PS:a');
    else add('PS:c', 'PS:b');

    if (inputs.overTemp) add('TS:c', 'TS:a');

    // KA1 & KA2 standard 8-pin
    for (const r of ['KA1', 'KA2']) {
      if (coils[r]) {
        add(`${r}:1`, `${r}:3`);
        add(`${r}:8`, `${r}:6`);
      } else {
        add(`${r}:1`, `${r}:4`);
        add(`${r}:8`, `${r}:5`);
      }
    }
    // KA3 on-delay timer: contacts switch when KA3 energized AND timed out
    if (coils.KA3 && inputs.ka3TimedOut) {
      add('KA3:1', 'KA3:3');
      add('KA3:8', 'KA3:6');
    } else {
      add('KA3:1', 'KA3:4');
      add('KA3:8', 'KA3:5');
    }

    if (coils.KM1) {
      add('KM1:L1', 'KM1:T1');
      add('KM1:L2', 'KM1:T2');
      add('KM1:L3', 'KM1:T3');
      add('KM1:13', 'KM1:14');
      add('KM1:53', 'KM1:54');
    } else {
      add('KM1:21', 'KM1:22');
    }
  },
  runTests(wires, sim) {
    const s1 = sim(wires, { q1On: true, pb1Pressed: false, pb2Pressed: false, psMode: 'load', ka3TimedOut: false, overTemp: false });
    const t1 = !s1.shortCircuit && s1.lamps.PL1 && s1.motors.COMP === 'stopped';
    const s2a = sim(wires, { q1On: true, pb1Pressed: true, pb2Pressed: false, psMode: 'load', ka3TimedOut: false, overTemp: false }, s1.coils);
    const s2 = sim(wires, { q1On: true, pb1Pressed: false, pb2Pressed: false, psMode: 'load', ka3TimedOut: false, overTemp: false }, s2a.coils);
    const t2 = !s2.shortCircuit && s2.motors.COMP === 'forward' && s2.lamps.PL2 && s2.lamps.PL5 && s2.auxLoads.HC && !s2.lamps.PL1;
    const s3 = sim(wires, { q1On: true, pb1Pressed: false, pb2Pressed: false, psMode: 'unload', ka3TimedOut: false, overTemp: false }, s2.coils);
    const t3 = !s3.shortCircuit && s3.motors.COMP === 'forward' && s3.lamps.PL4 && !s3.lamps.PL5 && s3.coils.KA3;
    const s4 = sim(wires, { q1On: true, pb1Pressed: false, pb2Pressed: false, psMode: 'unload', ka3TimedOut: true, overTemp: false }, s3.coils);
    const t4 = !s4.shortCircuit && s4.motors.COMP === 'stopped' && s4.lamps.PL3 && !s4.lamps.PL2;
    const s5 = sim(wires, { q1On: true, pb1Pressed: false, pb2Pressed: false, psMode: 'load', ka3TimedOut: false, overTemp: true }, s2.coils);
    const t5 = !s5.shortCircuit && s5.motors.COMP === 'stopped' && s5.lamps.PL6;

    return [
      { id: 'q3-t1', step: 1, name: '送電停機待機', expected: 'PL1 停機紅燈亮、空壓機停止', actual: `PL1:${s1.lamps.PL1 ? '亮' : '滅'} / 馬達:${motorRunLabel(s1.motors.COMP)}`, passed: t1, points: t1 ? 4 : 0, maxPoints: 4 },
      { id: 'q3-t2', step: 2, name: '按放 PB1 重車運轉', expected: '自保持運轉、PL2/PL5 亮、HC 計時', actual: `馬達:${motorRunLabel(s2.motors.COMP)} / PL2:${s2.lamps.PL2 ? '亮' : '滅'} / PL5:${s2.lamps.PL5 ? '亮' : '滅'}`, passed: t2, points: t2 ? 4 : 0, maxPoints: 4 },
      { id: 'q3-t3', step: 3, name: 'PS 高壓切換空車待機', expected: 'PL4 白燈亮、KA3 開始計時、PL5 滅', actual: `PL4:${s3.lamps.PL4 ? '亮' : '滅'} / KA3:${s3.coils.KA3 ? '計時' : 'OFF'}`, passed: t3, points: t3 ? 4 : 0, maxPoints: 4 },
      { id: 'q3-t4', step: 4, name: 'KA3 計時到自動暫停', expected: '空壓機停止、PL3 暫停黃燈亮', actual: `馬達:${motorRunLabel(s4.motors.COMP)} / PL3:${s4.lamps.PL3 ? '亮' : '滅'}`, passed: t4, points: t4 ? 4 : 0, maxPoints: 4 },
      { id: 'q3-t5', step: 5, name: 'TS 溫度過熱保護跳停', expected: '立即停機並點亮過熱紅燈 PL6', actual: `馬達:${motorRunLabel(s5.motors.COMP)} / PL6:${s5.lamps.PL6 ? '亮' : '滅'}`, passed: t5, points: t5 ? 4 : 0, maxPoints: 4 },
    ];
  },
  gradeCustom(wires, _sim, evalSnap, tests) {
    const run = evalSnap(wires, { q1On: true, pb1Pressed: false, pb2Pressed: false, psMode: 'load', ka3TimedOut: false, overTemp: false }, { KM1: true });
    const stop = evalSnap(wires, { q1On: true, pb1Pressed: false, pb2Pressed: false, psMode: 'load', ka3TimedOut: false, overTemp: false }, {});
    const mainOk = !run.shortCircuit && run.motors.COMP === 'forward' && stop.motors.COMP === 'stopped';
    const aprWired = wires.some((w) => w.from === 'APR:1' || w.to === 'APR:1') && wires.some((w) => w.from === 'APR:2' || w.to === 'APR:2');
    const mainScore = (mainOk ? 18 : 0) + (aprWired ? 7 : 0);
    const ctrlScore = tests.reduce((acc, t) => acc + (t.passed ? 7 : 0), 0);

    return {
      mainScore,
      mainSummary: mainOk && aprWired ? '三相主電路與 APR 電源接線正確' : '請檢查 KM1/F1 主線與 APR 相序接線',
      mainChecks: [
        { label: 'Q1 → KM1 → F1 → TB2 三相主迴路導通正常', passed: mainOk },
        { label: 'APR 欠逆相電驛三相電源檢出接線完成', passed: aprWired },
      ],
      ctrlScore,
      ctrlSummary: ctrlScore === 35 ? '空壓機重車/空車/計時與過熱邏輯全部正確' : '部分控制迴路尚未通過',
      ctrlChecks: tests.map((t) => ({ label: t.name, passed: t.passed })),
    };
  },
};

/* ============================================================================
 * 第四題：二台輸送帶電動機順序運轉控制 (01300-104304B)
 * ========================================================================== */
const q4Steps: GuidedStep[] = [
  { id: 'q4-x', stage: 1, stageName: '階段一：接地系統', netCode: 'X', from: 'PE:1', to: 'GND:1', kind: 'ground', title: '線 X：PE 銅板 → 箱體接地', explanation: '連接器具板金屬接地端子 ⏚。' },
  { id: 'q4-y', stage: 1, stageName: '階段一：接地系統', netCode: 'Y', from: 'PE:2', to: 'TB2:PE', kind: 'ground', title: '線 Y：PE 銅板 → TB2(PE)', explanation: '連接二號輸送帶馬達外殼接地。' },
  { id: 'q4-z', stage: 1, stageName: '階段一：接地系統', netCode: 'Z', from: 'PE:3', to: 'TB1:PE', kind: 'ground', title: '線 Z：PE 銅板 → TB1(PE)', explanation: '連接一號輸送帶馬達外殼接地。' },
  // Main 3-phase for IM1 & IM2
  { id: 'q4-a1', stage: 2, stageName: '階段二：雙輸送帶主電路', netCode: 'A', from: 'NFB:T1', to: 'SSC1:L1', kind: 'main-l', title: '線 A-1：NFB(R下) → SSC1(L1)', explanation: 'R 相進入一號輸送帶接觸器 SSC1。' },
  { id: 'q4-a2', stage: 2, stageName: '階段二：雙輸送帶主電路', netCode: 'A', from: 'SSC1:L1', to: 'SSC2:L1', kind: 'main-l', title: '線 A-2：SSC1(L1) → SSC2(L1)', explanation: 'R 相跨接至二號輸送帶接觸器 SSC2。' },
  { id: 'q4-b1', stage: 2, stageName: '階段二：雙輸送帶主電路', netCode: 'B', from: 'NFB:T2', to: 'SSC1:L2', kind: 'main-n', title: '線 B-1：NFB(S下) → SSC1(L2)', explanation: 'S 相進入 SSC1。' },
  { id: 'q4-b2', stage: 2, stageName: '階段二：雙輸送帶主電路', netCode: 'B', from: 'SSC1:L2', to: 'SSC2:L2', kind: 'main-n', title: '線 B-2：SSC1(L2) → SSC2(L2)', explanation: 'S 相跨接至 SSC2。' },
  { id: 'q4-c1', stage: 2, stageName: '階段二：雙輸送帶主電路', netCode: 'C', from: 'NFB:T3', to: 'SSC1:L3', kind: 'main-load', title: '線 C-1：NFB(T下) → SSC1(L3)', explanation: 'T 相進入 SSC1。' },
  { id: 'q4-c2', stage: 2, stageName: '階段二：雙輸送帶主電路', netCode: 'C', from: 'SSC1:L3', to: 'SSC2:L3', kind: 'main-load', title: '線 C-2：SSC1(L3) → SSC2(L3)', explanation: 'T 相跨接至 SSC2。' },
  { id: 'q4-d', stage: 2, stageName: '階段二：雙輸送帶主電路', netCode: 'D', from: 'SSC1:T1', to: 'THRY1:1', kind: 'main-l', title: '線 D：SSC1(T1) → TH-RY1(1)', explanation: '一號輸送帶進入積熱電驛 TH-RY1。' },
  { id: 'q4-e', stage: 2, stageName: '階段二：雙輸送帶主電路', netCode: 'E', from: 'SSC1:T2', to: 'THRY1:3', kind: 'main-n', title: '線 E：SSC1(T2) → TH-RY1(3)', explanation: '進入 TH-RY1 第 2 極。' },
  { id: 'q4-f', stage: 2, stageName: '階段二：雙輸送帶主電路', netCode: 'F', from: 'SSC1:T3', to: 'THRY1:5', kind: 'main-load', title: '線 F：SSC1(T3) → TH-RY1(5)', explanation: '進入 TH-RY1 第 3 極。' },
  { id: 'q4-g', stage: 2, stageName: '階段二：雙輸送帶主電路', netCode: 'G', from: 'THRY1:2', to: 'TB1:U1', kind: 'main-l', title: '線 G：TH-RY1(2) → TB1(U1)', explanation: '接至一號輸送帶馬達 U1。' },
  { id: 'q4-h', stage: 2, stageName: '階段二：雙輸送帶主電路', netCode: 'H', from: 'THRY1:4', to: 'TB1:V1', kind: 'main-n', title: '線 H：TH-RY1(4) → TB1(V1)', explanation: '接至馬達 V1。' },
  { id: 'q4-i', stage: 2, stageName: '階段二：雙輸送帶主電路', netCode: 'I', from: 'THRY1:6', to: 'TB1:W1', kind: 'main-load', title: '線 I：TH-RY1(6) → TB1(W1)', explanation: '接至馬達 W1。' },
  { id: 'q4-m', stage: 2, stageName: '階段二：雙輸送帶主電路', netCode: 'M', from: 'SSC2:T1', to: 'THRY2:1', kind: 'main-l', title: '線 M：SSC2(T1) → TH-RY2(1)', explanation: '二號輸送帶進入積熱電驛 TH-RY2。' },
  { id: 'q4-n', stage: 2, stageName: '階段二：雙輸送帶主電路', netCode: 'N', from: 'SSC2:T2', to: 'THRY2:3', kind: 'main-n', title: '線 N：SSC2(T2) → TH-RY2(3)', explanation: '進入 TH-RY2 第 2 極。' },
  { id: 'q4-o', stage: 2, stageName: '階段二：雙輸送帶主電路', netCode: 'O', from: 'SSC2:T3', to: 'THRY2:5', kind: 'main-load', title: '線 O：SSC2(T3) → TH-RY2(5)', explanation: '進入 TH-RY2 第 3 極。' },
  { id: 'q4-p', stage: 2, stageName: '階段二：雙輸送帶主電路', netCode: 'P', from: 'THRY2:2', to: 'TB2:U2', kind: 'main-l', title: '線 P：TH-RY2(2) → TB2(U2)', explanation: '接至二號輸送帶馬達 U2。' },
  { id: 'q4-q', stage: 2, stageName: '階段二：雙輸送帶主電路', netCode: 'Q', from: 'THRY2:4', to: 'TB2:V2', kind: 'main-n', title: '線 Q：TH-RY2(4) → TB2(V2)', explanation: '接至馬達 V2。' },
  { id: 'q4-r', stage: 2, stageName: '階段二：雙輸送帶主電路', netCode: 'R', from: 'THRY2:6', to: 'TB2:W2', kind: 'main-load', title: '線 R：TH-RY2(6) → TB2(W2)', explanation: '接至馬達 W2。' },
  // Control power
  { id: 'q4-1', stage: 3, stageName: '階段三：控制電源與感測器供電', netCode: '1', from: 'NFB:T1', to: 'F1:1', kind: 'control', title: '線 1：NFB(R下) → F1(上)', explanation: 'R 相控制電源進入 F1。' },
  { id: 'q4-14', stage: 3, stageName: '階段三：控制電源與感測器供電', netCode: '14', from: 'NFB:T3', to: 'F2:1', kind: 'control', title: '線 14：NFB(T下) → F2(上)', explanation: 'T 相控制電源進入 F2。' },
  { id: 'q4-2a', stage: 3, stageName: '階段三：控制電源與感測器供電', netCode: '2', from: 'F1:2', to: 'LS:a1', kind: 'control', title: '線 2：F1(下) → LS(a上)', explanation: '進料限動開關 LS 常開進線。' },
  { id: 'q4-2b', stage: 3, stageName: '階段三：控制電源與感測器供電', netCode: '2', from: 'LS:a1', to: 'R1:1', kind: 'control', title: '線 2：LS(a上) → R1(1 COM)', explanation: '線 2 接至 R1 第 1 組共用點（自保持）。' },
  { id: 'q4-2c', stage: 3, stageName: '階段三：控制電源與感測器供電', netCode: '2', from: 'R1:1', to: 'R1:6', kind: 'control', title: '線 2：R1(1) → R1(6 COM)', explanation: '並接 R1 第 2 組共用點（連鎖二號帶）。' },
  { id: 'q4-2d', stage: 3, stageName: '階段三：控制電源與感測器供電', netCode: '2', from: 'R1:6', to: 'R2:1', kind: 'control', title: '線 2：R1(6) → R2(1 COM)', explanation: '並接 R2 第 1 組共用點（二號帶自保持）。' },
  { id: 'q4-2e', stage: 3, stageName: '階段三：控制電源與感測器供電', netCode: '2', from: 'R2:1', to: 'R2:6', kind: 'control', title: '線 2：R2(1) → R2(6 COM)', explanation: '並接 R2 第 2 組共用點（連鎖終點停止）。' },
  { id: 'q4-2f', stage: 3, stageName: '階段三：控制電源與感測器供電', netCode: '2', from: 'R2:6', to: 'R3:11', kind: 'control', title: '線 2：R2(6) → R3(11 COM)', explanation: '並接 R3 第 3 組共用點（R3 自保持）。' },
  { id: 'q4-2g', stage: 3, stageName: '階段三：控制電源與感測器供電', netCode: '2', from: 'R3:11', to: 'PHS:p1', kind: 'control', title: '線 2：R3(11) → PHS(電源+)', explanation: '供給光電開關 PHS 電源。' },
  { id: 'q4-13a', stage: 3, stageName: '階段三：控制電源與感測器供電', netCode: '13', from: 'F2:2', to: 'THRY1:96', kind: 'control', title: '線 13：F2(下) → TH-RY1(96)', explanation: '回線 13 接 TH-RY1 常閉 96。' },
  { id: 'q4-13b', stage: 3, stageName: '階段三：控制電源與感測器供電', netCode: '13', from: 'THRY1:96', to: 'THRY2:96', kind: 'control', title: '線 13：TH-RY1(96) → TH-RY2(96)', explanation: '並接 TH-RY2 常閉 96。' },
  { id: 'q4-13c', stage: 3, stageName: '階段三：控制電源與感測器供電', netCode: '13', from: 'THRY2:96', to: 'PHS:p2', kind: 'control', title: '線 13：TH-RY2(96) → PHS(電源-)', explanation: '完成光電開關 PHS 獨立供電。' },
  { id: 'q4-13d', stage: 3, stageName: '階段三：控制電源與感測器供電', netCode: '13', from: 'PHS:p2', to: 'R3:10', kind: 'control', title: '線 13：PHS(-) → R3(10 線圈)', explanation: '接至終點停止電驛 R3 線圈腳 10。' },
  // Stage 4: Conveyor 1 -> Conveyor 2 -> End Stop R3
  { id: 'q4-3a', stage: 4, stageName: '階段四：順序運轉與終點停止邏輯', netCode: '3', from: 'LS:a2', to: 'R1:3', kind: 'control', title: '線 3：LS(a下) → R1(3 NO)', explanation: '匯合進料開關 LS 與 R1 自保持出線。' },
  { id: 'q4-3b', stage: 4, stageName: '階段四：順序運轉與終點停止邏輯', netCode: '3', from: 'R1:3', to: 'R3:1', kind: 'control', title: '線 3：R1(3) → R3(1 COM)', explanation: '經 R3 常閉接點 1-4 控制一號輸送帶。' },
  { id: 'q4-4a', stage: 4, stageName: '階段四：順序運轉與終點停止邏輯', netCode: '4', from: 'R3:4', to: 'SSC1:A1', kind: 'control', title: '線 4：R3(4 NC) → SSC1(A1)', explanation: '激磁一號輸送帶接觸器 SSC1。' },
  { id: 'q4-4b', stage: 4, stageName: '階段四：順序運轉與終點停止邏輯', netCode: '4', from: 'SSC1:A1', to: 'R1:2', kind: 'control', title: '線 4：SSC1(A1) → R1(2 線圈)', explanation: '並接一號帶記憶電驛 R1 線圈。' },
  { id: 'q4-4c', stage: 4, stageName: '階段四：順序運轉與終點停止邏輯', netCode: '4', from: 'R1:2', to: 'TB3:aL', kind: 'control', title: '線 4：R1(2) → TB3(a左)', explanation: '經 TB3(a) 送往箱門運轉燈 PL1。' },
  { id: 'q4-4d', stage: 4, stageName: '階段四：順序運轉與終點停止邏輯', netCode: '4', from: 'TB3:aR', to: 'PL1:1', kind: 'control', title: '線 4：TB3(a右) → PL1(上)', explanation: '點亮一號輸送帶運轉燈 PL1。' },
  { id: 'q4-5a', stage: 4, stageName: '階段四：順序運轉與終點停止邏輯', netCode: '5', from: 'PL1:2', to: 'TB3:bR', kind: 'control', title: '線 5：PL1(下) → TB3(b右)', explanation: 'PL1 回線經 TB3(b) 接往 TH-RY1(95)。' },
  { id: 'q4-5b', stage: 4, stageName: '階段四：順序運轉與終點停止邏輯', netCode: '5', from: 'TB3:bL', to: 'R1:10', kind: 'control', title: '線 5：TB3(b左) → R1(10)', explanation: '匯合 R1 線圈回線。' },
  { id: 'q4-5c', stage: 4, stageName: '階段四：順序運轉與終點停止邏輯', netCode: '5', from: 'R1:10', to: 'SSC1:A2', kind: 'control', title: '線 5：R1(10) → SSC1(A2)', explanation: '匯合 SSC1 線圈回線。' },
  { id: 'q4-5d', stage: 4, stageName: '階段四：順序運轉與終點停止邏輯', netCode: '5', from: 'SSC1:A2', to: 'THRY1:95', kind: 'control', title: '線 5：SSC1(A2) → TH-RY1(95)', explanation: '經 TH-RY1 過載保護一號輸送帶。' },
  { id: 'q4-6', stage: 4, stageName: '階段四：順序運轉與終點停止邏輯', netCode: '6', from: 'R1:7', to: 'PHS:a1', kind: 'control', title: '線 6：R1(7 NO) → PHS(a上)', explanation: '一號帶運轉後才允許光電開關 PHS 觸發二號帶。' },
  { id: 'q4-7a', stage: 4, stageName: '階段四：順序運轉與終點停止邏輯', netCode: '7', from: 'PHS:a2', to: 'R2:3', kind: 'control', title: '線 7：PHS(a下) → R2(3 NO)', explanation: '匯合光電開關與 R2 自保持出線。' },
  { id: 'q4-7b', stage: 4, stageName: '階段四：順序運轉與終點停止邏輯', netCode: '7', from: 'R2:3', to: 'R3:6', kind: 'control', title: '線 7：R2(3) → R3(6 COM)', explanation: '經 R3 第 2 組常閉 6-5 控制二號輸送帶。' },
  { id: 'q4-8a', stage: 4, stageName: '階段四：順序運轉與終點停止邏輯', netCode: '8', from: 'R3:5', to: 'SSC2:A1', kind: 'control', title: '線 8：R3(5 NC) → SSC2(A1)', explanation: '激磁二號輸送帶接觸器 SSC2。' },
  { id: 'q4-8b', stage: 4, stageName: '階段四：順序運轉與終點停止邏輯', netCode: '8', from: 'SSC2:A1', to: 'R2:2', kind: 'control', title: '線 8：SSC2(A1) → R2(2 線圈)', explanation: '並接二號帶記憶電驛 R2 線圈。' },
  { id: 'q4-8c', stage: 4, stageName: '階段四：順序運轉與終點停止邏輯', netCode: '8', from: 'R2:2', to: 'TB3:cL', kind: 'control', title: '線 8：R2(2) → TB3(c左)', explanation: '經 TB3(c) 送往箱門運轉燈 PL2。' },
  { id: 'q4-8d', stage: 4, stageName: '階段四：順序運轉與終點停止邏輯', netCode: '8', from: 'TB3:cR', to: 'PL2:1', kind: 'control', title: '線 8：TB3(c右) → PL2(上)', explanation: '點亮二號輸送帶運轉燈 PL2。' },
  { id: 'q4-9a', stage: 4, stageName: '階段四：順序運轉與終點停止邏輯', netCode: '9', from: 'PL2:2', to: 'TB3:dR', kind: 'control', title: '線 9：PL2(下) → TB3(d右)', explanation: 'PL2 回線經 TB3(d) 接往 TH-RY2(95)。' },
  { id: 'q4-9b', stage: 4, stageName: '階段四：順序運轉與終點停止邏輯', netCode: '9', from: 'TB3:dL', to: 'R2:10', kind: 'control', title: '線 9：TB3(d左) → R2(10)', explanation: '匯合 R2 線圈回線。' },
  { id: 'q4-9c', stage: 4, stageName: '階段四：順序運轉與終點停止邏輯', netCode: '9', from: 'R2:10', to: 'SSC2:A2', kind: 'control', title: '線 9：R2(10) → SSC2(A2)', explanation: '匯合 SSC2 線圈回線。' },
  { id: 'q4-9d', stage: 4, stageName: '階段四：順序運轉與終點停止邏輯', netCode: '9', from: 'SSC2:A2', to: 'THRY2:95', kind: 'control', title: '線 9：SSC2(A2) → TH-RY2(95)', explanation: '經 TH-RY2 過載保護二號輸送帶。' },
  { id: 'q4-10', stage: 4, stageName: '階段四：順序運轉與終點停止邏輯', netCode: '10', from: 'R2:7', to: 'PRS:1', kind: 'control', title: '線 10：R2(7 NO) → PRS(上)', explanation: '二號帶運轉後，終點近接開關 PRS 生效。' },
  { id: 'q4-11a', stage: 4, stageName: '階段四：順序運轉與終點停止邏輯', netCode: '11', from: 'PRS:2', to: 'R3:9', kind: 'control', title: '線 11：PRS(下) → R3(9 NO)', explanation: '匯合 PRS 與 R3 自保持出線。' },
  { id: 'q4-11b', stage: 4, stageName: '階段四：順序運轉與終點停止邏輯', netCode: '11', from: 'R3:9', to: 'LS:b1', kind: 'control', title: '線 11：R3(9) → LS(b上 NC)', explanation: '經進料開關常閉 b 接點（無新進料時保持停止）。' },
  { id: 'q4-12', stage: 4, stageName: '階段四：順序運轉與終點停止邏輯', netCode: '12', from: 'LS:b2', to: 'R3:2', kind: 'control', title: '線 12：LS(b下) → R3(2 線圈)', explanation: '激磁 R3 切斷兩條輸送帶，完成第四題全盤接線！' },
];

export const Q4_SPEC: QuestionSpec = {
  id: 'q4',
  numberLabel: '第四題',
  code: '01300-104304B',
  title: '二台輸送帶電動機順序運轉控制',
  shortTitle: '雙輸送帶順序',
  powerSpec: '3Ø 3W AC220V 60Hz',
  accentHex: '#7C3AED',
  schematicImg: publicAsset('assets/q4_schematic.png'),
  layoutImg: publicAsset('assets/q4_layout.png'),
  tbSplitX: 904,
  powerSources: { mode: '3p', R: 'NFB:L1', S: 'NFB:L2', T: 'NFB:L3' },
  peTerminals: ['PE:1', 'PE:2', 'PE:3', 'PE:4'],
  requiredGroundTargets: [
    { terminal: 'GND:1', label: '線 X：PE 銅板 → 箱體接地 ⏚' },
    { terminal: 'TB2:PE', label: '線 Y：PE 銅板 → TB2:PE (二號輸送帶)' },
    { terminal: 'TB1:PE', label: '線 Z：PE 銅板 → TB1:PE (一號輸送帶)' },
  ],
  devices: [
    { id: 'NFB', label: 'NFB', subtitle: '3P 總開關', x: 34, y: 44, w: 120, h: 108, kind: 'breaker' },
    { id: 'F1', label: 'F1', subtitle: '保險絲', x: 184, y: 44, w: 46, h: 108, kind: 'fuse' },
    { id: 'F2', label: 'F2', subtitle: '保險絲', x: 242, y: 44, w: 46, h: 108, kind: 'fuse' },
    { id: 'PRS', label: 'PRS', subtitle: '近接開關', x: 432, y: 74, w: 88, h: 68, kind: 'sensor' },
    { id: 'PHS', label: 'PHS', subtitle: '光電開關', x: 556, y: 74, w: 156, h: 68, kind: 'sensor' },
    { id: 'SSC1', label: 'SSC1', subtitle: '一號輸送帶', x: 34, y: 204, w: 152, h: 180, kind: 'contactor', coilId: 'SSC1' },
    { id: 'SSC2', label: 'SSC2', subtitle: '二號輸送帶', x: 202, y: 204, w: 152, h: 180, kind: 'contactor', coilId: 'SSC2' },
    { id: 'R1', label: 'R1', subtitle: '一號帶電驛', x: 372, y: 200, w: 140, h: 194, kind: 'relay', coilId: 'R1' },
    { id: 'R2', label: 'R2', subtitle: '二號帶電驛', x: 524, y: 200, w: 140, h: 194, kind: 'relay', coilId: 'R2' },
    { id: 'R3', label: 'R3', subtitle: '終點停止', x: 676, y: 200, w: 140, h: 194, kind: 'relay', coilId: 'R3' },
    { id: 'TH-RY1', label: 'TH-RY1', subtitle: '一號過載', x: 34, y: 416, w: 162, h: 112, kind: 'overload' },
    { id: 'TH-RY2', label: 'TH-RY2', subtitle: '二號過載', x: 210, y: 416, w: 162, h: 112, kind: 'overload' },
    { id: 'LS', label: 'LS', subtitle: '進料限動(a+b)', x: 656, y: 452, w: 152, h: 72, kind: 'sensor' },
    { id: 'TB1', label: 'TB1', subtitle: '一號輸送帶', x: 34, y: 584, w: 176, h: 66, kind: 'terminal' },
    { id: 'TB2', label: 'TB2', subtitle: '二號輸送帶', x: 224, y: 584, w: 176, h: 66, kind: 'terminal' },
    { id: 'PE', label: 'PE', subtitle: '接地銅板', x: 432, y: 594, w: 160, h: 48, kind: 'ground' },
    { id: 'GND', label: '⏚', subtitle: '箱體接地', x: 620, y: 594, w: 48, h: 48, kind: 'ground' },
    { id: 'TB3', label: 'TB3', subtitle: '過渡端子台', x: 860, y: 436, w: 88, h: 186, kind: 'tb-bridge', rows: ['a', 'b', 'c', 'd'] },
    { id: 'PL1', label: 'PL1', subtitle: '一號帶 紅', x: 994, y: 154, w: 84, h: 72, kind: 'lamp', lampColor: 'red', lampId: 'PL1' },
    { id: 'PL2', label: 'PL2', subtitle: '二號帶 紅', x: 994, y: 266, w: 84, h: 72, kind: 'lamp', lampColor: 'red', lampId: 'PL2' },
  ],
  terminals: [
    { id: 'NFB:L1', deviceId: 'NFB', label: 'R上', x: 56, y: 64, zone: 'panel', role: '電源 R', detail: '3Ø 220V R 相', circuitGroup: 'main' },
    { id: 'NFB:L2', deviceId: 'NFB', label: 'S上', x: 94, y: 64, zone: 'panel', role: '電源 S', detail: '3Ø 220V S 相', circuitGroup: 'main' },
    { id: 'NFB:L3', deviceId: 'NFB', label: 'T上', x: 132, y: 64, zone: 'panel', role: '電源 T', detail: '3Ø 220V T 相', circuitGroup: 'main' },
    { id: 'NFB:T1', deviceId: 'NFB', label: 'R下', x: 56, y: 134, zone: 'panel', role: 'NFB R出', detail: '線 A 與線 1', circuitGroup: 'main' },
    { id: 'NFB:T2', deviceId: 'NFB', label: 'S下', x: 94, y: 134, zone: 'panel', role: 'NFB S出', detail: '線 B', circuitGroup: 'main' },
    { id: 'NFB:T3', deviceId: 'NFB', label: 'T下', x: 132, y: 134, zone: 'panel', role: 'NFB T出', detail: '線 C 與線 14', circuitGroup: 'main' },
    { id: 'F1:1', deviceId: 'F1', label: '上', x: 207, y: 64, zone: 'panel', role: 'F1 進線', detail: '線 1', circuitGroup: 'control' },
    { id: 'F1:2', deviceId: 'F1', label: '下', x: 207, y: 134, zone: 'panel', role: 'F1 出線', detail: '線 2', circuitGroup: 'control' },
    { id: 'F2:1', deviceId: 'F2', label: '上', x: 265, y: 64, zone: 'panel', role: 'F2 進線', detail: '線 14', circuitGroup: 'control' },
    { id: 'F2:2', deviceId: 'F2', label: '下', x: 265, y: 134, zone: 'panel', role: 'F2 出線', detail: '線 13', circuitGroup: 'control' },
    { id: 'PRS:1', deviceId: 'PRS', label: '上', x: 456, y: 120, zone: 'panel', role: 'PRS 進線', detail: '線 10 (終點近接感測)', circuitGroup: 'control' },
    { id: 'PRS:2', deviceId: 'PRS', label: '下', x: 496, y: 120, zone: 'panel', role: 'PRS 出線', detail: '線 11 觸發 R3 停止', circuitGroup: 'control' },
    { id: 'PHS:p1', deviceId: 'PHS', label: '電源+', x: 580, y: 120, zone: 'panel', role: 'PHS 電源+', detail: '線 2', circuitGroup: 'control' },
    { id: 'PHS:p2', deviceId: 'PHS', label: '電源-', x: 616, y: 120, zone: 'panel', role: 'PHS 電源-', detail: '線 13', circuitGroup: 'control' },
    { id: 'PHS:a1', deviceId: 'PHS', label: 'a上', x: 654, y: 120, zone: 'panel', role: 'PHS NO 進', detail: '線 6 (由 R1 連鎖)', circuitGroup: 'control' },
    { id: 'PHS:a2', deviceId: 'PHS', label: 'a下', x: 690, y: 120, zone: 'panel', role: 'PHS NO 出', detail: '線 7 啟動二號帶', circuitGroup: 'control' },
    ...make3PoleContactorTerminals('SSC1', 34, 204, 'SSC1 一號輸送帶'),
    ...make3PoleContactorTerminals('SSC2', 202, 204, 'SSC2 二號輸送帶'),
    ...make11PinRelayTerminals('R1', 372, 200, 'R1 一號帶電驛'),
    ...make11PinRelayTerminals('R2', 524, 200, 'R2 二號帶電驛'),
    ...make11PinRelayTerminals('R3', 676, 200, 'R3 停止電驛'),
    // TH-RY1 & TH-RY2
    ...[
      { id: 'THRY1', dev: 'TH-RY1', x: 34 },
      { id: 'THRY2', dev: 'TH-RY2', x: 210 },
    ].flatMap((th) => [
      { id: `${th.id}:1`, deviceId: th.dev, label: '1', x: th.x + 22, y: 440, zone: 'panel' as const, role: '主1上', detail: `${th.dev} 主第1極上`, circuitGroup: 'main' as const },
      { id: `${th.id}:2`, deviceId: th.dev, label: '2', x: th.x + 22, y: 508, zone: 'panel' as const, role: '主1下', detail: `${th.dev} 主第1極下`, circuitGroup: 'main' as const },
      { id: `${th.id}:3`, deviceId: th.dev, label: '3', x: th.x + 56, y: 440, zone: 'panel' as const, role: '主2上', detail: `${th.dev} 主第2極上`, circuitGroup: 'main' as const },
      { id: `${th.id}:4`, deviceId: th.dev, label: '4', x: th.x + 56, y: 508, zone: 'panel' as const, role: '主2下', detail: `${th.dev} 主第2極下`, circuitGroup: 'main' as const },
      { id: `${th.id}:5`, deviceId: th.dev, label: '5', x: th.x + 90, y: 440, zone: 'panel' as const, role: '主3上', detail: `${th.dev} 主第3極上`, circuitGroup: 'main' as const },
      { id: `${th.id}:6`, deviceId: th.dev, label: '6', x: th.x + 90, y: 508, zone: 'panel' as const, role: '主3下', detail: `${th.dev} 主第3極下`, circuitGroup: 'main' as const },
      { id: `${th.id}:95`, deviceId: th.dev, label: '95', x: th.x + 134, y: 454, zone: 'panel' as const, role: 'NC 95', detail: `${th.dev} 過載常閉 95`, circuitGroup: 'control' as const },
      { id: `${th.id}:96`, deviceId: th.dev, label: '96', x: th.x + 134, y: 504, zone: 'panel' as const, role: 'NC 96', detail: `${th.dev} 過載常閉 96`, circuitGroup: 'control' as const },
    ]),
    // LS Limit Switch (a NO + b NC)
    { id: 'LS:a1', deviceId: 'LS', label: 'a上', x: 678, y: 500, zone: 'panel', role: 'LS 常開進', detail: '進料啟動 NO (線 2)', circuitGroup: 'control' },
    { id: 'LS:a2', deviceId: 'LS', label: 'a下', x: 712, y: 500, zone: 'panel', role: 'LS 常開出', detail: '線 3 啟動一號帶', circuitGroup: 'control' },
    { id: 'LS:b1', deviceId: 'LS', label: 'b上', x: 750, y: 500, zone: 'panel', role: 'LS 常閉進', detail: '線 11 進料復歸 R3', circuitGroup: 'control' },
    { id: 'LS:b2', deviceId: 'LS', label: 'b下', x: 786, y: 500, zone: 'panel', role: 'LS 常閉出', detail: '線 12 往 R3 線圈', circuitGroup: 'control' },
    // TB1, TB2, PE, GND
    { id: 'TB1:U1', deviceId: 'TB1', label: 'U1', x: 56, y: 604, zone: 'panel', role: '一號帶 U1', detail: '線 G', circuitGroup: 'main' },
    { id: 'TB1:V1', deviceId: 'TB1', label: 'V1', x: 100, y: 604, zone: 'panel', role: '一號帶 V1', detail: '線 H', circuitGroup: 'main' },
    { id: 'TB1:W1', deviceId: 'TB1', label: 'W1', x: 144, y: 604, zone: 'panel', role: '一號帶 W1', detail: '線 I', circuitGroup: 'main' },
    { id: 'TB1:PE', deviceId: 'TB1', label: 'PE', x: 188, y: 604, zone: 'panel', role: '一號帶 PE', detail: '線 Z', circuitGroup: 'ground' },
    { id: 'TB2:U2', deviceId: 'TB2', label: 'U2', x: 246, y: 604, zone: 'panel', role: '二號帶 U2', detail: '線 P', circuitGroup: 'main' },
    { id: 'TB2:V2', deviceId: 'TB2', label: 'V2', x: 290, y: 604, zone: 'panel', role: '二號帶 V2', detail: '線 Q', circuitGroup: 'main' },
    { id: 'TB2:W2', deviceId: 'TB2', label: 'W2', x: 334, y: 604, zone: 'panel', role: '二號帶 W2', detail: '線 R', circuitGroup: 'main' },
    { id: 'TB2:PE', deviceId: 'TB2', label: 'PE', x: 378, y: 604, zone: 'panel', role: '二號帶 PE', detail: '線 Y', circuitGroup: 'ground' },
    { id: 'PE:1', deviceId: 'PE', label: 'E1', x: 452, y: 618, zone: 'panel', role: '接地銅板 #1', detail: '線 X', circuitGroup: 'ground' },
    { id: 'PE:2', deviceId: 'PE', label: 'E2', x: 492, y: 618, zone: 'panel', role: '接地銅板 #2', detail: '線 Y', circuitGroup: 'ground' },
    { id: 'PE:3', deviceId: 'PE', label: 'E3', x: 532, y: 618, zone: 'panel', role: '接地銅板 #3', detail: '線 Z', circuitGroup: 'ground' },
    { id: 'PE:4', deviceId: 'PE', label: 'E4', x: 572, y: 618, zone: 'panel', role: '接地銅板 #4', detail: '預留', circuitGroup: 'ground' },
    { id: 'GND:1', deviceId: 'GND', label: '⏚', x: 644, y: 618, zone: 'panel', role: '箱體接地', detail: '線 X', circuitGroup: 'ground' },
    ...makeTbBridgeTerminals(['a', 'b', 'c', 'd'], 'TB3', 860, 436, 44),
    { id: 'PL1:1', deviceId: 'PL1', label: '上', x: 1016, y: 174, zone: 'door', role: 'PL1 一號帶燈上', detail: '線 4', circuitGroup: 'control' },
    { id: 'PL1:2', deviceId: 'PL1', label: '下', x: 1016, y: 208, zone: 'door', role: 'PL1 一號帶燈下', detail: '線 5', circuitGroup: 'control' },
    { id: 'PL2:1', deviceId: 'PL2', label: '上', x: 1016, y: 286, zone: 'door', role: 'PL2 二號帶燈上', detail: '線 8', circuitGroup: 'control' },
    { id: 'PL2:2', deviceId: 'PL2', label: '下', x: 1016, y: 320, zone: 'door', role: 'PL2 二號帶燈下', detail: '線 9', circuitGroup: 'control' },
  ],
  guidedSteps: arrangeTeachingOrder(q4Steps),
  standardWires: stepsToStandardWires(q4Steps),
  wireCodeRef: [
    { code: 'A~I', section: '主電路', description: 'NFB → SSC1 → TH-RY1 → TB1 一號輸送帶' },
    { code: 'M~R', section: '主電路', description: 'NFB → SSC2 → TH-RY2 → TB2 二號輸送帶' },
    { code: 'X / Y / Z', section: '接地', description: 'PE 銅板 → 箱體接地、TB2:PE、TB1:PE' },
    { code: '1 / 14 / 2 / 13', section: '控制電路', description: 'F1/F2 控制電源與 PHS 光電開關電源' },
    { code: '3~5', section: '控制電路', description: 'LS 進料觸發 R1 自保持，驅動 SSC1 與 PL1' },
    { code: '6~9', section: '控制電路', description: 'R1 連鎖 PHS 光電觸發 R2，驅動 SSC2 與 PL2' },
    { code: '10~12', section: '控制電路', description: 'R2 連鎖 PRS 終點感測激磁 R3 同步停止兩輸送帶' },
  ],
  examTips: [
    { title: '順序起動連鎖不可漏接', body: '必須由 R1(a) 串接 PHS 才能起動二號輸送帶，且由 R2(a) 串接 PRS 才能觸發停止。' },
    { title: 'PL1 與 PL2 回線分別接在各自 TH-RY 95 之前', body: '一號帶過載僅切斷一號帶與 PL1；二號帶過載僅切斷二號帶與 PL2。' },
    { title: 'LS 同時使用常開 (a) 與常閉 (b)', body: '新工件觸壓 LS 時，LS(b) 切斷 R3 解除停止並由 LS(a) 重新起動一號輸送帶。' },
    { title: 'TB3 剛好 4 排 (a~d)', body: '分別對應線 4、5 (PL1) 與線 8、9 (PL2)。' },
  ],
  coilDefs: [
    { id: 'SSC1', t1: 'SSC1:A1', t2: 'SSC1:A2' },
    { id: 'SSC2', t1: 'SSC2:A1', t2: 'SSC2:A2' },
    { id: 'R1', t1: 'R1:2', t2: 'R1:10' },
    { id: 'R2', t1: 'R2:2', t2: 'R2:10' },
    { id: 'R3', t1: 'R3:2', t2: 'R3:10' },
    { id: 'PHS', t1: 'PHS:p1', t2: 'PHS:p2' },
  ],
  lamps: [
    { id: 'PL1', label: 'PL1 一號帶', role: '紅燈', color: 'red', t1: 'PL1:1', t2: 'PL1:2' },
    { id: 'PL2', label: 'PL2 二號帶', role: '紅燈', color: 'red', t1: 'PL2:1', t2: 'PL2:2' },
  ],
  motors: [
    { id: 'IM1', name: '輸送帶電動機 NO.1', subtitle: '3Ø 2HP (U1/V1/W1)', mode: 'three-phase', terminals: ['TB1:U1', 'TB1:V1', 'TB1:W1'] },
    { id: 'IM2', name: '輸送帶電動機 NO.2', subtitle: '3Ø 2HP (U2/V2/W2)', mode: 'three-phase', terminals: ['TB2:U2', 'TB2:V2', 'TB2:W2'] },
  ],
  auxLoads: [],
  controls: [
    { id: 'nfbOn', label: 'NFB 總電源', sublabel: '3Ø 220V 送電', kind: 'toggle', tone: 'emerald' },
    { id: 'lsHit', label: 'LS 進料限動感測', sublabel: '工件進料啟動 NO.1', kind: 'momentary', tone: 'sky' },
    { id: 'phsHit', label: 'PHS 光電感測', sublabel: '工件進入啟動 NO.2', kind: 'momentary', tone: 'indigo' },
    { id: 'prsHit', label: 'PRS 終點近接感測', sublabel: '工件到位停止全線', kind: 'momentary', tone: 'amber' },
    { id: 'thry1Trip', label: 'TH-RY1 過載跳脫', sublabel: '切斷 NO.1', kind: 'toggle', tone: 'red' },
    { id: 'thry2Trip', label: 'TH-RY2 過載跳脫', sublabel: '切斷 NO.2', kind: 'toggle', tone: 'red' },
  ],
  defaultInputs: { nfbOn: false, lsHit: false, phsHit: false, prsHit: false, thry1Trip: false, thry2Trip: false },
  mainPowerBreakerKey: 'nfbOn',
  tbRows: ['a', 'b', 'c', 'd'],
  addInternalEdges(add, inputs, coils, options) {
    for (const row of ['a', 'b', 'c', 'd']) add(`TB3:${row}L`, `TB3:${row}R`);
    if (inputs.nfbOn) {
      add('NFB:L1', 'NFB:T1');
      add('NFB:L2', 'NFB:T2');
      add('NFB:L3', 'NFB:T3');
    }
    if (!options?.ignoreFuses) {
      add('F1:1', 'F1:2');
      add('F2:1', 'F2:2');
    }
    add('THRY1:1', 'THRY1:2');
    add('THRY1:3', 'THRY1:4');
    add('THRY1:5', 'THRY1:6');
    add('THRY2:1', 'THRY2:2');
    add('THRY2:3', 'THRY2:4');
    add('THRY2:5', 'THRY2:6');
    if (!inputs.thry1Trip) add('THRY1:95', 'THRY1:96');
    if (!inputs.thry2Trip) add('THRY2:95', 'THRY2:96');

    if (inputs.lsHit) add('LS:a1', 'LS:a2');
    else add('LS:b1', 'LS:b2');

    if (coils.PHS && inputs.phsHit) add('PHS:a1', 'PHS:a2');
    if (inputs.prsHit) add('PRS:1', 'PRS:2');

    for (const r of ['R1', 'R2', 'R3']) {
      if (coils[r]) {
        add(`${r}:1`, `${r}:3`);
        add(`${r}:6`, `${r}:7`);
        add(`${r}:11`, `${r}:9`);
      } else {
        add(`${r}:1`, `${r}:4`);
        add(`${r}:6`, `${r}:5`);
        add(`${r}:11`, `${r}:8`);
      }
    }
    for (const mc of ['SSC1', 'SSC2']) {
      if (coils[mc]) {
        add(`${mc}:L1`, `${mc}:T1`);
        add(`${mc}:L2`, `${mc}:T2`);
        add(`${mc}:L3`, `${mc}:T3`);
        add(`${mc}:13`, `${mc}:14`);
      } else {
        add(`${mc}:21`, `${mc}:22`);
      }
    }
  },
  runTests(wires, sim) {
    const s0 = sim(wires, { nfbOn: true, lsHit: false, phsHit: false, prsHit: false, thry1Trip: false, thry2Trip: false });
    const s1a = sim(wires, { nfbOn: true, lsHit: true, phsHit: false, prsHit: false, thry1Trip: false, thry2Trip: false }, s0.coils);
    const s1 = sim(wires, { nfbOn: true, lsHit: false, phsHit: false, prsHit: false, thry1Trip: false, thry2Trip: false }, s1a.coils);
    const t1 = !s1.shortCircuit && s1.motors.IM1 === 'forward' && s1.lamps.PL1 && s1.motors.IM2 === 'stopped';
    const s2a = sim(wires, { nfbOn: true, lsHit: false, phsHit: true, prsHit: false, thry1Trip: false, thry2Trip: false }, s1.coils);
    const s2 = sim(wires, { nfbOn: true, lsHit: false, phsHit: false, prsHit: false, thry1Trip: false, thry2Trip: false }, s2a.coils);
    const t2 = !s2.shortCircuit && s2.motors.IM1 === 'forward' && s2.motors.IM2 === 'forward' && s2.lamps.PL2;
    const s3a = sim(wires, { nfbOn: true, lsHit: false, phsHit: false, prsHit: true, thry1Trip: false, thry2Trip: false }, s2.coils);
    const s3 = sim(wires, { nfbOn: true, lsHit: false, phsHit: false, prsHit: false, thry1Trip: false, thry2Trip: false }, s3a.coils);
    const t3 = !s3.shortCircuit && s3.motors.IM1 === 'stopped' && s3.motors.IM2 === 'stopped' && s3.coils.R3;
    const s4 = sim(wires, { nfbOn: true, lsHit: true, phsHit: false, prsHit: false, thry1Trip: false, thry2Trip: false }, s3.coils);
    const t4 = !s4.shortCircuit && !s4.coils.R3 && s4.motors.IM1 === 'forward';
    const s5 = sim(wires, { nfbOn: true, lsHit: false, phsHit: false, prsHit: false, thry1Trip: true, thry2Trip: false }, s2.coils);
    const t5 = !s5.shortCircuit && s5.motors.IM1 === 'stopped' && !s5.lamps.PL1 && s5.motors.IM2 === 'forward';

    return [
      { id: 'q4-t1', step: 1, name: 'LS 進料起動一號輸送帶', expected: 'IM1 自保持運轉、PL1 亮、IM2 停止', actual: `IM1:${motorRunLabel(s1.motors.IM1)} / IM2:${motorRunLabel(s1.motors.IM2)}`, passed: t1, points: t1 ? 4 : 0, maxPoints: 4 },
      { id: 'q4-t2', step: 2, name: 'PHS 光電順序起動二號帶', expected: 'IM1 與 IM2 皆運轉，PL1、PL2 亮', actual: `IM1:${motorRunLabel(s2.motors.IM1)} / IM2:${motorRunLabel(s2.motors.IM2)}`, passed: t2, points: t2 ? 4 : 0, maxPoints: 4 },
      { id: 'q4-t3', step: 3, name: 'PRS 終點感測雙帶同停', expected: 'R3 自保持，IM1 與 IM2 均停止', actual: `IM1:${motorRunLabel(s3.motors.IM1)} / IM2:${motorRunLabel(s3.motors.IM2)}`, passed: t3, points: t3 ? 4 : 0, maxPoints: 4 },
      { id: 'q4-t4', step: 4, name: '新工件觸發 LS 解除停止重啟', expected: 'LS(b) 解除 R3 並重新起動 IM1', actual: `IM1:${motorRunLabel(s4.motors.IM1)} / R3:${s4.coils.R3 ? 'ON' : 'OFF'}`, passed: t4, points: t4 ? 4 : 0, maxPoints: 4 },
      { id: 'q4-t5', step: 5, name: 'TH-RY1 過載獨立保護', expected: '僅切斷一號輸送帶與 PL1', actual: `IM1:${motorRunLabel(s5.motors.IM1)} / IM2:${motorRunLabel(s5.motors.IM2)}`, passed: t5, points: t5 ? 4 : 0, maxPoints: 4 },
    ];
  },
  gradeCustom(wires, _sim, evalSnap, tests) {
    const m1 = evalSnap(wires, { nfbOn: true, lsHit: false, phsHit: false, prsHit: false, thry1Trip: false, thry2Trip: false }, { SSC1: true });
    const m2 = evalSnap(wires, { nfbOn: true, lsHit: false, phsHit: false, prsHit: false, thry1Trip: false, thry2Trip: false }, { SSC2: true });
    const m1Ok = !m1.shortCircuit && m1.motors.IM1 === 'forward';
    const m2Ok = !m2.shortCircuit && m2.motors.IM2 === 'forward';
    const mainScore = (m1Ok ? 13 : 0) + (m2Ok ? 12 : 0);
    const ctrlScore = tests.reduce((acc, t) => acc + (t.passed ? 7 : 0), 0);
    return {
      mainScore,
      mainSummary: m1Ok && m2Ok ? '二台輸送帶三相主電路完全正確' : '請檢查 SSC1/SSC2 與 TH-RY 主接線',
      mainChecks: [
        { label: '一號輸送帶 (SSC1 → TH-RY1 → TB1) 主迴路正常', passed: m1Ok },
        { label: '二號輸送帶 (SSC2 → TH-RY2 → TB2) 主迴路正常', passed: m2Ok },
      ],
      ctrlScore,
      ctrlSummary: ctrlScore === 35 ? '順序起動、感測連鎖與終點停止全數正確' : '部分順序控制邏輯尚未完成',
      ctrlChecks: tests.map((t) => ({ label: t.name, passed: t.passed })),
    };
  },
};
