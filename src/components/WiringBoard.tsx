import React, { useMemo, useRef, useState } from 'react';
import {
  DeviceBox,
  DeviceStyleKind,
  GuidedStep,
  QuestionSimResult,
  QuestionSpec,
  TerminalDef,
  Wire,
  WireKind,
  getWireKindMetaForQuestion,
} from '../data/questionTypes';
import { DiagnosticItem, getTerminalWireCounts, isStepCompleted } from '../engine/circuitSimulator';
import { routeWires } from '../engine/wireRouter';

interface WiringBoardProps {
  spec: QuestionSpec;
  wires: Wire[];
  selectedTerminalId: string | null;
  activeWireKind: WireKind;
  guidedStep: GuidedStep | null;
  showGuidedHighlight: boolean;
  showNetLabels: boolean;
  powerTestMode: boolean;
  /** 送電測試且總電源合上時，先藏起導線，切斷後再顯示。 */
  hideWires?: boolean;
  simResult: QuestionSimResult | null;
  diagnostics: DiagnosticItem[];
  onTerminalClick: (terminalId: string) => void;
  onWireClick: (wireId: string) => void;
  onBackgroundClick: () => void;
}

const VIEWBOX_W = 1400;
const VIEWBOX_H = 840;
const CONTENT_OFFSET_Y = 28;
const LENS_PX = 188;
const LENS_MAG = 3.2;

interface DevicePalette {
  headerBg: string;
  headerText: string;
  bodyBg: string;
  border: string;
  badgeBg: string;
  badgeText: string;
}

const SKY_PALETTE: DevicePalette = {
  headerBg: '#0369A1',
  headerText: '#FFFFFF',
  bodyBg: '#F0F9FF',
  border: '#0284C7',
  badgeBg: '#E0F2FE',
  badgeText: '#0C4A6E',
};

const GREEN_PALETTE: DevicePalette = {
  headerBg: '#15803D',
  headerText: '#FFFFFF',
  bodyBg: '#F0FDF4',
  border: '#16A34A',
  badgeBg: '#DCFCE7',
  badgeText: '#14532D',
};

function getDevicePalette(
  kind: DeviceStyleKind,
  energized: boolean,
  tone?: 'sky' | 'green'
): DevicePalette {
  if (tone === 'sky') return SKY_PALETTE;
  if (tone === 'green') return GREEN_PALETTE;
  if (energized) {
    if (kind === 'contactor') {
      return {
        headerBg: '#047857',
        headerText: '#FFFFFF',
        bodyBg: '#ECFDF5',
        border: '#059669',
        badgeBg: '#D1FAE5',
        badgeText: '#065F46',
      };
    }
    if (kind === 'relay' || kind === 'special') {
      return {
        headerBg: '#B45309',
        headerText: '#FFFFFF',
        bodyBg: '#FEFCE8',
        border: '#D97706',
        badgeBg: '#FEF3C7',
        badgeText: '#92400E',
      };
    }
  }

  switch (kind) {
    case 'breaker':
      return {
        headerBg: '#1E293B',
        headerText: '#F8FAFC',
        bodyBg: '#F8FAFC',
        border: '#334155',
        badgeBg: '#E2E8F0',
        badgeText: '#0F172A',
      };
    case 'contactor':
      return {
        headerBg: '#1D4ED8',
        headerText: '#FFFFFF',
        bodyBg: '#F0F6FF',
        border: '#2563EB',
        badgeBg: '#DBEAFE',
        badgeText: '#1E3A8A',
      };
    case 'overload':
      return {
        headerBg: '#B45309',
        headerText: '#FFFFFF',
        bodyBg: '#FFFBEB',
        border: '#D97706',
        badgeBg: '#FEF3C7',
        badgeText: '#78350F',
      };
    case 'relay':
      return {
        headerBg: '#0F766E',
        headerText: '#FFFFFF',
        bodyBg: '#F0FDFA',
        border: '#0D9488',
        badgeBg: '#CCFBF1',
        badgeText: '#134E4A',
      };
    case 'fuse':
      return {
        headerBg: '#C2410C',
        headerText: '#FFFFFF',
        bodyBg: '#FFF7ED',
        border: '#EA580C',
        badgeBg: '#FFEDD5',
        badgeText: '#7C2D12',
      };
    case 'ground':
      return GREEN_PALETTE;
    case 'sensor':
    case 'special':
      return {
        headerBg: '#4338CA',
        headerText: '#FFFFFF',
        bodyBg: '#EEF2FF',
        border: '#4F46E5',
        badgeBg: '#E0E7FF',
        badgeText: '#312E81',
      };
    case 'tb-bridge':
      return {
        headerBg: '#334155',
        headerText: '#FFFFFF',
        bodyBg: '#F8FAFC',
        border: '#475569',
        badgeBg: '#E2E8F0',
        badgeText: '#1E293B',
      };
    case 'terminal':
      return {
        headerBg: '#475569',
        headerText: '#FFFFFF',
        bodyBg: '#F8FAFC',
        border: '#64748B',
        badgeBg: '#E2E8F0',
        badgeText: '#334155',
      };
    case 'lamp':
      return {
        headerBg: '#1E293B',
        headerText: '#F8FAFC',
        bodyBg: '#FFFFFF',
        border: '#475569',
        badgeBg: '#F1F5F9',
        badgeText: '#0F172A',
      };
    case 'button':
    case 'selector':
      return SKY_PALETTE;
  }
}

