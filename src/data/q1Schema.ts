import {
  DeviceBox,
  GuidedStep,
  QuestionSpec,
  TerminalDef,
  make11PinRelayTerminals,
  make3PoleContactorTerminals,
  makeTbBridgeTerminals,
  motorRunLabel,
  arrangeTeachingOrder,
  publicAsset,
  stepsToStandardWires,
} from './questionTypes';

const q1Devices: DeviceBox[] = [
  { id: 'TB1', label: 'TB1', subtitle: '電源 110V', x: 46, y: 44, w: 88, h: 52, kind: 'terminal' },
  { id: 'NFB', label: 'NFB', subtitle: '2P 無熔絲開關', x: 46, y: 128, w: 88, h: 114, kind: 'breaker' },
  { id: 'TH-RY', label: 'TH-RY', subtitle: '積熱電驛', x: 166, y: 134, w: 198, h: 106, kind: 'overload' },
  { id: 'F1', label: 'F1', subtitle: 'L保險絲', x: 462, y: 128, w: 48, h: 114, kind: 'fuse' },
  { id: 'F2', label: 'F2', subtitle: 'N保險絲', x: 548, y: 128, w: 48, h: 114, kind: 'fuse' },
  { id: 'MCF', label: 'MCF', subtitle: '正轉接觸器', x: 34, y: 294, w: 152, h: 188, kind: 'contactor', coilId: 'MCF' },
  { id: 'MCR', label: 'MCR', subtitle: '反轉接觸器', x: 202, y: 294, w: 152, h: 188, kind: 'contactor', coilId: 'MCR' },
  { id: 'X1', label: 'X1', subtitle: '記憶自保持', x: 372, y: 288, w: 140, h: 196, kind: 'relay', coilId: 'X1' },
  { id: 'X2', label: 'X2', subtitle: '反轉(1共點)', x: 524, y: 288, w: 140, h: 196, kind: 'relay', coilId: 'X2' },
  { id: 'X3', label: 'X3', subtitle: '正轉(1共點)', x: 676, y: 288, w: 140, h: 196, kind: 'relay', coilId: 'X3' },
  { id: 'TB2', label: 'TB2', subtitle: '單相馬達出線', x: 72, y: 582, w: 240, h: 68, kind: 'terminal' },
  { id: 'PE', label: 'PE', subtitle: '箱內接地銅板', x: 434, y: 596, w: 160, h: 48, kind: 'ground' },
  { id: 'GND', label: '⏚', subtitle: '箱體接地', x: 630, y: 596, w: 48, h: 48, kind: 'ground' },
  { id: 'TB', label: 'TB', subtitle: '箱門端子台', x: 828, y: 374, w: 88, h: 288, kind: 'tb-bridge', rows: ['a', 'b', 'c', 'd', 'e', 'f', 'g'] },
  { id: 'PL1', label: 'PL1', subtitle: '正轉 紅', x: 946, y: 278, w: 78, h: 70, kind: 'lamp', lampColor: 'red', lampId: 'PL1' },
  { id: 'PL2', label: 'PL2', subtitle: '反轉 黃', x: 1050, y: 278, w: 78, h: 70, kind: 'lamp', lampColor: 'amber', lampId: 'PL2' },
  { id: 'PL3', label: 'PL3', subtitle: '急停 紅', x: 946, y: 374, w: 78, h: 70, kind: 'lamp', lampColor: 'red', lampId: 'PL3', tone: 'sky' },
  { id: 'EMS-a', label: 'EMS(a)', subtitle: '急停常開', x: 946, y: 472, w: 78, h: 70, kind: 'button', tone: 'sky' },
  { id: 'EMS-b', label: 'EMS(b)', subtitle: '急停常閉', x: 946, y: 568, w: 78, h: 70, kind: 'button', tone: 'sky' },
  { id: 'PB1', label: 'PB1(b)', subtitle: '正反轉切換', x: 1050, y: 472, w: 78, h: 70, kind: 'button', tone: 'green' },
];

