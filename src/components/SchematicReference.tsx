import React, { useState } from 'react';
import { BookOpen, Download, FileText, LayoutGrid, ZoomIn, ZoomOut } from 'lucide-react';
import { QuestionSpec, getMainWireGauge } from '../data/questionTypes';

async function downloadSchematic(spec: QuestionSpec) {
  const pdfUrl = spec.schematicImg.replace(/\.png$/i, '.pdf');
  const response = await fetch(pdfUrl);
  if (!response.ok) throw new Error('schematic download failed');
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${spec.numberLabel}_動作電路圖.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

interface SchematicReferenceProps {
  spec: QuestionSpec;
}

type RefTab = 'schematic' | 'layout' | 'cheatsheet';

export const SchematicReference: React.FC<SchematicReferenceProps> = ({ spec }) => {
  const [tab, setTab] = useState<RefTab>('schematic');
  const [zoom, setZoom] = useState(1);

  return (
    <div className="flex flex-col h-full bg-[#EEF3F8] overflow-hidden">
      {/* Sub-navigation bar */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-white border-b border-slate-200 shrink-0">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('schematic')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
              tab === 'schematic'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            動作電路圖（第 1 頁）
          </button>
          <button
            type="button"
            onClick={() => setTab('layout')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
              tab === 'layout'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            器具配置與腳位圖（第 2 頁）
          </button>
          <button
            type="button"
            onClick={() => setTab('cheatsheet')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
              tab === 'cheatsheet'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            線號對照與應考重點
          </button>
        </div>

        {tab !== 'cheatsheet' && (
          <div className="flex items-center gap-2">
            {tab === 'schematic' && (
              <button
                type="button"
                onClick={() => {
                  void downloadSchematic(spec);
                }}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
                title="下載動作電路圖 PDF"
              >
                <Download className="w-3.5 h-3.5" />
                下載
              </button>
            )}
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.25).toFixed(2)))}
              className="p-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
              title="縮小"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-mono font-bold text-slate-700 w-11 text-center tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.25, +(z + 0.25).toFixed(2)))}
              className="p-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 cursor-pointer"
              title="放大"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Main Content */}
      {tab === 'cheatsheet' ? (
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Exam Pitfalls */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-bold text-slate-900">
                {spec.numberLabel}「{spec.title}」應考必背重點
              </h3>
              <div className="text-xs font-mono font-bold text-slate-700">
                主線路 <span className="text-rose-700">{getMainWireGauge(spec.id)}</span> · 控制線{' '}
                <span className="text-amber-700">1.25mm²</span> · 接地線{' '}
                <span className="text-emerald-700">{getMainWireGauge(spec.id)}</span>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {spec.examTips.map((tip, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-lg bg-slate-50 border border-slate-200"
                >
                  <div
                    className="text-xs font-bold mb-1"
                    style={{ color: spec.accentHex }}
                  >
                    {i + 1}. {tip.title}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{tip.body}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Wire Code Table */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900 mb-3">
              官方線號與迴路機能對照表
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="py-2 px-3 rounded-tl-md font-semibold w-28">線號</th>
                    <th className="py-2 px-3 font-semibold w-28">迴路區分</th>
                    <th className="py-2 px-3 rounded-tr-md font-semibold">接線路徑與功能說明</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {spec.wireCodeRef.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="py-2 px-3 font-mono font-bold text-slate-900">{item.code}</td>
                      <td className="py-2 px-3">
                        <span
                          className={`font-bold ${
                            item.section === '接地'
                              ? 'text-emerald-700'
                              : item.section === '主電路'
                              ? 'text-rose-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {item.section}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-slate-700">{item.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Standard Relay Pinout Reference */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
              <h4 className="text-xs font-bold text-teal-800 mb-2">
                11 腳繼電器底座 (OMRON MK3P-I / PF113A) 腳位速查
              </h4>
              <div className="text-xs text-slate-700 space-y-1 font-mono">
                <div>激磁線圈 Coil：2 — 10</div>
                <div>第 1 組接點：COM = 1｜NC (b) = 4｜NO (a) = 3</div>
                <div>第 2 組接點：COM = 6｜NC (b) = 5｜NO (a) = 7</div>
                <div>第 3 組接點：COM = 11｜NC (b) = 8｜NO (a) = 9</div>
              </div>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
              <h4 className="text-xs font-bold text-sky-800 mb-2">
                8 腳繼電器 / 溫控 / 計時器 (MK2P / H3Y / PF083A) 腳位速查
              </h4>
              <div className="text-xs text-slate-700 space-y-1 font-mono">
                <div>激磁線圈 Coil：2 — 7</div>
                <div>第 1 組接點：COM = 1｜NC (b) = 4｜NO (a) = 3</div>
                <div>第 2 組接點：COM = 8｜NC (b) = 5｜NO (a) = 6</div>
                <div>電磁接觸器輔助：NO = 13-14 / 53-54｜NC = 21-22 / 61-62</div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-auto p-4 flex items-start justify-center">
          <div className="bg-white rounded-xl border border-slate-300 shadow-sm p-3 inline-block">
            <img
              src={tab === 'schematic' ? spec.schematicImg : spec.layoutImg}
              alt={`${spec.numberLabel} ${spec.title}`}
              style={{ width: `${Math.round(980 * zoom)}px`, maxWidth: 'none' }}
              className="rounded block"
            />
          </div>
        </div>
      )}
    </div>
  );
};
