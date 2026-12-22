import {
  GuidedStep,
  QuestionSpec,
  make3PoleContactorTerminals,
  makeExamContactorTerminals,
  make8PinRelayTerminals,
  makeTbBridgeTerminals,
  motorRunLabel,
  arrangeTeachingOrder,
  publicAsset,
  stepsToStandardWires,
} from './questionTypes';

/* ============================================================================
 * 第五題：二台抽水機交替運轉控制 (01300-104305B)
 * ========================================================================== */
const q5Steps: GuidedStep[] = [
  { id: 'q5-p', stage: 1, stageName: '階段一：接地系統', netCode: 'P', from: 'PE:1', to: 'GND:1', kind: 'ground', title: '線 P：PE 銅板 → 箱體接地', explanation: '連接器具板金屬接地端子 ⏚。' },
  { id: 'q5-q', stage: 1, stageName: '階段一：接地系統', netCode: 'Q', from: 'PE:2', to: 'TB2:PE', kind: 'ground', title: '線 Q：PE 銅板 → TB2(PE)', explanation: '連接二號抽水機接地端子。' },
  { id: 'q5-r', stage: 1, stageName: '階段一：接地系統', netCode: 'R', from: 'PE:3', to: 'TB1:PE', kind: 'ground', title: '線 R：PE 銅板 → TB1(PE)', explanation: '連接一號抽水機接地端子。' },
  // Main 3-phase
  { id: 'q5-a1', stage: 2, stageName: '階段二：二台抽水機主電路', netCode: 'A', from: 'MCCB:T1', to: 'MC1:L1', kind: 'main-l', title: '線 A-1：MCCB(R下) → MC1(L1)', explanation: 'R 相進入一號抽水機接觸器 MC1。' },
  { id: 'q5-a2', stage: 2, stageName: '階段二：二台抽水機主電路', netCode: 'A', from: 'MC1:L1', to: 'MC2:L1', kind: 'main-l', title: '線 A-2：MC1(L1) → MC2(L1)', explanation: 'R 相跨接至二號抽水機接觸器 MC2。' },
  { id: 'q5-b1', stage: 2, stageName: '階段二：二台抽水機主電路', netCode: 'B', from: 'MCCB:T2', to: 'MC1:L2', kind: 'main-n', title: '線 B-1：MCCB(S下) → MC1(L2)', explanation: 'S 相進入 MC1。' },
  { id: 'q5-b2', stage: 2, stageName: '階段二：二台抽水機主電路', netCode: 'B', from: 'MC1:L2', to: 'MC2:L2', kind: 'main-n', title: '線 B-2：MC1(L2) → MC2(L2)', explanation: 'S 相跨接至 MC2。' },
  { id: 'q5-c1', stage: 2, stageName: '階段二：二台抽水機主電路', netCode: 'C', from: 'MCCB:T3', to: 'MC1:L3', kind: 'main-load', title: '線 C-1：MCCB(T下) → MC1(L3)', explanation: 'T 相進入 MC1。' },
  { id: 'q5-c2', stage: 2, stageName: '階段二：二台抽水機主電路', netCode: 'C', from: 'MC1:L3', to: 'MC2:L3', kind: 'main-load', title: '線 C-2：MC1(L3) → MC2(L3)', explanation: 'T 相跨接至 MC2。' },
  { id: 'q5-d', stage: 2, stageName: '階段二：二台抽水機主電路', netCode: 'D', from: 'MC1:T1', to: 'THRY1:1', kind: 'main-l', title: '線 D：MC1(T1) → TH-RY1(1)', explanation: '一號抽水機進入過載電驛 TH-RY1。' },
  { id: 'q5-e', stage: 2, stageName: '階段二：二台抽水機主電路', netCode: 'E', from: 'MC1:T2', to: 'THRY1:3', kind: 'main-n', title: '線 E：MC1(T2) → TH-RY1(3)', explanation: '進入 TH-RY1 第 2 極。' },
  { id: 'q5-f', stage: 2, stageName: '階段二：二台抽水機主電路', netCode: 'F', from: 'MC1:T3', to: 'THRY1:5', kind: 'main-load', title: '線 F：MC1(T3) → TH-RY1(5)', explanation: '進入 TH-RY1 第 3 極。' },
  { id: 'q5-g', stage: 2, stageName: '階段二：二台抽水機主電路', netCode: 'G', from: 'THRY1:2', to: 'TB1:U1', kind: 'main-l', title: '線 G：TH-RY1(2) → TB1(U1)', explanation: '接至一號抽水機 U1。' },
  { id: 'q5-h', stage: 2, stageName: '階段二：二台抽水機主電路', netCode: 'H', from: 'THRY1:4', to: 'TB1:V1', kind: 'main-n', title: '線 H：TH-RY1(4) → TB1(V1)', explanation: '接至 V1。' },
  { id: 'q5-i', stage: 2, stageName: '階段二：二台抽水機主電路', netCode: 'I', from: 'THRY1:6', to: 'TB1:W1', kind: 'main-load', title: '線 I：TH-RY1(6) → TB1(W1)', explanation: '接至 W1。' },
  { id: 'q5-j', stage: 2, stageName: '階段二：二台抽水機主電路', netCode: 'J', from: 'MC2:T1', to: 'THRY2:1', kind: 'main-l', title: '線 J：MC2(T1) → TH-RY2(1)', explanation: '二號抽水機進入過載電驛 TH-RY2。' },
  { id: 'q5-k', stage: 2, stageName: '階段二：二台抽水機主電路', netCode: 'K', from: 'MC2:T2', to: 'THRY2:3', kind: 'main-n', title: '線 K：MC2(T2) → TH-RY2(3)', explanation: '進入 TH-RY2 第 2 極。' },
  { id: 'q5-l', stage: 2, stageName: '階段二：二台抽水機主電路', netCode: 'L', from: 'MC2:T3', to: 'THRY2:5', kind: 'main-load', title: '線 L：MC2(T3) → TH-RY2(5)', explanation: '進入 TH-RY2 第 3 極。' },
  { id: 'q5-m', stage: 2, stageName: '階段二：二台抽水機主電路', netCode: 'M', from: 'THRY2:2', to: 'TB2:U2', kind: 'main-l', title: '線 M：TH-RY2(2) → TB2(U2)', explanation: '接至二號抽水機 U2。' },
  { id: 'q5-n', stage: 2, stageName: '階段二：二台抽水機主電路', netCode: 'N', from: 'THRY2:4', to: 'TB2:V2', kind: 'main-n', title: '線 N：TH-RY2(4) → TB2(V2)', explanation: '接至 V2。' },
  { id: 'q5-o', stage: 2, stageName: '階段二：二台抽水機主電路', netCode: 'O', from: 'THRY2:6', to: 'TB2:W2', kind: 'main-load', title: '線 O：TH-RY2(6) → TB2(W2)', explanation: '接至 W2。' },
  // Control power & common rails
  { id: 'q5-1', stage: 3, stageName: '階段三：液面電驛、電源燈與警報', netCode: '1', from: 'MCCB:T1', to: 'F1:1', kind: 'control', title: '線 1：MCCB(R下) → F1(上)', explanation: 'R 相控制電源進入 F1。' },
  { id: 'q5-15', stage: 3, stageName: '階段三：液面電驛、電源燈與警報', netCode: '15', from: 'MCCB:T3', to: 'F2:1', kind: 'control', title: '線 15：MCCB(T下) → F2(上)', explanation: 'T 相控制電源進入 F2。' },
  { id: 'q5-2a', stage: 3, stageName: '階段三：液面電驛、電源燈與警報', netCode: '2', from: 'F1:2', to: 'FS:S0', kind: 'control', title: '線 2：F1(下) → 61F-G(S0)', explanation: '供給無浮球液面電驛 61F-G 電源端 S0。' },
  { id: 'q5-2b', stage: 3, stageName: '階段三：液面電驛、電源燈與警報', netCode: '2', from: 'FS:S0', to: 'FS:Tc', kind: 'control', title: '線 2：61F-G(S0) → 61F-G(Tc)', explanation: '並接液面電驛輸出接點共用端 Tc。' },
  { id: 'q5-2c', stage: 3, stageName: '階段三：液面電驛、電源燈與警報', netCode: '2', from: 'FS:Tc', to: 'TB3:aL', kind: 'control', title: '線 2：61F-G(Tc) → TB3(a左)', explanation: '線 2 經 TB3(a) 送往箱門 WL 電源燈與 BZ 蜂鳴器。' },
  { id: 'q5-2d', stage: 3, stageName: '階段三：液面電驛、電源燈與警報', netCode: '2', from: 'TB3:aR', to: 'WL:1', kind: 'control', title: '線 2：TB3(a右) → WL(上)', explanation: '接入電源白燈 WL。' },
  { id: 'q5-2e', stage: 3, stageName: '階段三：液面電驛、電源燈與警報', netCode: '2', from: 'WL:1', to: 'BZ:1', kind: 'control', title: '線 2：WL(上) → BZ(上)', explanation: '並接過載警報蜂鳴器 BZ。' },
  { id: 'q5-14a', stage: 3, stageName: '階段三：液面電驛、電源燈與警報', netCode: '14', from: 'F2:2', to: 'FS:S2', kind: 'control', title: '線 14：F2(下) → 61F-G(S2)', explanation: '控制回線 14 接入 61F-G 電源端 S2。' },
  { id: 'q5-14b', stage: 3, stageName: '階段三：液面電驛、電源燈與警報', netCode: '14', from: 'FS:S2', to: 'MR:7', kind: 'control', title: '線 14：61F-G(S2) → MR(7 線圈)', explanation: '串接交替電驛 MR 線圈腳 7。' },
  { id: 'q5-14c', stage: 3, stageName: '階段三：液面電驛、電源燈與警報', netCode: '14', from: 'MR:7', to: 'THRY1:96', kind: 'control', title: '線 14：MR(7) → TH-RY1(96)', explanation: '串接一號抽水機過載常閉 96。' },
  { id: 'q5-14d', stage: 3, stageName: '階段三：液面電驛、電源燈與警報', netCode: '14', from: 'THRY1:96', to: 'THRY1:98', kind: 'control', title: '線 14：TH-RY1(96) → TH-RY1(98)', explanation: '並接過載常開 98 警報共同端。' },
  { id: 'q5-14e', stage: 3, stageName: '階段三：液面電驛、電源燈與警報', netCode: '14', from: 'THRY1:98', to: 'THRY2:96', kind: 'control', title: '線 14：TH-RY1(98) → TH-RY2(96)', explanation: '串接二號抽水機過載常閉 96。' },
  { id: 'q5-14f', stage: 3, stageName: '階段三：液面電驛、電源燈與警報', netCode: '14', from: 'THRY2:96', to: 'THRY2:98', kind: 'control', title: '線 14：TH-RY2(96) → TH-RY2(98)', explanation: '並接 TH-RY2 過載常開 98。' },
  { id: 'q5-14g', stage: 3, stageName: '階段三：液面電驛、電源燈與警報', netCode: '14', from: 'THRY2:98', to: 'TB3:kL', kind: 'control', title: '線 14：TH-RY2(98) → TB3(k左)', explanation: '共同回線經 TB3(k) 接至箱門 WL。' },
  { id: 'q5-14h', stage: 3, stageName: '階段三：液面電驛、電源燈與警報', netCode: '14', from: 'TB3:kR', to: 'WL:2', kind: 'control', title: '線 14：TB3(k右) → WL(下)', explanation: '完成電源白燈 WL 迴路。' },
  { id: 'q5-4a', stage: 3, stageName: '階段三：液面電驛、電源燈與警報', netCode: '4', from: 'BZ:2', to: 'TB3:bR', kind: 'control', title: '線 4：BZ(下) → TB3(b右)', explanation: '蜂鳴器出線經 TB3(b) 接往過載常開 97。' },
  { id: 'q5-4b', stage: 3, stageName: '階段三：液面電驛、電源燈與警報', netCode: '4', from: 'TB3:bL', to: 'THRY1:97', kind: 'control', title: '線 4：TB3(b左) → TH-RY1(97 NO)', explanation: '一號過載時 97-98 閉合鳴叫蜂鳴器。' },
  { id: 'q5-4c', stage: 3, stageName: '階段三：液面電驛、電源燈與警報', netCode: '4', from: 'THRY1:97', to: 'THRY2:97', kind: 'control', title: '線 4：TH-RY1(97) → TH-RY2(97 NO)', explanation: '並聯二號過載 97，任一過載均觸發 BZ 警報。' },
  // Stage 4: Alternation & Manual/Auto Selectors
  { id: 'q5-3', stage: 4, stageName: '階段四：自動交替與手動切換邏輯', netCode: '3', from: 'FS:Tb', to: 'MR:2', kind: 'control', title: '線 3：61F-G(Tb NO) → MR(2 線圈)', explanation: '高水位時液面電驛閉合，激磁交替電驛 MR 切換機組。' },
  { id: 'q5-5a', stage: 4, stageName: '階段四：自動交替與手動切換邏輯', netCode: '5', from: 'MR:2', to: 'TB3:cL', kind: 'control', title: '線 5：MR(2) → TB3(c左)', explanation: '高水位運轉信號線 5 經 TB3(c) 送往箱門 COS1。' },
  { id: 'q5-5b', stage: 4, stageName: '階段四：自動交替與手動切換邏輯', netCode: '5', from: 'TB3:cR', to: 'COS1:a1', kind: 'control', title: '線 5：TB3(c右) → COS1(A上)', explanation: '接入 COS1 自動段進線。' },
  { id: 'q5-5c', stage: 4, stageName: '階段四：自動交替與手動切換邏輯', netCode: '5', from: 'COS1:a1', to: 'COS1:m1', kind: 'control', title: '線 5：COS1(A上) → COS1(M上)', explanation: '並接 COS1 手動段進線。' },
  { id: 'q5-10a', stage: 4, stageName: '階段四：自動交替與手動切換邏輯', netCode: '10', from: 'COS1:a2', to: 'TB3:dR', kind: 'control', title: '線 10：COS1(A下) → TB3(d右)', explanation: '自動交替信號經 TB3(d) 回器具板交替電驛 MR。' },
  { id: 'q5-10b', stage: 4, stageName: '階段四：自動交替與手動切換邏輯', netCode: '10', from: 'TB3:dL', to: 'MR:1', kind: 'control', title: '線 10：TB3(d左) → MR(1 COM)', explanation: '接至交替電驛 MR 共用端 1（交替分出 4→NO.1 與 3→NO.2）。', tip: 'MR 腳 1 共用點在交替循環中輪流導通腳 4 (一號機) 與腳 3 (二號機)。' },
  { id: 'q5-6a', stage: 4, stageName: '階段四：自動交替與手動切換邏輯', netCode: '6', from: 'COS1:m2', to: 'COS2:a1', kind: 'control', title: '線 6：COS1(M下) → COS2(A上)', explanation: '手動模式時接至 COS2 選擇 A 機或 B 機。' },
  { id: 'q5-6b', stage: 4, stageName: '階段四：自動交替與手動切換邏輯', netCode: '6', from: 'COS2:a1', to: 'COS2:b1', kind: 'control', title: '線 6：COS2(A上) → COS2(B上)', explanation: '並接 COS2 的 B 機進線。' },
  { id: 'q5-7a', stage: 4, stageName: '階段四：自動交替與手動切換邏輯', netCode: '7', from: 'COS2:a2', to: 'TB3:eR', kind: 'control', title: '線 7：COS2(A下) → TB3(e右)', explanation: '手動選擇 A 機信號經 TB3(e) 回器具板。' },
  { id: 'q5-7b', stage: 4, stageName: '階段四：自動交替與手動切換邏輯', netCode: '7', from: 'TB3:eL', to: 'MR:4', kind: 'control', title: '線 7：TB3(e左) → MR(4 NC)', explanation: '與自動交替一號機輸出腳 4 匯合。' },
  { id: 'q5-7c', stage: 4, stageName: '階段四：自動交替與手動切換邏輯', netCode: '7', from: 'MR:4', to: 'MC2:21', kind: 'control', title: '線 7：MR(4) → MC2(21 互鎖)', explanation: '經 MC2 常閉 21-22 互鎖避免兩台同時運轉。' },
  { id: 'q5-8a', stage: 4, stageName: '階段四：自動交替與手動切換邏輯', netCode: '8', from: 'MC2:22', to: 'MC1:A1', kind: 'control', title: '線 8：MC2(22) → MC1(A1)', explanation: '驅動一號抽水機接觸器 MC1。' },
  { id: 'q5-8b', stage: 4, stageName: '階段四：自動交替與手動切換邏輯', netCode: '8', from: 'MC1:A1', to: 'TB3:fL', kind: 'control', title: '線 8：MC1(A1) → TB3(f左)', explanation: '經 TB3(f) 點亮箱門一號機運轉燈 RL1。' },
  { id: 'q5-8c', stage: 4, stageName: '階段四：自動交替與手動切換邏輯', netCode: '8', from: 'TB3:fR', to: 'RL1:1', kind: 'control', title: '線 8：TB3(f右) → RL1(上)', explanation: '點亮 RL1 紅燈。' },
  { id: 'q5-9a', stage: 4, stageName: '階段四：自動交替與手動切換邏輯', netCode: '9', from: 'RL1:2', to: 'TB3:gR', kind: 'control', title: '線 9：RL1(下) → TB3(g右)', explanation: 'RL1 回線經 TB3(g) 返回器具板 TH-RY1(95)。' },
  { id: 'q5-9b', stage: 4, stageName: '階段四：自動交替與手動切換邏輯', netCode: '9', from: 'TB3:gL', to: 'MC1:A2', kind: 'control', title: '線 9：TB3(g左) → MC1(A2)', explanation: '匯合 MC1 線圈回線。' },
  { id: 'q5-9c', stage: 4, stageName: '階段四：自動交替與手動切換邏輯', netCode: '9', from: 'MC1:A2', to: 'THRY1:95', kind: 'control', title: '線 9：MC1(A2) → TH-RY1(95)', explanation: '經 TH-RY1 95-96 過載保護一號抽水機。' },
  { id: 'q5-11a', stage: 4, stageName: '階段四：自動交替與手動切換邏輯', netCode: '11', from: 'COS2:b2', to: 'TB3:hR', kind: 'control', title: '線 11：COS2(B下) → TB3(h右)', explanation: '手動選擇 B 機信號經 TB3(h) 回器具板。' },
  { id: 'q5-11b', stage: 4, stageName: '階段四：自動交替與手動切換邏輯', netCode: '11', from: 'TB3:hL', to: 'MR:3', kind: 'control', title: '線 11：TB3(h左) → MR(3 NO)', explanation: '與自動交替二號機輸出腳 3 匯合。' },
  { id: 'q5-11c', stage: 4, stageName: '階段四：自動交替與手動切換邏輯', netCode: '11', from: 'MR:3', to: 'MC1:21', kind: 'control', title: '線 11：MR(3) → MC1(21 互鎖)', explanation: '經 MC1 常閉 21-22 互鎖二號抽水機。' },
  { id: 'q5-12a', stage: 4, stageName: '階段四：自動交替與手動切換邏輯', netCode: '12', from: 'MC1:22', to: 'MC2:A1', kind: 'control', title: '線 12：MC1(22) → MC2(A1)', explanation: '驅動二號抽水機接觸器 MC2。' },
  { id: 'q5-12b', stage: 4, stageName: '階段四：自動交替與手動切換邏輯', netCode: '12', from: 'MC2:A1', to: 'TB3:iL', kind: 'control', title: '線 12：MC2(A1) → TB3(i左)', explanation: '經 TB3(i) 點亮箱門二號機運轉燈 RL2。' },
  { id: 'q5-12c', stage: 4, stageName: '階段四：自動交替與手動切換邏輯', netCode: '12', from: 'TB3:iR', to: 'RL2:1', kind: 'control', title: '線 12：TB3(i右) → RL2(上)', explanation: '點亮 RL2 紅燈。' },
  { id: 'q5-13a', stage: 4, stageName: '階段四：自動交替與手動切換邏輯', netCode: '13', from: 'RL2:2', to: 'TB3:jR', kind: 'control', title: '線 13：RL2(下) → TB3(j右)', explanation: 'RL2 回線經 TB3(j) 返回器具板 TH-RY2(95)。' },
  { id: 'q5-13b', stage: 4, stageName: '階段四：自動交替與手動切換邏輯', netCode: '13', from: 'TB3:jL', to: 'MC2:A2', kind: 'control', title: '線 13：TB3(j左) → MC2(A2)', explanation: '匯合 MC2 線圈回線。' },
  { id: 'q5-13c', stage: 4, stageName: '階段四：自動交替與手動切換邏輯', netCode: '13', from: 'MC2:A2', to: 'THRY2:95', kind: 'control', title: '線 13：MC2(A2) → TH-RY2(95)', explanation: '經 TH-RY2 95-96 過載保護，完成第五題全盤接線！' },
];