const q1Terminals: TerminalDef[] = [
  { id: 'TB1:L', deviceId: 'TB1', label: 'L', x: 68, y: 78, zone: 'panel', role: '電源火線 L', detail: 'AC 110V 火線進線（線 A）', circuitGroup: 'main' },
  { id: 'TB1:N', deviceId: 'TB1', label: 'N', x: 112, y: 78, zone: 'panel', role: '電源中性線 N', detail: 'AC 110V 中性線進線（線 B）', circuitGroup: 'main' },
  { id: 'NFB:L1', deviceId: 'NFB', label: 'L上', x: 68, y: 146, zone: 'panel', role: 'NFB 電源側 L', detail: '無熔絲開關上左端', circuitGroup: 'main' },
  { id: 'NFB:N1', deviceId: 'NFB', label: 'N上', x: 112, y: 146, zone: 'panel', role: 'NFB 電源側 N', detail: '無熔絲開關上右端', circuitGroup: 'main' },
  { id: 'NFB:L2', deviceId: 'NFB', label: 'L下', x: 68, y: 224, zone: 'panel', role: 'NFB 負載側 L', detail: '分接線 C 至 TH-RY 與線 1 至 F1', circuitGroup: 'main' },
  { id: 'NFB:N2', deviceId: 'NFB', label: 'N下', x: 112, y: 224, zone: 'panel', role: 'NFB 負載側 N', detail: '分接線 D 至 TH-RY 與線 18 至 F2', circuitGroup: 'main' },
  { id: 'THRY:1', deviceId: 'TH-RY', label: '1', x: 186, y: 152, zone: 'panel', role: '主電熱第1極上', detail: '積熱電驛主電路第1極上端', circuitGroup: 'main' },
  { id: 'THRY:2', deviceId: 'TH-RY', label: '2', x: 186, y: 196, zone: 'panel', role: '主電熱第1極下', detail: '線 E 出線端', circuitGroup: 'main' },
  { id: 'THRY:3', deviceId: 'TH-RY', label: '3', x: 224, y: 152, zone: 'panel', role: '主電熱第2極上', detail: '積熱電驛主電路第2極上端', circuitGroup: 'main' },
  { id: 'THRY:4', deviceId: 'TH-RY', label: '4', x: 224, y: 196, zone: 'panel', role: '主電熱第2極下', detail: '積熱電驛主電路第2極下端', circuitGroup: 'main' },
  { id: 'THRY:5', deviceId: 'TH-RY', label: '5', x: 262, y: 152, zone: 'panel', role: '主電熱第3極上', detail: '積熱電驛主電路第3極上端', circuitGroup: 'main' },
  { id: 'THRY:6', deviceId: 'TH-RY', label: '6', x: 262, y: 196, zone: 'panel', role: '主電熱第3極下', detail: '線 F 出線端', circuitGroup: 'main' },
  { id: 'THRY:95', deviceId: 'TH-RY', label: '95', x: 304, y: 174, zone: 'panel', role: '過載共用 95', detail: '95-96 常閉 NC、95-98 常開 NO', circuitGroup: 'control' },
  { id: 'THRY:96', deviceId: 'TH-RY', label: '96', x: 304, y: 220, zone: 'panel', role: '過載常閉 96(b)', detail: '過載時斷開，本題線 16 須接 96', circuitGroup: 'control' },
  { id: 'THRY:98', deviceId: 'TH-RY', label: '98', x: 344, y: 220, zone: 'panel', role: '過載常開 98(a)', detail: '本題未使用，切勿誤接取代 96', circuitGroup: 'control' },
  { id: 'F1:1', deviceId: 'F1', label: '上', x: 486, y: 146, zone: 'panel', role: 'F1 出線 (上)', detail: '控制 L 相保險絲上端出線（線 2 經 TB 往箱門 EMS）', circuitGroup: 'control' },
  { id: 'F1:2', deviceId: 'F1', label: '下', x: 486, y: 222, zone: 'panel', role: 'F1 進線 (下)', detail: '控制 L 相保險絲下端進線（線 1 由 NFB L下接入）', circuitGroup: 'control' },
  { id: 'F2:1', deviceId: 'F2', label: '上', x: 572, y: 146, zone: 'panel', role: 'F2 出線 (上)', detail: '控制 N 相保險絲上端出線（線 17 至 TH-RY 95 與 PL3）', circuitGroup: 'control' },
  { id: 'F2:2', deviceId: 'F2', label: '下', x: 572, y: 222, zone: 'panel', role: 'F2 進線 (下)', detail: '控制 N 相保險絲下端進線（線 18 由 NFB N下接入）', circuitGroup: 'control' },
  ...make3PoleContactorTerminals('MCF', 34, 294, 'MCF 正轉接觸器'),
  ...make3PoleContactorTerminals('MCR', 202, 294, 'MCR 反轉接觸器'),
  ...make11PinRelayTerminals('X1', 372, 288, 'X1 輔助電驛'),
  ...make11PinRelayTerminals('X2', 524, 288, 'X2 輔助電驛'),
  ...make11PinRelayTerminals('X3', 676, 288, 'X3 輔助電驛'),
  { id: 'TB2:R1', deviceId: 'TB2', label: 'R1', x: 96, y: 604, zone: 'panel', role: '運轉繞組 R1', detail: '馬達運轉繞組一端（線 E）', circuitGroup: 'main' },
  { id: 'TB2:R2', deviceId: 'TB2', label: 'R2', x: 144, y: 604, zone: 'panel', role: '運轉繞組 R2', detail: '馬達運轉繞組另一端（線 G）', circuitGroup: 'main' },
  { id: 'TB2:S1', deviceId: 'TB2', label: 'S1', x: 192, y: 604, zone: 'panel', role: '啟動繞組 S1', detail: '馬達啟動繞組一端（線 H）', circuitGroup: 'main' },
  { id: 'TB2:S2', deviceId: 'TB2', label: 'S2', x: 240, y: 604, zone: 'panel', role: '啟動繞組 S2', detail: '馬達啟動繞組另一端（線 I）', circuitGroup: 'main' },
  { id: 'TB2:PE', deviceId: 'TB2', label: 'PE', x: 288, y: 604, zone: 'panel', role: '馬達接地 PE', detail: '接線 J 至 PE 銅板', circuitGroup: 'ground' },
  { id: 'PE:1', deviceId: 'PE', label: 'E1', x: 454, y: 620, zone: 'panel', role: '接地銅板 #1', detail: '箱內接地銅排（4 孔相通）', circuitGroup: 'ground' },
  { id: 'PE:2', deviceId: 'PE', label: 'E2', x: 494, y: 620, zone: 'panel', role: '接地銅板 #2', detail: '箱內接地銅排（4 孔相通）', circuitGroup: 'ground' },
  { id: 'PE:3', deviceId: 'PE', label: 'E3', x: 534, y: 620, zone: 'panel', role: '接地銅板 #3', detail: '箱內接地銅排（4 孔相通）', circuitGroup: 'ground' },
  { id: 'PE:4', deviceId: 'PE', label: 'E4', x: 574, y: 620, zone: 'panel', role: '接地銅板 #4', detail: '箱內接地銅排（4 孔相通）', circuitGroup: 'ground' },
  { id: 'GND:1', deviceId: 'GND', label: '⏚', x: 654, y: 620, zone: 'panel', role: '箱體接地', detail: '金屬器具板接地（線 K）', circuitGroup: 'ground' },
  ...makeTbBridgeTerminals(['a', 'b', 'c', 'd', 'e', 'f', 'g'], 'TB', 828, 374, 41),
  { id: 'PL1:1', deviceId: 'PL1', label: '上', x: 966, y: 298, zone: 'door', role: 'PL1 正轉紅燈上', detail: '接線 13（與 MCF 並聯）', circuitGroup: 'control' },
  { id: 'PL1:2', deviceId: 'PL1', label: '下', x: 966, y: 332, zone: 'door', role: 'PL1 正轉紅燈下', detail: '接線 16 共同回線', circuitGroup: 'control' },
  { id: 'PL2:1', deviceId: 'PL2', label: '上', x: 1070, y: 298, zone: 'door', role: 'PL2 反轉黃燈上', detail: '接線 15（與 MCR 並聯）', circuitGroup: 'control' },
  { id: 'PL2:2', deviceId: 'PL2', label: '下', x: 1070, y: 332, zone: 'door', role: 'PL2 反轉黃燈下', detail: '接線 16 共同回線', circuitGroup: 'control' },
  { id: 'PL3:1', deviceId: 'PL3', label: '上', x: 966, y: 394, zone: 'door', role: 'PL3 急停紅燈上', detail: '接線 3 至 EMS(a)', circuitGroup: 'control' },
  { id: 'PL3:2', deviceId: 'PL3', label: '下', x: 966, y: 428, zone: 'door', role: 'PL3 急停紅燈下', detail: '接線 17 直接回 F2', circuitGroup: 'control' },
  { id: 'EMS:a1', deviceId: 'EMS-a', label: 'a上', x: 966, y: 492, zone: 'door', role: 'EMS 常開 a上', detail: '急停常開進線（線 2）', circuitGroup: 'control' },
  { id: 'EMS:a2', deviceId: 'EMS-a', label: 'a下', x: 966, y: 526, zone: 'door', role: 'EMS 常開 a下', detail: '急停常開出線（線 3 往 PL3）', circuitGroup: 'control' },
  { id: 'EMS:b1', deviceId: 'EMS-b', label: 'b上', x: 966, y: 588, zone: 'door', role: 'EMS 常閉 b上', detail: '急停常閉進線（線 2）', circuitGroup: 'control' },
  { id: 'EMS:b2', deviceId: 'EMS-b', label: 'b下', x: 966, y: 622, zone: 'door', role: 'EMS 常閉 b下', detail: '急停常閉出線（線 4）', circuitGroup: 'control' },
  { id: 'PB1:1', deviceId: 'PB1', label: 'b上', x: 1070, y: 492, zone: 'door', role: 'PB1 常閉 b上', detail: '單按鈕正反轉進線（線 4）', circuitGroup: 'control' },
  { id: 'PB1:2', deviceId: 'PB1', label: 'b下', x: 1070, y: 526, zone: 'door', role: 'PB1 常閉 b下', detail: '單按鈕出線（線 7）', circuitGroup: 'control' },
];