function lampLensColor(color?: 'red' | 'amber' | 'green' | 'white', lit?: boolean) {
  if (color === 'red') {
    return {
      fill: lit ? '#EF4444' : '#FCA5A5',
      ring: lit ? '#B91C1C' : '#DC2626',
      glow: 'rgba(239, 68, 68, 0.45)',
    };
  }
  if (color === 'amber') {
    return {
      fill: lit ? '#F59E0B' : '#FDE68A',
      ring: lit ? '#B45309' : '#D97706',
      glow: 'rgba(245, 158, 11, 0.48)',
    };
  }
  if (color === 'green') {
    return {
      fill: lit ? '#10B981' : '#A7F3D0',
      ring: lit ? '#047857' : '#059669',
      glow: 'rgba(16, 185, 129, 0.45)',
    };
  }
  return {
    fill: lit ? '#FACC15' : '#E2E8F0',
    ring: lit ? '#A16207' : '#94A3B8',
    glow: 'rgba(250, 204, 21, 0.95)',
  };
}

function rectOverlapsTerminals(
  rx: number,
  ry: number,
  rw: number,
  rh: number,
  terms: TerminalDef[],
  pad = 13
): boolean {
  for (const t of terms) {
    if (
      t.x + pad > rx &&
      t.x - pad < rx + rw &&
      t.y + pad > ry &&
      t.y - pad < ry + rh
    ) {
      return true;
    }
  }
  return false;
}

