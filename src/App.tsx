import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, ChevronDown, ClipboardCheck, Zap } from 'lucide-react';
import { ALL_QUESTIONS, QUESTION_MAP } from './data/allQuestions';
import {
  CoilStateMap,
  GuidedStep,
  QuestionId,
  SimInputState,
  Wire,
  WireKind,
} from './data/questionTypes';
import {
  diagnoseQuestionWiring,
  gradeQuestionWiring,
  isStepCompleted,
  simulateQuestion,
} from './engine/circuitSimulator';
import { WiringBoard } from './components/WiringBoard';
import { PracticeMode, RightInspectorPanel } from './components/RightInspectorPanel';
import { ControlTestBench } from './components/ControlTestBench';
import { SchematicReference } from './components/SchematicReference';
import { ScoreHistoryEntry, ScoringReportView } from './components/ScoringReportView';

type MainView = 'wiring' | 'schematic' | 'testbench' | 'report';

const STORAGE_WIRES_KEY = 'industrial_wiring_all_q_wires_v2';
const STORAGE_HISTORY_KEY = 'industrial_wiring_all_q_history_v2';

type WiresByQuestion = Record<QuestionId, Wire[]>;

function emptyWiresMap(): WiresByQuestion {
  return { q1: [], q2: [], q3: [], q4: [], q5: [], q6: [], q7: [] };
}

function loadSavedWires(): WiresByQuestion {
  try {
    const raw = localStorage.getItem(STORAGE_WIRES_KEY);
    if (!raw) return emptyWiresMap();
    const parsed = JSON.parse(raw) as Partial<WiresByQuestion>;
    return { ...emptyWiresMap(), ...parsed };
  } catch {
    return emptyWiresMap();
  }
}

