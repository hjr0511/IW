import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  Info,
  RotateCcw,
  Sparkles,
  Trash2,
  Undo2,
  Wrench,
} from 'lucide-react';
import {
  GuidedStep,
  QuestionSpec,
  Wire,
  WireKind,
  getMainWireGauge,
  getWireKindMetaForQuestion,
} from '../data/questionTypes';
import { DiagnosticItem, isStepCompleted } from '../engine/circuitSimulator';

export type PracticeMode = 'guided' | 'free';

interface RightInspectorPanelProps {
  spec: QuestionSpec;
  mode: PracticeMode;
  onModeChange: (m: PracticeMode) => void;
  activeWireKind: WireKind;
  onWireKindChange: (k: WireKind) => void;
  wires: Wire[];
  currentStepIndex: number;
  onStepIndexChange: (idx: number) => void;
  showGuidedHighlight: boolean;
  onToggleGuidedHighlight: () => void;
  showNetLabels: boolean;
  onToggleNetLabels: () => void;
  diagnostics: DiagnosticItem[];
  liveScore: number;
  onAutoWireCurrentStep: (step: GuidedStep) => void;
  onLoadStandardDemo: () => void;
  onUndoWire: () => void;
  onClearWires: () => void;
}

const WIRE_KINDS: WireKind[] = ['ground', 'main-l', 'main-n', 'main-load', 'control'];

const STAGE_LABELS: Array<{ id: 0 | 1 | 2 | 3 | 4; label: string }> = [
  { id: 0, label: '全部' },
  { id: 1, label: '接地' },
  { id: 2, label: '電源' },
  { id: 3, label: '控制' },
  { id: 4, label: '主電路' },
];

