import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  Clock,
  Flame,
  Power,
  RotateCcw,
  RotateCw,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  ControlWidgetSpec,
  FunctionalTestCase,
  MotorRunState,
  QuestionSimResult,
  QuestionSpec,
  SimInputState,
  motorRunLabel,
} from '../data/questionTypes';
import { playContactorClick, primeBuzzerAudio, setBuzzerTone } from '../engine/buzzerTone';

interface ControlTestBenchProps {
  spec: QuestionSpec;
  inputs: SimInputState;
  onInputChange: (next: SimInputState) => void;
  onResetInputs: () => void;
  simResult: QuestionSimResult;
  functionalTests: FunctionalTestCase[];
}

function getToneClasses(tone: ControlWidgetSpec['tone'], active: boolean): string {
  if (!active) {
    return 'bg-white border-slate-300 text-slate-700 hover:border-slate-400 hover:bg-slate-50';
  }
  switch (tone) {
    case 'emerald':
      return 'bg-emerald-600 border-emerald-700 text-white shadow-sm';
    case 'sky':
      return 'bg-sky-600 border-sky-700 text-white shadow-sm';
    case 'red':
      return 'bg-rose-600 border-rose-700 text-white shadow-sm';
    case 'amber':
      return 'bg-amber-500 border-amber-600 text-white shadow-sm';
    case 'indigo':
      return 'bg-indigo-600 border-indigo-700 text-white shadow-sm';
    case 'slate':
      return 'bg-slate-800 border-slate-900 text-white shadow-sm';
  }
}

function lampVisual(color: 'red' | 'amber' | 'green' | 'white', lit: boolean) {
  if (color === 'red') {
    return {
      lens: lit ? 'bg-red-500 ring-4 ring-red-200 shadow-[0_0_16px_rgba(239,68,68,0.65)]' : 'bg-red-200/70 border border-red-300',
      badge: lit ? 'text-red-700 font-bold' : 'text-slate-400',
    };
  }
  if (color === 'amber') {
    return {
      lens: lit ? 'bg-amber-400 ring-4 ring-amber-200 shadow-[0_0_16px_rgba(245,158,11,0.65)]' : 'bg-amber-200/70 border border-amber-300',
      badge: lit ? 'text-amber-700 font-bold' : 'text-slate-400',
    };
  }
  if (color === 'green') {
    return {
      lens: lit ? 'bg-emerald-500 ring-4 ring-emerald-200 shadow-[0_0_16px_rgba(16,185,129,0.65)]' : 'bg-emerald-200/70 border border-emerald-300',
      badge: lit ? 'text-emerald-700 font-bold' : 'text-slate-400',
    };
  }
  return {
    lens: lit ? 'bg-yellow-300 ring-4 ring-yellow-200 border-2 border-amber-500 shadow-[0_0_18px_rgba(250,204,21,0.95)]' : 'bg-slate-200 border border-slate-300',
    badge: lit ? 'text-amber-800 font-bold' : 'text-slate-400',
  };
}

function MotorRotorVisual({
  name,
  subtitle,
  status,
}: {
  name: string;
  subtitle: string;
  status: MotorRunState;
}) {
  const isFwd = status === 'forward' || status === 'running-y' || status === 'running-delta';
  const isRev = status === 'reverse';
  const isFault = status === 'fault-phase' || status === 'fault-short';

  const ringColor = isFault
    ? 'border-rose-500 bg-rose-50 text-rose-700'
    : status === 'running-y'
    ? 'border-amber-500 bg-amber-50 text-amber-800'
    : status === 'running-delta' || status === 'forward'
    ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
    : isRev
    ? 'border-sky-500 bg-sky-50 text-sky-800'
    : 'border-slate-300 bg-slate-50 text-slate-600';

  return (
    <div className={`flex items-center gap-3.5 p-3 rounded-lg border-2 ${ringColor}`}>
      <div className="relative w-12 h-12 rounded-full border-2 border-current flex items-center justify-center bg-white shrink-0">
        {isFwd ? (
          <RotateCw
            className="w-7 h-7 animate-spin"
            style={{ animationDuration: status === 'running-y' ? '2.2s' : '1.1s' }}
          />
        ) : isRev ? (
          <RotateCcw
            className="w-7 h-7 animate-spin"
            style={{ animationDirection: 'reverse', animationDuration: '1.1s' }}
          />
        ) : isFault ? (
          <AlertTriangle className="w-6 h-6" />
        ) : (
          <Power className="w-5 h-5 opacity-45" />
        )}
      </div>
      <div className="min-w-0">
        <div className="text-sm font-bold text-slate-900 truncate">{name}</div>
        <div className="text-[11px] text-slate-500">{subtitle}</div>
        <div className="text-xs font-bold mt-0.5">{motorRunLabel(status)}</div>
      </div>
    </div>
  );
}