export const Q5_SPEC: QuestionSpec = {
  id: 'q5',
  numberLabel: '第五題',
  code: '01300-104305B',
  title: '二台抽水機交替運轉控制',
  shortTitle: '雙抽水機交替',
  powerSpec: '3Ø 3W AC220V 60Hz',
  accentHex: '#0369A1',
  schematicImg: publicAsset('assets/q5_schematic.png'),
  layoutImg: publicAsset('assets/q5_layout.png'),
  tbSplitX: 848,
  powerSources: { mode: '3p', R: 'MCCB:L1', S: 'MCCB:L2', T: 'MCCB:L3' },
  peTerminals: ['PE:1', 'PE:2', 'PE:3', 'PE:4'],
  requiredGroundTargets: [
    { terminal: 'GND:1', label: '線 P：PE 銅板 → 箱體接地 ⏚' },
    { terminal: 'TB2:PE', label: '線 Q：PE 銅板 → TB2:PE (抽水機 NO.2)' },
    { terminal: 'TB1:PE', label: '線 R：PE 銅板 → TB1:PE (抽水機 NO.1)' },
  ],
  devices: [
    { id: 'MCCB', label: 'MCCB', subtitle: '3P 總開關', x: 34, y: 44, w: 120, h: 108, kind: 'breaker' },
    { id: 'F1', label: 'F1', subtitle: '保險絲', x: 184, y: 44, w: 46, h: 108, kind: 'fuse' },
    { id: 'F2', label: 'F2', subtitle: '保險絲', x: 242, y: 44, w: 46, h: 108, kind: 'fuse' },
    { id: 'MR', label: 'MR', subtitle: '交替電驛 (8腳)', x: 432, y: 44, w: 136, h: 146, kind: 'relay', coilId: 'MR' },
    { id: 'MC1', label: 'MC1', subtitle: '一號抽水機', x: 34, y: 214, w: 152, h: 180, kind: 'contactor', coilId: 'MC1' },
    { id: 'MC2', label: 'MC2', subtitle: '二號抽水機', x: 204, y: 214, w: 152, h: 180, kind: 'contactor', coilId: 'MC2' },
    { id: 'FS', label: '61F-G', subtitle: '液面電驛', x: 432, y: 274, w: 180, h: 112, kind: 'special', coilId: 'FS' },
    { id: 'TH-RY1', label: 'TH-RY1', subtitle: '一號過載', x: 34, y: 422, w: 224, h: 108, kind: 'overload' },
    { id: 'TH-RY2', label: 'TH-RY2', subtitle: '二號過載', x: 274, y: 422, w: 224, h: 108, kind: 'overload' },
    { id: 'PE', label: 'PE', subtitle: '接地銅板', x: 34, y: 594, w: 152, h: 48, kind: 'ground' },
    { id: 'TB1', label: 'TB1', subtitle: '抽水機 NO.1', x: 202, y: 584, w: 176, h: 66, kind: 'terminal' },
    { id: 'TB2', label: 'TB2', subtitle: '抽水機 NO.2', x: 392, y: 584, w: 176, h: 66, kind: 'terminal' },
    { id: 'GND', label: '⏚', subtitle: '箱體接地', x: 584, y: 594, w: 48, h: 48, kind: 'ground' },
    { id: 'TB3', label: 'TB3', subtitle: '11P 端子台', x: 804, y: 210, w: 88, h: 454, kind: 'tb-bridge', rows: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k'] },
    { id: 'BZ', label: 'BZ', subtitle: '過載蜂鳴器', x: 966, y: 66, w: 108, h: 64, kind: 'special' },
    { id: 'RL1', label: 'RL1', subtitle: 'NO.1 紅', x: 924, y: 172, w: 66, h: 66, kind: 'lamp', lampColor: 'red', lampId: 'RL1' },
    { id: 'WL', label: 'WL', subtitle: '電源 白', x: 996, y: 172, w: 66, h: 66, kind: 'lamp', lampColor: 'white', lampId: 'WL' },
    { id: 'RL2', label: 'RL2', subtitle: 'NO.2 紅', x: 1068, y: 172, w: 66, h: 66, kind: 'lamp', lampColor: 'red', lampId: 'RL2' },
    { id: 'COS1-A', label: 'COS1(A)', subtitle: '自動交替', x: 928, y: 286, w: 84, h: 68, kind: 'selector' },
    { id: 'COS1-M', label: 'COS1(M)', subtitle: '手動模式', x: 928, y: 382, w: 84, h: 68, kind: 'selector' },
    { id: 'COS2-A', label: 'COS2(A)', subtitle: '手動NO.1', x: 1036, y: 286, w: 84, h: 68, kind: 'selector' },
    { id: 'COS2-B', label: 'COS2(B)', subtitle: '手動NO.2', x: 1036, y: 382, w: 84, h: 68, kind: 'selector' },
  ],
  terminals: [
    { id: 'MCCB:L1', deviceId: 'MCCB', label: 'R上', x: 56, y: 64, zone: 'panel', role: '電源 R', detail: '3Ø 220V R 相', circuitGroup: 'main' },
    { id: 'MCCB:L2', deviceId: 'MCCB', label: 'S上', x: 94, y: 64, zone: 'panel', role: '電源 S', detail: '3Ø 220V S 相', circuitGroup: 'main' },
    { id: 'MCCB:L3', deviceId: 'MCCB', label: 'T上', x: 132, y: 64, zone: 'panel', role: '電源 T', detail: '3Ø 220V T 相', circuitGroup: 'main' },
    { id: 'MCCB:T1', deviceId: 'MCCB', label: 'R下', x: 56, y: 134, zone: 'panel', role: 'MCCB R出', detail: '線 A 與線 1', circuitGroup: 'main' },
    { id: 'MCCB:T2', deviceId: 'MCCB', label: 'S下', x: 94, y: 134, zone: 'panel', role: 'MCCB S出', detail: '線 B', circuitGroup: 'main' },
    { id: 'MCCB:T3', deviceId: 'MCCB', label: 'T下', x: 132, y: 134, zone: 'panel', role: 'MCCB T出', detail: '線 C 與線 15', circuitGroup: 'main' },
    { id: 'F1:1', deviceId: 'F1', label: '上', x: 207, y: 64, zone: 'panel', role: 'F1 進線', detail: '線 1', circuitGroup: 'control' },
    { id: 'F1:2', deviceId: 'F1', label: '下', x: 207, y: 134, zone: 'panel', role: 'F1 出線', detail: '線 2', circuitGroup: 'control' },
    { id: 'F2:1', deviceId: 'F2', label: '上', x: 265, y: 64, zone: 'panel', role: 'F2 進線', detail: '線 15', circuitGroup: 'control' },
    { id: 'F2:2', deviceId: 'F2', label: '下', x: 265, y: 134, zone: 'panel', role: 'F2 出線', detail: '線 14', circuitGroup: 'control' },
    ...make8PinRelayTerminals('MR', 432, 44, 'MR 交替電驛'),
    ...make3PoleContactorTerminals('MC1', 34, 214, 'MC1 一號抽水機'),
    ...make3PoleContactorTerminals('MC2', 204, 214, 'MC2 二號抽水機'),
    // 61F-G floatless level relay
    { id: 'FS:Tc', deviceId: 'FS', label: 'Tc', x: 460, y: 312, zone: 'panel', role: '61F-G 共點 Tc', detail: '線 2 液面接點共點', circuitGroup: 'control' },
    { id: 'FS:Tb', deviceId: 'FS', label: 'Tb', x: 506, y: 312, zone: 'panel', role: '61F-G 高水位NO', detail: '高水位閉合輸出（線 3/5）', circuitGroup: 'control' },
    { id: 'FS:Ta', deviceId: 'FS', label: 'Ta', x: 552, y: 312, zone: 'panel', role: '61F-G 常閉NC', detail: '本題未使用', circuitGroup: 'control' },
    { id: 'FS:S0', deviceId: 'FS', label: 'S0', x: 478, y: 364, zone: 'panel', role: '61F-G 電源S0', detail: 'AC 220V 線 2', circuitGroup: 'control' },
    { id: 'FS:S2', deviceId: 'FS', label: 'S2', x: 534, y: 364, zone: 'panel', role: '61F-G 電源S2', detail: 'AC 220V 線 14', circuitGroup: 'control' },
    // TH-RY1 & TH-RY2
    ...[
      { id: 'THRY1', dev: 'TH-RY1', x: 34 },
      { id: 'THRY2', dev: 'TH-RY2', x: 274 },
    ].flatMap((th) => [
      { id: `${th.id}:1`, deviceId: th.dev, label: '1', x: th.x + 22, y: 446, zone: 'panel' as const, role: '主1上', detail: `${th.dev} 主第1極上`, circuitGroup: 'main' as const },
      { id: `${th.id}:2`, deviceId: th.dev, label: '2', x: th.x + 22, y: 508, zone: 'panel' as const, role: '主1下', detail: `${th.dev} 主第1極下`, circuitGroup: 'main' as const },
      { id: `${th.id}:3`, deviceId: th.dev, label: '3', x: th.x + 56, y: 446, zone: 'panel' as const, role: '主2上', detail: `${th.dev} 主第2極上`, circuitGroup: 'main' as const },
      { id: `${th.id}:4`, deviceId: th.dev, label: '4', x: th.x + 56, y: 508, zone: 'panel' as const, role: '主2下', detail: `${th.dev} 主第2極下`, circuitGroup: 'main' as const },
      { id: `${th.id}:5`, deviceId: th.dev, label: '5', x: th.x + 90, y: 446, zone: 'panel' as const, role: '主3上', detail: `${th.dev} 主第3極上`, circuitGroup: 'main' as const },
      { id: `${th.id}:6`, deviceId: th.dev, label: '6', x: th.x + 90, y: 508, zone: 'panel' as const, role: '主3下', detail: `${th.dev} 主第3極下`, circuitGroup: 'main' as const },
      { id: `${th.id}:98`, deviceId: th.dev, label: '98', x: th.x + 118, y: 458, zone: 'panel' as const, role: 'NO 98', detail: '過載蜂鳴回線 14', circuitGroup: 'control' as const },
      { id: `${th.id}:97`, deviceId: th.dev, label: '97', x: th.x + 146, y: 458, zone: 'panel' as const, role: 'NO 97', detail: '過載蜂鳴線 4', circuitGroup: 'control' as const },
      { id: `${th.id}:95`, deviceId: th.dev, label: '95', x: th.x + 174, y: 458, zone: 'panel' as const, role: 'NC 95', detail: '線圈保護 95', circuitGroup: 'control' as const },
      { id: `${th.id}:96`, deviceId: th.dev, label: '96', x: th.x + 202, y: 458, zone: 'panel' as const, role: 'NC 96', detail: '共同回線 14', circuitGroup: 'control' as const },
    ]),
    // PE, TB1, TB2, GND
    { id: 'PE:1', deviceId: 'PE', label: 'E1', x: 54, y: 618, zone: 'panel', role: '接地銅板 #1', detail: '線 P', circuitGroup: 'ground' },
    { id: 'PE:2', deviceId: 'PE', label: 'E2', x: 92, y: 618, zone: 'panel', role: '接地銅板 #2', detail: '線 Q', circuitGroup: 'ground' },
    { id: 'PE:3', deviceId: 'PE', label: 'E3', x: 130, y: 618, zone: 'panel', role: '接地銅板 #3', detail: '線 R', circuitGroup: 'ground' },
    { id: 'PE:4', deviceId: 'PE', label: 'E4', x: 168, y: 618, zone: 'panel', role: '接地銅板 #4', detail: '預留', circuitGroup: 'ground' },
    { id: 'TB1:U1', deviceId: 'TB1', label: 'U1', x: 224, y: 604, zone: 'panel', role: 'NO.1 U1', detail: '線 G', circuitGroup: 'main' },
    { id: 'TB1:V1', deviceId: 'TB1', label: 'V1', x: 268, y: 604, zone: 'panel', role: 'NO.1 V1', detail: '線 H', circuitGroup: 'main' },
    { id: 'TB1:W1', deviceId: 'TB1', label: 'W1', x: 312, y: 604, zone: 'panel', role: 'NO.1 W1', detail: '線 I', circuitGroup: 'main' },
    { id: 'TB1:PE', deviceId: 'TB1', label: 'PE', x: 356, y: 604, zone: 'panel', role: 'NO.1 PE', detail: '線 R', circuitGroup: 'ground' },
    { id: 'TB2:U2', deviceId: 'TB2', label: 'U2', x: 414, y: 604, zone: 'panel', role: 'NO.2 U2', detail: '線 M', circuitGroup: 'main' },
    { id: 'TB2:V2', deviceId: 'TB2', label: 'V2', x: 458, y: 604, zone: 'panel', role: 'NO.2 V2', detail: '線 N', circuitGroup: 'main' },
    { id: 'TB2:W2', deviceId: 'TB2', label: 'W2', x: 502, y: 604, zone: 'panel', role: 'NO.2 W2', detail: '線 O', circuitGroup: 'main' },
    { id: 'TB2:PE', deviceId: 'TB2', label: 'PE', x: 546, y: 604, zone: 'panel', role: 'NO.2 PE', detail: '線 Q', circuitGroup: 'ground' },
    { id: 'GND:1', deviceId: 'GND', label: '⏚', x: 608, y: 618, zone: 'panel', role: '箱體接地', detail: '線 P', circuitGroup: 'ground' },
    ...makeTbBridgeTerminals(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k'], 'TB3', 804, 210, 41),
    // Door BZ, RL1, WL, RL2, COS1, COS2
    { id: 'BZ:1', deviceId: 'BZ', label: '上', x: 996, y: 110, zone: 'door', role: 'BZ 蜂鳴器上', detail: '線 2', circuitGroup: 'control' },
    { id: 'BZ:2', deviceId: 'BZ', label: '下', x: 1044, y: 110, zone: 'door', role: 'BZ 蜂鳴器下', detail: '線 4', circuitGroup: 'control' },
    { id: 'RL1:1', deviceId: 'RL1', label: '上', x: 944, y: 190, zone: 'door', role: 'RL1 NO.1燈上', detail: '線 8', circuitGroup: 'control' },
    { id: 'RL1:2', deviceId: 'RL1', label: '下', x: 944, y: 222, zone: 'door', role: 'RL1 NO.1燈下', detail: '線 9', circuitGroup: 'control' },
    { id: 'WL:1', deviceId: 'WL', label: '上', x: 1016, y: 190, zone: 'door', role: 'WL 電源燈上', detail: '線 2', circuitGroup: 'control' },
    { id: 'WL:2', deviceId: 'WL', label: '下', x: 1016, y: 222, zone: 'door', role: 'WL 電源燈下', detail: '線 14', circuitGroup: 'control' },
    { id: 'RL2:1', deviceId: 'RL2', label: '上', x: 1088, y: 190, zone: 'door', role: 'RL2 NO.2燈上', detail: '線 12', circuitGroup: 'control' },
    { id: 'RL2:2', deviceId: 'RL2', label: '下', x: 1088, y: 222, zone: 'door', role: 'RL2 NO.2燈下', detail: '線 13', circuitGroup: 'control' },
    { id: 'COS1:a1', deviceId: 'COS1-A', label: 'A上', x: 948, y: 306, zone: 'door', role: 'COS1 自動上', detail: '線 5', circuitGroup: 'control' },
    { id: 'COS1:a2', deviceId: 'COS1-A', label: 'A下', x: 948, y: 338, zone: 'door', role: 'COS1 自動下', detail: '線 10', circuitGroup: 'control' },
    { id: 'COS1:m1', deviceId: 'COS1-M', label: 'M上', x: 948, y: 402, zone: 'door', role: 'COS1 手動上', detail: '線 5', circuitGroup: 'control' },
    { id: 'COS1:m2', deviceId: 'COS1-M', label: 'M下', x: 948, y: 434, zone: 'door', role: 'COS1 手動下', detail: '線 6', circuitGroup: 'control' },
    { id: 'COS2:a1', deviceId: 'COS2-A', label: 'A上', x: 1056, y: 306, zone: 'door', role: 'COS2 A機上', detail: '線 6', circuitGroup: 'control' },
    { id: 'COS2:a2', deviceId: 'COS2-A', label: 'A下', x: 1056, y: 338, zone: 'door', role: 'COS2 A機下', detail: '線 7', circuitGroup: 'control' },
    { id: 'COS2:b1', deviceId: 'COS2-B', label: 'B上', x: 1056, y: 402, zone: 'door', role: 'COS2 B機上', detail: '線 6', circuitGroup: 'control' },
    { id: 'COS2:b2', deviceId: 'COS2-B', label: 'B下', x: 1056, y: 434, zone: 'door', role: 'COS2 B機下', detail: '線 11', circuitGroup: 'control' },
  ],
  guidedSteps: arrangeTeachingOrder(q5Steps),
  standardWires: stepsToStandardWires(q5Steps),
  wireCodeRef: [
    { code: 'A~I / J~O', section: '主電路', description: 'MCCB → MC1/TH-RY1 → 抽水機 NO.1 與 MC2/TH-RY2 → NO.2' },
    { code: 'P / Q / R', section: '接地', description: 'PE 銅板 → 箱體接地、TB2:PE、TB1:PE' },
    { code: '1 / 15 / 2 / 14', section: '控制電路', description: 'F1/F2 控制電源、WL 電源燈與 61F-G 供電' },
    { code: '3 / 5 / 10 / 6', section: '控制電路', description: '液面電驛 FS 觸發 MR 交替，COS1/COS2 切換自動與手動' },
    { code: '4 / 7~9 / 11~13', section: '控制電路', description: 'MC1/MC2 互鎖與各自過載保護；任一過載鳴叫 BZ 蜂鳴器' },
  ],
  examTips: [
    { title: '交替電驛 MR 善用腳 1 共用點', body: '線 10 進入 MR 腳 1，奇數次自動抽水導通 4 (NO.1)、偶數次導通 3 (NO.2)。' },
    { title: '過載蜂鳴器 BZ 由兩個 TH-RY 97-98 並聯驅動', body: '無論一號機或二號機過載跳脫，均會立即鳴叫 BZ 警示。' },
    { title: 'MC1 與 MC2 須串接 21-22 互鎖', body: '確保任何切換瞬間絕不會讓兩台抽水機同時並聯起動。' },
    { title: '跨箱門 11 條線對應 TB3 (a~k)', body: '涵蓋電源、蜂鳴器、兩組選擇開關與三顆指示燈全部跨門導線。' },
  ],
  coilDefs: [
    { id: 'MC1', t1: 'MC1:A1', t2: 'MC1:A2' },
    { id: 'MC2', t1: 'MC2:A1', t2: 'MC2:A2' },
    { id: 'FS', t1: 'FS:S0', t2: 'FS:S2' },
    { id: 'MR', t1: 'MR:2', t2: 'MR:7' },
  ],
  lamps: [
    { id: 'WL', label: 'WL 電源', role: '白燈', color: 'white', t1: 'WL:1', t2: 'WL:2' },
    { id: 'RL1', label: 'RL1 NO.1', role: '紅燈', color: 'red', t1: 'RL1:1', t2: 'RL1:2' },
    { id: 'RL2', label: 'RL2 NO.2', role: '紅燈', color: 'red', t1: 'RL2:1', t2: 'RL2:2' },
  ],
  motors: [
    { id: 'PUMP1', name: '抽水機 NO.1', subtitle: '3Ø AC220V (U1/V1/W1)', mode: 'three-phase', terminals: ['TB1:U1', 'TB1:V1', 'TB1:W1'] },
    { id: 'PUMP2', name: '抽水機 NO.2', subtitle: '3Ø AC220V (U2/V2/W2)', mode: 'three-phase', terminals: ['TB2:U2', 'TB2:V2', 'TB2:W2'] },
  ],
  auxLoads: [
    { id: 'BZ', name: '過載警報蜂鳴器 BZ', kind: 'buzzer', terminals: ['BZ:1', 'BZ:2'] },
  ],
  controls: [
    { id: 'mccbOn', label: 'MCCB 總電源', sublabel: '3Ø AC220V 送電', kind: 'toggle', tone: 'emerald' },
    { id: 'waterHigh', label: '61F-G 高水位感測', sublabel: '達高水位啟動抽水', kind: 'toggle', tone: 'sky' },
    {
      id: 'cos1',
      label: 'COS1 自動/手動',
      sublabel: 'A:自動交替 / OFF / M:手動',
      kind: 'selector',
      options: [
        { value: 'A', label: 'A 自動' },
        { value: 'OFF', label: 'OFF' },
        { value: 'M', label: 'M 手動' },
      ],
      tone: 'indigo',
    },
    {
      id: 'cos2',
      label: 'COS2 手動機組選擇',
      sublabel: '手動模式選擇 NO.1 或 NO.2',
      kind: 'selector',
      options: [
        { value: 'A', label: 'A (NO.1)' },
        { value: 'B', label: 'B (NO.2)' },
      ],
      tone: 'slate',
    },
    {
      id: 'mrPhase',
      label: 'MR 交替電驛相位',
      sublabel: '模擬交替至 NO.1 / NO.2',
      kind: 'selector',
      options: [
        { value: 'p1', label: '第1輪 NO.1' },
        { value: 'p2', label: '第2輪 NO.2' },
      ],
      tone: 'amber',
    },
    { id: 'thry1Trip', label: 'TH-RY1 過載模擬', sublabel: '停 NO.1 並響 BZ', kind: 'toggle', tone: 'red' },
  ],
  defaultInputs: { mccbOn: false, waterHigh: true, cos1: 'A', cos2: 'A', mrPhase: 'p1', thry1Trip: false },
  mainPowerBreakerKey: 'mccbOn',
  tbRows: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k'],
  addInternalEdges(add, inputs, coils, options) {
    for (const row of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k']) add(`TB3:${row}L`, `TB3:${row}R`);
    if (inputs.mccbOn) {
      add('MCCB:L1', 'MCCB:T1');
      add('MCCB:L2', 'MCCB:T2');
      add('MCCB:L3', 'MCCB:T3');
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
    if (inputs.thry1Trip) add('THRY1:97', 'THRY1:98');
    else add('THRY1:95', 'THRY1:96');
    add('THRY2:95', 'THRY2:96');

    if (coils.FS && inputs.waterHigh) add('FS:Tc', 'FS:Tb');
    else add('FS:Tc', 'FS:Ta');

    if (inputs.cos1 === 'A') add('COS1:a1', 'COS1:a2');
    if (inputs.cos1 === 'M') add('COS1:m1', 'COS1:m2');
    if (inputs.cos2 === 'A') add('COS2:a1', 'COS2:a2');
    if (inputs.cos2 === 'B') add('COS2:b1', 'COS2:b2');

    // Alternating relay MR flips between 1-4 (NO.1) and 1-3 (NO.2)
    if (coils.MR && inputs.mrPhase === 'p2') {
      add('MR:1', 'MR:3');
    } else {
      add('MR:1', 'MR:4');
    }

    for (const mc of ['MC1', 'MC2']) {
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
    const s1 = sim(wires, { mccbOn: true, waterHigh: false, cos1: 'A', cos2: 'A', mrPhase: 'p1', thry1Trip: false });
    const t1 = !s1.shortCircuit && s1.lamps.WL && s1.motors.PUMP1 === 'stopped' && s1.motors.PUMP2 === 'stopped';
    const s2 = sim(wires, { mccbOn: true, waterHigh: true, cos1: 'A', cos2: 'A', mrPhase: 'p1', thry1Trip: false });
    const t2 = !s2.shortCircuit && s2.motors.PUMP1 === 'forward' && s2.lamps.RL1 && s2.motors.PUMP2 === 'stopped';
    const s3 = sim(wires, { mccbOn: true, waterHigh: true, cos1: 'A', cos2: 'A', mrPhase: 'p2', thry1Trip: false });
    const t3 = !s3.shortCircuit && s3.motors.PUMP2 === 'forward' && s3.lamps.RL2 && s3.motors.PUMP1 === 'stopped';
    const s4 = sim(wires, { mccbOn: true, waterHigh: true, cos1: 'M', cos2: 'B', mrPhase: 'p1', thry1Trip: false });
    const t4 = !s4.shortCircuit && s4.motors.PUMP2 === 'forward' && s4.lamps.RL2 && s4.motors.PUMP1 === 'stopped';
    const s5 = sim(wires, { mccbOn: true, waterHigh: true, cos1: 'A', cos2: 'A', mrPhase: 'p1', thry1Trip: true });
    const t5 = !s5.shortCircuit && s5.motors.PUMP1 === 'stopped' && s5.auxLoads.BZ;

    return [
      { id: 'q5-t1', step: 1, name: '送電低水位待機', expected: 'WL 電源白燈亮，兩抽水機均停止', actual: `WL:${s1.lamps.WL ? '亮' : '滅'} / NO.1:${motorRunLabel(s1.motors.PUMP1)}`, passed: t1, points: t1 ? 4 : 0, maxPoints: 4 },
      { id: 'q5-t2', step: 2, name: '自動第 1 輪抽水 NO.1', expected: '抽水機 NO.1 運轉、RL1 紅燈亮', actual: `NO.1:${motorRunLabel(s2.motors.PUMP1)} / RL1:${s2.lamps.RL1 ? '亮' : '滅'}`, passed: t2, points: t2 ? 4 : 0, maxPoints: 4 },
      { id: 'q5-t3', step: 3, name: '自動第 2 輪交替 NO.2', expected: '交替至抽水機 NO.2 運轉、RL2 亮', actual: `NO.2:${motorRunLabel(s3.motors.PUMP2)} / RL2:${s3.lamps.RL2 ? '亮' : '滅'}`, passed: t3, points: t3 ? 4 : 0, maxPoints: 4 },
      { id: 'q5-t4', step: 4, name: '手動切換指定 B 機 (NO.2)', expected: 'COS1(M)+COS2(B) 強制啟動 NO.2', actual: `NO.2:${motorRunLabel(s4.motors.PUMP2)} / RL2:${s4.lamps.RL2 ? '亮' : '滅'}`, passed: t4, points: t4 ? 4 : 0, maxPoints: 4 },
      { id: 'q5-t5', step: 5, name: '過載跳脫並響蜂鳴器 BZ', expected: 'NO.1 停止且過載蜂鳴器 BZ 鳴叫', actual: `NO.1:${motorRunLabel(s5.motors.PUMP1)} / BZ:${s5.auxLoads.BZ ? '鳴叫' : '靜音'}`, passed: t5, points: t5 ? 4 : 0, maxPoints: 4 },
    ];
  },
  gradeCustom(wires, _sim, evalSnap, tests) {
    const p1 = evalSnap(wires, { mccbOn: true, waterHigh: false, cos1: 'OFF', cos2: 'A', mrPhase: 'p1', thry1Trip: false }, { MC1: true });
    const p2 = evalSnap(wires, { mccbOn: true, waterHigh: false, cos1: 'OFF', cos2: 'A', mrPhase: 'p1', thry1Trip: false }, { MC2: true });
    const p1Ok = !p1.shortCircuit && p1.motors.PUMP1 === 'forward';
    const p2Ok = !p2.shortCircuit && p2.motors.PUMP2 === 'forward';
    const mainScore = (p1Ok ? 13 : 0) + (p2Ok ? 12 : 0);
    const ctrlScore = tests.reduce((acc, t) => acc + (t.passed ? 7 : 0), 0);
    return {
      mainScore,
      mainSummary: p1Ok && p2Ok ? '雙抽水機三相主電路完全正確' : '請檢查 MC1/MC2 與 TH-RY 主接線',
      mainChecks: [
        { label: '一號抽水機主迴路 (MC1 → TH-RY1 → TB1) 正常', passed: p1Ok },
        { label: '二號抽水機主迴路 (MC2 → TH-RY2 → TB2) 正常', passed: p2Ok },
      ],
      ctrlScore,
      ctrlSummary: ctrlScore === 35 ? '自動交替、手動選擇與過載警報全數正確' : '部分控制邏輯尚未完成',
      ctrlChecks: tests.map((t) => ({ label: t.name, passed: t.passed })),
    };
  },
};

/* ============================================================================
 * 第六題：三相感應電動機 Y-△ 降壓起動控制 (01300-104306B)
 * ========================================================================== */
const q6Steps: GuidedStep[] = [
  { id: 'q6-k', stage: 1, stageName: '階段一：接地系統', netCode: 'K', from: 'PE:1', to: 'TB2:PE', kind: 'ground', title: '線 K：PE 銅板 → 馬達 PE', explanation: '連接三相六線式馬達外殼接地。' },
  { id: 'q6-l', stage: 1, stageName: '階段一：接地系統', netCode: 'L', from: 'PE:2', to: 'GND:1', kind: 'ground', title: '線 L：PE 銅板 → 箱體接地', explanation: '連接器具板金屬接地端子 ⏚。' },
  // Main Y-Delta power
  { id: 'q6-a1', stage: 2, stageName: '階段二：Y-△ 主電路與星點短接', netCode: 'A', from: 'Q1:T1', to: 'KM1:L1', kind: 'main-l', title: '線 A-1：Q1(R下) → KM1(L1)', explanation: 'R 相接入主接觸器 KM1。' },
  { id: 'q6-a2', stage: 2, stageName: '階段二：Y-△ 主電路與星點短接', netCode: 'A', from: 'KM1:L1', to: 'KM2:L1', kind: 'main-l', title: '線 A-2：KM1(L1) → KM2(L1)', explanation: 'R 相跨接至 △ 接觸器 KM2。' },
  { id: 'q6-b1', stage: 2, stageName: '階段二：Y-△ 主電路與星點短接', netCode: 'B', from: 'Q1:T2', to: 'KM1:L2', kind: 'main-n', title: '線 B-1：Q1(S下) → KM1(L2)', explanation: 'S 相接入 KM1。' },
  { id: 'q6-b2', stage: 2, stageName: '階段二：Y-△ 主電路與星點短接', netCode: 'B', from: 'KM1:L2', to: 'KM2:L2', kind: 'main-n', title: '線 B-2：KM1(L2) → KM2(L2)', explanation: 'S 相跨接至 KM2。' },
  { id: 'q6-c1', stage: 2, stageName: '階段二：Y-△ 主電路與星點短接', netCode: 'C', from: 'Q1:T3', to: 'KM1:L3', kind: 'main-load', title: '線 C-1：Q1(T下) → KM1(L3)', explanation: 'T 相接入 KM1。' },
  { id: 'q6-c2', stage: 2, stageName: '階段二：Y-△ 主電路與星點短接', netCode: 'C', from: 'KM1:L3', to: 'KM2:L3', kind: 'main-load', title: '線 C-2：KM1(L3) → KM2(L3)', explanation: 'T 相跨接至 KM2。' },
  { id: 'q6-d', stage: 2, stageName: '階段二：Y-△ 主電路與星點短接', netCode: 'D', from: 'KM1:T1', to: 'TB1:U', kind: 'main-l', title: '線 D：KM1(T1) → U', explanation: '送至馬達繞組首端 U。' },
  { id: 'q6-e', stage: 2, stageName: '階段二：Y-△ 主電路與星點短接', netCode: 'E', from: 'KM1:T2', to: 'TB1:V', kind: 'main-n', title: '線 E：KM1(T2) → V', explanation: '送至馬達繞組首端 V。' },
  { id: 'q6-f', stage: 2, stageName: '階段二：Y-△ 主電路與星點短接', netCode: 'F', from: 'KM1:T3', to: 'TB1:W', kind: 'main-load', title: '線 F：KM1(T3) → W', explanation: '送至馬達繞組首端 W。' },
  { id: 'q6-g1', stage: 2, stageName: '階段二：Y-△ 主電路與星點短接', netCode: 'G', from: 'KM2:T1', to: 'TB2:X', kind: 'main-l', title: '線 G-1：KM2(T1) → X', explanation: '送至馬達尾端 X（△ 運轉構成閉環）。' },
  { id: 'q6-g2', stage: 2, stageName: '階段二：Y-△ 主電路與星點短接', netCode: 'G', from: 'KM2:T1', to: 'KM3:T1', kind: 'main-l', title: '線 G-2：KM2(T1) → KM3(T1)', explanation: '並接至 Y 接觸器 KM3 下端 T1。' },
  { id: 'q6-h1', stage: 2, stageName: '階段二：Y-△ 主電路與星點短接', netCode: 'H', from: 'KM2:T2', to: 'TB2:Y', kind: 'main-n', title: '線 H-1：KM2(T2) → Y', explanation: '送至馬達尾端 Y。' },
  { id: 'q6-h2', stage: 2, stageName: '階段二：Y-△ 主電路與星點短接', netCode: 'H', from: 'KM2:T2', to: 'KM3:T2', kind: 'main-n', title: '線 H-2：KM2(T2) → KM3(T2)', explanation: '並接至 Y 接觸器 KM3 下端 T2。' },
  { id: 'q6-i1', stage: 2, stageName: '階段二：Y-△ 主電路與星點短接', netCode: 'I', from: 'KM2:T3', to: 'TB2:Z', kind: 'main-load', title: '線 I-1：KM2(T3) → Z', explanation: '送至馬達尾端 Z。' },
  { id: 'q6-i2', stage: 2, stageName: '階段二：Y-△ 主電路與星點短接', netCode: 'I', from: 'KM2:T3', to: 'KM3:T3', kind: 'main-load', title: '線 I-2：KM2(T3) → KM3(T3)', explanation: '並接至 Y 接觸器 KM3 下端 T3。' },
  { id: 'q6-j1', stage: 2, stageName: '階段二：Y-△ 主電路與星點短接', netCode: 'J', from: 'KM3:L1', to: 'KM3:L2', kind: 'main-load', title: '線 J-1：KM3(L1) → KM3(L2)', explanation: '短接 KM3 上端作為 Y 型接線中性星點！', tip: 'KM3 上端 L1-L2-L3 必須短接成星點，且絕不可接電源，否則會相間短路！' },
  { id: 'q6-j2', stage: 2, stageName: '階段二：Y-△ 主電路與星點短接', netCode: 'J', from: 'KM3:L2', to: 'KM3:L3', kind: 'main-load', title: '線 J-2：KM3(L2) → KM3(L3)', explanation: '完成 KM3 星點短接。' },
  // 3E Relay & Fuses
  { id: 'q6-1', stage: 3, stageName: '階段三：3E 電子保護電驛與控制電源', netCode: '1', from: 'Q1:T1', to: 'F1:1', kind: 'control', title: '線 1：Q1(R下) → F1(上)', explanation: 'R 相經 F1 保護。' },
  { id: 'q6-12', stage: 3, stageName: '階段三：3E 電子保護電驛與控制電源', netCode: '12', from: 'Q1:T2', to: 'F2:1', kind: 'control', title: '線 12：Q1(S下) → F2(上)', explanation: 'S 相經 F2 保護。' },
  { id: 'q6-14', stage: 3, stageName: '階段三：3E 電子保護電驛與控制電源', netCode: '14', from: 'Q1:T3', to: 'F3:1', kind: 'control', title: '線 14：Q1(T下) → F3(上)', explanation: 'T 相經 F3 保護。' },
  { id: 'q6-2a', stage: 3, stageName: '階段三：3E 電子保護電驛與控制電源', netCode: '2', from: 'F1:2', to: 'E3:U', kind: 'control', title: '線 2：F1(下) → 3E(U)', explanation: '3E 電驛接入 R 相電壓檢出 U。' },
  { id: 'q6-2b', stage: 3, stageName: '階段三：3E 電子保護電驛與控制電源', netCode: '2', from: 'E3:U', to: 'TB3:aL', kind: 'control', title: '線 2：3E(U) → TB3(a左)', explanation: '控制正排線 2 經 TB3(a) 送往箱門 WL、RL、PB1。' },
  { id: 'q6-2c', stage: 3, stageName: '階段三：3E 電子保護電驛與控制電源', netCode: '2', from: 'TB3:aR', to: 'WL:1', kind: 'control', title: '線 2：TB3(a右) → WL(上)', explanation: '接入電源白燈 WL。' },
  { id: 'q6-2d', stage: 3, stageName: '階段三：3E 電子保護電驛與控制電源', netCode: '2', from: 'WL:1', to: 'RL:1', kind: 'control', title: '線 2：WL(上) → RL(上)', explanation: '並接過載紅燈 RL。' },
  { id: 'q6-2e', stage: 3, stageName: '階段三：3E 電子保護電驛與控制電源', netCode: '2', from: 'RL:1', to: 'PB1:1', kind: 'control', title: '線 2：RL(上) → PB1(b上)', explanation: '接入停止按鈕 PB1。' },
  { id: 'q6-13', stage: 3, stageName: '階段三：3E 電子保護電驛與控制電源', netCode: '13', from: 'F2:2', to: 'E3:V', kind: 'control', title: '線 13：F2(下) → 3E(V)', explanation: '3E 電驛接入 S 相電壓檢出 V。' },
  { id: 'q6-15a', stage: 3, stageName: '階段三：3E 電子保護電驛與控制電源', netCode: '15', from: 'F3:2', to: 'E3:W', kind: 'control', title: '線 15：F3(下) → 3E(W)', explanation: '3E 電驛接入 T 相電壓檢出 W。' },
  { id: 'q6-15b', stage: 3, stageName: '階段三：3E 電子保護電驛與控制電源', netCode: '15', from: 'E3:W', to: 'E3:Tc', kind: 'control', title: '線 15：3E(W) → 3E(Tc 共點)', explanation: '接至 3E 保護輸出接點共用端 Tc。' },
  { id: 'q6-15c', stage: 3, stageName: '階段三：3E 電子保護電驛與控制電源', netCode: '15', from: 'E3:Tc', to: 'TB3:fL', kind: 'control', title: '線 15：3E(Tc) → TB3(f左)', explanation: '控制回線 15 經 TB3(f) 送往箱門 WL。' },
  { id: 'q6-15d', stage: 3, stageName: '階段三：3E 電子保護電驛與控制電源', netCode: '15', from: 'TB3:fR', to: 'WL:2', kind: 'control', title: '線 15：TB3(f右) → WL(下)', explanation: '完成電源白燈 WL 迴路。' },
  { id: 'q6-16', stage: 3, stageName: '階段三：3E 電子保護電驛與控制電源', netCode: '16', from: 'CONV:+', to: 'E3:C', kind: 'control', title: '線 16：CONVERTER(+) → 3E(C+)', explanation: '比流器檢出正端接至 3E。' },
  { id: 'q6-17', stage: 3, stageName: '階段三：3E 電子保護電驛與控制電源', netCode: '17', from: 'CONV:-', to: 'E3:G', kind: 'control', title: '線 17：CONVERTER(-) → 3E(G/C-)', explanation: '比流器檢出負端接至 3E。' },
  { id: 'q6-3a', stage: 3, stageName: '階段三：3E 電子保護電驛與控制電源', netCode: '3', from: 'RL:2', to: 'TB3:bR', kind: 'control', title: '線 3：RL(下) → TB3(b右)', explanation: '過載紅燈回線經 TB3(b) 接往 3E(Tb 常開)。' },
  { id: 'q6-3b', stage: 3, stageName: '階段三：3E 電子保護電驛與控制電源', netCode: '3', from: 'TB3:bL', to: 'E3:Tb', kind: 'control', title: '線 3：TB3(b左) → 3E(Tb NO)', explanation: '3E 過載跳脫時 Tc-Tb 閉合點亮 RL 紅燈。' },
  // Stage 4: Y-Delta Sequencing & Interlock
  { id: 'q6-4a', stage: 4, stageName: '階段四：Y-△ 降壓切換與互鎖', netCode: '4', from: 'PB1:2', to: 'PB2:1', kind: 'control', title: '線 4：PB1(b下) → PB2(a上)', explanation: '停止按鈕串接啟動按鈕 PB2。' },
  { id: 'q6-4b', stage: 4, stageName: '階段四：Y-△ 降壓切換與互鎖', netCode: '4', from: 'PB2:1', to: 'TB3:cR', kind: 'control', title: '線 4：PB2(a上) → TB3(c右)', explanation: '線 4 經 TB3(c) 接至 KM1 自保持接點。' },
  { id: 'q6-4c', stage: 4, stageName: '階段四：Y-△ 降壓切換與互鎖', netCode: '4', from: 'TB3:cL', to: 'KM1:13', kind: 'control', title: '線 4：TB3(c左) → KM1(13 NO)', explanation: 'KM1 常開接點用於起動後自保持。' },
  { id: 'q6-5a', stage: 4, stageName: '階段四：Y-△ 降壓切換與互鎖', netCode: '5', from: 'PB2:2', to: 'TB3:dR', kind: 'control', title: '線 5：PB2(a下) → TB3(d右)', explanation: '啟動信號線 5 經 TB3(d) 返回器具板。' },
  { id: 'q6-5b', stage: 4, stageName: '階段四：Y-△ 降壓切換與互鎖', netCode: '5', from: 'TB3:dL', to: 'KM1:55', kind: 'control', title: '線 5：TB3(d左) → KM1(55 限時NC)', explanation: '先經 KM1 限時常閉 55-56 起動 Y 接觸器 KM3。' },
  { id: 'q6-5c', stage: 4, stageName: '階段四：Y-△ 降壓切換與互鎖', netCode: '5', from: 'KM1:55', to: 'KM3:13', kind: 'control', title: '線 5：KM1(55) → KM3(13 NO)', explanation: '待 KM3 確認閉合後才經 KM3(13-14) 激磁主接觸器 KM1！', tip: '先 Y (KM3) 後主 (KM1)，避免起動突波與電弧！' },
  { id: 'q6-6', stage: 4, stageName: '階段四：Y-△ 降壓切換與互鎖', netCode: '6', from: 'KM1:56', to: 'KM2:21', kind: 'control', title: '線 6：KM1(56) → KM2(21 互鎖)', explanation: '串接 △ 接觸器常閉互鎖 21-22。' },
  { id: 'q6-7', stage: 4, stageName: '階段四：Y-△ 降壓切換與互鎖', netCode: '7', from: 'KM2:22', to: 'KM3:A1', kind: 'control', title: '線 7：KM2(22) → KM3(A1 線圈)', explanation: '激磁 Y 起動接觸器 KM3。' },
  { id: 'q6-8a', stage: 4, stageName: '階段四：Y-△ 降壓切換與互鎖', netCode: '8', from: 'KM1:14', to: 'KM3:14', kind: 'control', title: '線 8：KM1(14) → KM3(14)', explanation: '匯合 KM1 自保持與 KM3 起動確認出線。' },
  { id: 'q6-8b', stage: 4, stageName: '階段四：Y-△ 降壓切換與互鎖', netCode: '8', from: 'KM3:14', to: 'KM1:A1', kind: 'control', title: '線 8：KM3(14) → KM1(A1 線圈)', explanation: '激磁主接觸器 KM1（並啟動附掛限時接點倒數）。' },
  { id: 'q6-8c', stage: 4, stageName: '階段四：Y-△ 降壓切換與互鎖', netCode: '8', from: 'KM1:A1', to: 'KM1:67', kind: 'control', title: '線 8：KM1(A1) → KM1(67 限時NO)', explanation: '供給限時常開接點 67-68（計時到切換 △）。' },
  { id: 'q6-9', stage: 4, stageName: '階段四：Y-△ 降壓切換與互鎖', netCode: '9', from: 'KM1:68', to: 'KM3:21', kind: 'control', title: '線 9：KM1(68) → KM3(21 互鎖)', explanation: '串接 Y 接觸器常閉互鎖 21-22（確保 KM3 已釋放才投入 △）。' },
  { id: 'q6-10', stage: 4, stageName: '階段四：Y-△ 降壓切換與互鎖', netCode: '10', from: 'KM3:22', to: 'KM2:A1', kind: 'control', title: '線 10：KM3(22) → KM2(A1 線圈)', explanation: '激磁 △ 全壓運轉接觸器 KM2。' },
  { id: 'q6-11a', stage: 4, stageName: '階段四：Y-△ 降壓切換與互鎖', netCode: '11', from: 'KM3:A2', to: 'KM2:A2', kind: 'control', title: '線 11：KM3(A2) → KM2(A2)', explanation: '串接線圈共同回線 11。' },
  { id: 'q6-11b', stage: 4, stageName: '階段四：Y-△ 降壓切換與互鎖', netCode: '11', from: 'KM2:A2', to: 'KM1:A2', kind: 'control', title: '線 11：KM2(A2) → KM1(A2)', explanation: '串接 KM1 線圈 A2。' },
  { id: 'q6-11c', stage: 4, stageName: '階段四：Y-△ 降壓切換與互鎖', netCode: '11', from: 'KM1:A2', to: 'E3:Ta', kind: 'control', title: '線 11：KM1(A2) → 3E(Ta NC)', explanation: '經 3E 常閉過載接點回線 15，完成第六題 Y-△ 全盤配線！' },
];

export const Q6_SPEC: QuestionSpec = {
  id: 'q6',
  numberLabel: '第六題',
  code: '01300-104306B',
  title: '三相感應電動機 Y-△ 降壓起動控制',
  shortTitle: 'Y-△ 降壓起動',
  powerSpec: '3Ø 3W AC220V 60Hz',
  accentHex: '#059669',
  schematicImg: publicAsset('assets/q6_schematic.png'),
  layoutImg: publicAsset('assets/q6_layout.png'),
  tbSplitX: 868,
  powerSources: { mode: '3p', R: 'Q1:L1', S: 'Q1:L2', T: 'Q1:L3' },
  peTerminals: ['PE:1', 'PE:2', 'PE:3', 'PE:4'],
  requiredGroundTargets: [
    { terminal: 'TB2:PE', label: '線 K：PE 銅板 → 馬達 PE' },
    { terminal: 'GND:1', label: '線 L：PE 銅板 → 箱體接地 ⏚' },
  ],
  devices: [
    { id: 'Q1', label: 'Q1', subtitle: '3P 斷路器', x: 66, y: 44, w: 120, h: 108, kind: 'breaker' },
    { id: 'F1', label: 'F1', subtitle: 'R保險絲', x: 218, y: 44, w: 42, h: 108, kind: 'fuse' },
    { id: 'F2', label: 'F2', subtitle: 'S保險絲', x: 268, y: 44, w: 42, h: 108, kind: 'fuse' },
    { id: 'F3', label: 'F3', subtitle: 'T保險絲', x: 318, y: 44, w: 42, h: 108, kind: 'fuse' },
    { id: '3E', label: '3E RELAY', subtitle: '電子過載電驛', x: 404, y: 44, w: 164, h: 132, kind: 'overload' },
    { id: 'CONV', label: 'CT', subtitle: '比流器', x: 34, y: 316, w: 68, h: 88, kind: 'sensor' },
    { id: 'KM1', label: 'KM1', subtitle: '主(含限時)', x: 116, y: 228, w: 196, h: 268, kind: 'contactor', coilId: 'KM1', face: 'side-coil' },
    { id: 'KM2', label: 'KM2', subtitle: '△ 全壓', x: 342, y: 228, w: 196, h: 268, kind: 'contactor', coilId: 'KM2', face: 'side-coil' },
    { id: 'KM3', label: 'KM3', subtitle: 'Y 起動', x: 568, y: 228, w: 196, h: 268, kind: 'contactor', coilId: 'KM3', face: 'side-coil' },
    { id: 'PE', label: 'PE', subtitle: '接地銅板', x: 34, y: 588, w: 152, h: 48, kind: 'ground' },
    { id: 'GND', label: '⏚', subtitle: '箱體接地', x: 204, y: 588, w: 48, h: 48, kind: 'ground' },
    { id: 'TB1', label: 'U V W', subtitle: '馬達首端', x: 274, y: 580, w: 148, h: 64, kind: 'terminal' },
    { id: 'TB2', label: 'X Y Z PE', subtitle: '馬達尾端', x: 454, y: 580, w: 192, h: 64, kind: 'terminal' },
    { id: 'TB3', label: 'TB3', subtitle: '過渡端子台', x: 824, y: 374, w: 88, h: 256, kind: 'tb-bridge', rows: ['a', 'b', 'c', 'd', 'e', 'f'] },
    { id: 'WL', label: 'WL', subtitle: '電源 白', x: 948, y: 124, w: 78, h: 68, kind: 'lamp', lampColor: 'white', lampId: 'WL' },
    { id: 'RL', label: 'RL', subtitle: '過載 紅', x: 1048, y: 124, w: 78, h: 68, kind: 'lamp', lampColor: 'red', lampId: 'RL' },
    { id: 'PB1', label: 'PB1(b)', subtitle: '停止按鈕', x: 948, y: 256, w: 78, h: 70, kind: 'button' },
    { id: 'PB2', label: 'PB2(a)', subtitle: '起動按鈕', x: 1048, y: 256, w: 78, h: 70, kind: 'button' },
  ],
  terminals: [
    { id: 'Q1:L1', deviceId: 'Q1', label: 'R上', x: 88, y: 64, zone: 'panel', role: '電源 R', detail: '3Ø 220V R 相', circuitGroup: 'main' },
    { id: 'Q1:L2', deviceId: 'Q1', label: 'S上', x: 126, y: 64, zone: 'panel', role: '電源 S', detail: '3Ø 220V S 相', circuitGroup: 'main' },
    { id: 'Q1:L3', deviceId: 'Q1', label: 'T上', x: 164, y: 64, zone: 'panel', role: '電源 T', detail: '3Ø 220V T 相', circuitGroup: 'main' },
    { id: 'Q1:T1', deviceId: 'Q1', label: 'R下', x: 88, y: 134, zone: 'panel', role: 'Q1 R出', detail: '線 A 與線 1', circuitGroup: 'main' },
    { id: 'Q1:T2', deviceId: 'Q1', label: 'S下', x: 126, y: 134, zone: 'panel', role: 'Q1 S出', detail: '線 B 與線 12', circuitGroup: 'main' },
    { id: 'Q1:T3', deviceId: 'Q1', label: 'T下', x: 164, y: 134, zone: 'panel', role: 'Q1 T出', detail: '線 C 與線 14', circuitGroup: 'main' },
    { id: 'F1:1', deviceId: 'F1', label: '上', x: 239, y: 64, zone: 'panel', role: 'F1上', detail: '線 1', circuitGroup: 'control' },
    { id: 'F1:2', deviceId: 'F1', label: '下', x: 239, y: 134, zone: 'panel', role: 'F1下', detail: '線 2', circuitGroup: 'control' },
    { id: 'F2:1', deviceId: 'F2', label: '上', x: 289, y: 64, zone: 'panel', role: 'F2上', detail: '線 12', circuitGroup: 'control' },
    { id: 'F2:2', deviceId: 'F2', label: '下', x: 289, y: 134, zone: 'panel', role: 'F2下', detail: '線 13', circuitGroup: 'control' },
    { id: 'F3:1', deviceId: 'F3', label: '上', x: 339, y: 64, zone: 'panel', role: 'F3上', detail: '線 14', circuitGroup: 'control' },
    { id: 'F3:2', deviceId: 'F3', label: '下', x: 339, y: 134, zone: 'panel', role: 'F3下', detail: '線 15', circuitGroup: 'control' },
    // 3E Electronic Overload Relay
    { id: 'E3:Ta', deviceId: '3E', label: 'Ta', x: 426, y: 68, zone: 'panel', role: '3E 常閉 Ta', detail: '正常導通 Tc-Ta (線 11)', circuitGroup: 'control' },
    { id: 'E3:Tc', deviceId: '3E', label: 'Tc', x: 466, y: 68, zone: 'panel', role: '3E 共點 Tc', detail: '過載接點共用端 (線 15)', circuitGroup: 'control' },
    { id: 'E3:Tb', deviceId: '3E', label: 'Tb', x: 506, y: 68, zone: 'panel', role: '3E 常開 Tb', detail: '過載亮 RL 紅燈 (線 3)', circuitGroup: 'control' },
    { id: 'E3:W', deviceId: '3E', label: 'W', x: 546, y: 68, zone: 'panel', role: '3E 電壓 W', detail: '線 15 (T相)', circuitGroup: 'control' },
    { id: 'E3:G', deviceId: '3E', label: 'G', x: 426, y: 152, zone: 'panel', role: '3E C- (G)', detail: '比流器負端 (線 17)', circuitGroup: 'control' },
    { id: 'E3:C', deviceId: '3E', label: 'C', x: 466, y: 152, zone: 'panel', role: '3E C+ (C)', detail: '比流器正端 (線 16)', circuitGroup: 'control' },
    { id: 'E3:U', deviceId: '3E', label: 'U', x: 506, y: 152, zone: 'panel', role: '3E 電壓 U', detail: '線 2 (R相)', circuitGroup: 'control' },
    { id: 'E3:V', deviceId: '3E', label: 'V', x: 546, y: 152, zone: 'panel', role: '3E 電壓 V', detail: '線 13 (S相)', circuitGroup: 'control' },
    // Converter
    { id: 'CONV:+', deviceId: 'CONV', label: '+', x: 68, y: 342, zone: 'panel', role: 'CT 輸出 +', detail: '線 16 至 3E(C)', circuitGroup: 'control' },
    { id: 'CONV:-', deviceId: 'CONV', label: '-', x: 68, y: 382, zone: 'panel', role: 'CT 輸出 -', detail: '線 17 至 3E(G)', circuitGroup: 'control' },
    ...makeExamContactorTerminals('KM1', 116, 228, 'KM1 主接觸器(附限時)', 'timer-yd'),
    ...makeExamContactorTerminals('KM2', 342, 228, 'KM2 △ 接觸器'),
    ...makeExamContactorTerminals('KM3', 568, 228, 'KM3 Y 接觸器'),
    // PE, GND, TB1 (U,V,W), TB2 (X,Y,Z,PE)
    { id: 'PE:1', deviceId: 'PE', label: 'E1', x: 54, y: 612, zone: 'panel', role: '接地銅板 #1', detail: '線 K', circuitGroup: 'ground' },
    { id: 'PE:2', deviceId: 'PE', label: 'E2', x: 92, y: 612, zone: 'panel', role: '接地銅板 #2', detail: '線 L', circuitGroup: 'ground' },
    { id: 'PE:3', deviceId: 'PE', label: 'E3', x: 130, y: 612, zone: 'panel', role: '接地銅板 #3', detail: '預留', circuitGroup: 'ground' },
    { id: 'PE:4', deviceId: 'PE', label: 'E4', x: 168, y: 612, zone: 'panel', role: '接地銅板 #4', detail: '預留', circuitGroup: 'ground' },
    { id: 'GND:1', deviceId: 'GND', label: '⏚', x: 228, y: 612, zone: 'panel', role: '箱體接地', detail: '線 L', circuitGroup: 'ground' },
    { id: 'TB1:U', deviceId: 'TB1', label: 'U', x: 300, y: 602, zone: 'panel', role: '馬達 U', detail: '線 D', circuitGroup: 'main' },
    { id: 'TB1:V', deviceId: 'TB1', label: 'V', x: 348, y: 602, zone: 'panel', role: '馬達 V', detail: '線 E', circuitGroup: 'main' },
    { id: 'TB1:W', deviceId: 'TB1', label: 'W', x: 396, y: 602, zone: 'panel', role: '馬達 W', detail: '線 F', circuitGroup: 'main' },
    { id: 'TB2:X', deviceId: 'TB2', label: 'X', x: 478, y: 602, zone: 'panel', role: '馬達 X', detail: '線 G', circuitGroup: 'main' },
    { id: 'TB2:Y', deviceId: 'TB2', label: 'Y', x: 526, y: 602, zone: 'panel', role: '馬達 Y', detail: '線 H', circuitGroup: 'main' },
    { id: 'TB2:Z', deviceId: 'TB2', label: 'Z', x: 574, y: 602, zone: 'panel', role: '馬達 Z', detail: '線 I', circuitGroup: 'main' },
    { id: 'TB2:PE', deviceId: 'TB2', label: 'PE', x: 622, y: 602, zone: 'panel', role: '馬達 PE', detail: '線 K', circuitGroup: 'ground' },
    ...makeTbBridgeTerminals(['a', 'b', 'c', 'd', 'e', 'f'], 'TB3', 824, 374, 42),
    { id: 'WL:1', deviceId: 'WL', label: '上', x: 968, y: 142, zone: 'door', role: 'WL 電源白燈上', detail: '線 2', circuitGroup: 'control' },
    { id: 'WL:2', deviceId: 'WL', label: '下', x: 968, y: 174, zone: 'door', role: 'WL 電源白燈下', detail: '線 15', circuitGroup: 'control' },
    { id: 'RL:1', deviceId: 'RL', label: '上', x: 1068, y: 142, zone: 'door', role: 'RL 過載紅燈上', detail: '線 2', circuitGroup: 'control' },
    { id: 'RL:2', deviceId: 'RL', label: '下', x: 1068, y: 174, zone: 'door', role: 'RL 過載紅燈下', detail: '線 3', circuitGroup: 'control' },
    { id: 'PB1:1', deviceId: 'PB1', label: 'b上', x: 968, y: 276, zone: 'door', role: 'PB1 停止上', detail: '線 2', circuitGroup: 'control' },
    { id: 'PB1:2', deviceId: 'PB1', label: 'b下', x: 968, y: 308, zone: 'door', role: 'PB1 停止下', detail: '線 4', circuitGroup: 'control' },
    { id: 'PB2:1', deviceId: 'PB2', label: 'a上', x: 1068, y: 276, zone: 'door', role: 'PB2 起動上', detail: '線 4', circuitGroup: 'control' },
    { id: 'PB2:2', deviceId: 'PB2', label: 'a下', x: 1068, y: 308, zone: 'door', role: 'PB2 起動下', detail: '線 5', circuitGroup: 'control' },
  ],
  guidedSteps: arrangeTeachingOrder(q6Steps),
  standardWires: stepsToStandardWires(q6Steps),
  wireCodeRef: [
    { code: 'A~F', section: '主電路', description: 'Q1 → KM1 → 馬達首端 U、V、W' },
    { code: 'G / H / I / J', section: '主電路', description: 'KM2(△) 與 KM3(Y 上端短接星點 J) 連接馬達尾端 X、Y、Z' },
    { code: 'K / L', section: '接地', description: 'PE 銅板 → 馬達 PE 與箱體接地 ⏚' },
    { code: '1 / 12 / 14 / 16 / 17', section: '控制電路', description: 'F1~F3 與比流器 CT 接至 3E 電子過載電驛' },
    { code: '2~11', section: '控制電路', description: 'PB2 先吸磁 Y (KM3) 再吸磁 KM1 自保持，限時到切換 △ (KM2)' },
  ],
  examTips: [
    { title: 'KM3 上端 L1-L2-L3 必須短接成星點（線 J）', body: 'KM3 不可接三相電源，吸磁時負責將 X-Y-Z 並聯為 Y 接中性點。' },
    { title: 'KM2 與 KM3 必須雙向 21-22 電氣互鎖', body: '若 Y 與 △ 接觸器同時閉合，KM3 的星點會將 R-S-T 直接三相短路！' },
    { title: '起動順序為「先 KM3 (Y) → 後 KM1 (主)」', body: '線 5 先經 KM1(55-56) 吸磁 KM3，再透過 KM3(13-14) 才讓 KM1 閉合。' },
    { title: '3E 保護接點 Tc-Ta (常閉) 保護線圈、Tc-Tb (常開) 亮紅燈', body: '過載時自動切斷所有接觸器並點亮 RL 紅燈。' },
  ],
  coilDefs: [
    { id: 'KM1', t1: 'KM1:A1', t2: 'KM1:A2' },
    { id: 'KM2', t1: 'KM2:A1', t2: 'KM2:A2' },
    { id: 'KM3', t1: 'KM3:A1', t2: 'KM3:A2' },
  ],
  lamps: [
    { id: 'WL', label: 'WL 電源', role: '白燈', color: 'white', t1: 'WL:1', t2: 'WL:2' },
    { id: 'RL', label: 'RL 過載', role: '紅燈', color: 'red', t1: 'RL:1', t2: 'RL:2' },
  ],
  motors: [
    { id: 'M_YD', name: '三相 Y-△ 感應電動機', subtitle: '6 線式 (U,V,W / X,Y,Z)', mode: 'three-phase-yd', terminals: ['TB1:U', 'TB1:V', 'TB1:W', 'TB2:X', 'TB2:Y', 'TB2:Z'] },
  ],
  auxLoads: [],
  controls: [
    { id: 'q1On', label: 'Q1 總斷路器', sublabel: '3Ø AC220V 送電', kind: 'toggle', tone: 'emerald' },
    { id: 'pb2Pressed', label: 'PB2 起動按鈕', sublabel: '按壓進入 Y 降壓起動', kind: 'momentary', tone: 'sky' },
    { id: 'ydTimedOut', label: 'KM1 限時時間到', sublabel: '模擬自動由 Y 切換至 △', kind: 'toggle', tone: 'indigo' },
    { id: 'pb1Pressed', label: 'PB1 停止按鈕', sublabel: '按壓停止運轉', kind: 'momentary', tone: 'slate' },
    { id: 'e3Tripped', label: '3E 過載跳脫', sublabel: '切斷運轉並亮 RL 紅燈', kind: 'toggle', tone: 'red' },
  ],
  defaultInputs: { q1On: false, pb2Pressed: false, ydTimedOut: false, pb1Pressed: false, e3Tripped: false },
  mainPowerBreakerKey: 'q1On',
  tbRows: ['a', 'b', 'c', 'd', 'e', 'f'],
  addInternalEdges(add, inputs, coils, options) {
    for (const row of ['a', 'b', 'c', 'd', 'e', 'f']) add(`TB3:${row}L`, `TB3:${row}R`);
    if (inputs.q1On) {
      add('Q1:L1', 'Q1:T1');
      add('Q1:L2', 'Q1:T2');
      add('Q1:L3', 'Q1:T3');
    }
    if (!options?.ignoreFuses) {
      add('F1:1', 'F1:2');
      add('F2:1', 'F2:2');
      add('F3:1', 'F3:2');
    }
    if (inputs.e3Tripped) add('E3:Tc', 'E3:Tb');
    else add('E3:Tc', 'E3:Ta');

    if (!inputs.pb1Pressed) add('PB1:1', 'PB1:2');
    if (inputs.pb2Pressed) add('PB2:1', 'PB2:2');

    // KM1 with on-delay timer aux 55-56 (NC) & 67-68 (NO)
    if (coils.KM1) {
      add('KM1:L1', 'KM1:T1');
      add('KM1:L2', 'KM1:T2');
      add('KM1:L3', 'KM1:T3');
      add('KM1:13', 'KM1:14');
    } else {
      add('KM1:21', 'KM1:22');
    }
    if (coils.KM1 && inputs.ydTimedOut) {
      add('KM1:67', 'KM1:68');
    } else {
      add('KM1:55', 'KM1:56');
    }

    for (const mc of ['KM2', 'KM3']) {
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
    const s1 = sim(wires, { q1On: true, pb2Pressed: false, ydTimedOut: false, pb1Pressed: false, e3Tripped: false });
    const t1 = !s1.shortCircuit && s1.lamps.WL && !s1.lamps.RL && s1.motors.M_YD === 'stopped';
    const s2 = sim(wires, { q1On: true, pb2Pressed: true, ydTimedOut: false, pb1Pressed: false, e3Tripped: false }, s1.coils);
    const t2 = !s2.shortCircuit && s2.coils.KM1 && s2.coils.KM3 && !s2.coils.KM2 && s2.motors.M_YD === 'running-y';
    const s3 = sim(wires, { q1On: true, pb2Pressed: false, ydTimedOut: true, pb1Pressed: false, e3Tripped: false }, s2.coils);
    const t3 = !s3.shortCircuit && s3.coils.KM1 && s3.coils.KM2 && !s3.coils.KM3 && s3.motors.M_YD === 'running-delta';
    const s4 = sim(wires, { q1On: true, pb2Pressed: false, ydTimedOut: true, pb1Pressed: true, e3Tripped: false }, s3.coils);
    const t4 = !s4.shortCircuit && !s4.coils.KM1 && !s4.coils.KM2 && s4.motors.M_YD === 'stopped';
    const s5 = sim(wires, { q1On: true, pb2Pressed: false, ydTimedOut: true, pb1Pressed: false, e3Tripped: true }, s3.coils);
    const t5 = !s5.shortCircuit && s5.motors.M_YD === 'stopped' && s5.lamps.RL;

    return [
      { id: 'q6-t1', step: 1, name: '送電電源指示', expected: 'WL 白燈亮、馬達停止', actual: `WL:${s1.lamps.WL ? '亮' : '滅'} / 馬達:${motorRunLabel(s1.motors.M_YD)}`, passed: t1, points: t1 ? 4 : 0, maxPoints: 4 },
      { id: 'q6-t2', step: 2, name: '按 PB2 進入 Y 降壓起動', expected: 'KM3 + KM1 吸磁，馬達 Y 接起動', actual: `狀態:${motorRunLabel(s2.motors.M_YD)} (KM1:${s2.coils.KM1 ? 'ON' : 'OFF'}, KM3:${s2.coils.KM3 ? 'ON' : 'OFF'})`, passed: t2, points: t2 ? 4 : 0, maxPoints: 4 },
      { id: 'q6-t3', step: 3, name: '限時自動切換 △ 全壓運轉', expected: 'KM3 釋放、KM2 吸磁，馬達 △ 全壓運轉', actual: `狀態:${motorRunLabel(s3.motors.M_YD)} (KM2:${s3.coils.KM2 ? 'ON' : 'OFF'}, KM3:${s3.coils.KM3 ? 'ON' : 'OFF'})`, passed: t3, points: t3 ? 4 : 0, maxPoints: 4 },
      { id: 'q6-t4', step: 4, name: '按 PB1 正常停機', expected: '解除自保持，全接觸器斷電停止', actual: `狀態:${motorRunLabel(s4.motors.M_YD)}`, passed: t4, points: t4 ? 4 : 0, maxPoints: 4 },
      { id: 'q6-t5', step: 5, name: '3E 過載跳脫並亮 RL 紅燈', expected: '切斷運轉並點亮過載紅燈 RL', actual: `狀態:${motorRunLabel(s5.motors.M_YD)} / RL:${s5.lamps.RL ? '亮' : '滅'}`, passed: t5, points: t5 ? 4 : 0, maxPoints: 4 },
    ];
  },
  gradeCustom(wires, _sim, evalSnap, tests) {
    const ySnap = evalSnap(wires, { q1On: true, pb2Pressed: false, ydTimedOut: false, pb1Pressed: false, e3Tripped: false }, { KM1: true, KM3: true });
    const dSnap = evalSnap(wires, { q1On: true, pb2Pressed: false, ydTimedOut: true, pb1Pressed: false, e3Tripped: false }, { KM1: true, KM2: true });
    const yOk = !ySnap.shortCircuit && ySnap.motors.M_YD === 'running-y';
    const dOk = !dSnap.shortCircuit && dSnap.motors.M_YD === 'running-delta';
    const mainScore = (yOk ? 13 : 0) + (dOk ? 12 : 0);
    const ctrlScore = tests.reduce((acc, t) => acc + (t.passed ? 7 : 0), 0);
    return {
      mainScore,
      mainSummary: yOk && dOk ? 'Y 星點與 △ 繞組主電路完全正確' : '請檢查 KM3 星點短接與 KM1/KM2 接線',
      mainChecks: [
        { label: 'KM1 + KM3 閉合時形成正確 Y 接起動（X-Y-Z 短接星點）', passed: yOk },
        { label: 'KM1 + KM2 閉合時形成正確 △ 全壓運轉', passed: dOk },
      ],
      ctrlScore,
      ctrlSummary: ctrlScore === 35 ? 'Y-△ 限時切換、雙向互鎖與 3E 保護完全正確' : '部分控制迴路尚未完成',
      ctrlChecks: tests.map((t) => ({ label: t.name, passed: t.passed })),
    };
  },
};

/* ============================================================================
 * 第七題：三相感應電動機正反轉控制 (01300-104307B)
 * ========================================================================== */
const q7Steps: GuidedStep[] = [
  { id: 'q7-g', stage: 1, stageName: '階段一：接地系統', netCode: 'G', from: 'PE:1', to: 'GND:1', kind: 'ground', title: '線 G：PE 銅板 → 箱體接地', explanation: '連接金屬器具板接地端子 ⏚。' },
  { id: 'q7-h', stage: 1, stageName: '階段一：接地系統', netCode: 'H', from: 'PE:2', to: 'TB2:PE', kind: 'ground', title: '線 H：PE 銅板 → TB2(PE)', explanation: '連接三相馬達外殼接地端子。' },
  // Main 3-phase forward/reverse
  { id: 'q7-r', stage: 2, stageName: '階段二：三相正反轉主電路', netCode: 'R', from: 'TB1:R', to: 'Q1:L1', kind: 'main-l', title: 'R相：TB1(R) → Q1(R上)', explanation: 'R 相接入斷路器 Q1。' },
  { id: 'q7-s', stage: 2, stageName: '階段二：三相正反轉主電路', netCode: 'S', from: 'TB1:S', to: 'Q1:L2', kind: 'main-n', title: 'S相：TB1(S) → Q1(S上)', explanation: 'S 相接入斷路器 Q1。' },
  { id: 'q7-t', stage: 2, stageName: '階段二：三相正反轉主電路', netCode: 'T', from: 'TB1:T', to: 'Q1:L3', kind: 'main-load', title: 'T相：TB1(T) → Q1(T上)', explanation: 'T 相接入斷路器 Q1。' },
  { id: 'q7-a1', stage: 2, stageName: '階段二：三相正反轉主電路', netCode: 'A', from: 'Q1:T1', to: 'KM1:L1', kind: 'main-l', title: '線 A-1：Q1(R下) → KM1(L1)', explanation: 'R 相進入正轉接觸器 KM1。' },
  { id: 'q7-a2', stage: 2, stageName: '階段二：三相正反轉主電路', netCode: 'A', from: 'KM1:L1', to: 'KM2:L1', kind: 'main-l', title: '線 A-2：KM1(L1) → KM2(L1)', explanation: 'R 相跨接至反轉接觸器 KM2。' },
  { id: 'q7-b1', stage: 2, stageName: '階段二：三相正反轉主電路', netCode: 'B', from: 'Q1:T2', to: 'KM1:L2', kind: 'main-n', title: '線 B-1：Q1(S下) → KM1(L2)', explanation: 'S 相進入 KM1。' },
  { id: 'q7-b2', stage: 2, stageName: '階段二：三相正反轉主電路', netCode: 'B', from: 'KM1:L2', to: 'KM2:L2', kind: 'main-n', title: '線 B-2：KM1(L2) → KM2(L2)', explanation: 'S 相跨接至 KM2。' },
  { id: 'q7-c1', stage: 2, stageName: '階段二：三相正反轉主電路', netCode: 'C', from: 'Q1:T3', to: 'KM1:L3', kind: 'main-load', title: '線 C-1：Q1(T下) → KM1(L3)', explanation: 'T 相進入 KM1。' },
  { id: 'q7-c2', stage: 2, stageName: '階段二：三相正反轉主電路', netCode: 'C', from: 'KM1:L3', to: 'KM2:L3', kind: 'main-load', title: '線 C-2：KM1(L3) → KM2(L3)', explanation: 'T 相跨接至 KM2。' },
  { id: 'q7-d1', stage: 2, stageName: '階段二：三相正反轉主電路', netCode: 'D', from: 'KM1:T1', to: 'TB2:U', kind: 'main-l', title: '線 D-1：KM1(T1) → TB2(U)', explanation: '正轉輸出至 U 相。' },
  { id: 'q7-d2', stage: 2, stageName: '階段二：三相正反轉主電路', netCode: 'D', from: 'KM1:T1', to: 'KM2:T3', kind: 'main-l', title: '線 D-2：KM1(T1) → KM2(T3)', explanation: '對調 R、T 兩相達成三相馬達反轉！', tip: '三相馬達反轉需對調任兩相（KM1:T1↔KM2:T3、KM1:T3↔KM2:T1）。' },
  { id: 'q7-e1', stage: 2, stageName: '階段二：三相正反轉主電路', netCode: 'E', from: 'KM1:T2', to: 'TB2:V', kind: 'main-n', title: '線 E-1：KM1(T2) → TB2(V)', explanation: 'S 相直通至 V 相。' },
  { id: 'q7-e2', stage: 2, stageName: '階段二：三相正反轉主電路', netCode: 'E', from: 'KM1:T2', to: 'KM2:T2', kind: 'main-n', title: '線 E-2：KM1(T2) → KM2(T2)', explanation: '中相保持直通。' },
  { id: 'q7-f1', stage: 2, stageName: '階段二：三相正反轉主電路', netCode: 'F', from: 'KM1:T3', to: 'TB2:W', kind: 'main-load', title: '線 F-1：KM1(T3) → TB2(W)', explanation: '正轉輸出至 W 相。' },
  { id: 'q7-f2', stage: 2, stageName: '階段二：三相正反轉主電路', netCode: 'F', from: 'KM1:T3', to: 'KM2:T1', kind: 'main-load', title: '線 F-2：KM1(T3) → KM2(T1)', explanation: '對調至 KM2 左極完成換相。' },
  // Control power & Q1 Aux
  { id: 'q7-1', stage: 3, stageName: '階段三：控制電源與 Q1 跳脫警報', netCode: '1', from: 'TB1:R', to: 'Q2:L1', kind: 'control', title: '線 1：TB1(R) → Q2(上左)', explanation: '注意！控制電源取自 Q1 之前（電源側 R 相），以便 Q1 過載跳脫時仍可亮 YL 黃燈！', tip: 'Q2 取自 Q1 上端，即使 Q1 跳脫，WL 與 YL 警報燈依然有電！' },
  { id: 'q7-14', stage: 3, stageName: '階段三：控制電源與 Q1 跳脫警報', netCode: '14', from: 'TB1:T', to: 'Q2:N1', kind: 'control', title: '線 14：TB1(T) → Q2(上右)', explanation: '由電源側 T 相接至 Q2。' },
  { id: 'q7-2a', stage: 3, stageName: '階段三：控制電源與 Q1 跳脫警報', netCode: '2', from: 'Q2:L2', to: 'Q1:97', kind: 'control', title: '線 2：Q2(下左) → Q1(97 跳脫NO)', explanation: '接入 Q1 過載跳脫接點 97。' },
  { id: 'q7-2b', stage: 3, stageName: '階段三：控制電源與 Q1 跳脫警報', netCode: '2', from: 'Q1:97', to: 'KM1:53', kind: 'control', title: '線 2：Q1(97) → KM1(53 燈NO)', explanation: '供給正轉紅燈接點 KM1(53-54)。' },
  { id: 'q7-2c', stage: 3, stageName: '階段三：控制電源與 Q1 跳脫警報', netCode: '2', from: 'KM1:53', to: 'KM2:53', kind: 'control', title: '線 2：KM1(53) → KM2(53 燈NO)', explanation: '供給反轉綠燈接點 KM2(53-54)。' },
  { id: 'q7-2d', stage: 3, stageName: '階段三：控制電源與 Q1 跳脫警報', netCode: '2', from: 'KM2:53', to: 'TB:bL', kind: 'control', title: '線 2：KM2(53) → TB(b左)', explanation: '線 2 經 TB(b) 送往箱門按鈕 PB1、PB3 與電源燈 WL。' },
  { id: 'q7-2e', stage: 3, stageName: '階段三：控制電源與 Q1 跳脫警報', netCode: '2', from: 'TB:bR', to: 'PB1:1', kind: 'control', title: '線 2：TB(b右) → PB1(上)', explanation: '接入正轉停止按鈕 PB1。' },
  { id: 'q7-2f', stage: 3, stageName: '階段三：控制電源與 Q1 跳脫警報', netCode: '2', from: 'PB1:1', to: 'PB3:1', kind: 'control', title: '線 2：PB1(上) → PB3(上)', explanation: '並接反轉停止按鈕 PB3。' },
  { id: 'q7-2g', stage: 3, stageName: '階段三：控制電源與 Q1 跳脫警報', netCode: '2', from: 'PB3:1', to: 'WL:1', kind: 'control', title: '線 2：PB3(上) → WL(上)', explanation: '並接電源白燈 WL。' },
  { id: 'q7-3a', stage: 3, stageName: '階段三：控制電源與 Q1 跳脫警報', netCode: '3', from: 'Q1:98', to: 'TB:aL', kind: 'control', title: '線 3：Q1(98) → TB(a左)', explanation: 'Q1 過載跳脫信號經 TB(a) 送往箱門 YL 黃燈。' },
  { id: 'q7-3b', stage: 3, stageName: '階段三：控制電源與 Q1 跳脫警報', netCode: '3', from: 'TB:aR', to: 'YL:1', kind: 'control', title: '線 3：TB(a右) → YL(上)', explanation: '點亮過載跳脫黃燈 YL。' },
  { id: 'q7-13a', stage: 3, stageName: '階段三：控制電源與 Q1 跳脫警報', netCode: '13', from: 'Q2:N2', to: 'Q1:54', kind: 'control', title: '線 13：Q2(下右) → Q1(54 連動NO)', explanation: '共同回線 13 接 Q1 輔助接點 54（Q1 投入時閉合 53-54）。' },
  { id: 'q7-13b', stage: 3, stageName: '階段三：控制電源與 Q1 跳脫警報', netCode: '13', from: 'Q1:54', to: 'TB:iL', kind: 'control', title: '線 13：Q1(54) → TB(i左)', explanation: '共同回線經 TB(i) 送往箱門全部指示燈。' },
  { id: 'q7-13c', stage: 3, stageName: '階段三：控制電源與 Q1 跳脫警報', netCode: '13', from: 'TB:iR', to: 'WL:2', kind: 'control', title: '線 13：TB(i右) → WL(下)', explanation: '串接電源白燈 WL 下端。' },
  { id: 'q7-13d', stage: 3, stageName: '階段三：控制電源與 Q1 跳脫警報', netCode: '13', from: 'WL:2', to: 'YL:2', kind: 'control', title: '線 13：WL(下) → YL(下)', explanation: '串接 YL 下端。' },
  { id: 'q7-13e', stage: 3, stageName: '階段三：控制電源與 Q1 跳脫警報', netCode: '13', from: 'YL:2', to: 'RL:2', kind: 'control', title: '線 13：YL(下) → RL(下)', explanation: '串接正轉紅燈 RL 下端。' },
  { id: 'q7-13f', stage: 3, stageName: '階段三：控制電源與 Q1 跳脫警報', netCode: '13', from: 'RL:2', to: 'GL:2', kind: 'control', title: '線 13：RL(下) → GL(下)', explanation: '串接反轉綠燈 GL 下端。' },
  // Stage 4: Forward/Reverse Pushbuttons, Interlock & Pilot Lamps
  { id: 'q7-4a', stage: 4, stageName: '階段四：雙按鈕正反轉、互鎖與指示燈', netCode: '4', from: 'PB1:2', to: 'PB2:1', kind: 'control', title: '線 4：PB1(下) → PB2(上)', explanation: '正轉停止串接正轉啟動 PB2。' },
  { id: 'q7-4b', stage: 4, stageName: '階段四：雙按鈕正反轉、互鎖與指示燈', netCode: '4', from: 'PB2:1', to: 'TB:cR', kind: 'control', title: '線 4：PB2(上) → TB(c右)', explanation: '線 4 經 TB(c) 回器具板 KM1 自保持。' },
  { id: 'q7-4c', stage: 4, stageName: '階段四：雙按鈕正反轉、互鎖與指示燈', netCode: '4', from: 'TB:cL', to: 'KM1:13', kind: 'control', title: '線 4：TB(c左) → KM1(13 NO)', explanation: '正轉自保持接點入口。' },
  { id: 'q7-5a', stage: 4, stageName: '階段四：雙按鈕正反轉、互鎖與指示燈', netCode: '5', from: 'PB2:2', to: 'TB:eR', kind: 'control', title: '線 5：PB2(下) → TB(e右)', explanation: '正轉啟動出線經 TB(e) 返回器具板。' },
  { id: 'q7-5b', stage: 4, stageName: '階段四：雙按鈕正反轉、互鎖與指示燈', netCode: '5', from: 'TB:eL', to: 'KM1:14', kind: 'control', title: '線 5：TB(e左) → KM1(14 NO)', explanation: '與 KM1 自保持匯合。' },
  { id: 'q7-5c', stage: 4, stageName: '階段四：雙按鈕正反轉、互鎖與指示燈', netCode: '5', from: 'KM1:14', to: 'KM2:21', kind: 'control', title: '線 5：KM1(14) → KM2(21 互鎖)', explanation: '串接反轉接觸器常閉 21-22 互鎖。' },
  { id: 'q7-6', stage: 4, stageName: '階段四：雙按鈕正反轉、互鎖與指示燈', netCode: '6', from: 'KM2:22', to: 'KM1:A1', kind: 'control', title: '線 6：KM2(22) → KM1(A1 線圈)', explanation: '驅動正轉接觸器 KM1。' },
  { id: 'q7-7a', stage: 4, stageName: '階段四：雙按鈕正反轉、互鎖與指示燈', netCode: '7', from: 'PB3:2', to: 'PB4:1', kind: 'control', title: '線 7：PB3(下) → PB4(上)', explanation: '反轉停止串接反轉啟動 PB4。' },
  { id: 'q7-7b', stage: 4, stageName: '階段四：雙按鈕正反轉、互鎖與指示燈', netCode: '7', from: 'PB4:1', to: 'TB:dR', kind: 'control', title: '線 7：PB4(上) → TB(d右)', explanation: '線 7 經 TB(d) 回器具板 KM2 自保持。' },
  { id: 'q7-7c', stage: 4, stageName: '階段四：雙按鈕正反轉、互鎖與指示燈', netCode: '7', from: 'TB:dL', to: 'KM2:13', kind: 'control', title: '線 7：TB(d左) → KM2(13 NO)', explanation: '反轉自保持接點入口。' },
  { id: 'q7-8a', stage: 4, stageName: '階段四：雙按鈕正反轉、互鎖與指示燈', netCode: '8', from: 'PB4:2', to: 'TB:fR', kind: 'control', title: '線 8：PB4(下) → TB(f右)', explanation: '反轉啟動出線經 TB(f) 返回器具板。' },
  { id: 'q7-8b', stage: 4, stageName: '階段四：雙按鈕正反轉、互鎖與指示燈', netCode: '8', from: 'TB:fL', to: 'KM2:14', kind: 'control', title: '線 8：TB(f左) → KM2(14 NO)', explanation: '與 KM2 自保持匯合。' },
  { id: 'q7-8c', stage: 4, stageName: '階段四：雙按鈕正反轉、互鎖與指示燈', netCode: '8', from: 'KM2:14', to: 'KM1:21', kind: 'control', title: '線 8：KM2(14) → KM1(21 互鎖)', explanation: '串接正轉接觸器常閉 21-22 互鎖。' },
  { id: 'q7-9', stage: 4, stageName: '階段四：雙按鈕正反轉、互鎖與指示燈', netCode: '9', from: 'KM1:22', to: 'KM2:A1', kind: 'control', title: '線 9：KM1(22) → KM2(A1 線圈)', explanation: '驅動反轉接觸器 KM2。' },
  { id: 'q7-10a', stage: 4, stageName: '階段四：雙按鈕正反轉、互鎖與指示燈', netCode: '10', from: 'KM1:A2', to: 'KM2:A2', kind: 'control', title: '線 10：KM1(A2) → KM2(A2)', explanation: '匯合正反轉接觸器線圈回線。' },
  { id: 'q7-10b', stage: 4, stageName: '階段四：雙按鈕正反轉、互鎖與指示燈', netCode: '10', from: 'KM2:A2', to: 'Q1:53', kind: 'control', title: '線 10：KM2(A2) → Q1(53 連動NO)', explanation: '經 Q1 主開關輔助接點 53-54，確保 Q1 切斷或跳脫時接觸器無法吸磁。' },
  { id: 'q7-11a', stage: 4, stageName: '階段四：雙按鈕正反轉、互鎖與指示燈', netCode: '11', from: 'KM1:54', to: 'TB:gL', kind: 'control', title: '線 11：KM1(54) → TB(g左)', explanation: '正轉指示燈信號經 TB(g)。' },
  { id: 'q7-11b', stage: 4, stageName: '階段四：雙按鈕正反轉、互鎖與指示燈', netCode: '11', from: 'TB:gR', to: 'RL:1', kind: 'control', title: '線 11：TB(g右) → RL(上)', explanation: '點亮正轉紅燈 RL。' },
  { id: 'q7-12a', stage: 4, stageName: '階段四：雙按鈕正反轉、互鎖與指示燈', netCode: '12', from: 'KM2:54', to: 'TB:hL', kind: 'control', title: '線 12：KM2(54) → TB(h左)', explanation: '反轉指示燈信號經 TB(h)。' },
  { id: 'q7-12b', stage: 4, stageName: '階段四：雙按鈕正反轉、互鎖與指示燈', netCode: '12', from: 'TB:hR', to: 'GL:1', kind: 'control', title: '線 12：TB(h右) → GL(上)', explanation: '點亮反轉綠燈 GL，完成第七題全盤接線！' },
];

export const Q7_SPEC: QuestionSpec = {
  id: 'q7',
  numberLabel: '第七題',
  code: '01300-104307B',
  title: '三相感應電動機正反轉控制',
  shortTitle: '三相正反轉',
  powerSpec: '3Ø 3W AC220V 60Hz',
  accentHex: '#BE123C',
  schematicImg: publicAsset('assets/q7_schematic.png'),
  layoutImg: publicAsset('assets/q7_layout.png'),
  tbSplitX: 848,
  powerSources: { mode: '3p', R: 'TB1:R', S: 'TB1:S', T: 'TB1:T' },
  peTerminals: ['PE:1', 'PE:2', 'PE:3', 'PE:4'],
  requiredGroundTargets: [
    { terminal: 'GND:1', label: '線 G：PE 銅板 → 箱體接地 ⏚' },
    { terminal: 'TB2:PE', label: '線 H：PE 銅板 → TB2:PE (馬達外殼)' },
  ],
  devices: [
    { id: 'TB1', label: 'TB1', subtitle: '3Ø 電源', x: 102, y: 40, w: 120, h: 48, kind: 'terminal' },
    { id: 'Q1', label: 'Q1', subtitle: '馬達保護開關(含輔)', x: 34, y: 126, w: 196, h: 128, kind: 'breaker' },
    { id: 'Q2', label: 'Q2', subtitle: '2P 控制開關', x: 248, y: 126, w: 84, h: 128, kind: 'breaker' },
    { id: 'KM1', label: 'KM1', subtitle: '正轉接觸器', x: 348, y: 112, w: 196, h: 268, kind: 'contactor', coilId: 'KM1', face: 'side-coil' },
    { id: 'KM2', label: 'KM2', subtitle: '反轉接觸器', x: 560, y: 112, w: 196, h: 268, kind: 'contactor', coilId: 'KM2', face: 'side-coil' },
    { id: 'PE', label: 'PE', subtitle: '接地銅板', x: 64, y: 586, w: 152, h: 48, kind: 'ground' },
    { id: 'GND', label: '⏚', subtitle: '箱體接地', x: 246, y: 586, w: 48, h: 48, kind: 'ground' },
    { id: 'TB2', label: 'TB2', subtitle: '三相馬達 3HP', x: 334, y: 578, w: 192, h: 66, kind: 'terminal' },
    { id: 'TB', label: 'TB', subtitle: '9P 端子台', x: 804, y: 274, w: 88, h: 374, kind: 'tb-bridge', rows: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'] },
    { id: 'WL', label: 'WL', subtitle: '電源 白', x: 924, y: 112, w: 52, h: 66, kind: 'lamp', lampColor: 'white', lampId: 'WL' },
    { id: 'YL', label: 'YL', subtitle: '跳脫 黃', x: 980, y: 112, w: 52, h: 66, kind: 'lamp', lampColor: 'amber', lampId: 'YL' },
    { id: 'RL', label: 'RL', subtitle: '正轉 紅', x: 1036, y: 112, w: 52, h: 66, kind: 'lamp', lampColor: 'red', lampId: 'RL' },
    { id: 'GL', label: 'GL', subtitle: '反轉 綠', x: 1092, y: 112, w: 52, h: 66, kind: 'lamp', lampColor: 'green', lampId: 'GL' },
    { id: 'PB1', label: 'PB1(b)', subtitle: '正轉停', x: 924, y: 246, w: 52, h: 70, kind: 'button' },
    { id: 'PB2', label: 'PB2(a)', subtitle: '正轉啟', x: 980, y: 246, w: 52, h: 70, kind: 'button' },
    { id: 'PB3', label: 'PB3(b)', subtitle: '反轉停', x: 1036, y: 246, w: 52, h: 70, kind: 'button' },
    { id: 'PB4', label: 'PB4(a)', subtitle: '反轉啟', x: 1092, y: 246, w: 52, h: 70, kind: 'button' },
  ],
  terminals: [
    { id: 'TB1:R', deviceId: 'TB1', label: 'R', x: 124, y: 66, zone: 'panel', role: '電源 R', detail: '3Ø 220V R 相', circuitGroup: 'main' },
    { id: 'TB1:S', deviceId: 'TB1', label: 'S', x: 162, y: 66, zone: 'panel', role: '電源 S', detail: '3Ø 220V S 相', circuitGroup: 'main' },
    { id: 'TB1:T', deviceId: 'TB1', label: 'T', x: 200, y: 66, zone: 'panel', role: '電源 T', detail: '3Ø 220V T 相', circuitGroup: 'main' },
    // Q1 main + aux (53/54, 97/98)
    { id: 'Q1:53', deviceId: 'Q1', label: '53', x: 54, y: 150, zone: 'panel', role: 'Q1 連動NO 53', detail: 'Q1 ON 時閉合 53-54 (線 10)', circuitGroup: 'control' },
    { id: 'Q1:54', deviceId: 'Q1', label: '54', x: 54, y: 232, zone: 'panel', role: 'Q1 連動NO 54', detail: '接線 13', circuitGroup: 'control' },
    { id: 'Q1:97', deviceId: 'Q1', label: '97', x: 54, y: 178, zone: 'panel', role: 'Q1 跳脫NO 97', detail: 'Q1 過載跳脫時閉合 97-98 (線 2)', circuitGroup: 'control' },
    { id: 'Q1:98', deviceId: 'Q1', label: '98', x: 54, y: 206, zone: 'panel', role: 'Q1 跳脫NO 98', detail: '線 3 點亮 YL 黃燈', circuitGroup: 'control' },
    { id: 'Q1:L1', deviceId: 'Q1', label: 'R上', x: 128, y: 150, zone: 'panel', role: 'Q1 R上', detail: '主電源 R 進線', circuitGroup: 'main' },
    { id: 'Q1:L2', deviceId: 'Q1', label: 'S上', x: 164, y: 150, zone: 'panel', role: 'Q1 S上', detail: '主電源 S 進線', circuitGroup: 'main' },
    { id: 'Q1:L3', deviceId: 'Q1', label: 'T上', x: 200, y: 150, zone: 'panel', role: 'Q1 T上', detail: '主電源 T 進線', circuitGroup: 'main' },
    { id: 'Q1:T1', deviceId: 'Q1', label: 'R下', x: 128, y: 232, zone: 'panel', role: 'Q1 R下', detail: '線 A', circuitGroup: 'main' },
    { id: 'Q1:T2', deviceId: 'Q1', label: 'S下', x: 164, y: 232, zone: 'panel', role: 'Q1 S下', detail: '線 B', circuitGroup: 'main' },
    { id: 'Q1:T3', deviceId: 'Q1', label: 'T下', x: 200, y: 232, zone: 'panel', role: 'Q1 T下', detail: '線 C', circuitGroup: 'main' },
    // Q2 2P
    { id: 'Q2:L1', deviceId: 'Q2', label: '上左', x: 270, y: 150, zone: 'panel', role: 'Q2 進R', detail: '線 1', circuitGroup: 'control' },
    { id: 'Q2:N1', deviceId: 'Q2', label: '上右', x: 310, y: 150, zone: 'panel', role: 'Q2 進T', detail: '線 14', circuitGroup: 'control' },
    { id: 'Q2:L2', deviceId: 'Q2', label: '下左', x: 270, y: 232, zone: 'panel', role: 'Q2 出2', detail: '線 2', circuitGroup: 'control' },
    { id: 'Q2:N2', deviceId: 'Q2', label: '下右', x: 310, y: 232, zone: 'panel', role: 'Q2 出13', detail: '線 13', circuitGroup: 'control' },
    ...makeExamContactorTerminals('KM1', 348, 112, 'KM1 正轉接觸器', 'no5354'),
    ...makeExamContactorTerminals('KM2', 560, 112, 'KM2 反轉接觸器', 'no5354'),
    // PE, GND, TB2
    { id: 'PE:1', deviceId: 'PE', label: 'E1', x: 84, y: 610, zone: 'panel', role: '接地銅板 #1', detail: '線 G', circuitGroup: 'ground' },
    { id: 'PE:2', deviceId: 'PE', label: 'E2', x: 122, y: 610, zone: 'panel', role: '接地銅板 #2', detail: '線 H', circuitGroup: 'ground' },
    { id: 'PE:3', deviceId: 'PE', label: 'E3', x: 160, y: 610, zone: 'panel', role: '接地銅板 #3', detail: '預留', circuitGroup: 'ground' },
    { id: 'PE:4', deviceId: 'PE', label: 'E4', x: 198, y: 610, zone: 'panel', role: '接地銅板 #4', detail: '預留', circuitGroup: 'ground' },
    { id: 'GND:1', deviceId: 'GND', label: '⏚', x: 270, y: 610, zone: 'panel', role: '箱體接地', detail: '線 G', circuitGroup: 'ground' },
    { id: 'TB2:U', deviceId: 'TB2', label: 'U', x: 358, y: 598, zone: 'panel', role: '馬達 U', detail: '線 D', circuitGroup: 'main' },
    { id: 'TB2:V', deviceId: 'TB2', label: 'V', x: 406, y: 598, zone: 'panel', role: '馬達 V', detail: '線 E', circuitGroup: 'main' },
    { id: 'TB2:W', deviceId: 'TB2', label: 'W', x: 454, y: 598, zone: 'panel', role: '馬達 W', detail: '線 F', circuitGroup: 'main' },
    { id: 'TB2:PE', deviceId: 'TB2', label: 'PE', x: 502, y: 598, zone: 'panel', role: '馬達 PE', detail: '線 H', circuitGroup: 'ground' },
    ...makeTbBridgeTerminals(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'], 'TB', 804, 274, 41),
    // Door Lamps & 4 Pushbuttons
    { id: 'WL:1', deviceId: 'WL', label: '上', x: 944, y: 132, zone: 'door', role: 'WL 白燈上', detail: '線 2', circuitGroup: 'control' },
    { id: 'WL:2', deviceId: 'WL', label: '下', x: 944, y: 162, zone: 'door', role: 'WL 白燈下', detail: '線 13', circuitGroup: 'control' },
    { id: 'YL:1', deviceId: 'YL', label: '上', x: 1000, y: 132, zone: 'door', role: 'YL 跳脫黃上', detail: '線 3', circuitGroup: 'control' },
    { id: 'YL:2', deviceId: 'YL', label: '下', x: 1000, y: 162, zone: 'door', role: 'YL 跳脫黃下', detail: '線 13', circuitGroup: 'control' },
    { id: 'RL:1', deviceId: 'RL', label: '上', x: 1056, y: 132, zone: 'door', role: 'RL 正轉紅上', detail: '線 11', circuitGroup: 'control' },
    { id: 'RL:2', deviceId: 'RL', label: '下', x: 1056, y: 162, zone: 'door', role: 'RL 正轉紅下', detail: '線 13', circuitGroup: 'control' },
    { id: 'GL:1', deviceId: 'GL', label: '上', x: 1112, y: 132, zone: 'door', role: 'GL 反轉綠上', detail: '線 12', circuitGroup: 'control' },
    { id: 'GL:2', deviceId: 'GL', label: '下', x: 1112, y: 162, zone: 'door', role: 'GL 反轉綠下', detail: '線 13', circuitGroup: 'control' },
    { id: 'PB1:1', deviceId: 'PB1', label: 'b上', x: 944, y: 266, zone: 'door', role: 'PB1 正轉停上', detail: '線 2', circuitGroup: 'control' },
    { id: 'PB1:2', deviceId: 'PB1', label: 'b下', x: 944, y: 298, zone: 'door', role: 'PB1 正轉停下', detail: '線 4', circuitGroup: 'control' },
    { id: 'PB2:1', deviceId: 'PB2', label: 'a上', x: 1000, y: 266, zone: 'door', role: 'PB2 正轉啟上', detail: '線 4', circuitGroup: 'control' },
    { id: 'PB2:2', deviceId: 'PB2', label: 'a下', x: 1000, y: 298, zone: 'door', role: 'PB2 正轉啟下', detail: '線 5', circuitGroup: 'control' },
    { id: 'PB3:1', deviceId: 'PB3', label: 'b上', x: 1056, y: 266, zone: 'door', role: 'PB3 反轉停上', detail: '線 2', circuitGroup: 'control' },
    { id: 'PB3:2', deviceId: 'PB3', label: 'b下', x: 1056, y: 298, zone: 'door', role: 'PB3 反轉停下', detail: '線 7', circuitGroup: 'control' },
    { id: 'PB4:1', deviceId: 'PB4', label: 'a上', x: 1112, y: 266, zone: 'door', role: 'PB4 反轉啟上', detail: '線 7', circuitGroup: 'control' },
    { id: 'PB4:2', deviceId: 'PB4', label: 'a下', x: 1112, y: 298, zone: 'door', role: 'PB4 反轉啟下', detail: '線 8', circuitGroup: 'control' },
  ],
  guidedSteps: arrangeTeachingOrder(q7Steps),
  standardWires: stepsToStandardWires(q7Steps),
  wireCodeRef: [
    { code: 'A~F', section: '主電路', description: 'Q1 → KM1(正轉) 與 KM2(反轉對調 R/T) → TB2(U,V,W)' },
    { code: 'G / H', section: '接地', description: 'PE 銅板 → 箱體接地 ⏚ 與 TB2:PE' },
    { code: '1 / 14 / 2 / 13', section: '控制電路', description: '由 Q1 電源側取電經 Q2 供電，確保跳脫時 WL 與 YL 仍亮' },
    { code: '3 / 10', section: '控制電路', description: 'Q1(97-98) 跳脫點亮 YL；Q1(53-54) 連動控制線圈回線' },
    { code: '4~9 / 11~12', section: '控制電路', description: 'PB1/PB2 正轉自保持 (RL 紅燈)；PB3/PB4 反轉自保持 (GL 綠燈)' },
  ],
  examTips: [
    { title: 'Q2 控制電源必須取自 Q1 之前 (TB1 側)', body: '如此當 Q1 過載跳脫時，控制電路仍保有電源能點亮 YL 跳脫黃燈。' },
    { title: 'Q1 兩組輔助接點功能不同不可混淆', body: '53-54 為投入導通（串接接觸器回線）；97-98 為跳脫警報（點亮 YL 黃燈）。' },
    { title: '三相正反轉於下端對調 D(T1) 與 F(T3)', body: 'KM1:T1 接 KM2:T3、KM1:T3 接 KM2:T1，並搭配 21-22 雙向互鎖。' },
    { title: '正反轉各自配備獨立停止與啟動按鈕', body: '正轉中需先按 PB1 停止，方能再按 PB4 切換反轉。' },
  ],
  coilDefs: [
    { id: 'KM1', t1: 'KM1:A1', t2: 'KM1:A2' },
    { id: 'KM2', t1: 'KM2:A1', t2: 'KM2:A2' },
  ],
  lamps: [
    { id: 'WL', label: 'WL 電源', role: '白燈', color: 'white', t1: 'WL:1', t2: 'WL:2' },
    { id: 'YL', label: 'YL 跳脫', role: '黃燈', color: 'amber', t1: 'YL:1', t2: 'YL:2' },
    { id: 'RL', label: 'RL 正轉', role: '紅燈', color: 'red', t1: 'RL:1', t2: 'RL:2' },
    { id: 'GL', label: 'GL 反轉', role: '綠燈', color: 'green', t1: 'GL:1', t2: 'GL:2' },
  ],
  motors: [
    { id: 'M1', name: '三相感應電動機', subtitle: '3Ø 220V 3HP (U/V/W)', mode: 'three-phase-rev', terminals: ['TB2:U', 'TB2:V', 'TB2:W'] },
  ],
  auxLoads: [],
  controls: [
    { id: 'q1On', label: 'Q1 & Q2 總電源', sublabel: '3Ø 220V 送電', kind: 'toggle', tone: 'emerald' },
    { id: 'pb2Pressed', label: 'PB2 正轉啟動', sublabel: '啟動正轉並亮 RL', kind: 'momentary', tone: 'sky' },
    { id: 'pb1Pressed', label: 'PB1 正轉停止', sublabel: '停止正轉運轉', kind: 'momentary', tone: 'slate' },
    { id: 'pb4Pressed', label: 'PB4 反轉啟動', sublabel: '啟動反轉並亮 GL', kind: 'momentary', tone: 'indigo' },
    { id: 'pb3Pressed', label: 'PB3 反轉停止', sublabel: '停止反轉運轉', kind: 'momentary', tone: 'slate' },
    { id: 'q1Tripped', label: 'Q1 過載跳脫模擬', sublabel: '切斷主開關並亮 YL 黃燈', kind: 'toggle', tone: 'amber' },
  ],
  defaultInputs: { q1On: false, pb1Pressed: false, pb2Pressed: false, pb3Pressed: false, pb4Pressed: false, q1Tripped: false },
  mainPowerBreakerKey: 'q1On',
  tbRows: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'],
  addInternalEdges(add, inputs, coils) {
    for (const row of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']) add(`TB:${row}L`, `TB:${row}R`);
    if (inputs.q1On) {
      add('Q2:L1', 'Q2:L2');
      add('Q2:N1', 'Q2:N2');
      if (!inputs.q1Tripped) {
        add('Q1:L1', 'Q1:T1');
        add('Q1:L2', 'Q1:T2');
        add('Q1:L3', 'Q1:T3');
        add('Q1:53', 'Q1:54');
      } else {
        add('Q1:97', 'Q1:98');
      }
    }
    if (!inputs.pb1Pressed) add('PB1:1', 'PB1:2');
    if (inputs.pb2Pressed) add('PB2:1', 'PB2:2');
    if (!inputs.pb3Pressed) add('PB3:1', 'PB3:2');
    if (inputs.pb4Pressed) add('PB4:1', 'PB4:2');

    for (const mc of ['KM1', 'KM2']) {
      if (coils[mc]) {
        add(`${mc}:L1`, `${mc}:T1`);
        add(`${mc}:L2`, `${mc}:T2`);
        add(`${mc}:L3`, `${mc}:T3`);
        add(`${mc}:13`, `${mc}:14`);
        add(`${mc}:53`, `${mc}:54`);
      } else {
        add(`${mc}:21`, `${mc}:22`);
        add(`${mc}:61`, `${mc}:62`);
      }
    }
  },
  runTests(wires, sim) {
    const s1 = sim(wires, { q1On: true, pb1Pressed: false, pb2Pressed: false, pb3Pressed: false, pb4Pressed: false, q1Tripped: false });
    const t1 = !s1.shortCircuit && s1.lamps.WL && s1.motors.M1 === 'stopped';
    const s2a = sim(wires, { q1On: true, pb1Pressed: false, pb2Pressed: true, pb3Pressed: false, pb4Pressed: false, q1Tripped: false }, s1.coils);
    const s2 = sim(wires, { q1On: true, pb1Pressed: false, pb2Pressed: false, pb3Pressed: false, pb4Pressed: false, q1Tripped: false }, s2a.coils);
    const t2 = !s2.shortCircuit && s2.motors.M1 === 'forward' && s2.lamps.RL && !s2.lamps.GL;
    // Test electrical interlock: pressing PB4 during forward must NOT energize KM2!
    const s3 = sim(wires, { q1On: true, pb1Pressed: false, pb2Pressed: false, pb3Pressed: false, pb4Pressed: true, q1Tripped: false }, s2.coils);
    const t3 = !s3.shortCircuit && s3.motors.M1 === 'forward' && !s3.coils.KM2;
    const s4a = sim(wires, { q1On: true, pb1Pressed: true, pb2Pressed: false, pb3Pressed: false, pb4Pressed: false, q1Tripped: false }, s2.coils);
    const s4b = sim(wires, { q1On: true, pb1Pressed: false, pb2Pressed: false, pb3Pressed: false, pb4Pressed: true, q1Tripped: false }, s4a.coils);
    const s4 = sim(wires, { q1On: true, pb1Pressed: false, pb2Pressed: false, pb3Pressed: false, pb4Pressed: false, q1Tripped: false }, s4b.coils);
    const t4 = !s4.shortCircuit && s4.motors.M1 === 'reverse' && s4.lamps.GL && !s4.lamps.RL;
    const s5 = sim(wires, { q1On: true, pb1Pressed: false, pb2Pressed: false, pb3Pressed: false, pb4Pressed: false, q1Tripped: true }, s4.coils);
    const t5 = !s5.shortCircuit && s5.motors.M1 === 'stopped' && s5.lamps.YL && s5.lamps.WL;

    return [
      { id: 'q7-t1', step: 1, name: '送電待機指示', expected: 'WL 電源白燈亮，馬達停止', actual: `WL:${s1.lamps.WL ? '亮' : '滅'} / 馬達:${motorRunLabel(s1.motors.M1)}`, passed: t1, points: t1 ? 4 : 0, maxPoints: 4 },
      { id: 'q7-t2', step: 2, name: '按 PB2 正轉自保持', expected: '馬達正轉、RL 紅燈亮', actual: `馬達:${motorRunLabel(s2.motors.M1)} / RL:${s2.lamps.RL ? '亮' : '滅'}`, passed: t2, points: t2 ? 4 : 0, maxPoints: 4 },
      { id: 'q7-t3', step: 3, name: '運轉中電氣互鎖驗證', expected: '正轉時按 PB4 不會吸磁 KM2（無短路）', actual: s3.shortCircuit ? '發生短路！' : `維持:${motorRunLabel(s3.motors.M1)} / KM2:${s3.coils.KM2 ? 'ON' : 'OFF'}`, passed: t3, points: t3 ? 4 : 0, maxPoints: 4 },
      { id: 'q7-t4', step: 4, name: '停機後按 PB4 反轉自保持', expected: '馬達反轉、GL 綠燈亮', actual: `馬達:${motorRunLabel(s4.motors.M1)} / GL:${s4.lamps.GL ? '亮' : '滅'}`, passed: t4, points: t4 ? 4 : 0, maxPoints: 4 },
      { id: 'q7-t5', step: 5, name: 'Q1 過載跳脫亮 YL 黃燈', expected: '馬達停止、YL 黃燈與 WL 白燈亮', actual: `馬達:${motorRunLabel(s5.motors.M1)} / YL:${s5.lamps.YL ? '亮' : '滅'}`, passed: t5, points: t5 ? 4 : 0, maxPoints: 4 },
    ];
  },
  gradeCustom(wires, _sim, evalSnap, tests) {
    const fwd = evalSnap(wires, { q1On: true, pb1Pressed: false, pb2Pressed: false, pb3Pressed: false, pb4Pressed: false, q1Tripped: false }, { KM1: true });
    const rev = evalSnap(wires, { q1On: true, pb1Pressed: false, pb2Pressed: false, pb3Pressed: false, pb4Pressed: false, q1Tripped: false }, { KM2: true });
    const fwdOk = !fwd.shortCircuit && fwd.motors.M1 === 'forward';
    const revOk = !rev.shortCircuit && rev.motors.M1 === 'reverse';
    const mainScore = (fwdOk ? 13 : 0) + (revOk ? 12 : 0);
    const ctrlScore = tests.reduce((acc, t) => acc + (t.passed ? 7 : 0), 0);
    return {
      mainScore,
      mainSummary: fwdOk && revOk ? '三相正反轉主電路換相完全正確' : '請檢查 KM1 / KM2 下端換相接線',
      mainChecks: [
        { label: 'KM1 吸磁時三相馬達正轉 (R-S-T → U-V-W)', passed: fwdOk },
        { label: 'KM2 吸磁時三相馬達反轉 (R/T 對調)', passed: revOk },
      ],
      ctrlScore,
      ctrlSummary: ctrlScore === 35 ? '正反轉互鎖、四顆按鈕與 Q1 跳脫警報完全正確' : '部分控制迴路尚未完成',
      ctrlChecks: tests.map((t) => ({ label: t.name, passed: t.passed })),
    };
  },
};
