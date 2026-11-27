import React, { useState, useEffect } from 'react';
import { Bookmark, ChevronDown, ChevronUp, AlertCircle, CheckCircle2 } from 'lucide-react';
import { SolvedProblem } from '../types/finance';
import { TOPIC_MAP } from '../data/curriculum';
import { MathFormula, RichMathText } from './MathText';
import {
  LogicalExplanationButton,
  BilingualLogicalPanel,
  InstructorReferenceBlock,
} from './StudyContextPanels';

interface SolvedProblemBankProps {
  problems: SolvedProblem[];
  totalModuleProblems: number;
  isMidterm2: boolean;
}

const STORAGE_KEY = 'acf_bookmarked_problems_v1';

export const SolvedProblemBank: React.FC<SolvedProblemBankProps> = ({
  problems,
  totalModuleProblems,
  isMidterm2,
}) => {
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [expandedStepsIds, setExpandedStepsIds] = useState<Record<string, boolean>>({});
  const [expandedLogicIds, setExpandedLogicIds] = useState<Record<string, boolean>>({});
  const [showBookmarkedOnly, setShowBookmarkedOnly] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarkedIds));
    } catch {
      // ignore storage errors
    }
  }, [bookmarkedIds]);

  const toggleBookmark = (id: string) => {
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSteps = (id: string) => {
    setExpandedStepsIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleLogic = (id: string) => {
    setExpandedLogicIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const visibleProblems = showBookmarkedOnly
    ? problems.filter((p) => bookmarkedIds.includes(p.id))
    : problems;

  const bookmarkedInScopeCount = problems.filter((p) => bookmarkedIds.includes(p.id)).length;

  const expandAll = () => {
    const next: Record<string, boolean> = {};
    visibleProblems.forEach((p) => {
      next[p.id] = true;
    });
    setExpandedStepsIds(next);
  };

  const collapseAll = () => {
    setExpandedStepsIds({});
    setExpandedLogicIds({});
  };

  const completenessLabel = isMidterm2
    ? `${totalModuleProblems} / ${totalModuleProblems} Revision Problems Loaded`
    : `${totalModuleProblems} / ${totalModuleProblems} Curriculum Problems Loaded`;

  return (
    <section aria-label="Solved Problem Bank">
      {/* Compact Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
              Solved Problem Bank
            </h2>
            <span className="text-xs font-mono font-semibold text-emerald-800 tabular-nums">
              {completenessLabel}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5 tabular-nums">
            Showing {visibleProblems.length} of {totalModuleProblems}{' '}
            {totalModuleProblems === 1 ? 'problem' : 'problems'} · {bookmarkedInScopeCount}{' '}
            bookmarked for review
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowBookmarkedOnly((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showBookmarkedOnly
                ? 'bg-amber-50 text-amber-900 border-amber-300'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <Bookmark
              className={`w-3.5 h-3.5 ${showBookmarkedOnly ? 'fill-amber-600 text-amber-600' : ''}`}
              aria-hidden="true"
            />
            Bookmarked Only ({bookmarkedInScopeCount})
          </button>

          <button
            type="button"
            onClick={expandAll}
            className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Show All Steps
          </button>

          <button
            type="button"
            onClick={collapseAll}
            className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Collapse All
          </button>
        </div>
      </div>

      {visibleProblems.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm font-medium text-slate-800">
            {showBookmarkedOnly
              ? 'No bookmarked problems in this topic filter yet.'
              : 'No solved problems match the active topic filter.'}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {showBookmarkedOnly
              ? 'Use the bookmark icon on any difficult problem to save it locally for rapid review.'
              : 'Select another topic or switch to All Topics.'}
          </p>
          {showBookmarkedOnly && (
            <button
              type="button"
              onClick={() => setShowBookmarkedOnly(false)}
              className="mt-4 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              Show All Problems
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {visibleProblems.map((prob) => {
            const topic = TOPIC_MAP[prob.topicId];
            const isBookmarked = bookmarkedIds.includes(prob.id);
            const isStepsExpanded = Boolean(expandedStepsIds[prob.id]);
            const isLogicExpanded = Boolean(expandedLogicIds[prob.id]);

            return (
              <article
                key={prob.id}
                className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
              >
                {/* Top row: quiet unboxed metadata + bookmark button */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1.5">
                      <span className="font-mono font-medium text-slate-700">{topic.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>{topic.title}</span>
                      <span aria-hidden="true">·</span>
                      <span>{prob.sourceLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-slate-700">{prob.difficulty}</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold tracking-tight text-slate-950">
                      {prob.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleBookmark(prob.id)}
                    aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark problem'}
                    aria-pressed={isBookmarked}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isBookmarked
                        ? 'bg-amber-50 text-amber-900 border-amber-300'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-amber-500 text-amber-600' : ''}`}
                      aria-hidden="true"
                    />
                    {isBookmarked ? 'Bookmarked' : 'Bookmark'}
                  </button>
                </div>

                {/* Problem statement */}
                <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-slate-800 max-w-4xl">
                  <RichMathText text={prob.prompt} />
                </p>

                {/* Given Data Strip */}
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3.5 border-t border-slate-100">
                  {prob.givenData.map((datum, idx) => (
                    <div key={idx} className="min-w-0">
                      <div className="text-[11px] font-medium text-slate-500 leading-snug">
                        <RichMathText text={datum.label} />
                      </div>
                      <div className="text-xs font-mono font-medium text-slate-900 tabular-nums mt-0.5">
                        <RichMathText text={datum.value} />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Embedded Instructor Example / Reference */}
                <InstructorReferenceBlock reference={prob.instructorExample} />

                {/* Separate Toggles: Show Steps (Numerical) & Logical Explanation (English default + Arabic toggle) */}
                <div className="mt-5 pt-4 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => toggleSteps(prob.id)}
                      aria-expanded={isStepsExpanded}
                      className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isStepsExpanded
                          ? 'bg-slate-900 text-white hover:bg-slate-800'
                          : 'bg-[#1D4ED8] text-white hover:bg-[#1E40AF]'
                      }`}
                    >
                      {isStepsExpanded ? (
                        <>
                          <ChevronUp className="w-4 h-4" aria-hidden="true" />
                          Hide Steps
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-4 h-4" aria-hidden="true" />
                          Show Steps ({prob.steps.length})
                        </>
                      )}
                    </button>

                    <LogicalExplanationButton
                      expanded={isLogicExpanded}
                      onToggle={() => toggleLogic(prob.id)}
                    />
                  </div>

                  {!isStepsExpanded && !isLogicExpanded && (
                    <span className="text-xs text-slate-500">
                      Toggle logical intuition (EN / AR) or reveal numerical derivation steps
                    </span>
                  )}
                </div>

                {/* Expandable Bilingual Logical Explanation (English first + Arabic button) */}
                {isLogicExpanded && <BilingualLogicalPanel logic={prob.logicalExplanation} />}

                {/* Step-by-Step Numerical Derivation */}
                {isStepsExpanded && (
                  <div className="mt-5 pt-5 border-t border-slate-200 space-y-4">
                    <ol className="space-y-4">
                      {prob.steps.map((step, idx) => (
                        <li key={idx} className="grid grid-cols-[28px_1fr] gap-3 items-start">
                          <span className="w-7 h-7 rounded-md bg-slate-100 border border-slate-200 text-xs font-mono font-semibold text-slate-700 flex items-center justify-center tabular-nums">
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <h4 className="text-sm font-semibold text-slate-900">{step.title}</h4>
                            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                              <RichMathText text={step.explanation} />
                            </p>
                            {step.formulaLatex && (
                              <div className="mt-2 px-3.5 py-2 bg-slate-50 border border-slate-200/80 rounded-lg overflow-x-auto">
                                <MathFormula latex={step.formulaLatex} display />
                              </div>
                            )}
                          </div>
                        </li>
                      ))}
                    </ol>

                    {/* Final Answer & Pitfall Callout */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                      <div className="px-4 py-3 bg-emerald-50/70 border border-emerald-200 rounded-lg flex items-start gap-2.5">
                        <CheckCircle2
                          className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold text-emerald-800">
                            Verified Final Answer
                          </div>
                          <div className="text-xs font-mono font-semibold text-emerald-950 tabular-nums mt-0.5 leading-relaxed">
                            <RichMathText text={prob.finalAnswer} />
                          </div>
                        </div>
                      </div>

                      <div className="px-4 py-3 bg-amber-50/70 border border-amber-200 rounded-lg flex items-start gap-2.5">
                        <AlertCircle
                          className="w-4 h-4 text-amber-700 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <div className="text-[11px] font-semibold text-amber-900">
                            Common Exam Pitfall
                          </div>
                          <p className="text-xs text-amber-950/90 mt-0.5 leading-relaxed">
                            <RichMathText text={prob.examPitfall} />
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