export const WiringBoard: React.FC<WiringBoardProps> = ({
  spec,
  wires,
  selectedTerminalId,
  activeWireKind,
  guidedStep,
  showGuidedHighlight,
  showNetLabels,
  powerTestMode,
  hideWires = false,
  simResult,
  diagnostics,
  onTerminalClick,
  onWireClick,
  onBackgroundClick,
}) => {
  const [hoveredTerminalId, setHoveredTerminalId] = useState<string | null>(null);
  const [hoveredWireId, setHoveredWireId] = useState<string | null>(null);
  const [cursorSvg, setCursorSvg] = useState<{ x: number; y: number } | null>(null);
  const [magnifierOn, setMagnifierOn] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const lensSvgRef = useRef<SVGSVGElement>(null);

  const termMap = useMemo(
    () => Object.fromEntries(spec.terminals.map((t) => [t.id, t])),
    [spec.terminals]
  );

  const terminalFace = (id: string) => {
    const terminal = termMap[id];
    if (!terminal) return id;
    const device = spec.devices.find((item) => item.id === terminal.deviceId);
    return `${device?.label ?? terminal.deviceId} ${terminal.label}`;
  };

  const termsByDevice = useMemo(() => {
    const map: Record<string, TerminalDef[]> = {};
    for (const t of spec.terminals) {
      if (!map[t.deviceId]) map[t.deviceId] = [];
      map[t.deviceId].push(t);
    }
    return map;
  }, [spec.terminals]);

  const wireCounts = useMemo(() => getTerminalWireCounts(spec, wires), [spec, wires]);

  const wireRoutes = useMemo(() => {
    const pairs: { id: string; a: TerminalDef; b: TerminalDef }[] = [];
    for (const w of wires) {
      const a = termMap[w.from];
      const b = termMap[w.to];
      if (a && b) pairs.push({ id: w.id, a, b });
    }
    return routeWires(pairs, spec.devices);
  }, [wires, termMap, spec.devices]);

  const guideRoute = useMemo(() => {
    if (!guidedStep) return null;
    const a = termMap[guidedStep.from];
    const b = termMap[guidedStep.to];
    if (!a || !b) return null;
    return routeWires([{ id: 'guide', a, b }], spec.devices).get('guide') ?? null;
  }, [guidedStep, termMap, spec.devices]);

  const errorWireIds = useMemo(() => {
    const set = new Set<string>();
    for (const d of diagnostics) {
      if (d.severity === 'error' && d.wireIds) {
        d.wireIds.forEach((id) => set.add(id));
      }
    }
    return set;
  }, [diagnostics]);

  const errorTerminalIds = useMemo(() => {
    const set = new Set<string>();
    for (const d of diagnostics) {
      if ((d.severity === 'error' || d.severity === 'warning') && d.terminalIds) {
        d.terminalIds.forEach((id) => set.add(id));
      }
    }
    return set;
  }, [diagnostics]);

  const guidedPending = Boolean(
    showGuidedHighlight &&
      guidedStep &&
      termMap[guidedStep.from] &&
      termMap[guidedStep.to] &&
      !isStepCompleted(wires, guidedStep.from, guidedStep.to)
  );

  const selectedTerminal = selectedTerminalId ? termMap[selectedTerminalId] : null;
  const hoveredTerminal = hoveredTerminalId ? termMap[hoveredTerminalId] : null;
  const hoveredWire = hoveredWireId ? wires.find((w) => w.id === hoveredWireId) ?? null : null;

  const hideLens = () => {
    if (lensRef.current) lensRef.current.style.opacity = '0';
  };

  const handleSvgMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = e.currentTarget;
    const ctm = svg.getScreenCTM();
    if (!ctm) return;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(ctm.inverse());

    if (magnifierOn && lensRef.current && lensSvgRef.current && boardRef.current) {
      const span = LENS_PX / (Math.abs(ctm.a) * LENS_MAG);
      const half = span / 2;
      lensSvgRef.current.setAttribute('viewBox', `${p.x - half} ${p.y - half} ${span} ${span}`);
      const host = boardRef.current.getBoundingClientRect();
      let left = e.clientX - host.left + 22;
      let top = e.clientY - host.top - LENS_PX - 18;
      if (left + LENS_PX > host.width - 8) left = e.clientX - host.left - LENS_PX - 22;
      if (top < 8) top = e.clientY - host.top + 22;
      lensRef.current.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
      lensRef.current.style.opacity = '1';
    }

    if (!selectedTerminalId) return;
    setCursorSvg({ x: p.x, y: p.y - CONTENT_OFFSET_Y });
  };

  /** External attached top nameplate tab flush with box top edge — guaranteed never to overlap internal screws */
  const renderTopTab = (
    dev: DeviceBox,
    bg: string,
    textColor: string,
    text: string,
    tabHeight = 18
  ) => (
    <g>
      <path
        d={`M ${dev.x + 6} ${dev.y - tabHeight} H ${dev.x + dev.w - 6} Q ${dev.x + dev.w} ${dev.y - tabHeight} ${dev.x + dev.w} ${dev.y - tabHeight + 6} V ${dev.y + 2} H ${dev.x} V ${dev.y - tabHeight + 6} Q ${dev.x} ${dev.y - tabHeight} ${dev.x + 6} ${dev.y - tabHeight} Z`}
        fill={bg}
      />
      <text
        x={dev.x + dev.w / 2}
        y={dev.y - tabHeight + 12.5}
        textAnchor="middle"
        fill={textColor}
        className="text-[10.5px] font-bold tracking-wide select-none"
      >
        {text}
      </text>
    </g>
  );

  const renderDeviceBox = (dev: DeviceBox) => {
    const devTerms = termsByDevice[dev.id] ?? [];
    const isEnergized = Boolean(powerTestMode && dev.coilId && simResult?.coils[dev.coilId]);
    const isLampLit = Boolean(powerTestMode && dev.lampId && simResult?.lamps[dev.lampId]);
    const pal = getDevicePalette(dev.kind, isEnergized, dev.tone);

    // 1. TB Bridge: external top cap + rows aligned to exact terminal Y coordinates
    if (dev.kind === 'tb-bridge') {
      const rows = dev.rows ?? spec.tbRows;
      return (
        <g key={dev.id}>
          {renderTopTab(dev, pal.headerBg, '#FFFFFF', `${dev.label} 過門排`, 20)}
          <rect
            x={dev.x}
            y={dev.y}
            width={dev.w}
            height={dev.h}
            rx={6}
            fill={pal.bodyBg}
            stroke={pal.border}
            strokeWidth={2}
          />
          {rows.map((row, idx) => {
            const leftT = termMap[`${dev.id}:${row}L`];
            const cy = leftT ? leftT.y : dev.y + 20 + idx * 38;
            const prevT = idx > 0 ? termMap[`${dev.id}:${rows[idx - 1]}L`] : null;
            const dividerY = prevT ? (prevT.y + cy) / 2 : null;
            return (
              <g key={row}>
                {dividerY !== null && (
                  <line
                    x1={dev.x + 2}
                    y1={dividerY}
                    x2={dev.x + dev.w - 2}
                    y2={dividerY}
                    stroke="#CBD5E1"
                    strokeWidth={1}
                  />
                )}
                <line
                  x1={dev.x + 26}
                  y1={cy}
                  x2={dev.x + dev.w - 26}
                  y2={cy}
                  stroke="#94A3B8"
                  strokeWidth={2}
                  strokeDasharray="3 2"
                />
                <rect
                  x={dev.x + dev.w / 2 - 10}
                  y={cy - 8.5}
                  width={20}
                  height={17}
                  rx={4}
                  fill="#E2E8F0"
                  stroke="#94A3B8"
                  strokeWidth={1}
                />
                <text
                  x={dev.x + dev.w / 2}
                  y={cy + 3.5}
                  textAnchor="middle"
                  className="text-[10.5px] font-mono font-bold fill-slate-800 select-none"
                >
                  {row}
                </text>
              </g>
            );
          })}
        </g>
      );
    }

    // 2. Pilot Lamp: external colored top tab + screws cleanly on left + vivid glowing lens cleanly on right
    if (dev.kind === 'lamp') {
      const lens = lampLensColor(dev.lampColor, isLampLit);
      const sharedHousing = Boolean(dev.tone);
      const maxTermRight = devTerms.length > 0 ? Math.max(...devTerms.map((t) => t.x)) + 12 : dev.x + 32;
      const rightSpace = dev.x + dev.w - maxTermRight;
      const lensR = Math.max(7, Math.min(12, rightSpace / 2 - 3));
      const lensCx = maxTermRight + rightSpace / 2;
      const lensCy = dev.y + dev.h / 2;

      return (
        <g key={dev.id}>
          {renderTopTab(dev, sharedHousing ? pal.headerBg : lens.ring, '#FFFFFF', dev.label, 17)}
          <rect
            x={dev.x}
            y={dev.y}
            width={dev.w}
            height={dev.h}
            rx={6}
            fill={
              sharedHousing
                ? pal.bodyBg
                : isLampLit
                  ? dev.lampColor === 'white'
                    ? '#FEF3C7'
                    : '#FFFDF7'
                  : '#FFFFFF'
            }
            stroke={sharedHousing ? pal.border : isLampLit ? lens.ring : '#64748B'}
            strokeWidth={sharedHousing ? 1.6 : isLampLit ? 2.4 : 1.6}
          />
          {isLampLit && (
            <circle
              cx={lensCx}
              cy={lensCy}
              r={lensR + (dev.lampColor === 'white' ? 14 : 5)}
              fill={lens.glow}
            />
          )}
          <circle
            cx={lensCx}
            cy={lensCy}
            r={lensR}
            fill={lens.fill}
            stroke={lens.ring}
            strokeWidth={2}
          />
          <circle
            cx={lensCx - lensR * 0.28}
            cy={lensCy - lensR * 0.28}
            r={Math.max(2, lensR * 0.28)}
            fill="rgba(255,255,255,0.78)"
          />
        </g>
      );
    }

    // 3. Contactor: nameplate strictly in left main-pole open middle zone (never touches right aux pins 13/21/22/14/53/54)
    if (dev.kind === 'contactor') {
      const sideCoil = dev.face === 'side-coil';
      const plateH = sideCoil ? 42 : 50;
      const plateW = sideCoil ? Math.min(118, dev.w - 78) : Math.min(104, dev.w - 38);
      const plateX = sideCoil ? dev.x + (dev.w - plateW) / 2 : dev.x + 8;
      const plateY = sideCoil ? dev.y + dev.h / 2 - plateH / 2 : dev.y + 78;
      return (
        <g key={dev.id}>
          <rect
            x={dev.x + 2}
            y={dev.y + 3}
            width={dev.w}
            height={dev.h}
            rx={7}
            fill="rgba(15, 23, 42, 0.08)"
          />
          <rect
            x={dev.x}
            y={dev.y}
            width={dev.w}
            height={dev.h}
            rx={7}
            fill={pal.bodyBg}
            stroke={pal.border}
            strokeWidth={isEnergized ? 2.6 : 1.6}
          />
          <rect
            x={plateX}
            y={plateY}
            width={plateW}
            height={plateH}
            rx={5}
            fill={pal.headerBg}
          />
          <text
            x={plateX + plateW / 2}
            y={plateY + (sideCoil ? 18 : 22)}
            textAnchor="middle"
            fill={pal.headerText}
            className="text-[13px] font-bold tracking-wide select-none"
          >
            {dev.label}
          </text>
          {dev.subtitle && (
            <text
              x={plateX + plateW / 2}
              y={plateY + (sideCoil ? 33 : 38)}
              textAnchor="middle"
              fill="rgba(255,255,255,0.9)"
              className="text-[9.5px] font-medium select-none"
            >
              {isEnergized ? '⚡ 激磁吸合' : dev.subtitle}
            </text>
          )}
        </g>
      );
    }

    // 4. Relay Socket: center keyhole with clear margin from perimeter pins
    if (dev.kind === 'relay') {
      const cx = dev.x + dev.w / 2;
      const cy = dev.y + dev.h / 2;
      return (
        <g key={dev.id}>
          <rect
            x={dev.x + 2}
            y={dev.y + 3}
            width={dev.w}
            height={dev.h}
            rx={7}
            fill="rgba(15, 23, 42, 0.08)"
          />
          <rect
            x={dev.x}
            y={dev.y}
            width={dev.w}
            height={dev.h}
            rx={7}
            fill={pal.bodyBg}
            stroke={pal.border}
            strokeWidth={isEnergized ? 2.6 : 1.6}
          />
          <circle
            cx={cx}
            cy={cy}
            r={25}
            fill={isEnergized ? '#FDE68A' : '#CCFBF1'}
            stroke={pal.border}
            strokeWidth={1.8}
          />
          <rect
            x={cx - 4.5}
            y={cy + 17}
            width={9}
            height={11}
            rx={2}
            fill={isEnergized ? '#D97706' : '#0F766E'}
          />
          <text
            x={cx}
            y={cy + 1}
            textAnchor="middle"
            fill={isEnergized ? '#92400E' : '#115E59'}
            className="text-[12.5px] font-bold select-none"
          >
            {dev.label}
          </text>
          <text
            x={cx}
            y={cy + 13}
            textAnchor="middle"
            fill={isEnergized ? '#B45309' : '#0F766E'}
            className="text-[8.5px] font-semibold select-none"
          >
            {isEnergized ? '⚡ 激磁' : dev.subtitle ?? ''}
          </text>
        </g>
      );
    }

    // 5. All other devices (breaker, fuse, overload, terminal, ground, sensor, special, button, selector):
    // Collision-checked smart placement so NO label or header bar ever touches a screw!
    const topBandClear = !rectOverlapsTerminals(dev.x + 2, dev.y, dev.w - 4, 20, devTerms, 12.5);
    const botBandClear = !rectOverlapsTerminals(dev.x + 2, dev.y + dev.h - 20, dev.w - 4, 20, devTerms, 12.5);

    // Check center nameplate band (ideal for NFB, Q2, F1, F2, APR, 3E)
    const centerH = dev.subtitle && dev.h >= 100 && dev.w >= 76 ? 34 : 24;
    const centerY = dev.y + dev.h / 2 - centerH / 2;
    const centerBandClear =
      dev.h >= 72 &&
      !rectOverlapsTerminals(dev.x + 5, centerY, dev.w - 10, centerH, devTerms, 12.5);

    // Special right-shifted center band for wide breakers with left-side aux pins (e.g., Q7 Q1)
    const rightCenterW = Math.min(100, dev.w - 48);
    const rightCenterX = dev.x + dev.w - rightCenterW - 8;
    const rightCenterClear =
      !centerBandClear &&
      dev.kind === 'breaker' &&
      rightCenterW >= 72 &&
      !rectOverlapsTerminals(rightCenterX, centerY, rightCenterW, centerH, devTerms, 12.5);

    const headerTitle =
      dev.subtitle && dev.w >= 135 && !centerBandClear && !rightCenterClear
        ? `${dev.label} · ${dev.subtitle}`
        : dev.label;

    return (
      <g key={dev.id}>
        {/* External top nameplate tab when top/bottom/center interior zones all contain terminals */}
        {!topBandClear && !botBandClear && !centerBandClear && !rightCenterClear &&
          renderTopTab(dev, pal.headerBg, pal.headerText, headerTitle, 18)}

        {/* Drop shadow & main chassis body */}
        <rect
          x={dev.x + 2}
          y={dev.y + 3}
          width={dev.w}
          height={dev.h}
          rx={7}
          fill="rgba(15, 23, 42, 0.08)"
        />
        <rect
          x={dev.x}
          y={dev.y}
          width={dev.w}
          height={dev.h}
          rx={7}
          fill={pal.bodyBg}
          stroke={pal.border}
          strokeWidth={isEnergized ? 2.6 : 1.6}
        />

        {/* Placement A: Clean Top Interior Header (e.g. TB1, PS, TS, HC, PRS, PHS, LS, BZ) */}
        {topBandClear && (
          <>
            <path
              d={`M ${dev.x + 7} ${dev.y} H ${dev.x + dev.w - 7} Q ${dev.x + dev.w} ${dev.y} ${dev.x + dev.w} ${dev.y + 7} V ${dev.y + 20} H ${dev.x} V ${dev.y + 7} Q ${dev.x} ${dev.y} ${dev.x + 7} ${dev.y} Z`}
              fill={pal.headerBg}
            />
            <text
              x={dev.x + dev.w / 2}
              y={dev.y + 14}
              textAnchor="middle"
              fill={pal.headerText}
              className="text-[10.5px] font-bold tracking-wide select-none"
            >
              {headerTitle}
            </text>
          </>
        )}

        {/* Placement B: Clean Bottom Interior Footer (e.g. TB1/TB2 with top-row screws & bottom margin) */}
        {!topBandClear && botBandClear && !centerBandClear && !rightCenterClear && (
          <>
            <path
              d={`M ${dev.x} ${dev.y + dev.h - 20} H ${dev.x + dev.w} V ${dev.y + dev.h - 7} Q ${dev.x + dev.w} ${dev.y + dev.h} ${dev.x + dev.w - 7} ${dev.y + dev.h} H ${dev.x + 7} Q ${dev.x} ${dev.y + dev.h} ${dev.x} ${dev.y + dev.h - 7} Z`}
              fill={pal.headerBg}
            />
            <text
              x={dev.x + dev.w / 2}
              y={dev.y + dev.h - 6.5}
              textAnchor="middle"
              fill={pal.headerText}
              className="text-[10.5px] font-bold tracking-wide select-none"
            >
              {headerTitle}
            </text>
          </>
        )}

        {/* Placement C: Clean Center Nameplate (e.g. NFB, MCCB, Q2, F1/F2/F3, APR, 3E) */}
        {!topBandClear && centerBandClear && (
          <>
            <rect
              x={dev.x + 5}
              y={centerY}
              width={dev.w - 10}
              height={centerH}
              rx={5}
              fill={pal.headerBg}
            />
            <text
              x={dev.x + dev.w / 2}
              y={centerH >= 32 ? centerY + 14.5 : centerY + 15.5}
              textAnchor="middle"
              fill={pal.headerText}
              className="text-[11.5px] font-bold tracking-wide select-none"
            >
              {dev.label}
            </text>
            {centerH >= 32 && dev.subtitle && (
              <text
                x={dev.x + dev.w / 2}
                y={centerY + 27.5}
                textAnchor="middle"
                fill="rgba(255,255,255,0.86)"
                className="text-[9px] font-medium select-none"
              >
                {dev.subtitle}
              </text>
            )}
          </>
        )}

        {/* Placement D: Right-shifted center nameplate (e.g. Q7 Q1 with left-side aux pins) */}
        {!topBandClear && rightCenterClear && (
          <>
            <rect
              x={rightCenterX}
              y={centerY}
              width={rightCenterW}
              height={centerH}
              rx={5}
              fill={pal.headerBg}
            />
            <text
              x={rightCenterX + rightCenterW / 2}
              y={centerH >= 32 ? centerY + 14.5 : centerY + 15.5}
              textAnchor="middle"
              fill={pal.headerText}
              className="text-[11.5px] font-bold tracking-wide select-none"
            >
              {dev.label}
            </text>
            {centerH >= 32 && dev.subtitle && (
              <text
                x={rightCenterX + rightCenterW / 2}
                y={centerY + 27.5}
                textAnchor="middle"
                fill="rgba(255,255,255,0.86)"
                className="text-[9px] font-medium select-none"
              >
                {dev.subtitle}
              </text>
            )}
          </>
        )}

        {/* For door buttons/selectors with open right side, draw a subtle tactile switch emblem */}
        {(dev.kind === 'button' || dev.kind === 'selector') && dev.w >= 72 && (
          <g pointerEvents="none">
            <circle
              cx={dev.x + dev.w - 20}
              cy={dev.y + dev.h / 2}
              r={11}
              fill={pal.badgeBg}
              stroke={pal.border}
              strokeWidth={1.6}
            />
            <circle
              cx={dev.x + dev.w - 20}
              cy={dev.y + dev.h / 2}
              r={4.5}
              fill={pal.headerBg}
            />
          </g>
        )}
      </g>
    );
  };

  const boardView = useMemo(() => {
    let maxX = spec.tbSplitX + 140;
    let maxY = 560;
    for (const d of spec.devices) {
      maxX = Math.max(maxX, d.x + d.w);
      maxY = Math.max(maxY, d.y + d.h);
    }
    for (const t of spec.terminals) {
      maxX = Math.max(maxX, t.x + 18);
      maxY = Math.max(maxY, t.y + 18);
    }
    return {
      viewW: Math.min(VIEWBOX_W, Math.ceil(maxX + 28)),
      viewH: Math.min(VIEWBOX_H, Math.ceil(maxY + CONTENT_OFFSET_Y + 32)),
    };
  }, [spec]);

  const panelW = spec.tbSplitX - 18;
  const doorX = spec.tbSplitX + 10;
  const doorW = boardView.viewW - doorX - 12;

  return (
    <div className="relative flex flex-col w-full h-full bg-[#DCE6F2] select-none overflow-hidden">
      {/* Subtle interactive status bar inside canvas */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#EFF5FB] border-b border-slate-300/80 text-xs text-slate-700 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {selectedTerminal ? (
            <span className="flex items-center gap-2 font-semibold text-sky-800">
              <span
                className="w-2.5 h-2.5 rounded-full inline-block ring-2 ring-sky-200"
                style={{ backgroundColor: getWireKindMetaForQuestion(spec.id, activeWireKind).color }}
              />
              已選取起點：<code className="font-mono font-bold text-slate-900">{terminalFace(selectedTerminal.id)}</code>
              <span className="text-slate-500 font-normal">({selectedTerminal.role})</span>
              <span className="text-sky-700">→ 請點擊目標端子（按 Esc 取消）</span>
            </span>
          ) : hoveredTerminal ? (
            <span className="flex items-center gap-2 truncate">
              <code className="font-mono font-bold text-slate-900">{terminalFace(hoveredTerminal.id)}</code>
              <span className="text-slate-400">·</span>
              <span className="font-semibold text-slate-800">{hoveredTerminal.role}</span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-600 truncate">{hoveredTerminal.detail}</span>
            </span>
          ) : hoveredWire ? (
            <span className="flex items-center gap-2">
              <span
                className="w-3 h-1.5 rounded-sm inline-block"
                style={{ backgroundColor: getWireKindMetaForQuestion(spec.id, hoveredWire.kind).color }}
              />
              <span className="font-mono font-semibold text-slate-900">
                {terminalFace(hoveredWire.from)} ↔ {terminalFace(hoveredWire.to)}
              </span>
              <span className="text-slate-400">·</span>
              <span className="text-slate-600">
                {getWireKindMetaForQuestion(spec.id, hoveredWire.kind).label}（
                {getWireKindMetaForQuestion(spec.id, hoveredWire.kind).gauge}）
              </span>
              <span className="text-rose-600 font-semibold">（點擊導線即可拆除）</span>
            </span>
          ) : hideWires ? (
            <span className="text-slate-600">
              <strong className="text-slate-800">總電源已投入，導線已隱藏</strong>
              <span className="mx-2 text-slate-400">·</span>
              切斷總電源後，導線會再顯示
            </span>
          ) : (
            <span className="text-slate-600">
              <strong className="text-slate-800">{spec.numberLabel} {spec.title}</strong>
              <span className="mx-2 text-slate-400">·</span>
              點擊兩個螺絲端子建立導線，點擊導線可拆除
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 text-[11px] font-medium text-slate-600 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMagnifierOn((on) => !on);
              hideLens();
            }}
            className={`px-2.5 py-1 rounded-md border font-bold cursor-pointer ${
              magnifierOn
                ? 'bg-slate-900 border-slate-900 text-white'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            放大鏡
          </button>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#1D4ED8]" /> 接觸器
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#0F766E]" /> 繼電器
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#B45309]" /> 過載保護
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#15803D]" /> PE接地
          </span>
        </div>
      </div>

      {/* Board fills the left pane; the inspector stays outside this column. */}
      <div ref={boardRef} className="relative min-h-0 w-full flex-1 overflow-hidden">
        <svg
          viewBox={`0 0 ${boardView.viewW} ${boardView.viewH}`}
          preserveAspectRatio="xMidYMid meet"
          className="absolute inset-0 h-full w-full"
          onMouseMove={handleSvgMouseMove}
          onMouseLeave={() => {
            hideLens();
            setCursorSvg(null);
          }}
          onClick={onBackgroundClick}
        >
          <defs>
            <pattern id="din-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="#CBD5E1"
                strokeOpacity="0.45"
                strokeWidth="0.7"
              />
            </pattern>
            <linearGradient id="panel-bg-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F4F8FC" />
              <stop offset="100%" stopColor="#E8F0F8" />
            </linearGradient>
            <linearGradient id="door-bg-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F5F7FA" />
              <stop offset="100%" stopColor="#E4EBF4" />
            </linearGradient>
            <linearGradient id="din-rail" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#CBD5E1" />
              <stop offset="50%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
          </defs>

          <g id="wiring-magnifier-source">
          {/* Left Zone: Control Panel Plate (器具板) */}
          <rect
            x={10}
            y={8}
            width={panelW}
            height={boardView.viewH - 12}
            rx={12}
            fill="url(#panel-bg-grad)"
            stroke="#94A3B8"
            strokeWidth={1.8}
          />
          <rect
            x={10}
            y={8}
            width={panelW}
            height={boardView.viewH - 12}
            rx={12}
            fill="url(#din-grid)"
          />
          {/* Subtle metallic DIN rails across panel */}
          <rect x={28} y={403} width={panelW - 44} height={10} rx={2} fill="url(#din-rail)" opacity={0.42} />
          <rect x={28} y={723} width={panelW - 44} height={10} rx={2} fill="url(#din-rail)" opacity={0.42} />

          {/* Panel Header Strip (clean top margin above translated devices) */}
          <rect x={24} y={16} width={230} height={24} rx={5} fill="#0F172A" />
          <text x={36} y={32} className="text-[11.5px] font-bold fill-white select-none">
            器具板區 (Panel) · {spec.powerSpec}
          </text>

          {/* Right Zone: Cabinet Door (箱門區) */}
          <rect
            x={doorX}
            y={8}
            width={doorW}
            height={boardView.viewH - 12}
            rx={12}
            fill="url(#door-bg-grad)"
            stroke="#64748B"
            strokeWidth={1.8}
            strokeDasharray="7 5"
          />
          <rect x={doorX + 18} y={16} width={196} height={24} rx={5} fill={spec.accentHex} />
          <text x={doorX + 28} y={32} className="text-[11.5px] font-bold fill-white select-none">
            箱門控制面 (Door · 經TB過門)
          </text>

          {/* Cabinet Hinge Separation Line */}
          <line
            x1={spec.tbSplitX}
            y1={14}
            x2={spec.tbSplitX}
            y2={boardView.viewH - 10}
            stroke={spec.accentHex}
            strokeWidth={2}
            strokeDasharray="6 6"
            opacity={0.55}
          />

          {/* Offset content layer so top-row devices and external tabs never touch the Panel/Door header strip */}
          <g transform={`translate(0, ${CONTENT_OFFSET_Y})`}>
            {/* Device Housings */}
            {spec.devices.map(renderDeviceBox)}

            {/* Drawn Wires */}
            {!hideWires && wires.map((w) => {
              const route = wireRoutes.get(w.id);
              if (!route) return null;
              const { d, midX, midY } = route;
              const meta = getWireKindMetaForQuestion(spec.id, w.kind);
              const isHovered = hoveredWireId === w.id;
              const isError = errorWireIds.has(w.id);

              let strokeColor = meta.color;
              let glowColor: string | null = null;
              if (powerTestMode && simResult) {
                const liveA = simResult.energizedLiveNodes.has(w.from) && simResult.energizedLiveNodes.has(w.to);
                const neuA = simResult.energizedNeutralNodes.has(w.from) && simResult.energizedNeutralNodes.has(w.to);
                const phSA = simResult.energizedPhaseS.has(w.from) && simResult.energizedPhaseS.has(w.to);
                if (simResult.shortCircuit) {
                  glowColor = 'rgba(239, 68, 68, 0.55)';
                } else if (liveA) {
                  glowColor = 'rgba(239, 68, 68, 0.45)';
                } else if (phSA) {
                  glowColor = 'rgba(37, 99, 235, 0.42)';
                } else if (neuA) {
                  glowColor = spec.powerSources.mode === '3p'
                    ? 'rgba(15, 23, 42, 0.45)'
                    : 'rgba(37, 99, 235, 0.35)';
                }
              }
              if (isError) {
                strokeColor = '#DC2626';
                glowColor = 'rgba(220, 38, 38, 0.38)';
              }

              return (
                <g
                  key={w.id}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredWireId(w.id)}
                  onMouseLeave={() => setHoveredWireId(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    onWireClick(w.id);
                  }}
                >
                  <path d={d} fill="none" stroke="transparent" strokeWidth={13} strokeLinejoin="round" />

                  {(glowColor || isHovered) && (
                    <path
                      d={d}
                      fill="none"
                      stroke={isHovered ? 'rgba(244, 63, 94, 0.45)' : glowColor!}
                      strokeWidth={meta.strokeWidth + 6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  <path
                    d={d}
                    fill="none"
                    stroke="rgba(255,255,255,0.85)"
                    strokeWidth={meta.strokeWidth + 2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  <path
                    d={d}
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth={isHovered ? meta.strokeWidth + 1.2 : meta.strokeWidth}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray={isError ? '6 4' : undefined}
                  />

                  {showNetLabels && w.netLabel && (
                    <g>
                      <rect
                        x={midX - 14}
                        y={midY - 8}
                        width={28}
                        height={16}
                        rx={3}
                        fill="#FFFFFF"
                        stroke={strokeColor}
                        strokeWidth={1.2}
                      />
                      <text
                        x={midX}
                        y={midY + 3.5}
                        textAnchor="middle"
                        className="text-[9.5px] font-mono font-bold fill-slate-900 select-none"
                      >
                        {w.netLabel}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* Guided Step Target Guide Line */}
            {guidedPending && guideRoute && (
              <g pointerEvents="none">
                <path
                  d={guideRoute.d}
                  fill="none"
                  stroke={spec.accentHex}
                  strokeWidth={2.5}
                  strokeDasharray="7 5"
                  opacity={0.75}
                />
              </g>
            )}

            {/* Live Rubber-Band Preview Wire */}
            {selectedTerminal && cursorSvg && (
              <line
                x1={selectedTerminal.x}
                y1={selectedTerminal.y}
                x2={cursorSvg.x}
                y2={cursorSvg.y}
                stroke={getWireKindMetaForQuestion(spec.id, activeWireKind).color}
                strokeWidth={getWireKindMetaForQuestion(spec.id, activeWireKind).strokeWidth}
                strokeDasharray="6 4"
                strokeLinecap="round"
                pointerEvents="none"
              />
            )}

            {/* Screw Terminals */}
            {spec.terminals.map((term) => {
              const count = wireCounts.get(term.id) ?? 0;
              const isSelected = selectedTerminalId === term.id;
              const isHovered = hoveredTerminalId === term.id;
              const isGuidedEndpoint =
                guidedPending &&
                guidedStep &&
                (guidedStep.from === term.id || guidedStep.to === term.id);
              const isErrorPin = errorTerminalIds.has(term.id);
              const isLive = Boolean(powerTestMode && simResult?.energizedLiveNodes.has(term.id));
              const isNeutral = Boolean(
                powerTestMode && !isLive && simResult?.energizedNeutralNodes.has(term.id)
              );
              const isPhaseS = Boolean(
                powerTestMode && !isLive && !isNeutral && simResult?.energizedPhaseS.has(term.id)
              );
              const isEnergized = isLive || isNeutral || isPhaseS;
              const neutralIsBlack = spec.powerSources.mode === '3p';

              let padFill = '#FFFFFF';
              let padStroke = '#64748B';
              if (term.circuitGroup === 'ground') {
                padFill = count > 0 ? '#DCFCE7' : '#F0FDF4';
                padStroke = '#15803D';
              } else if (count > 0) {
                padFill = '#FEF3C7';
                padStroke = '#D97706';
              }
              if (isErrorPin) {
                padFill = '#FEE2E2';
                padStroke = '#DC2626';
              }
              if (isLive) {
                padFill = '#EF4444';
                padStroke = '#7F1D1D';
              } else if (isPhaseS) {
                padFill = '#2563EB';
                padStroke = '#1E3A8A';
              } else if (isNeutral) {
                padFill = neutralIsBlack ? '#1E293B' : '#2563EB';
                padStroke = neutralIsBlack ? '#020617' : '#1E3A8A';
              }
              if (isSelected) {
                padFill = '#0284C7';
                padStroke = '#0369A1';
              } else if (isGuidedEndpoint) {
                padFill = '#FEF08A';
                padStroke = spec.accentHex;
              }

              const wideLabel = term.label.length >= 3 || /^[\u4e00-\u9fff]{2}$/.test(term.label);
              const radius = isSelected || isHovered || isGuidedEndpoint || isEnergized
                ? (wideLabel ? 14 : 12.5)
                : (wideLabel ? 12.5 : 11);

              return (
                <g
                  key={term.id}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredTerminalId(term.id)}
                  onMouseLeave={() => setHoveredTerminalId(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    onTerminalClick(term.id);
                  }}
                >
                  {isGuidedEndpoint && (
                    <circle
                      cx={term.x}
                      cy={term.y}
                      r={16}
                      fill="none"
                      stroke={spec.accentHex}
                      strokeWidth={2.4}
                      strokeDasharray="4 3"
                    />
                  )}

                  {isEnergized && (
                    <circle
                      cx={term.x}
                      cy={term.y}
                      r={18}
                      fill={
                        isLive
                          ? 'rgba(239, 68, 68, 0.34)'
                          : isPhaseS
                            ? 'rgba(37, 99, 235, 0.34)'
                            : neutralIsBlack
                              ? 'rgba(15, 23, 42, 0.40)'
                              : 'rgba(37, 99, 235, 0.34)'
                      }
                    />
                  )}

                  <circle
                    cx={term.x}
                    cy={term.y}
                    r={radius}
                    fill={padFill}
                    stroke={padStroke}
                    strokeWidth={isSelected || isGuidedEndpoint || isErrorPin || isEnergized ? 2.6 : 1.6}
                  />

                  <text
                    x={term.x}
                    y={term.y + 3.7}
                    textAnchor="middle"
                    className={`font-mono font-bold select-none ${
                      term.label.length >= 3 ? 'text-[9px]' : 'text-[10px]'
                    } ${isSelected || isEnergized ? 'fill-white' : 'fill-slate-900'}`}
                  >
                    {term.label}
                  </text>

                  {!hideWires && count >= 2 && (
                    <g>
                      <circle
                        cx={term.x + 12}
                        cy={term.y - 11}
                        r={6}
                        fill={count > 2 ? '#DC2626' : '#0F172A'}
                      />
                      <text
                        x={term.x + 12}
                        y={term.y - 8.2}
                        textAnchor="middle"
                        className="text-[8px] font-mono font-bold fill-white select-none"
                      >
                        {count}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </g>
          </g>
        </svg>
        {magnifierOn && (
          <div
            ref={lensRef}
            className="pointer-events-none absolute left-0 top-0 z-30 opacity-0"
            style={{ width: LENS_PX, height: LENS_PX }}
          >
            <div className="relative h-full w-full overflow-hidden rounded-full border-[3px] border-slate-900 bg-[#F4F8FC] shadow-xl">
              <svg ref={lensSvgRef} width={LENS_PX} height={LENS_PX} className="block">
                <use href="#wiring-magnifier-source" />
              </svg>
              <div className="absolute left-1/2 top-1/2 h-4 w-px -translate-x-1/2 -translate-y-1/2 bg-slate-900/50" />
              <div className="absolute left-1/2 top-1/2 h-px w-4 -translate-x-1/2 -translate-y-1/2 bg-slate-900/50" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