const q1Steps: GuidedStep[] = [
  { id: 'q1-j', stage: 1, stageName: '階段一：接地系統', netCode: 'J', from: 'PE:1', to: 'TB2:PE', kind: 'ground', title: '線 J：PE 銅板 → TB2(PE)', explanation: '將箱內接地銅板連接至馬達端子台 PE 端子。' },
  { id: 'q1-k', stage: 1, stageName: '階段一：接地系統', netCode: 'K', from: 'PE:2', to: 'GND:1', kind: 'ground', title: '線 K：PE 銅板 → 箱體接地', explanation: '將接地銅板連接至金屬器具板接地端子 ⏚。' },
  { id: 'q1-a', stage: 2, stageName: '階段二：主電路正反轉', netCode: 'A', from: 'TB1:L', to: 'NFB:L1', kind: 'main-l', title: '線 A：TB1(L) → NFB(L上)', explanation: 'AC 110V 火線由 TB1(L) 接入 NFB 左上端。' },
  { id: 'q1-b', stage: 2, stageName: '階段二：主電路正反轉', netCode: 'B', from: 'TB1:N', to: 'NFB:N1', kind: 'main-n', title: '線 B：TB1(N) → NFB(N上)', explanation: '中性線由 TB1(N) 接入 NFB 右上端。' },
  { id: 'q1-c', stage: 2, stageName: '階段二：主電路正反轉', netCode: 'C', from: 'NFB:L2', to: 'THRY:1', kind: 'main-l', title: '線 C：NFB(L下) → TH-RY(1)', explanation: 'NFB 負載側 L 相進入積熱電驛第 1 極上端。' },
  { id: 'q1-d', stage: 2, stageName: '階段二：主電路正反轉', netCode: 'D', from: 'NFB:N2', to: 'THRY:5', kind: 'main-n', title: '線 D：NFB(N下) → TH-RY(5)', explanation: 'NFB 負載側 N 相進入積熱電驛第 3 極上端。' },
  { id: 'q1-e1', stage: 2, stageName: '階段二：主電路正反轉', netCode: 'E', from: 'THRY:2', to: 'TB2:R1', kind: 'main-l', title: '線 E-1：TH-RY(2) → TB2(R1)', explanation: '火線 E 直下供應馬達運轉繞組 R1。' },
  { id: 'q1-e2', stage: 2, stageName: '階段二：主電路正反轉', netCode: 'E', from: 'THRY:2', to: 'MCF:L2', kind: 'main-l', title: '線 E-2：TH-RY(2) → MCF(L2)', explanation: '火線 E 分接至 MCF 中極 L2。' },
  { id: 'q1-e3', stage: 2, stageName: '階段二：主電路正反轉', netCode: 'E', from: 'MCF:L2', to: 'MCR:L1', kind: 'main-l', title: '線 E-3：MCF(L2) → MCR(L1)', explanation: '火線 E 跨接至 MCR 左極 L1（反轉供 S2）。' },
  { id: 'q1-f1', stage: 2, stageName: '階段二：主電路正反轉', netCode: 'F', from: 'THRY:6', to: 'MCF:L1', kind: 'main-n', title: '線 F-1：TH-RY(6) → MCF(L1)', explanation: '中性線 F 進入 MCF 左極 L1。' },
  { id: 'q1-f2', stage: 2, stageName: '階段二：主電路正反轉', netCode: 'F', from: 'MCF:L1', to: 'MCF:L3', kind: 'main-n', title: '線 F-2：MCF(L1) → MCF(L3)', explanation: '中性線 F 跨接至 MCF 右極 L3。' },
  { id: 'q1-f3', stage: 2, stageName: '階段二：主電路正反轉', netCode: 'F', from: 'MCF:L3', to: 'MCR:L2', kind: 'main-n', title: '線 F-3：MCF(L3) → MCR(L2)', explanation: '中性線 F 跨接至 MCR 中極 L2（反轉供 S1）。' },
  { id: 'q1-f4', stage: 2, stageName: '階段二：主電路正反轉', netCode: 'F', from: 'MCR:L2', to: 'MCR:L3', kind: 'main-n', title: '線 F-4：MCR(L2) → MCR(L3)', explanation: '中性線 F 跨接至 MCR 右極 L3。' },
  { id: 'q1-g1', stage: 2, stageName: '階段二：主電路正反轉', netCode: 'G', from: 'MCF:T1', to: 'TB2:R2', kind: 'main-load', title: '線 G-1：MCF(T1) → TB2(R2)', explanation: 'MCF 左極下端接至馬達 R2。' },
  { id: 'q1-g2', stage: 2, stageName: '階段二：主電路正反轉', netCode: 'G', from: 'MCF:T1', to: 'MCR:T3', kind: 'main-load', title: '線 G-2：MCF(T1) → MCR(T3)', explanation: '並接至 MCR 右極下端 T3。' },
  { id: 'q1-h1', stage: 2, stageName: '階段二：主電路正反轉', netCode: 'H', from: 'MCF:T2', to: 'TB2:S1', kind: 'main-load', title: '線 H-1：MCF(T2) → TB2(S1)', explanation: 'MCF 中極下端接至馬達啟動繞組 S1。' },
  { id: 'q1-h2', stage: 2, stageName: '階段二：主電路正反轉', netCode: 'H', from: 'MCF:T2', to: 'MCR:T2', kind: 'main-load', title: '線 H-2：MCF(T2) → MCR(T2)', explanation: '並接至 MCR 中極下端 T2。' },
  { id: 'q1-i1', stage: 2, stageName: '階段二：主電路正反轉', netCode: 'I', from: 'MCF:T3', to: 'TB2:S2', kind: 'main-load', title: '線 I-1：MCF(T3) → TB2(S2)', explanation: 'MCF 右極下端接至馬達啟動繞組 S2。' },
  { id: 'q1-i2', stage: 2, stageName: '階段二：主電路正反轉', netCode: 'I', from: 'MCF:T3', to: 'MCR:T1', kind: 'main-load', title: '線 I-2：MCF(T3) → MCR(T1)', explanation: '並接至 MCR 左極下端 T1，完成換相。' },
  { id: 'q1-1', stage: 3, stageName: '階段三：控制電源與共同線', netCode: '1', from: 'NFB:L2', to: 'F1:2', kind: 'control', title: '線 1：NFB(L下) → F1(下進)', explanation: '引出控制電源 L 相，由保險絲 F1 下端接入（下進上出）。', tip: '第一題保險絲採「下面接進、上面出來」接法。' },
  { id: 'q1-18', stage: 3, stageName: '階段三：控制電源與共同線', netCode: '18', from: 'NFB:N2', to: 'F2:2', kind: 'control', title: '線 18：NFB(N下) → F2(下進)', explanation: '引出控制電源 N 相，由保險絲 F2 下端接入（下進上出）。' },
  { id: 'q1-2a', stage: 3, stageName: '階段三：控制電源與共同線', netCode: '2', from: 'F1:1', to: 'TB:aL', kind: 'control', title: '線 2：F1(上出) → TB(a左)', explanation: '由 F1 上端出線，經 TB(a) 過門往 EMS。', tip: '器具板與箱門間所有導線須經由 TB (a~g)。' },
  { id: 'q1-2b', stage: 3, stageName: '階段三：控制電源與共同線', netCode: '2', from: 'TB:aR', to: 'EMS:a1', kind: 'control', title: '線 2：TB(a右) → EMS(a上)', explanation: '接至箱門急停按鈕常開接點上端。' },
  { id: 'q1-2c', stage: 3, stageName: '階段三：控制電源與共同線', netCode: '2', from: 'EMS:a1', to: 'EMS:b1', kind: 'control', title: '線 2：EMS(a上) → EMS(b上)', explanation: '並接急停按鈕常開與常閉接點進線。' },
  { id: 'q1-3', stage: 3, stageName: '階段三：控制電源與共同線', netCode: '3', from: 'EMS:a2', to: 'PL3:1', kind: 'control', title: '線 3：EMS(a下) → PL3(上)', explanation: '急停常開接點出線點亮 PL3 紅燈。' },
  { id: 'q1-17a', stage: 3, stageName: '階段三：控制電源與共同線', netCode: '17', from: 'F2:1', to: 'THRY:95', kind: 'control', title: '線 17：F2(上出) → TH-RY(95)', explanation: '由 F2 上端出線，進入積熱電驛過載常閉共用端 95。' },
  { id: 'q1-17b', stage: 3, stageName: '階段三：控制電源與共同線', netCode: '17', from: 'THRY:95', to: 'TB:gL', kind: 'control', title: '線 17：TH-RY(95) → TB(g左)', explanation: '線 17 在 95 之前分出經 TB(g) 往 PL3。' },
  { id: 'q1-17c', stage: 3, stageName: '階段三：控制電源與共同線', netCode: '17', from: 'TB:gR', to: 'PL3:2', kind: 'control', title: '線 17：TB(g右) → PL3(下)', explanation: '完成 PL3 急停燈獨立回線。' },
  { id: 'q1-16a', stage: 3, stageName: '階段三：控制電源與共同線', netCode: '16', from: 'THRY:96', to: 'MCF:A2', kind: 'control', title: '線 16：TH-RY(96) → MCF(A2)', explanation: '由常閉接點 96 出線開始串接共同回線 16。' },
  { id: 'q1-16b', stage: 3, stageName: '階段三：控制電源與共同線', netCode: '16', from: 'MCF:A2', to: 'MCR:A2', kind: 'control', title: '線 16：MCF(A2) → MCR(A2)', explanation: '串接 MCR 線圈 A2。' },
  { id: 'q1-16c', stage: 3, stageName: '階段三：控制電源與共同線', netCode: '16', from: 'MCR:A2', to: 'X1:10', kind: 'control', title: '線 16：MCR(A2) → X1(10)', explanation: '串接 X1 線圈腳 10。' },
  { id: 'q1-16d', stage: 3, stageName: '階段三：控制電源與共同線', netCode: '16', from: 'X1:10', to: 'X2:10', kind: 'control', title: '線 16：X1(10) → X2(10)', explanation: '串接 X2 線圈腳 10。' },
  { id: 'q1-16e', stage: 3, stageName: '階段三：控制電源與共同線', netCode: '16', from: 'X2:10', to: 'X3:10', kind: 'control', title: '線 16：X2(10) → X3(10)', explanation: '串接 X3 線圈腳 10。' },
  { id: 'q1-16f', stage: 3, stageName: '階段三：控制電源與共同線', netCode: '16', from: 'X3:10', to: 'TB:fL', kind: 'control', title: '線 16：X3(10) → TB(f左)', explanation: '共同回線經 TB(f) 送往箱門 PL1、PL2。' },
  { id: 'q1-16g', stage: 3, stageName: '階段三：控制電源與共同線', netCode: '16', from: 'TB:fR', to: 'PL1:2', kind: 'control', title: '線 16：TB(f右) → PL1(下)', explanation: '接至正轉紅燈 PL1 下端。' },
  { id: 'q1-16h', stage: 3, stageName: '階段三：控制電源與共同線', netCode: '16', from: 'PL1:2', to: 'PL2:2', kind: 'control', title: '線 16：PL1(下) → PL2(下)', explanation: '並接反轉黃燈 PL2 下端。' },
  { id: 'q1-4a', stage: 4, stageName: '階段四：電驛邏輯與互鎖', netCode: '4', from: 'EMS:b2', to: 'PB1:1', kind: 'control', title: '線 4：EMS(b下) → PB1(b上)', explanation: '急停常閉出線接至 PB1 上端。' },
  { id: 'q1-4b', stage: 4, stageName: '階段四：電驛邏輯與互鎖', netCode: '4', from: 'PB1:1', to: 'TB:bR', kind: 'control', title: '線 4：PB1(b上) → TB(b右)', explanation: '線 4 經 TB(b) 返回器具板。' },
  { id: 'q1-4c', stage: 4, stageName: '階段四：電驛邏輯與互鎖', netCode: '4', from: 'TB:bL', to: 'X2:1', kind: 'control', title: '線 4：TB(b左) → X2(1 共點)', explanation: '善用 X2 第 1 組共用腳 1，同時分出 4(b) 往線 5 與 3(a) 往線 14。', tip: 'X2 有 4 個接點但只有 3 組 C 接點，必須共點！' },
  { id: 'q1-4d', stage: 4, stageName: '階段四：電驛邏輯與互鎖', netCode: '4', from: 'X2:1', to: 'MCR:21', kind: 'control', title: '線 4：X2(1) → MCR(21 互鎖)', explanation: '進入反轉接觸器常閉互鎖接點 MCR(21)。' },
  { id: 'q1-5a', stage: 4, stageName: '階段四：電驛邏輯與互鎖', netCode: '5', from: 'X2:4', to: 'X1:1', kind: 'control', title: '線 5：X2(4 NC) → X1(1 COM)', explanation: '由 X2 常閉腳 4 接至 X1 第 1 組共用點。' },
  { id: 'q1-5b', stage: 4, stageName: '階段四：電驛邏輯與互鎖', netCode: '5', from: 'X1:1', to: 'X3:6', kind: 'control', title: '線 5：X1(1) → X3(6 COM)', explanation: '並接至 X3 第 2 組共用點 6。' },
  { id: 'q1-6a', stage: 4, stageName: '階段四：電驛邏輯與互鎖', netCode: '6', from: 'X1:3', to: 'X3:7', kind: 'control', title: '線 6：X1(3 NO) → X3(7 NO)', explanation: '匯合 X1 與 X3 並聯常開接點出線。' },
  { id: 'q1-6b', stage: 4, stageName: '階段四：電驛邏輯與互鎖', netCode: '6', from: 'X1:3', to: 'X1:2', kind: 'control', title: '線 6：X1(3) → X1(2 線圈)', explanation: '接至 X1 線圈腳 2 完成自保持。' },
  { id: 'q1-7a', stage: 4, stageName: '階段四：電驛邏輯與互鎖', netCode: '7', from: 'PB1:2', to: 'TB:cR', kind: 'control', title: '線 7：PB1(b下) → TB(c右)', explanation: 'PB1 出線經 TB(c) 返回器具板。' },
  { id: 'q1-7b', stage: 4, stageName: '階段四：電驛邏輯與互鎖', netCode: '7', from: 'TB:cL', to: 'X3:1', kind: 'control', title: '線 7：TB(c左) → X3(1 共點)', explanation: '善用 X3 第 1 組共用腳 1，分出 4(b) 往線 8 與 3(a) 往線 10。', tip: 'X3 同樣須利用 1 號共用點分出 b 與 a 接點。' },
  { id: 'q1-7c', stage: 4, stageName: '階段四：電驛邏輯與互鎖', netCode: '7', from: 'X3:1', to: 'X1:11', kind: 'control', title: '線 7：X3(1) → X1(11 COM)', explanation: '分接至 X1 第 3 組共用點 11。' },
  { id: 'q1-8a', stage: 4, stageName: '階段四：電驛邏輯與互鎖', netCode: '8', from: 'X3:4', to: 'X1:6', kind: 'control', title: '線 8：X3(4 NC) → X1(6 COM)', explanation: 'X3 常閉腳 4 接至 X1 第 2 組共用點 6。' },
  { id: 'q1-8b', stage: 4, stageName: '階段四：電驛邏輯與互鎖', netCode: '8', from: 'X1:6', to: 'X2:6', kind: 'control', title: '線 8：X1(6) → X2(6 COM)', explanation: '並接至 X2 第 2 組共用點 6。' },
  { id: 'q1-9a', stage: 4, stageName: '階段四：電驛邏輯與互鎖', netCode: '9', from: 'X1:7', to: 'X2:7', kind: 'control', title: '線 9：X1(7 NO) → X2(7 NO)', explanation: '匯合 X1 與 X2 並聯常開接點出線。' },
  { id: 'q1-9b', stage: 4, stageName: '階段四：電驛邏輯與互鎖', netCode: '9', from: 'X2:7', to: 'X2:2', kind: 'control', title: '線 9：X2(7) → X2(2 線圈)', explanation: '接至 X2 線圈腳 2。' },
  { id: 'q1-10a', stage: 4, stageName: '階段四：電驛邏輯與互鎖', netCode: '10', from: 'X1:8', to: 'X3:3', kind: 'control', title: '線 10：X1(8 NC) → X3(3 NO)', explanation: '匯合 X1 常閉腳 8 與 X3 自保持腳 3。' },
  { id: 'q1-10b', stage: 4, stageName: '階段四：電驛邏輯與互鎖', netCode: '10', from: 'X3:3', to: 'X2:11', kind: 'control', title: '線 10：X3(3) → X2(11 COM)', explanation: '進入 X2 第 3 組共用點 11。' },
  { id: 'q1-11', stage: 4, stageName: '階段四：電驛邏輯與互鎖', netCode: '11', from: 'X2:8', to: 'X3:2', kind: 'control', title: '線 11：X2(8 NC) → X3(2 線圈)', explanation: 'X2 常閉腳 8 接至 X3 線圈腳 2。' },
  { id: 'q1-12', stage: 4, stageName: '階段四：電驛邏輯與互鎖', netCode: '12', from: 'MCR:22', to: 'X3:11', kind: 'control', title: '線 12：MCR(22 NC) → X3(11 COM)', explanation: 'MCR 互鎖出線接至 X3 第 3 組共用點。' },
  { id: 'q1-13a', stage: 4, stageName: '階段四：電驛邏輯與互鎖', netCode: '13', from: 'X3:9', to: 'MCF:A1', kind: 'control', title: '線 13：X3(9 NO) → MCF(A1)', explanation: '驅動正轉接觸器 MCF 線圈。' },
  { id: 'q1-13b', stage: 4, stageName: '階段四：電驛邏輯與互鎖', netCode: '13', from: 'X3:9', to: 'TB:dL', kind: 'control', title: '線 13：X3(9) → TB(d左)', explanation: '正轉燈信號經 TB(d) 送往箱門。' },
  { id: 'q1-13c', stage: 4, stageName: '階段四：電驛邏輯與互鎖', netCode: '13', from: 'TB:dR', to: 'PL1:1', kind: 'control', title: '線 13：TB(d右) → PL1(上)', explanation: '點亮正轉紅燈 PL1。' },
  { id: 'q1-14', stage: 4, stageName: '階段四：電驛邏輯與互鎖', netCode: '14', from: 'X2:3', to: 'MCF:21', kind: 'control', title: '線 14：X2(3 NO) → MCF(21 互鎖)', explanation: '進入 MCF 常閉互鎖接點 21。' },
  { id: 'q1-15a', stage: 4, stageName: '階段四：電驛邏輯與互鎖', netCode: '15', from: 'MCF:22', to: 'MCR:A1', kind: 'control', title: '線 15：MCF(22 NC) → MCR(A1)', explanation: '驅動反轉接觸器 MCR 線圈。' },
  { id: 'q1-15b', stage: 4, stageName: '階段四：電驛邏輯與互鎖', netCode: '15', from: 'MCF:22', to: 'TB:eL', kind: 'control', title: '線 15：MCF(22) → TB(e左)', explanation: '反轉燈信號經 TB(e) 送往箱門。' },
  { id: 'q1-15c', stage: 4, stageName: '階段四：電驛邏輯與互鎖', netCode: '15', from: 'TB:eR', to: 'PL2:1', kind: 'control', title: '線 15：TB(e右) → PL2(上)', explanation: '點亮反轉黃燈 PL2，完成全盤接線！' },
];