function loadSavedHistory(): ScoreHistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeQuestionId, setActiveQuestionId] = useState<QuestionId>('q1');
  const [view, setView] = useState<MainView>('wiring');
  const [mode, setMode] = useState<PracticeMode>('guided');

  const [wiresByQuestion, setWiresByQuestion] = useState<WiresByQuestion>(loadSavedWires);
  const [selectedTerminalId, setSelectedTerminalId] = useState<string | null>(null);
  const [activeWireKind, setActiveWireKind] = useState<WireKind>('ground');
  const [stepIndexByQuestion, setStepIndexByQuestion] = useState<Record<QuestionId, number>>({
    q1: 0,
    q2: 0,
    q3: 0,
    q4: 0,
    q5: 0,
    q6: 0,
    q7: 0,
  });
  const [showGuidedHighlight, setShowGuidedHighlight] = useState(true);
  const [showNetLabels, setShowNetLabels] = useState(true);
  const [questionMenuOpen, setQuestionMenuOpen] = useState(false);
  const questionMenuRef = useRef<HTMLDivElement>(null);

  const spec = QUESTION_MAP[activeQuestionId];
  const wires = wiresByQuestion[activeQuestionId];
  const currentStepIndex = stepIndexByQuestion[activeQuestionId] ?? 0;

  // Power-on interactive simulation state
  const [simInputs, setSimInputs] = useState<SimInputState>(() => ({ ...spec.defaultInputs }));
  const prevCoilsRef = useRef<CoilStateMap>({});

  // Practice timer & grading history
  const [elapsedSec, setElapsedSec] = useState(0);
  const [history, setHistory] = useState<ScoreHistoryEntry[]>(loadSavedHistory);

  // Persist wires
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_WIRES_KEY, JSON.stringify(wiresByQuestion));
    } catch {
      // ignore storage quota errors
    }
  }, [wiresByQuestion]);

  // Persist history
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(history));
    } catch {
      // ignore
    }
  }, [history]);

  // Timer ticks while on wiring view
  useEffect(() => {
    if (view !== 'wiring') return;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [view]);

  // Escape cancels terminal selection
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedTerminalId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Sync active wire kind in guided mode when step or question changes
  const activeGuidedStep =
    mode === 'guided' ? spec.guidedSteps[currentStepIndex] ?? null : null;

  useEffect(() => {
    if (mode === 'guided' && activeGuidedStep) {
      setActiveWireKind(activeGuidedStep.kind);
    }
  }, [mode, activeGuidedStep]);

  const setCurrentWires = useCallback(
    (updater: (prev: Wire[]) => Wire[]) => {
      setWiresByQuestion((prev) => ({
        ...prev,
        [activeQuestionId]: updater(prev[activeQuestionId]),
      }));
    },
    [activeQuestionId]
  );

  const setCurrentStepIndex = useCallback(
    (idx: number) => {
      setStepIndexByQuestion((prev) => ({ ...prev, [activeQuestionId]: idx }));
    },
    [activeQuestionId]
  );

  // Switch active question cleanly
  const handleSelectQuestion = useCallback((qid: QuestionId) => {
    const nextSpec = QUESTION_MAP[qid];
    setActiveQuestionId(qid);
    setSelectedTerminalId(null);
    setSimInputs({ ...nextSpec.defaultInputs });
    prevCoilsRef.current = {};
    setElapsedSec(0);
    setQuestionMenuOpen(false);
  }, []);

  useEffect(() => {
    if (!questionMenuOpen) return;
    const onPointer = (event: MouseEvent) => {
      if (!questionMenuRef.current?.contains(event.target as Node)) {
        setQuestionMenuOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setQuestionMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [questionMenuOpen]);

  // Live diagnostics & full grading report
  const diagnostics = useMemo(() => diagnoseQuestionWiring(spec, wires), [spec, wires]);
  const report = useMemo(() => gradeQuestionWiring(spec, wires), [spec, wires]);

  // Live electrical simulation for interactive test bench
  const simResult = useMemo(() => {
    const res = simulateQuestion(spec, wires, simInputs, prevCoilsRef.current);
    prevCoilsRef.current = res.coils;
    return res;
  }, [spec, wires, simInputs]);

  const handleTerminalClick = useCallback(
    (terminalId: string) => {
      if (!selectedTerminalId) {
        setSelectedTerminalId(terminalId);
        return;
      }
      if (selectedTerminalId === terminalId) {
        setSelectedTerminalId(null);
        return;
      }

      const matchedStep = spec.guidedSteps.find(
        (s) =>
          (s.from === selectedTerminalId && s.to === terminalId) ||
          (s.from === terminalId && s.to === selectedTerminalId)
      );

      const newWire: Wire = {
        id: `w-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        from: selectedTerminalId,
        to: terminalId,
        kind: activeWireKind,
        netLabel: matchedStep?.netCode,
      };

      const nextWires = [...wires, newWire];
      setCurrentWires(() => nextWires);
      setSelectedTerminalId(null);

      // Advance guided step automatically if completed
      if (mode === 'guided' && activeGuidedStep) {
        const justFinished =
          (activeGuidedStep.from === newWire.from && activeGuidedStep.to === newWire.to) ||
          (activeGuidedStep.from === newWire.to && activeGuidedStep.to === newWire.from);
        if (justFinished) {
          const nextIncomplete = spec.guidedSteps.findIndex(
            (s, i) => i > currentStepIndex && !isStepCompleted(nextWires, s.from, s.to)
          );
          if (nextIncomplete !== -1) {
            setCurrentStepIndex(nextIncomplete);
          }
        }
      }
    },
    [
      selectedTerminalId,
      spec.guidedSteps,
      activeWireKind,
      wires,
      setCurrentWires,
      mode,
      activeGuidedStep,
      currentStepIndex,
      setCurrentStepIndex,
    ]
  );

  const handleWireClick = useCallback(
    (wireId: string) => {
      setCurrentWires((prev) => prev.filter((w) => w.id !== wireId));
    },
    [setCurrentWires]
  );

  const handleAutoWireCurrentStep = useCallback(
    (step: GuidedStep) => {
      if (isStepCompleted(wires, step.from, step.to)) return;
      const newWire: Wire = {
        id: `auto-${step.id}-${Date.now()}`,
        from: step.from,
        to: step.to,
        kind: step.kind,
        netLabel: step.netCode,
      };
      const nextWires = [...wires, newWire];
      setCurrentWires(() => nextWires);
      setSelectedTerminalId(null);
      const nextIncomplete = spec.guidedSteps.findIndex(
        (s, i) => i > currentStepIndex && !isStepCompleted(nextWires, s.from, s.to)
      );
      if (nextIncomplete !== -1) {
        setCurrentStepIndex(nextIncomplete);
      }
    },
    [wires, setCurrentWires, spec.guidedSteps, currentStepIndex, setCurrentStepIndex]
  );

  const handleLoadStandardDemo = useCallback(() => {
    setCurrentWires(() => spec.standardWires.map((w) => ({ ...w })));
    setSelectedTerminalId(null);
    prevCoilsRef.current = {};
  }, [setCurrentWires, spec.standardWires]);

  const handleUndoWire = useCallback(() => {
    setCurrentWires((prev) => prev.slice(0, -1));
  }, [setCurrentWires]);

  const handleClearWires = useCallback(() => {
    setCurrentWires(() => []);
    setSelectedTerminalId(null);
    setCurrentStepIndex(0);
    setElapsedSec(0);
    prevCoilsRef.current = {};
  }, [setCurrentWires, setCurrentStepIndex]);

  const handleSubmitGrade = useCallback(() => {
    const entry: ScoreHistoryEntry = {
      id: `score-${Date.now()}`,
      questionId: activeQuestionId,
      score: report.totalScore,
      passed: report.passedExam,
      wireCount: wires.length,
      elapsedSec,
      timestamp: Date.now(),
    };
    setHistory((prev) => [entry, ...prev].slice(0, 40));
    setView('report');
  }, [activeQuestionId, report.totalScore, report.passedExam, wires.length, elapsedSec]);

  const bestScoreByQuestion = useMemo(() => {
    const map: Partial<Record<QuestionId, number>> = {};
    for (const h of history) {
      const prev = map[h.questionId];
      if (prev === undefined || h.score > prev) {
        map[h.questionId] = h.score;
      }
    }
    return map;
  }, [history]);

  const currentBestScore = bestScoreByQuestion[activeQuestionId] ?? null;

  return (
    <div className="h-screen w-screen flex flex-col bg-[#E6EDF5] text-slate-900 overflow-hidden">
      {/* Strict 3-Zone Top Navigation Bar (Deep Industrial Slate) */}
      <header className="h-14 shrink-0 bg-[#0F172A] text-white border-b border-slate-800 px-5 flex items-center justify-between gap-4">
        {/* Zone 1: Brand Title */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            className="w-7 h-7 rounded-md flex items-center justify-center text-white shadow-xs"
            style={{ backgroundColor: spec.accentHex }}
          >
            <Zap className="w-4 h-4" />
          </div>
          <span className="font-extrabold text-sm tracking-wide whitespace-nowrap">
            工配丙級接線模擬器
          </span>
        </div>

        {/* Zone 2: question dropdown sits immediately left of 接線實作 */}
        <nav className="flex items-center h-full gap-1 sm:gap-2">
          <div ref={questionMenuRef} className="relative flex items-center h-full mr-1">
            <button
              type="button"
              onClick={() => setQuestionMenuOpen((open) => !open)}
              aria-expanded={questionMenuOpen}
              aria-haspopup="listbox"
              className="flex items-center gap-2 h-9 pl-2 pr-2.5 rounded-lg bg-slate-800 border border-slate-600 text-white cursor-pointer hover:bg-slate-700"
            >
              <span
                className="w-2 h-5 rounded-full shrink-0"
                style={{ backgroundColor: spec.accentHex }}
              />
              <span className="leading-tight text-left whitespace-nowrap">
                <span className="block text-[11px] font-bold">{spec.numberLabel}</span>
                <span className="block text-[10px] font-semibold text-slate-300">{spec.shortTitle}</span>
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-300 transition-transform ${questionMenuOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {questionMenuOpen && (
              <div
                role="listbox"
                aria-label="選擇題號"
                className="absolute top-full left-0 z-50 mt-1 w-60 rounded-lg border border-slate-700 bg-[#1E293B] py-1 shadow-xl"
              >
                {ALL_QUESTIONS.map((q) => {
                  const isActive = q.id === activeQuestionId;
                  const best = bestScoreByQuestion[q.id];
                  const passed = best !== undefined && best >= 70;
                  const wireCount = wiresByQuestion[q.id].length;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onClick={() => handleSelectQuestion(q.id)}
                      className={`w-full flex items-center gap-2 px-2.5 py-1.5 text-left cursor-pointer ${
                        isActive ? 'bg-slate-700 text-white' : 'text-slate-200 hover:bg-slate-800'
                      }`}
                    >
                      <span
                        className="w-2 h-5 rounded-full shrink-0"
                        style={{ backgroundColor: q.accentHex }}
                      />
                      <span className="min-w-0 leading-tight">
                        <span className="flex items-center gap-1.5 text-[11px] font-bold">
                          {q.numberLabel}
                          {passed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                        </span>
                        <span className="block text-[11px] text-slate-300">
                          {q.shortTitle}
                          {wireCount > 0 && (
                            <span className="ml-1 font-mono text-[10px] text-amber-300">({wireCount})</span>
                          )}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          {(
            [
              { id: 'wiring', label: '接線實作' },
              { id: 'schematic', label: '電路圖對照' },
              { id: 'testbench', label: '送電測試' },
              { id: 'report', label: '評分報告' },
            ] as Array<{ id: MainView; label: string }>
          ).map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`h-full px-3.5 text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border-amber-400 text-amber-300'
                    : 'border-transparent text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action CTA */}
        <button
          type="button"
          onClick={handleSubmitGrade}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-extrabold transition-colors whitespace-nowrap cursor-pointer shadow-xs"
        >
          <ClipboardCheck className="w-4 h-4" />
          立即評分
        </button>
      </header>

      {/* Main Content Workspace */}
      <main className="flex-1 min-h-0 flex overflow-hidden">
        {view === 'wiring' && (
          <>
            <div className="flex-1 min-w-0 h-full overflow-hidden">
              <WiringBoard
                spec={spec}
                wires={wires}
                selectedTerminalId={selectedTerminalId}
                activeWireKind={activeWireKind}
                guidedStep={activeGuidedStep}
                showGuidedHighlight={mode === 'guided' && showGuidedHighlight}
                showNetLabels={showNetLabels}
                powerTestMode={false}
                simResult={null}
                diagnostics={diagnostics}
                onTerminalClick={handleTerminalClick}
                onWireClick={handleWireClick}
                onBackgroundClick={() => setSelectedTerminalId(null)}
              />
            </div>
            <RightInspectorPanel
              spec={spec}
              mode={mode}
              onModeChange={setMode}
              activeWireKind={activeWireKind}
              onWireKindChange={setActiveWireKind}
              wires={wires}
              currentStepIndex={currentStepIndex}
              onStepIndexChange={setCurrentStepIndex}
              showGuidedHighlight={showGuidedHighlight}
              onToggleGuidedHighlight={() => setShowGuidedHighlight((v) => !v)}
              showNetLabels={showNetLabels}
              onToggleNetLabels={() => setShowNetLabels((v) => !v)}
              diagnostics={diagnostics}
              liveScore={report.totalScore}
              onAutoWireCurrentStep={handleAutoWireCurrentStep}
              onLoadStandardDemo={handleLoadStandardDemo}
              onUndoWire={handleUndoWire}
              onClearWires={handleClearWires}
            />
          </>
        )}

        {view === 'schematic' && (
          <div className="flex-1 min-w-0 h-full">
            <SchematicReference spec={spec} />
          </div>
        )}

        {view === 'testbench' && (
          <div className="flex-1 min-w-0 h-full grid grid-cols-1 xl:grid-cols-12 overflow-hidden">
            <div className="xl:col-span-7 h-full min-h-0 border-r border-slate-300">
              <WiringBoard
                spec={spec}
                wires={wires}
                selectedTerminalId={null}
                activeWireKind={activeWireKind}
                guidedStep={null}
                showGuidedHighlight={false}
                showNetLabels={showNetLabels}
                powerTestMode={true}
                hideWires={Boolean(simInputs[spec.mainPowerBreakerKey])}
                simResult={simResult}
                diagnostics={diagnostics}
                onTerminalClick={() => {}}
                onWireClick={() => {}}
                onBackgroundClick={() => {}}
              />
            </div>
            <div className="xl:col-span-5 h-full min-h-0">
              <ControlTestBench
                spec={spec}
                inputs={simInputs}
                onInputChange={setSimInputs}
                onResetInputs={() => {
                  prevCoilsRef.current = {};
                  setSimInputs({ ...spec.defaultInputs });
                }}
                simResult={simResult}
                functionalTests={report.functionalTests}
              />
            </div>
          </div>
        )}

        {view === 'report' && (
          <div className="flex-1 min-w-0 h-full">
            <ScoringReportView
              spec={spec}
              report={report}
              elapsedSec={elapsedSec}
              bestScore={currentBestScore}
              history={history}
              onBackToWiring={() => setView('wiring')}
              onGoToTestBench={() => setView('testbench')}
              onResetAndRetry={() => {
                handleClearWires();
                setView('wiring');
              }}
            />
          </div>
        )}
      </main>
    </div>
  );
}