export const RightInspectorPanel: React.FC<RightInspectorPanelProps> = ({
  spec,
  mode,
  onModeChange,
  activeWireKind,
  onWireKindChange,
  wires,
  currentStepIndex,
  onStepIndexChange,
  showGuidedHighlight,
  onToggleGuidedHighlight,
  showNetLabels,
  onToggleNetLabels,
  diagnostics,
  liveScore,
  onAutoWireCurrentStep,
  onLoadStandardDemo,
  onUndoWire,
  onClearWires,
}) => {
  const [stageFilter, setStageFilter] = useState<0 | 1 | 2 | 3 | 4>(0);

  const steps = spec.guidedSteps;

  useEffect(() => {
    setStageFilter(0);
  }, [spec.id]);
  const completedCount = steps.filter((s) => isStepCompleted(wires, s.from, s.to)).length;
  const safeIdx = Math.min(currentStepIndex, Math.max(0, steps.length - 1));
  const activeStep = steps[safeIdx] ?? null;
  const activeStepDone = activeStep ? isStepCompleted(wires, activeStep.from, activeStep.to) : false;

  const filteredSteps =
    stageFilter === 0
      ? steps.map((s, idx) => ({ s, idx }))
      : steps
          .map((s, idx) => ({ s, idx }))
          .filter(({ s }) => s.stage === stageFilter);

  const errorCount = diagnostics.filter((d) => d.severity === 'error').length;
  const warnCount = diagnostics.filter((d) => d.severity === 'warning').length;

  return (
    <aside className="w-[348px] shrink-0 bg-white border-l border-slate-300/80 flex flex-col h-full overflow-hidden">
      {/* Mode Switch + Live Score Strip */}
      <div className="p-3.5 border-b border-slate-200 bg-slate-50 space-y-3 shrink-0">
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-slate-200/80">
          <button
            type="button"
            onClick={() => onModeChange('guided')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
              mode === 'guided'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            引導教學模式
          </button>
          <button
            type="button"
            onClick={() => onModeChange('free')}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
              mode === 'free'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            自由實測模式
          </button>
        </div>

        {/* Live Progress & Score Summary */}
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-slate-700 font-medium">
            <span>
              導線 <strong className="font-mono text-slate-900 tabular-nums">{wires.length}</strong> / {steps.length}
            </span>
            <span className="text-slate-300">·</span>
            <span>
              步驟 <strong className="font-mono text-slate-900 tabular-nums">{completedCount}</strong>/{steps.length}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500">即時估分</span>
            <span
              className={`font-mono font-extrabold text-sm tabular-nums ${
                liveScore >= 70
                  ? 'text-emerald-700'
                  : liveScore >= 40
                  ? 'text-amber-600'
                  : 'text-slate-700'
              }`}
            >
              {liveScore}
            </span>
          </div>
        </div>
        <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${Math.round((completedCount / Math.max(1, steps.length)) * 100)}%`,
              backgroundColor: completedCount === steps.length ? '#059669' : spec.accentHex,
            }}
          />
        </div>
      </div>

      {/* Wire Color & Gauge Selector */}
      <div className="p-3.5 border-b border-slate-200 space-y-2.5 shrink-0">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-800">
            導線規格與線色
            <span className="ml-1.5 font-mono text-[11px] font-semibold text-slate-500">
              (主線/接地 {getMainWireGauge(spec.id)})
            </span>
          </span>
          <span className="text-[11px] font-mono font-bold text-slate-700">
            {getWireKindMetaForQuestion(spec.id, activeWireKind).gauge}
          </span>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {WIRE_KINDS.map((kind) => {
            const meta = getWireKindMetaForQuestion(spec.id, kind);
            const active = activeWireKind === kind;
            return (
              <button
                key={kind}
                type="button"
                onClick={() => onWireKindChange(kind)}
                title={`${meta.label} (${meta.gauge})`}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-lg border-2 text-[10.5px] font-bold transition-all cursor-pointer ${
                  active
                    ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                }`}
              >
                <span
                  className="w-5 h-2 rounded-full mb-1 border border-black/15"
                  style={{ backgroundColor: meta.color }}
                />
                <span className="leading-none">{meta.shortLabel.split(' ')[1]}</span>
              </button>
            );
          })}
        </div>
        <div className="text-[11px] text-slate-600 leading-snug">
          {getWireKindMetaForQuestion(spec.id, activeWireKind).description}
        </div>

        {/* Quick Board Tools */}
        <div className="grid grid-cols-2 gap-1.5 pt-1">
          <button
            type="button"
            onClick={onUndoWire}
            disabled={wires.length === 0}
            className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
            復原上條
          </button>
          <button
            type="button"
            onClick={onClearWires}
            disabled={wires.length === 0}
            className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md border border-rose-200 bg-rose-50/70 text-xs font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-40 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            清空配線
          </button>
          <button
            type="button"
            onClick={onToggleNetLabels}
            className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            {showNetLabels ? <Eye className="w-3.5 h-3.5 text-sky-600" /> : <EyeOff className="w-3.5 h-3.5" />}
            線號標示
          </button>
          <button
            type="button"
            onClick={onLoadStandardDemo}
            className="flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md border border-amber-300 bg-amber-50 text-xs font-bold text-amber-900 hover:bg-amber-100 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            載入標準示範
          </button>
        </div>
      </div>

      {/* Scrollable Middle & Bottom Area */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-200">
        {/* Guided Walkthrough Card */}
        {mode === 'guided' && activeStep && (
          <div className="p-3.5 space-y-3 bg-[#F8FBFF]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="text-[11px] font-bold px-2 py-0.5 rounded text-white"
                  style={{ backgroundColor: spec.accentHex }}
                >
                  步驟 {safeIdx + 1} / {steps.length}
                </span>
                <span className="text-[11px] font-bold text-slate-600">
                  {activeStep.stageName}
                </span>
              </div>
              <button
                type="button"
                onClick={onToggleGuidedHighlight}
                className={`text-[11px] font-semibold cursor-pointer ${
                  showGuidedHighlight ? 'text-sky-700' : 'text-slate-400'
                }`}
              >
                {showGuidedHighlight ? '高亮開啟' : '高亮關閉'}
              </button>
            </div>

            <div className="p-3 rounded-lg bg-white border border-slate-200 shadow-2xs space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="text-xs font-bold text-slate-900 leading-snug">
                  {activeStep.title}
                </div>
                {activeStepDone && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                )}
              </div>

              <div className="flex items-center gap-2 text-xs font-mono bg-slate-900 text-white px-2.5 py-1.5 rounded-md">
                <span className="text-amber-300 font-bold">#{activeStep.netCode}</span>
                <span className="truncate">{activeStep.from}</span>
                <span className="text-sky-400">↔</span>
                <span className="truncate">{activeStep.to}</span>
              </div>

              <p className="text-[11.5px] text-slate-600 leading-relaxed">
                {activeStep.explanation}
              </p>

              {activeStep.tip && (
                <div className="text-[11px] text-amber-900 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1.5">
                  重點：{activeStep.tip}
                </div>
              )}

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onStepIndexChange(Math.max(0, safeIdx - 1))}
                    disabled={safeIdx === 0}
                    className="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                    title="上一步"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onStepIndexChange(Math.min(steps.length - 1, safeIdx + 1))}
                    disabled={safeIdx >= steps.length - 1}
                    className="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                    title="下一步"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {!activeStepDone ? (
                  <button
                    type="button"
                    onClick={() => onAutoWireCurrentStep(activeStep)}
                    className="px-2.5 py-1.5 rounded-md text-[11px] font-bold text-white shadow-xs transition-opacity hover:opacity-90 cursor-pointer"
                    style={{ backgroundColor: spec.accentHex }}
                  >
                    幫我接這條線
                  </button>
                ) : (
                  <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 本步已完成
                  </span>
                )}
              </div>
            </div>

            {/* Stage Filter + Compact Step List */}
            <div className="space-y-1.5">
              <div className="flex items-center gap-1">
                {STAGE_LABELS.filter(
                  (st) => st.id === 0 || steps.some((step) => step.stage === st.id)
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setStageFilter(st.id)}
                    className={`flex-1 py-1 rounded text-[10.5px] font-bold transition-colors cursor-pointer ${
                      stageFilter === st.id
                        ? 'bg-slate-800 text-white'
                        : 'bg-slate-200/70 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
              <div className="max-h-40 overflow-y-auto rounded-lg border border-slate-200 bg-white divide-y divide-slate-100">
                {filteredSteps.map(({ s, idx }) => {
                  const done = isStepCompleted(wires, s.from, s.to);
                  const isCur = idx === safeIdx;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onStepIndexChange(idx)}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 text-left text-[11px] transition-colors cursor-pointer ${
                        isCur ? 'bg-sky-50 font-bold text-slate-900' : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        {done ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        ) : (
                          <span className="w-3.5 h-3.5 rounded-full border border-slate-300 shrink-0 inline-block" />
                        )}
                        <span className="font-mono text-slate-400 w-5">{idx + 1}.</span>
                        <span className="truncate">{s.title}</span>
                      </span>
                      <span className="font-mono text-[10px] text-slate-400 shrink-0">
                        {s.netCode}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Real-Time Error & Safety Diagnostics */}
        <div className="p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-800">即時配線診斷與錯誤提示</h3>
            <div className="flex items-center gap-2 text-[11px] font-bold tabular-nums">
              {errorCount > 0 && <span className="text-rose-600">{errorCount} 錯誤</span>}
              {warnCount > 0 && <span className="text-amber-600">{warnCount} 警告</span>}
              {errorCount === 0 && warnCount === 0 && wires.length > 0 && (
                <span className="text-emerald-700">無異常</span>
              )}
            </div>
          </div>

          <div className="space-y-2">
            {diagnostics.map((d) => {
              const style =
                d.severity === 'error'
                  ? 'bg-rose-50 border-rose-300 text-rose-900'
                  : d.severity === 'warning'
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : d.severity === 'success'
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-slate-50 border-slate-200 text-slate-700';

              const Icon =
                d.severity === 'error'
                  ? AlertCircle
                  : d.severity === 'warning'
                  ? AlertTriangle
                  : d.severity === 'success'
                  ? CheckCircle2
                  : Info;

              const iconColor =
                d.severity === 'error'
                  ? 'text-rose-600'
                  : d.severity === 'warning'
                  ? 'text-amber-600'
                  : d.severity === 'success'
                  ? 'text-emerald-600'
                  : 'text-sky-600';

              return (
                <div key={d.id} className={`p-2.5 rounded-lg border text-xs ${style}`}>
                  <div className="flex items-start gap-2">
                    <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconColor}`} />
                    <div className="min-w-0">
                      <div className="font-bold leading-snug">{d.title}</div>
                      <p className="text-[11px] opacity-90 mt-0.5 leading-relaxed break-words">
                        {d.detail}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Hint */}
      <div className="px-3.5 py-2 border-t border-slate-200 bg-slate-50 text-[11px] text-slate-500 flex items-center justify-between shrink-0">
        <span>題號：{spec.code}</span>
        <button
          type="button"
          onClick={() => onStepIndexChange(0)}
          className="flex items-center gap-1 text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" /> 回到第 1 步
        </button>
      </div>
    </aside>
  );
};