export const Q1_SPEC: QuestionSpec = {
  id: 'q1',
  numberLabel: '第一題',
  code: '01300-104301B',
  title: '單相感應電動機正反轉控制',
  shortTitle: '單相正反轉',
  powerSpec: '1Ø 2W AC110V 60Hz',
  accentHex: '#0284C7',
  schematicImg: publicAsset('assets/q1_schematic.png'),
  layoutImg: publicAsset('assets/q1_layout.png'),
  tbSplitX: 872,
  powerSources: { mode: '1p', L: 'TB1:L', N: 'TB1:N' },
  peTerminals: ['PE:1', 'PE:2', 'PE:3', 'PE:4'],
  requiredGroundTargets: [
    { terminal: 'TB2:PE', label: '線 J：PE 銅板 → TB2:PE (馬達外殼)' },
    { terminal: 'GND:1', label: '線 K：PE 銅板 → 器具板箱體接地 ⏚' },
  ],
  devices: q1Devices,
  terminals: q1Terminals,
  guidedSteps: arrangeTeachingOrder(q1Steps),
  standardWires: stepsToStandardWires(q1Steps),
  wireCodeRef: [
    { code: 'A / B', section: '主電路', description: 'TB1 (L / N) → NFB 電源進線' },
    { code: 'C / D', section: '主電路', description: 'NFB 負載側 → TH-RY 主電熱元件' },
    { code: 'E / F', section: '主電路', description: 'TH-RY 出線 → TB2:R1 及 MCF / MCR 上端' },
    { code: 'G / H / I', section: '主電路', description: 'MCF/MCR 下端 → TB2 (R2 / S1 / S2) 正反換相' },
    { code: 'J / K', section: '接地', description: 'PE 銅板 → TB2:PE 與箱體接地 ⏚' },
    { code: '1 / 18', section: '控制電路', description: 'NFB 負載側 → 控制保險絲 F1、F2' },
    { code: '2 / 3', section: '控制電路', description: 'F1 → TB → EMS(a/b)；EMS(a) → PL3 急停紅燈' },
    { code: '4 ~ 15', section: '控制電路', description: 'PB1(b) 與 X1/X2/X3 單按鈕循環邏輯 + MCF/MCR 互鎖' },
    { code: '16 / 17', section: '控制電路', description: 'F2 → 線 17 (PL3/95)；96 → 線 16 全盤共同回線' },
  ],
  examTips: [
    { title: 'X2 與 X3 善用 1 號共用腳', body: 'X2 (線4分出5與14) 與 X3 (線7分出8與10) 各需 4 接點，必須使用 MK3P 第 1 組共用腳 1。' },
    { title: 'PL3 急停燈回線接於 95 之前（線 17）', body: '過載跳脫切斷 95-96 時，按下急停 PL3 仍可正常亮燈。' },
    { title: 'PB1 為常閉 b 接點，送電即正轉', body: '送電自動正轉 (PL1 亮) → 按住 PB1 停止 → 放開切換反轉 (PL2 亮)。' },
    { title: '跨箱門 7 條線須全數經由 TB (a~g)', body: '線 2、4、7、13、15、16、17 剛好對應 TB 的 a~g 7 排端子；保險絲 F1、F2 採下進上出接法。' },
  ],
  coilDefs: [
    { id: 'X1', t1: 'X1:2', t2: 'X1:10' },
    { id: 'X2', t1: 'X2:2', t2: 'X2:10' },
    { id: 'X3', t1: 'X3:2', t2: 'X3:10' },
    { id: 'MCF', t1: 'MCF:A1', t2: 'MCF:A2' },
    { id: 'MCR', t1: 'MCR:A1', t2: 'MCR:A2' },
  ],
  lamps: [
    { id: 'PL1', label: 'PL1 正轉', role: '紅燈', color: 'red', t1: 'PL1:1', t2: 'PL1:2' },
    { id: 'PL2', label: 'PL2 反轉', role: '黃燈', color: 'amber', t1: 'PL2:1', t2: 'PL2:2' },
    { id: 'PL3', label: 'PL3 急停', role: '紅燈', color: 'red', t1: 'PL3:1', t2: 'PL3:2' },
  ],
  motors: [
    { id: 'M1', name: '單相感應電動機', subtitle: '附機械式煞車 (R1/R2/S1/S2)', mode: 'single-phase-rev', terminals: ['TB2:R1', 'TB2:R2', 'TB2:S1', 'TB2:S2'] },
  ],
  auxLoads: [],
  controls: [
    { id: 'nfbOn', label: 'NFB 總電源', sublabel: '2P AC110V', kind: 'toggle', tone: 'emerald' },
    { id: 'pb1Pressed', label: 'PB1 正反轉切換', sublabel: '按住並放開切換', kind: 'momentary', tone: 'sky' },
    { id: 'emsPressed', label: 'EMS 緊急停止', sublabel: '鎖定切斷 / 點亮 PL3', kind: 'toggle', tone: 'red' },
    { id: 'thryTripped', label: 'TH-RY 過載模擬', sublabel: '切斷 95-96', kind: 'toggle', tone: 'amber' },
  ],
  defaultInputs: { nfbOn: false, pb1Pressed: false, emsPressed: false, thryTripped: false },
  mainPowerBreakerKey: 'nfbOn',
  tbRows: ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
  addInternalEdges(add, inputs, coils, options) {
    for (const row of ['a', 'b', 'c', 'd', 'e', 'f', 'g']) add(`TB:${row}L`, `TB:${row}R`);
    if (inputs.nfbOn) {
      add('NFB:L1', 'NFB:L2');
      add('NFB:N1', 'NFB:N2');
    }
    add('THRY:1', 'THRY:2');
    add('THRY:3', 'THRY:4');
    add('THRY:5', 'THRY:6');
    if (!inputs.thryTripped) add('THRY:95', 'THRY:96');
    else add('THRY:95', 'THRY:98');

    if (!options?.ignoreFuses) {
      add('F1:1', 'F1:2');
      add('F2:1', 'F2:2');
    }
    if (inputs.emsPressed) add('EMS:a1', 'EMS:a2');
    else add('EMS:b1', 'EMS:b2');

    if (!inputs.pb1Pressed) add('PB1:1', 'PB1:2');

    for (const r of ['X1', 'X2', 'X3']) {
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
    for (const mc of ['MCF', 'MCR']) {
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
  customDiagnose(wires) {
    const errs = [];
    const thry98 = wires.filter((w) => w.from === 'THRY:98' || w.to === 'THRY:98');
    if (thry98.length > 0) {
      errs.push({
        id: 'q1-thry-98',
        severity: 'error' as const,
        title: 'TH-RY 誤接 98 常開接點',
        detail: '第一題共同回線 16 須接於常閉 96，切勿誤接 98。',
        wireIds: thry98.map((w) => w.id),
        terminalIds: ['THRY:98', 'THRY:96'],
      });
    }
    const mcNo = wires.filter((w) =>
      ['MCF:13', 'MCF:14', 'MCR:13', 'MCR:14'].includes(w.from) ||
      ['MCF:13', 'MCF:14', 'MCR:13', 'MCR:14'].includes(w.to)
    );
    if (mcNo.length > 0) {
      errs.push({
        id: 'q1-mc-no',
        severity: 'error' as const,
        title: 'MCF/MCR 互鎖誤接 13-14 常開接點',
        detail: '正反轉電氣互鎖須串接對方之常閉 b 接點 21-22。',
        wireIds: mcNo.map((w) => w.id),
        terminalIds: ['MCF:21', 'MCF:22', 'MCR:21', 'MCR:22'],
      });
    }
    const fuseTopIn = wires.filter(
      (w) =>
        (w.from === 'NFB:L2' && w.to === 'F1:1') ||
        (w.from === 'F1:1' && w.to === 'NFB:L2') ||
        (w.from === 'NFB:N2' && w.to === 'F2:1') ||
        (w.from === 'F2:1' && w.to === 'NFB:N2')
    );
    if (fuseTopIn.length > 0) {
      errs.push({
        id: 'q1-fuse-dir',
        severity: 'warning' as const,
        title: '保險絲 F1/F2 建議採「下進上出」接法',
        detail: '第一題控制電源線 1、18 請由保險絲下端（F1:2、F2:2）接入，再由上端（F1:1、F2:1）出線。',
        wireIds: fuseTopIn.map((w) => w.id),
        terminalIds: ['F1:2', 'F1:1', 'F2:2', 'F2:1'],
      });
    }
    return errs;
  },
  runTests(wires, sim) {
    const s1 = sim(wires, { nfbOn: true, pb1Pressed: false, emsPressed: false, thryTripped: false });
    const t1 = !s1.shortCircuit && s1.coils.MCF && !s1.coils.MCR && s1.lamps.PL1 && s1.motors.M1 === 'forward';
    const s2 = sim(wires, { nfbOn: true, pb1Pressed: true, emsPressed: false, thryTripped: false }, s1.coils);
    const t2 = !s2.shortCircuit && !s2.coils.MCF && !s2.coils.MCR && s2.motors.M1 === 'stopped' && s2.coils.X1;
    const s3 = sim(wires, { nfbOn: true, pb1Pressed: false, emsPressed: false, thryTripped: false }, s2.coils);
    const t3 = !s3.shortCircuit && !s3.coils.MCF && s3.coils.MCR && s3.lamps.PL2 && s3.motors.M1 === 'reverse';
    const s4a = sim(wires, { nfbOn: true, pb1Pressed: true, emsPressed: false, thryTripped: false }, s3.coils);
    const s4b = sim(wires, { nfbOn: true, pb1Pressed: false, emsPressed: false, thryTripped: false }, s4a.coils);
    const t4 = !s4b.shortCircuit && s4a.motors.M1 === 'stopped' && s4b.coils.MCF && s4b.motors.M1 === 'forward';
    const s5 = sim(wires, { nfbOn: true, pb1Pressed: false, emsPressed: true, thryTripped: false }, s4b.coils);
    const t5 = !s5.shortCircuit && s5.motors.M1 === 'stopped' && s5.lamps.PL3;
    const s6a = sim(wires, { nfbOn: true, pb1Pressed: false, emsPressed: false, thryTripped: true }, s1.coils);
    const s6b = sim(wires, { nfbOn: true, pb1Pressed: false, emsPressed: true, thryTripped: true }, s6a.coils);
    const t6 = !s6a.shortCircuit && s6a.motors.M1 === 'stopped' && !s6a.coils.MCF && s6b.lamps.PL3;

    return [
      { id: 'q1-t1', step: 1, name: '送電自動正轉起動', expected: 'MCF 吸磁、PL1 亮、馬達正轉', actual: `馬達:${motorRunLabel(s1.motors.M1)} / PL1:${s1.lamps.PL1 ? '亮' : '滅'}`, passed: t1, points: t1 ? 4 : 0, maxPoints: 4 },
      { id: 'q1-t2', step: 2, name: '按住 PB1 馬達停止', expected: '馬達停止、X1 保持自鎖', actual: `馬達:${motorRunLabel(s2.motors.M1)} / X1:${s2.coils.X1 ? '保持' : '斷'}`, passed: t2, points: t2 ? 3 : 0, maxPoints: 3 },
      { id: 'q1-t3', step: 3, name: '放開 PB1 切換反轉', expected: 'MCR 吸磁、PL2 黃燈亮、馬達反轉', actual: `馬達:${motorRunLabel(s3.motors.M1)} / PL2:${s3.lamps.PL2 ? '亮' : '滅'}`, passed: t3, points: t3 ? 4 : 0, maxPoints: 4 },
      { id: 'q1-t4', step: 4, name: '再按放 PB1 循環回正轉', expected: '回到正轉運轉 (MCF、PL1 亮)', actual: `放開後:${motorRunLabel(s4b.motors.M1)}`, passed: t4, points: t4 ? 3 : 0, maxPoints: 3 },
      { id: 'q1-t5', step: 5, name: '按下 EMS 緊急停止', expected: '全盤停止、PL3 急停紅燈亮', actual: `馬達:${motorRunLabel(s5.motors.M1)} / PL3:${s5.lamps.PL3 ? '亮' : '滅'}`, passed: t5, points: t5 ? 3 : 0, maxPoints: 3 },
      { id: 'q1-t6', step: 6, name: 'TH-RY 過載跳脫保護', expected: '切斷運轉且按急停 PL3 仍亮', actual: `馬達:${motorRunLabel(s6a.motors.M1)} / 急停PL3:${s6b.lamps.PL3 ? '亮' : '滅'}`, passed: t6, points: t6 ? 3 : 0, maxPoints: 3 },
    ];
  },
  gradeCustom(wires, _sim, evalSnap, tests) {
    const fwd = evalSnap(wires, { nfbOn: true, pb1Pressed: false, emsPressed: false, thryTripped: false }, { MCF: true });
    const rev = evalSnap(wires, { nfbOn: true, pb1Pressed: false, emsPressed: false, thryTripped: false }, { MCR: true });
    const off = evalSnap(wires, { nfbOn: true, pb1Pressed: false, emsPressed: false, thryTripped: false }, {});
    const mainFwdOk = !fwd.shortCircuit && fwd.motors.M1 === 'forward';
    const mainRevOk = !rev.shortCircuit && rev.motors.M1 === 'reverse';
    const mainStopOk = !off.shortCircuit && off.motors.M1 === 'stopped' && (mainFwdOk || mainRevOk);
    const thryMainOk = wires.some((w) => ['THRY:1', 'THRY:3', 'THRY:5'].includes(w.from) || ['THRY:1', 'THRY:3', 'THRY:5'].includes(w.to));
    const mainScore = (thryMainOk ? 5 : 0) + (mainStopOk ? 4 : 0) + (mainFwdOk ? 8 : 0) + (mainRevOk ? 8 : 0);

    const noFuse = evalSnap(wires, { nfbOn: true, pb1Pressed: false, emsPressed: false, thryTripped: false }, {}, { ignoreFuses: true });
    const withFuse = evalSnap(wires, { nfbOn: true, pb1Pressed: false, emsPressed: false, thryTripped: false }, {});
    const fuseOk = !noFuse.liveNodes.has('EMS:b1') && withFuse.liveNodes.has('EMS:b1');
    const emsOk = tests[4].passed;
    const thryOk = tests[5].passed && !wires.some((w) => w.from === 'THRY:98' || w.to === 'THRY:98');
    const interlockMcr = evalSnap(wires, { nfbOn: true, pb1Pressed: false, emsPressed: false, thryTripped: false }, { X2: true, MCF: true });
    const interlockMcf = evalSnap(wires, { nfbOn: true, pb1Pressed: false, emsPressed: false, thryTripped: false }, { X3: true, MCR: true });
    const interlockOk = !interlockMcr.nextCoils.MCR && !interlockMcf.nextCoils.MCF && wires.some((w) => w.from === 'MCF:21' || w.to === 'MCF:21');
    const cycleOk = tests[0].passed && tests[1].passed && tests[2].passed && tests[3].passed;
    const ctrlScore = (fuseOk ? 6 : 0) + (emsOk ? 7 : 0) + (thryOk ? 7 : 0) + (interlockOk ? 7 : 0) + (cycleOk ? 8 : tests[0].passed ? 4 : 0);

    return {
      mainScore,
      mainSummary: mainFwdOk && mainRevOk ? '單相正反轉主電路換相正確' : '請檢查 MCF / MCR 與 TB2 換相接線',
      mainChecks: [
        { label: '經 TH-RY 主電熱元件串接過載保護', passed: thryMainOk },
        { label: 'MCF 吸磁時馬達正轉（R1/R2 與 S1/S2 同相）', passed: mainFwdOk },
        { label: 'MCR 吸磁時馬達反轉（啟動繞組反相）', passed: mainRevOk },
        { label: '未吸磁時馬達安全斷電停止', passed: mainStopOk },
      ],
      ctrlScore,
      ctrlSummary: cycleOk && interlockOk ? '單按鈕循環邏輯與互鎖保護完全正確' : '控制迴路部分接點尚未正確導通',
      ctrlChecks: [
        { label: '保險絲 F1、F2 保護控制電源', passed: fuseOk },
        { label: 'EMS 緊急停止與 PL3 紅燈動作正常', passed: emsOk },
        { label: 'TH-RY 95-96 過載保護切斷正確', passed: thryOk },
        { label: 'MCF / MCR 21-22 雙向電氣互鎖', passed: interlockOk },
        { label: 'X1 / X2 / X3 單按鈕正反轉循環控制', passed: cycleOk },
      ],
    };
  },
};
