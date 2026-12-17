import React from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
  Wrench,
  XCircle,
} from 'lucide-react';
import { QuestionId, QuestionSpec } from '../data/questionTypes';
import { GradingReport } from '../engine/circuitSimulator';

export interface ScoreHistoryEntry {
  id: string;
  questionId: QuestionId;
  score: number;
  passed: boolean;
  wireCount: number;
  elapsedSec: number;
  timestamp: number;
}

interface ScoringReportViewProps {
  spec: QuestionSpec;
  report: GradingReport;
  elapsedSec: number;
  bestScore: number | null;
  history: ScoreHistoryEntry[];
  onBackToWiring: () => void;
  onGoToTestBench: () => void;
  onResetAndRetry: () => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const ScoringReportView: React.FC<ScoringReportViewProps> = ({
  spec,
  report,
  elapsedSec,
  bestScore,
  history,
  onBackToWiring,
  onGoToTestBench,
  onResetAndRetry,
}) => {
  const questionHistory = history.filter((h) => h.questionId === spec.id);

  return (
    <div className="h-full overflow-y-auto bg-[#EEF3F8] p-5">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Top Score Summary Banner */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div
            className="h-2 w-full"
            style={{
              backgroundColor: report.passedExam ? '#059669' : spec.accentHex,
            }}
          />
          <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                <span>{spec.numberLabel}</span>
                <span>·</span>
                <span>{spec.code}</span>
                <span>·</span>
                <span>{spec.powerSpec}</span>
              </div>
              <h2 className="text-xl font-extrabold text-slate-900">{spec.title}</h2>
              <div className="flex items-center gap-2">
                {report.passedExam ? (
                  <Award className="w-5 h-5 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-amber-600" />
                )}
                <span
                  className={`text-sm font-bold ${
                    report.passedExam ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {report.gradeLabel}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-1">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  本次耗時 <strong className="font-mono tabular-nums">{formatDuration(elapsedSec)}</strong>
                </span>
                <span>
                  接線數 <strong className="font-mono tabular-nums">{report.wireCount}</strong> 條
                </span>
                {bestScore !== null && (
                  <span>
                    本題歷史最高 <strong className="font-mono tabular-nums text-emerald-700">{bestScore}</strong> 分
                  </span>
                )}
              </div>
            </div>

            {/* Numeric Score Display */}
            <div className="flex items-center gap-5 shrink-0">
              <div
                className={`px-6 py-4 rounded-xl border-2 text-center min-w-[140px] ${
                  report.passedExam
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                    : 'bg-slate-50 border-slate-300 text-slate-800'
                }`}
              >
                <div className="text-4xl font-extrabold font-mono tabular-nums">
                  {report.totalScore}
                </div>
                <div className="text-xs font-bold opacity-80 mt-0.5">總分 / 100 分</div>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={onBackToWiring}
                  className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                >
                  <Wrench className="w-3.5 h-3.5" /> 返回修改配線
                </button>
                <button
                  type="button"
                  onClick={onGoToTestBench}
                  className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-white text-xs font-bold cursor-pointer"
                  style={{ backgroundColor: spec.accentHex }}
                >
                  <Play className="w-3.5 h-3.5" /> 前往送電測試
                </button>
                <button
                  type="button"
                  onClick={onResetAndRetry}
                  className="flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> 清空重新挑戰
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 5-Category Rubric Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {report.categories.map((cat) => {
            const ratio = cat.score / Math.max(1, cat.maxScore);
            const full = cat.score === cat.maxScore;
            return (
              <div
                key={cat.id}
                className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{cat.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{cat.summary}</p>
                  </div>
                  <span
                    className={`font-mono text-lg font-extrabold tabular-nums ${
                      full ? 'text-emerald-700' : ratio >= 0.6 ? 'text-amber-600' : 'text-rose-600'
                    }`}
                  >
                    {cat.score}/{cat.maxScore}
                  </span>
                </div>

                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.round(ratio * 100)}%`,
                      backgroundColor: full ? '#059669' : ratio >= 0.6 ? '#D97706' : '#E11D48',
                    }}
                  />
                </div>

                <ul className="space-y-1.5 pt-1">
                  {cat.checks.map((chk, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs">
                      {chk.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <span className={chk.passed ? 'text-slate-800' : 'text-slate-600'}>
                          {chk.label}
                        </span>
                        {chk.note && (
                          <div className="text-[11px] text-rose-600 font-medium">{chk.note}</div>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Per-Question Recent Practice History */}
        {questionHistory.length > 0 && (
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-3">
              {spec.numberLabel} 最近評分紀錄
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-4 font-semibold">紀錄時間</th>
                    <th className="py-2 pr-4 font-semibold">總分</th>
                    <th className="py-2 pr-4 font-semibold">判定</th>
                    <th className="py-2 pr-4 font-semibold">導線數</th>
                    <th className="py-2 font-semibold">耗時</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {questionHistory.slice(0, 8).map((entry) => (
                    <tr key={entry.id}>
                      <td className="py-2 pr-4 font-mono text-slate-600">
                        {new Date(entry.timestamp).toLocaleString('zh-TW', {
                          month: '2-digit',
                          day: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-2 pr-4 font-mono font-bold text-slate-900 tabular-nums">
                        {entry.score} 分
                      </td>
                      <td className="py-2 pr-4 font-bold">
                        <span className={entry.passed ? 'text-emerald-700' : 'text-rose-600'}>
                          {entry.passed ? '及格' : '未及格'}
                        </span>
                      </td>
                      <td className="py-2 pr-4 font-mono tabular-nums text-slate-700">
                        {entry.wireCount} 條
                      </td>
                      <td className="py-2 font-mono tabular-nums text-slate-700">
                        {formatDuration(entry.elapsedSec)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
