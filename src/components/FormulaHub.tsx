import React, { useState } from 'react';
import {
  Printer,
  Columns2,
  Rows3,
  CheckCircle2,
  AlertTriangle,
  MinusCircle,
  BookOpenCheck,
} from 'lucide-react';
import { FormulaCardData } from '../types/finance';
import { TOPIC_MAP } from '../data/curriculum';
import { MathFormula, RichMathText } from './MathText';
import { BilingualLogicalPanel } from './StudyContextPanels';

interface FormulaHubProps {
  formulas: FormulaCardData[];
  moduleTitle: string;
  onPrintCheatSheet: () => void;
}

export const FormulaHub: React.FC<FormulaHubProps> = ({
  formulas,
  moduleTitle,
  onPrintCheatSheet,
}) => {
  const [compactCheatSheet, setCompactCheatSheet] = useState(false);

  return (
    <section aria-label="Formula Hub and Decision Rules">
      {/* Print-only clean academic header */}
      <div className="hidden print-only mb-3 pb-2 border-b border-slate-400">
        <div className="flex items-baseline justify-between">
          <h1 className="text-lg font-bold text-slate-950">
            Advanced Corporate Finance — Formula &amp; Decision Rules Sheet
          </h1>
          <span className="text-xs font-mono text-slate-700">{moduleTitle}</span>
        </div>
      </div>

      {/* Screen-only compact toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
            Formula Hub &amp; Decision Rules
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            {formulas.length}{' '}
            {formulas.length === 1 ? 'topic reference sheet' : 'topic reference sheets'} · Verified
            KaTeX equations, bilingual intuition, and worked revision examples
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setCompactCheatSheet((prev) => !prev)}
            className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              compactCheatSheet
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {compactCheatSheet ? (
              <>
                <Rows3 className="w-3.5 h-3.5" aria-hidden="true" />
                Standard Layout
              </>
            ) : (
              <>
                <Columns2 className="w-3.5 h-3.5" aria-hidden="true" />
                Compact Sheet View
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onPrintCheatSheet}
            className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            Print Cheat Sheet
          </button>
        </div>
      </div>

      {formulas.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm font-medium text-slate-700">
            No formula sheets match the current filter.
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Select another topic or switch to All Topics.
          </p>
        </div>
      ) : (
        <div
          className={`print-grid grid gap-5 ${
            compactCheatSheet ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
          }`}
        >
          {formulas.map((card) => {
            const topic = TOPIC_MAP[card.topicId];
            return (
              <article
                key={card.id}
                className="print-card bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
              >
                {/* Clean unboxed metadata kicker */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                  <span className="font-mono font-medium text-slate-700">{topic.code}</span>
                  <span aria-hidden="true">·</span>
                  <span>{topic.chapterRef}</span>
                  <span aria-hidden="true">·</span>
                  <span>{topic.title}</span>
                </div>

                <h3 className="text-lg font-bold tracking-tight text-slate-950 text-balance">
                  {card.title}
                </h3>
                <p className="text-sm text-slate-600 mt-0.5 mb-5">{card.subtitle}</p>

                {/* Core Equations + Variables & Decision Rules Grid */}
                <div
                  className={`grid gap-6 ${
                    compactCheatSheet ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
                  }`}
                >
                  {/* Equations */}
                  <div className={compactCheatSheet ? '' : 'lg:col-span-7'}>
                    <h4 className="text-xs font-semibold text-slate-500 tracking-wide mb-2.5">
                      Core Equations
                    </h4>
                    <div className="divide-y divide-slate-200/80 border-t border-b border-slate-200/80">
                      {card.equations.map((eq, idx) => (
                        <div key={idx} className="py-3">
                          <div className="text-xs font-medium text-slate-600 mb-1">{eq.label}</div>
                          <MathFormula latex={eq.latex} display className="text-slate-950" />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Variable Definitions & Exam Decision Rules */}
                  <div className={compactCheatSheet ? '' : 'lg:col-span-5 flex flex-col gap-5'}>
                    <div>
                      <h4 className="text-xs font-semibold text-slate-500 tracking-wide mb-2.5">
                        Variable Definitions
                      </h4>
                      <dl className="space-y-1.5 text-sm">
                        {card.variables.map((v, idx) => (
                          <div
                            key={idx}
                            className="grid grid-cols-[80px_1fr] gap-2 items-baseline"
                          >
                            <dt className="text-slate-900">
                              <MathFormula latex={v.symbolLatex} />
                            </dt>
                            <dd className="text-xs text-slate-600 leading-relaxed">
                              <RichMathText text={v.meaning} />
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>

                    <div className="pt-4 border-t border-slate-200/80">
                      <h4 className="text-xs font-semibold text-slate-500 tracking-wide mb-2.5">
                        Exam Decision Rules
                      </h4>
                      <div className="space-y-2.5">
                        {card.decisionRules.map((rule, idx) => {
                          const Icon =
                            rule.tone === 'positive'
                              ? CheckCircle2
                              : rule.tone === 'negative'
                                ? AlertTriangle
                                : MinusCircle;
                          const colorClass =
                            rule.tone === 'positive'
                              ? 'text-emerald-700'
                              : rule.tone === 'negative'
                                ? 'text-red-700'
                                : 'text-blue-700';

                          return (
                            <div key={idx} className="flex items-start gap-2.5 text-xs">
                              <Icon
                                className={`w-4 h-4 shrink-0 mt-0.5 ${colorClass}`}
                                aria-hidden="true"
                              />
                              <div>
                                <div className="flex flex-wrap items-baseline gap-1.5">
                                  <span className="font-semibold text-slate-900">
                                    <MathFormula latex={rule.conditionLatex} />
                                  </span>
                                  <span aria-hidden="true" className="text-slate-400">
                                    →
                                  </span>
                                  <span className={`font-semibold ${colorClass}`}>
                                    <RichMathText text={rule.verdict} />
                                  </span>
                                </div>
                                <p className="text-slate-600 mt-0.5 leading-relaxed">
                                  <RichMathText text={rule.detail} />
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Simplified Concept Explanation + Worked Revision Example */}
                <div
                  className={`mt-6 pt-5 border-t border-slate-200/90 grid gap-5 ${
                    compactCheatSheet ? 'grid-cols-1' : 'grid-cols-1 xl:grid-cols-12'
                  }`}
                >
                  {/* Section A: Simplified Concept Explanation (English default + Instant Arabic Toggle) */}
                  <div className={compactCheatSheet ? '' : 'xl:col-span-5'}>
                    <BilingualLogicalPanel
                      logic={card.conceptExplanation}
                      heading="Simplified Concept Explanation"
                      compact
                    />
                  </div>

                  {/* Section B: Worked Revision Example */}
                  <div className={compactCheatSheet ? '' : 'xl:col-span-7'}>
                    <div className="h-full px-4 sm:px-5 py-4 bg-slate-50/80 border border-slate-200 rounded-lg flex flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200/80">
                          <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                            <BookOpenCheck
                              className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0"
                              aria-hidden="true"
                            />
                            <span>Worked Revision Example</span>
                          </div>
                          <span className="text-[11px] font-mono text-slate-500">
                            {card.workedExample.sourceLabel}
                          </span>
                        </div>

                        <h4 className="text-sm font-bold text-slate-950 mt-3">
                          {card.workedExample.title}
                        </h4>
                        <p className="text-xs sm:text-[13px] text-slate-700 mt-1.5 leading-relaxed">
                          <RichMathText text={card.workedExample.scenario} />
                        </p>

                        <ol className="mt-3.5 space-y-3">
                          {card.workedExample.steps.map((step, sIdx) => (
                            <li
                              key={sIdx}
                              className="grid grid-cols-[22px_1fr] gap-2.5 items-start"
                            >
                              <span className="w-5 h-5 rounded bg-white border border-slate-300 text-[11px] font-mono font-semibold text-slate-700 flex items-center justify-center tabular-nums mt-0.5">
                                {sIdx + 1}
                              </span>
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-slate-900">
                                  {step.title}
                                </div>
                                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                                  <RichMathText text={step.explanation} />
                                </p>
                                {step.formulaLatex && (
                                  <div className="mt-1.5 px-3 py-1.5 bg-white border border-slate-200/80 rounded-md overflow-x-auto">
                                    <MathFormula latex={step.formulaLatex} display />
                                  </div>
                                )}
                              </div>
                            </li>
                          ))}
                        </ol>
                      </div>

                      <div className="mt-4 px-3.5 py-2.5 bg-emerald-50/75 border border-emerald-200 rounded-md flex items-start gap-2">
                        <CheckCircle2
                          className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <span className="text-[11px] font-semibold text-emerald-800 block">
                            Verified Result
                          </span>
                          <div className="text-xs font-mono font-semibold text-emerald-950 tabular-nums mt-0.5 leading-relaxed">
                            <RichMathText text={card.workedExample.finalAnswer} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