export const ControlTestBench: React.FC<ControlTestBenchProps> = ({
  spec,
  inputs,
  onInputChange,
  onResetInputs,
  simResult,
  functionalTests,
}) => {
  const passedCount = functionalTests.filter((t) => t.passed).length;
  const buzzerOn = spec.auxLoads.some(
    (aux) => aux.kind === 'buzzer' && Boolean(simResult.auxLoads[aux.id])
  );
  const [buzzerHeard, setBuzzerHeard] = useState(false);
  const [mcClicks, setMcClicks] = useState(0);
  const prevContactor = useRef<{ specId: string; coils: Record<string, boolean> } | null>(null);

  useEffect(() => {
    const prime = () => primeBuzzerAudio();
    window.addEventListener('pointerdown', prime);
    return () => window.removeEventListener('pointerdown', prime);
  }, []);

  useEffect(() => {
    let cancelled = false;
    void setBuzzerTone(buzzerOn).then((running) => {
      if (!cancelled) setBuzzerHeard(running);
    });
    return () => {
      cancelled = true;
      void setBuzzerTone(false);
    };
  }, [buzzerOn]);

  useEffect(() => {
    const ids = spec.devices
      .filter((device) => device.kind === 'contactor' && device.coilId)
      .map((device) => device.coilId as string);
    const coils: Record<string, boolean> = {};
    for (const id of ids) coils[id] = Boolean(simResult.coils[id]);
    const prev = prevContactor.current;
    prevContactor.current = { specId: spec.id, coils };
    if (!prev || prev.specId !== spec.id) return;

    let delay = 0;
    let played = 0;
    for (const id of ids) {
      if (Boolean(prev.coils[id]) === coils[id]) continue;
      const pullIn = coils[id];
      window.setTimeout(() => playContactorClick(pullIn), delay);
      delay += 50;
      played += 1;
    }
    if (played > 0) setMcClicks((count) => count + played);
  }, [spec, simResult.coils]);

  const setField = (key: string, val: boolean | string) => {
    primeBuzzerAudio();
    onInputChange({ ...inputs, [key]: val });
  };

  return (
    <div
      className="flex flex-col h-full bg-[#F1F5F9] overflow-y-auto p-4 space-y-4"
      data-mc-clicks={mcClicks}
    >
      {/* Short Circuit Alarm Banner */}
      {simResult.shortCircuit && (
        <div className="flex items-start gap-3 p-3.5 rounded-lg bg-rose-600 text-white shadow-sm">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="text-xs leading-relaxed">
            <div className="font-bold text-sm">偵測到電源短路！保護開關跳脫</div>
            <div className="opacity-95 mt-0.5 font-mono">
              短路路徑：{simResult.shortPath.join(' → ')}
            </div>
          </div>
        </div>
      )}

      {/* Top Row: Indicator Lamps + Motors / Aux Loads */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Pilot Lamps Cabinet Strip */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-bold text-slate-800 tracking-wide">
              箱門指示燈狀態 ({spec.lamps.length} 盞)
            </h3>
            <span className="text-[11px] text-slate-500 font-mono">{spec.powerSpec}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {spec.lamps.map((lamp) => {
              const lit = Boolean(simResult.lamps[lamp.id]);
              const vis = lampVisual(lamp.color, lit);
              return (
                <div
                  key={lamp.id}
                  className={`flex flex-col items-center justify-center p-2.5 rounded-lg border ${
                    lit ? 'bg-slate-50 border-slate-300' : 'bg-white border-slate-200/80'
                  }`}
                >
                  <div className={`w-7 h-7 rounded-full transition-all ${vis.lens}`} />
                  <div className="mt-2 text-xs font-bold text-slate-900 font-mono">
                    {lamp.label}
                  </div>
                  <div className="text-[10.5px] text-slate-500 text-center leading-tight">
                    {lamp.role}
                  </div>
                  <div className={`text-[10px] mt-0.5 ${vis.badge}`}>{lit ? '亮燈' : '熄滅'}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Motors & Auxiliary Loads */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-800 tracking-wide">
              負載與動力運轉監測
            </h3>
            <button
              type="button"
              onClick={onResetInputs}
              className="text-xs font-semibold text-sky-700 hover:text-sky-900 transition-colors cursor-pointer"
            >
              重設開關狀態
            </button>
          </div>

          <div className={`grid gap-3 ${spec.motors.length > 1 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
            {spec.motors.map((m) => (
              <MotorRotorVisual
                key={m.id}
                name={m.name}
                subtitle={m.subtitle}
                status={simResult.motors[m.id] ?? 'stopped'}
              />
            ))}
          </div>

          {spec.auxLoads.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {spec.auxLoads.map((aux) => {
                const active = Boolean(simResult.auxLoads[aux.id]);
                const Icon =
                  aux.kind === 'heater'
                    ? Flame
                    : aux.kind === 'buzzer'
                    ? BellRing
                    : aux.kind === 'counter'
                    ? Clock
                    : Zap;
                return (
                  <div
                    key={aux.id}
                    data-buzzer-sound={aux.kind === 'buzzer' ? (buzzerHeard ? 'on' : 'off') : undefined}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border text-xs ${
                      active
                        ? aux.kind === 'heater'
                          ? 'bg-orange-50 border-orange-400 text-orange-900'
                          : aux.kind === 'buzzer'
                          ? 'bg-rose-50 border-rose-400 text-rose-900'
                          : 'bg-sky-50 border-sky-400 text-sky-900'
                        : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="font-bold truncate">{aux.name}</div>
                      <div className="text-[11px]">
                        {aux.kind === 'buzzer'
                          ? active
                            ? '鳴叫中'
                            : '靜音'
                          : active
                            ? '動作中 / 供電中'
                            : '待機 / 斷電'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Coil Energized Status Grid */}
          <div className="pt-2 border-t border-slate-100">
            <div className="text-[11px] font-semibold text-slate-500 mb-2">
              接觸器與繼電器線圈激磁狀態
            </div>
            <div className="flex flex-wrap gap-2">
              {spec.coilDefs.map((c) => {
                const on = Boolean(simResult.coils[c.id]);
                return (
                  <div
                    key={c.id}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-mono font-bold ${
                      on
                        ? 'bg-emerald-600 border-emerald-700 text-white'
                        : 'bg-slate-100 border-slate-200 text-slate-500'
                    }`}
                  >
                    <Zap className={`w-3 h-3 ${on ? 'text-amber-200' : 'text-slate-400'}`} />
                    {c.id}
                    <span className="font-sans text-[10px] font-medium">
                      {on ? '激磁' : '釋放'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Control Switches Panel */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-slate-800 tracking-wide">
            操作開關與感測器模擬（點擊操作即時驗證動作邏輯）
          </h3>
          <span className="text-[11px] text-slate-500">
            先投入主電源開關，再依題目需求測試按鈕與保護元件
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {spec.controls.map((ctrl) => {
            if (ctrl.kind === 'selector' && ctrl.options) {
              const currentVal = String(inputs[ctrl.id] ?? ctrl.options[0].value);
              return (
                <div
                  key={ctrl.id}
                  className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900">{ctrl.label}</div>
                    <div className="text-[11px] text-slate-500">{ctrl.sublabel}</div>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {ctrl.options.map((opt) => {
                      const active = currentVal === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setField(ctrl.id, opt.value)}
                          className={`px-2 py-1.5 rounded-md border text-[11px] font-bold transition-colors cursor-pointer ${
                            active
                              ? 'bg-sky-600 border-sky-700 text-white'
                              : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            }

            const active = Boolean(inputs[ctrl.id]);

            if (ctrl.kind === 'momentary') {
              return (
                <button
                  key={ctrl.id}
                  type="button"
                  onMouseDown={() => setField(ctrl.id, true)}
                  onMouseUp={() => setField(ctrl.id, false)}
                  onMouseLeave={() => active && setField(ctrl.id, false)}
                  onTouchStart={(e) => {
                    e.preventDefault();
                    setField(ctrl.id, true);
                  }}
                  onTouchEnd={() => setField(ctrl.id, false)}
                  className={`p-3 rounded-lg border-2 text-left transition-all cursor-pointer select-none ${getToneClasses(
                    ctrl.tone,
                    active
                  )}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold">{ctrl.label}</span>
                    <span className="text-[10.5px] font-mono opacity-85">
                      {active ? '按壓中' : '按住動作'}
                    </span>
                  </div>
                  <div className={`text-[11px] mt-0.5 ${active ? 'text-white/90' : 'text-slate-500'}`}>
                    {ctrl.sublabel}
                  </div>
                </button>
              );
            }

            return (
              <button
                key={ctrl.id}
                type="button"
                onClick={() => setField(ctrl.id, !active)}
                className={`p-3 rounded-lg border-2 text-left transition-all cursor-pointer ${getToneClasses(
                  ctrl.tone,
                  active
                )}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold">{ctrl.label}</span>
                  <span className="text-[10.5px] font-mono font-bold">
                    {active ? 'ON / 動作' : 'OFF / 復歸'}
                  </span>
                </div>
                <div className={`text-[11px] mt-0.5 ${active ? 'text-white/90' : 'text-slate-500'}`}>
                  {ctrl.sublabel}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Automated Functional Test Checklist */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-slate-800 tracking-wide">
            檢定自動動作實測清單（共 20 分）
          </h3>
          <span
            className={`text-xs font-bold tabular-nums ${
              passedCount === functionalTests.length ? 'text-emerald-700' : 'text-slate-700'
            }`}
          >
            通過 {passedCount} / {functionalTests.length} 項
          </span>
        </div>
        <div className="divide-y divide-slate-100">
          {functionalTests.map((t) => (
            <div key={t.id} className="py-2.5 flex items-start justify-between gap-3 text-xs">
              <div className="flex items-start gap-2.5 min-w-0">
                {t.passed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <div className="font-bold text-slate-900">
                    {t.step}. {t.name}
                  </div>
                  <div className="text-slate-500 mt-0.5">期望：{t.expected}</div>
                  {!t.passed && (
                    <div className="text-rose-600 font-medium mt-0.5">實測：{t.actual}</div>
                  )}
                </div>
              </div>
              <span
                className={`font-mono font-bold tabular-nums shrink-0 ${
                  t.passed ? 'text-emerald-700' : 'text-slate-400'
                }`}
              >
                {t.points}/{t.maxPoints}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
