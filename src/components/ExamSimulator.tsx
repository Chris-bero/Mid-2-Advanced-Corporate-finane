import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  RefreshCw,
  Clock,
  CheckCircle2,
  XCircle,
  Flag,
  Play,
  RotateCcw,
  Award,
  AlertTriangle,
  Shuffle,
  X,
} from 'lucide-react';
import {
  CoreExamPatternId,
  ExamQuestionTemplate,
  GeneratedQuestionInstance,
  TopicId,
} from '../types/finance';
import { TOPIC_MAP } from '../data/curriculum';
import { MathFormula, RichMathText } from './MathText';
import {
  LogicalExplanationButton,
  BilingualLogicalPanel,
  InstructorReferenceBlock,
  InstructorReferenceButton,
} from './StudyContextPanels';

interface ExamSimulatorProps {
  templates: ExamQuestionTemplate[];
  allCoreTemplates: ExamQuestionTemplate[];
  moduleTitle: string;
  selectedTopic: TopicId | 'all';
}

type SimulatorMode = 'practice' | 'timed';

const CORE_PATTERN_ORDER: CoreExamPatternId[] = [1, 2, 3, 4, 5, 6];

export const ExamSimulator: React.FC<ExamSimulatorProps> = ({
  templates,
  allCoreTemplates,
  moduleTitle,
  selectedTopic,
}) => {
  const [mode, setMode] = useState<SimulatorMode>('practice');
  const [seedMap, setSeedMap] = useState<Record<string, number>>({});
  const [answers, setAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D' | 'E'>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [expandedLogicIds, setExpandedLogicIds] = useState<Record<string, boolean>>({});
  const [expandedHintIds, setExpandedHintIds] = useState<Record<string, boolean>>({});

  // Focused 6-Question Mock Exam state (1 randomized variant per core pattern 1–6)
  const [mockTemplateIds, setMockTemplateIds] = useState<string[] | null>(null);
  const [mockDrawCount, setMockDrawCount] = useState<number>(0);
  const prevTopicRef = useRef<TopicId | 'all'>(selectedTopic);

  // Timed Exam state
  const [examDurationMin, setExamDurationMin] = useState<number>(30);
  const [examRunning, setExamRunning] = useState<boolean>(false);
  const [examSubmitted, setExamSubmitted] = useState<boolean>(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(30 * 60);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  // If user actively changes the topic filter bar, exit the 6-question mock so their filter applies immediately
  useEffect(() => {
    if (prevTopicRef.current !== selectedTopic) {
      prevTopicRef.current = selectedTopic;
      setMockTemplateIds(null);
    }
  }, [selectedTopic]);

  const activeTemplates = useMemo(() => {
    if (!mockTemplateIds) return templates;
    const byId = new Map(allCoreTemplates.map((t) => [t.id, t]));
    const resolved = mockTemplateIds
      .map((id) => byId.get(id))
      .filter((t): t is ExamQuestionTemplate => Boolean(t));
    return resolved.length > 0 ? resolved : templates;
  }, [mockTemplateIds, allCoreTemplates, templates]);

  const isSixQuestionMock = mockTemplateIds !== null;

  const questions: GeneratedQuestionInstance[] = useMemo(() => {
    return activeTemplates.map((tpl) => tpl.generate(seedMap[tpl.id] ?? 1));
  }, [activeTemplates, seedMap]);

  useEffect(() => {
    if (activeIndex >= questions.length) {
      setActiveIndex(0);
    }
  }, [questions.length, activeIndex]);

  useEffect(() => {
    if (mode !== 'timed' || !examRunning || examSubmitted) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setExamRunning(false);
          setExamSubmitted(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [mode, examRunning, examSubmitted]);

  const handleSelectOption = (templateId: string, label: 'A' | 'B' | 'C' | 'D' | 'E') => {
    if (mode === 'timed' && (!examRunning || examSubmitted)) return;
    setAnswers((prev) => ({ ...prev, [templateId]: label }));
  };

  const toggleLogic = (templateId: string) => {
    setExpandedLogicIds((prev) => ({ ...prev, [templateId]: !prev[templateId] }));
  };

  const toggleHint = (templateId: string) => {
    setExpandedHintIds((prev) => ({ ...prev, [templateId]: !prev[templateId] }));
  };

  const handleGenerateVariant = (templateId: string) => {
    setSeedMap((prev) => ({
      ...prev,
      [templateId]: (prev[templateId] ?? 1) + 1 + Math.floor(Math.random() * 17),
    }));
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[templateId];
      return next;
    });
    setExpandedHintIds((prev) => {
      if (!prev[templateId]) return prev;
      const next = { ...prev };
      delete next[templateId];
      return next;
    });
  };

  const handleGenerateFreshSet = () => {
    const nextSeeds: Record<string, number> = { ...seedMap };
    const baseBump = Math.floor(Math.random() * 500) + 10;
    activeTemplates.forEach((tpl, idx) => {
      nextSeeds[tpl.id] = (seedMap[tpl.id] ?? 1) + baseBump + idx * 7;
    });
    setSeedMap(nextSeeds);
    setAnswers({});
    setFlagged({});
    setExpandedHintIds({});
    setExpandedLogicIds({});
    setExamSubmitted(false);
    setExamRunning(false);
    setSecondsLeft(examDurationMin * 60);
    setActiveIndex(0);
  };

  const handleSimulateSixQuestionExam = (launchTimed?: boolean) => {
    const pickedIds: string[] = [];
    const nextSeeds: Record<string, number> = { ...seedMap };
    const baseBump = Math.floor(Math.random() * 600) + 17;

    CORE_PATTERN_ORDER.forEach((patternNum, idx) => {
      const candidates = allCoreTemplates.filter((t) => t.corePattern === patternNum);
      if (candidates.length === 0) return;

      let chosen: ExamQuestionTemplate;
      if (patternNum === 6) {
        // Balance 50/50 between Pattern 6A (Leverage DTL/DFL) and Pattern 6B (Lease vs. Purchase NAL)
        const levPool = candidates.filter((t) => t.topicId === 'leverage_dtl_dfl');
        const nalPool = candidates.filter((t) => t.topicId === 'lease_vs_purchase');
        const useNal = nalPool.length > 0 && (levPool.length === 0 || Math.random() < 0.5);
        const subPool = useNal ? nalPool : levPool;
        chosen = subPool[Math.floor(Math.random() * subPool.length)];
      } else {
        chosen = candidates[Math.floor(Math.random() * candidates.length)];
      }

      pickedIds.push(chosen.id);
      nextSeeds[chosen.id] = (seedMap[chosen.id] ?? 1) + baseBump + idx * 13;
    });

    setMockTemplateIds(pickedIds);
    setMockDrawCount((c) => c + 1);
    setSeedMap(nextSeeds);
    setAnswers({});
    setFlagged({});
    setExpandedHintIds({});
    setExpandedLogicIds({});
    setActiveIndex(0);

    const shouldRunTimed = launchTimed ?? mode === 'timed';
    if (shouldRunTimed) {
      setMode('timed');
      setExamSubmitted(false);
      setSecondsLeft(examDurationMin * 60);
      setExamRunning(true);
    } else {
      setExamSubmitted(false);
      setExamRunning(false);
    }
  };

  const handleExitSixQuestionMock = () => {
    setMockTemplateIds(null);
    setAnswers({});
    setFlagged({});
    setExpandedHintIds({});
    setExpandedLogicIds({});
    setExamSubmitted(false);
    setExamRunning(false);
    setActiveIndex(0);
  };

  const handleStartTimedExam = () => {
    setAnswers({});
    setFlagged({});
    setExpandedHintIds({});
    setExpandedLogicIds({});
    setExamSubmitted(false);
    setSecondsLeft(examDurationMin * 60);
    setExamRunning(true);
    setActiveIndex(0);
  };

  const handleSubmitExam = () => {
    setExamRunning(false);
    setExamSubmitted(true);
  };

  const toggleFlag = (templateId: string) => {
    setFlagged((prev) => ({ ...prev, [templateId]: !prev[templateId] }));
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  const scoreSummary = useMemo(() => {
    let totalCorrect = 0;
    let totalAnswered = 0;
    const byTopic: Record<
      string,
      { topicId: TopicId; title: string; code: string; correct: number; total: number }
    > = {};

    questions.forEach((q) => {
      const topic = TOPIC_MAP[q.topicId];
      if (!byTopic[q.topicId]) {
        byTopic[q.topicId] = {
          topicId: q.topicId,
          title: topic.title,
          code: topic.code,
          correct: 0,
          total: 0,
        };
      }
      byTopic[q.topicId].total += 1;
      const chosen = answers[q.templateId];
      if (chosen) {
        totalAnswered += 1;
        if (chosen === q.correctLabel) {
          totalCorrect += 1;
          byTopic[q.topicId].correct += 1;
        }
      }
    });

    const pctScore = questions.length > 0 ? (totalCorrect / questions.length) * 100 : 0;
    return {
      totalCorrect,
      totalAnswered,
      totalQuestions: questions.length,
      pctScore,
      topicBreakdown: Object.values(byTopic),
    };
  }, [questions, answers]);

  if (questions.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
        <p className="text-sm font-medium text-slate-800">
          No exam questions match the current topic filter.
        </p>
        <p className="text-xs text-slate-500 mt-1">
          Select another topic or switch to All Topics.
        </p>
      </div>
    );
  }

  return (
    <section aria-label="Exam and Practice Simulator">
      {/* Compact Mode & Action Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
            Exam &amp; Practice Simulator
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5 tabular-nums">
            {isSixQuestionMock
              ? `6-Question Mock Exam (Draw #${mockDrawCount}) · 1 randomized variant per core pattern`
              : `${questions.length} pattern-locked 5-option MCQs · Strict Midterm 2 variant engine`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {allCoreTemplates.length >= 6 && (
            <button
              type="button"
              onClick={() => handleSimulateSixQuestionExam()}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isSixQuestionMock
                  ? 'bg-[#0B1526] text-white border-[#0B1526] hover:bg-slate-800'
                  : 'bg-[#1D4ED8] text-white border-[#1D4ED8] hover:bg-[#1E40AF]'
              }`}
            >
              <Shuffle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Simulate 6-Question Exam (1 per Core Topic)
            </button>
          )}

          <div
            role="tablist"
            aria-label="Simulator Mode"
            className="inline-flex items-center p-1 bg-slate-200/80 rounded-lg"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'practice'}
              onClick={() => {
                setMode('practice');
                setExamRunning(false);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'practice'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Practice Mode
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'timed'}
              onClick={() => {
                setMode('timed');
                setExamSubmitted(false);
                setExamRunning(false);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'timed'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Timed Exam Mode
            </button>
          </div>

          <button
            type="button"
            onClick={handleGenerateFreshSet}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Randomize All Numbers
          </button>
        </div>
      </div>

      {/* Active 6-Question Mock Exam Status Strip */}
      {isSixQuestionMock && (
        <div className="mb-4 px-4 py-3 bg-[#0B1526] text-white rounded-xl flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-semibold tracking-tight">
              6-Question Mock Midterm Active — Patterns 1–6 (1 Randomized Variant Each)
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5 font-mono">
              {questions
                .map((q, i) => `Q${i + 1}: ${q.patternLabel?.replace(/^Pattern /, 'P') ?? TOPIC_MAP[q.topicId].shortTitle}`)
                .join(' · ')}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {mode === 'practice' && (
              <button
                type="button"
                onClick={() => {
                  setMode('timed');
                  handleStartTimedExam();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#1D4ED8] hover:bg-blue-600 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                Run as Timed Exam ({examDurationMin}m)
              </button>
            )}
            <button
              type="button"
              onClick={() => handleSimulateSixQuestionExam(mode === 'timed' && examRunning)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
              Draw New 6-Question Set
            </button>
            <button
              type="button"
              onClick={handleExitSixQuestionMock}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              Exit Mock
            </button>
          </div>
        </div>
      )}

      {/* PRACTICE MODE VIEW */}
      {mode === 'practice' && (
        <div className="space-y-5">
          {/* Live Practice Tally Strip */}
          <div className="bg-white border border-slate-200 rounded-xl px-5 py-3 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 tabular-nums">
              <span>
                Answered:{' '}
                <strong className="font-mono text-slate-950">
                  {scoreSummary.totalAnswered}/{scoreSummary.totalQuestions}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Correct:{' '}
                <strong className="font-mono text-emerald-700">{scoreSummary.totalCorrect}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Accuracy:{' '}
                <strong className="font-mono text-slate-950">
                  {scoreSummary.totalAnswered > 0
                    ? `${((scoreSummary.totalCorrect / scoreSummary.totalAnswered) * 100).toFixed(0)}%`
                    : '—'}
                </strong>
              </span>
            </div>

            {scoreSummary.totalAnswered > 0 && (
              <button
                type="button"
                onClick={() => setAnswers({})}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-950 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Clear Answers
              </button>
            )}
          </div>

          {questions.map((q, index) => {
            const topic = TOPIC_MAP[q.topicId];
            const chosen = answers[q.templateId];
            const isAnswered = Boolean(chosen);
            const isCorrect = chosen === q.correctLabel;
            const isLogicExpanded = Boolean(expandedLogicIds[q.templateId]);
            const isHintExpanded = Boolean(expandedHintIds[q.templateId]);
            const selectedOpt = q.options.find((o) => o.label === chosen);

            return (
              <article
                key={q.templateId}
                className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1.5">
                      <span className="font-mono font-semibold text-slate-800">
                        Q{String(index + 1).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{q.patternLabel ?? topic.title}</span>
                      <span aria-hidden="true">·</span>
                      <span>{q.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-slate-500">Variant #{q.variantSeed}</span>
                    </div>
                    <h3 className="text-base font-bold tracking-tight text-slate-950">{q.title}</h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <InstructorReferenceButton
                      expanded={isHintExpanded}
                      onToggle={() => toggleHint(q.templateId)}
                    />
                    <LogicalExplanationButton
                      expanded={isLogicExpanded}
                      onToggle={() => toggleLogic(q.templateId)}
                    />
                    <button
                      type="button"
                      onClick={() => handleGenerateVariant(q.templateId)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1D4ED8] bg-blue-50/70 hover:bg-blue-100/80 border border-blue-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                      Generate Variant
                    </button>
                  </div>
                </div>

                <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-slate-800 max-w-4xl">
                  <RichMathText text={q.prompt} />
                </p>

                {/* Collapsible Instructor Hint / Formula Reference (hidden by default) */}
                {isHintExpanded && <InstructorReferenceBlock reference={q.instructorExample} />}

                {/* Independent Bilingual Logical Explanation Panel (English first + Arabic toggle) */}
                {isLogicExpanded && <BilingualLogicalPanel logic={q.logicalExplanation} />}

                {/* Options A–E */}
                <div
                  className={`mt-4 grid gap-2.5 ${
                    q.options.some((o) => o.text.length > 14)
                      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-5'
                  }`}
                >
                  {q.options.map((opt) => {
                    const selected = chosen === opt.label;
                    let btnStyle =
                      'bg-white border-slate-200 text-slate-800 hover:border-slate-400 hover:bg-slate-50';

                    if (isAnswered) {
                      if (opt.isCorrect) {
                        btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                      } else if (selected && !opt.isCorrect) {
                        btnStyle = 'bg-red-50 border-red-400 text-red-950';
                      } else {
                        btnStyle = 'bg-slate-50/60 border-slate-200 text-slate-500';
                      }
                    }

                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => handleSelectOption(q.templateId, opt.label)}
                        className={`text-left px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer flex items-center gap-2.5 ${btnStyle}`}
                      >
                        <span className="w-6 h-6 rounded border border-current/25 flex items-center justify-center text-xs font-mono font-bold shrink-0">
                          {opt.label}
                        </span>
                        <span className="text-xs sm:text-sm font-mono font-medium tabular-nums leading-snug">
                          {opt.text}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Instant Practice Feedback & Step-by-Step Numerical Breakdown */}
                {isAnswered && (
                  <div className="mt-5 pt-4 border-t border-slate-200">
                    <div
                      className={`px-3.5 py-2.5 rounded-lg border flex items-start gap-2.5 text-xs ${
                        isCorrect
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                          : 'bg-red-50 border-red-200 text-red-950'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2
                          className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      ) : (
                        <XCircle
                          className="w-4 h-4 text-red-700 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      )}
                      <div>
                        <span className="font-semibold">
                          {isCorrect
                            ? `Correct (${q.correctLabel})`
                            : `Incorrect — You selected ${chosen}; correct answer is ${q.correctLabel}`}
                        </span>
                        {!isCorrect && (
                          <span className="block text-red-800 mt-0.5 leading-relaxed">
                            {selectedOpt?.distractorNote ? (
                              <>
                                Likely slip: <RichMathText text={selectedOpt.distractorNote} />.
                              </>
                            ) : (
                              'Review the exact step-by-step derivation below.'
                            )}
                          </span>
                        )}
                      </div>
                    </div>

                    <ol className="mt-4 space-y-3">
                      {q.steps.map((step, sIdx) => (
                        <li key={sIdx} className="grid grid-cols-[24px_1fr] gap-2.5 items-start">
                          <span className="w-6 h-6 rounded bg-slate-100 border border-slate-200 text-[11px] font-mono font-semibold text-slate-700 flex items-center justify-center">
                            {sIdx + 1}
                          </span>
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-slate-900">{step.title}</div>
                            <p className="text-xs text-slate-600 mt-0.5">
                              <RichMathText text={step.explanation} />
                            </p>
                            {step.formulaLatex && (
                              <div className="mt-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200/80 rounded-md overflow-x-auto">
                                <MathFormula latex={step.formulaLatex} display />
                              </div>
                            )}
                          </div>
                        </li>
                      ))}
                    </ol>

                    <p className="mt-3 text-xs text-slate-600 font-medium">
                      Exam Key Takeaway:{' '}
                      <span className="text-slate-800">
                        <RichMathText text={q.keyTakeaway} />
                      </span>
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* TIMED EXAM MODE SETUP */}
      {mode === 'timed' && !examRunning && !examSubmitted && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 max-w-3xl">
          <div className="text-xs font-mono text-slate-500 mb-1.5">
            TIMED SIMULATION · {moduleTitle}
          </div>
          <h3 className="text-lg font-bold tracking-tight text-slate-950">
            Configure Your Timed Midterm Exam
          </h3>
          <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
            Numerical answers and step-by-step derivations stay hidden until you submit or the timer
            expires. Upon completion, you will receive a topic-by-topic accuracy report and full
            breakdown of every question.
          </p>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5 pt-5 border-t border-slate-200">
            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-2">
                Select Exam Duration
              </span>
              <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200">
                {[15, 30, 45, 60].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => {
                      setExamDurationMin(mins);
                      setSecondsLeft(mins * 60);
                    }}
                    className={`px-3 py-1.5 text-xs font-mono font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      examDurationMin === mins
                        ? 'bg-white text-slate-950 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {mins} min
                  </button>
                ))}
              </div>
            </div>

            <div className="text-xs text-slate-600 space-y-1.5">
              <div className="flex justify-between">
                <span>Questions in Exam Set</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {questions.length} MCQs (A–E)
                </span>
              </div>
              <div className="flex justify-between">
                <span>Topics Covered</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {scoreSummary.topicBreakdown.length} topics
                </span>
              </div>
              <div className="flex justify-between">
                <span>Pace Target</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {(examDurationMin / questions.length).toFixed(1)} min / question
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleStartTimedExam}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              Start Timed Exam ({questions.length} Qs)
            </button>
            {allCoreTemplates.length >= 6 && (
              <button
                type="button"
                onClick={() => handleSimulateSixQuestionExam(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0B1526] hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                Simulate 6-Question Exam (1 per Core Topic)
              </button>
            )}
            <button
              type="button"
              onClick={handleGenerateFreshSet}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              Generate Fresh Exam Numbers First
            </button>
          </div>
        </div>
      )}

      {/* ACTIVE TIMED EXAM IN PROGRESS */}
      {mode === 'timed' && examRunning && !examSubmitted && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Active Question Stage */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
            {(() => {
              const q = questions[activeIndex];
              const topic = TOPIC_MAP[q.topicId];
              const chosen = answers[q.templateId];
              const isFlagged = Boolean(flagged[q.templateId]);
              const isLogicExpanded = Boolean(expandedLogicIds[q.templateId]);
              const isHintExpanded = Boolean(expandedHintIds[q.templateId]);

              return (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-900">
                        Question {activeIndex + 1} of {questions.length}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{q.patternLabel ?? topic.title}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <InstructorReferenceButton
                        expanded={isHintExpanded}
                        onToggle={() => toggleHint(q.templateId)}
                      />

                      <LogicalExplanationButton
                        expanded={isLogicExpanded}
                        onToggle={() => toggleLogic(q.templateId)}
                      />

                      <button
                        type="button"
                        onClick={() => handleGenerateVariant(q.templateId)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                        Generate Variant
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleFlag(q.templateId)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                          isFlagged
                            ? 'bg-amber-50 text-amber-900 border-amber-300'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                        {isFlagged ? 'Flagged' : 'Flag'}
                      </button>
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-slate-950 mt-4">{q.title}</h3>
                  <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-slate-800">
                    <RichMathText text={q.prompt} />
                  </p>

                  {/* Collapsible Instructor Hint / Formula Reference (hidden by default) */}
                  {isHintExpanded && <InstructorReferenceBlock reference={q.instructorExample} />}

                  {/* Optional Bilingual Conceptual Intuition (No numerical spoilers) */}
                  {isLogicExpanded && <BilingualLogicalPanel logic={q.logicalExplanation} />}

                  <div className="mt-5 space-y-2.5">
                    {q.options.map((opt) => {
                      const selected = chosen === opt.label;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => handleSelectOption(q.templateId, opt.label)}
                          className={`w-full text-left px-4 py-3 rounded-lg border transition-colors flex items-center gap-3 cursor-pointer ${
                            selected
                              ? 'bg-blue-50 border-[#1D4ED8] text-slate-950'
                              : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50 hover:border-slate-300'
                          }`}
                        >
                          <span
                            className={`w-6 h-6 rounded border text-xs font-mono font-bold flex items-center justify-center shrink-0 ${
                              selected
                                ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                                : 'border-slate-300 text-slate-600'
                            }`}
                          >
                            {opt.label}
                          </span>
                          <span className="text-sm font-mono font-medium tabular-nums">
                            {opt.text}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Prev / Next Footer */}
                  <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      disabled={activeIndex === 0}
                      onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                      className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      Previous
                    </button>

                    {activeIndex < questions.length - 1 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setActiveIndex((i) => Math.min(questions.length - 1, i + 1))
                        }
                        className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                      >
                        Next Question
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleSubmitExam}
                        className="px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
                      >
                        Submit Exam
                      </button>
                    )}
                  </div>
                </>
              );
            })()}
          </div>

          {/* Right Sidebar: Timer & Question Navigator */}
          <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <Clock className="w-4 h-4 text-slate-500" aria-hidden="true" />
                Time Remaining
              </div>
              <span
                className={`text-xl font-mono font-bold tabular-nums ${
                  secondsLeft < 180 ? 'text-red-700' : 'text-slate-950'
                }`}
              >
                {formatTimer(secondsLeft)}
              </span>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs text-slate-600 mb-2.5 tabular-nums">
                <span>Question Navigator</span>
                <span>
                  {scoreSummary.totalAnswered}/{questions.length} answered
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {questions.map((q, idx) => {
                  const answered = Boolean(answers[q.templateId]);
                  const isFlagged = Boolean(flagged[q.templateId]);
                  const isCurrent = idx === activeIndex;

                  return (
                    <button
                      key={q.templateId}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`h-9 rounded-md text-xs font-mono font-semibold border transition-colors relative cursor-pointer ${
                        isCurrent
                          ? 'bg-slate-900 text-white border-slate-900'
                          : answered
                            ? 'bg-blue-50 text-blue-900 border-blue-300'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {idx + 1}
                      {isFlagged && (
                        <span
                          aria-label="Flagged"
                          className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-500 border border-white"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={handleSubmitExam}
              className="w-full py-2.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
            >
              Finish &amp; Grade Exam
            </button>
          </aside>
        </div>
      )}

      {/* TIMED EXAM SCORE REPORT GROUPED BY TOPIC */}
      {mode === 'timed' && examSubmitted && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200">
              <div className="flex items-start gap-3">
                <Award className="w-6 h-6 text-[#1D4ED8] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <div className="text-xs font-mono text-slate-500">
                    EXAM SCORE REPORT · {moduleTitle}
                  </div>
                  <h3 className="text-2xl font-bold tracking-tight text-slate-950 font-mono tabular-nums mt-0.5">
                    {scoreSummary.totalCorrect} / {scoreSummary.totalQuestions} Correct (
                    {scoreSummary.pctScore.toFixed(1)}%)
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    Time Remaining:{' '}
                    <span className="font-mono tabular-nums">{formatTimer(secondsLeft)}</span> ·{' '}
                    {scoreSummary.pctScore >= 80
                      ? 'Strong Midterm Readiness'
                      : scoreSummary.pctScore >= 60
                        ? 'Solid Base — Review Missed Topics Below'
                        : 'Targeted Revision Recommended'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleGenerateFreshSet}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  New Randomized Exam
                </button>
                <button
                  type="button"
                  onClick={handleStartTimedExam}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Retake Same Set
                </button>
              </div>
            </div>

            {/* Topic-Grouped Performance Breakdown Table */}
            <div className="mt-5">
              <h4 className="text-xs font-semibold text-slate-500 tracking-wide mb-3">
                Performance Grouped by Topic
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                      <th className="py-2 pr-4">Topic</th>
                      <th className="py-2 px-4 text-right">Score</th>
                      <th className="py-2 px-4 text-right">Accuracy</th>
                      <th className="py-2 pl-4">Readiness</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {scoreSummary.topicBreakdown.map((row) => {
                      const ratio = row.total > 0 ? (row.correct / row.total) * 100 : 0;
                      const strong = ratio >= 80;
                      const moderate = ratio >= 50 && ratio < 80;
                      return (
                        <tr key={row.topicId}>
                          <td className="py-2.5 pr-4 font-medium text-slate-900">
                            <span className="font-mono text-slate-500 mr-2">{row.code}</span>
                            {row.title}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-900">
                            {row.correct} / {row.total}
                          </td>
                          <td className="py-2.5 px-4 text-right font-mono font-semibold tabular-nums text-slate-900">
                            {ratio.toFixed(0)}%
                          </td>
                          <td className="py-2.5 pl-4">
                            <span
                              className={`inline-flex items-center gap-1.5 font-medium ${
                                strong
                                  ? 'text-emerald-700'
                                  : moderate
                                    ? 'text-amber-700'
                                    : 'text-red-700'
                              }`}
                            >
                              {strong ? (
                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                              ) : (
                                <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                              )}
                              {strong
                                ? 'Proficient'
                                : moderate
                                  ? 'Review Formulas'
                                  : 'Priority Revision'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Full Exam Question Review */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-slate-900">
              Detailed Question-by-Question Review
            </h4>
            {questions.map((q, idx) => {
              const topic = TOPIC_MAP[q.topicId];
              const chosen = answers[q.templateId];
              const correct = chosen === q.correctLabel;
              const isLogicExpanded = Boolean(expandedLogicIds[q.templateId]);
              const isHintExpanded = Boolean(expandedHintIds[q.templateId]);

              return (
                <article
                  key={q.templateId}
                  className="bg-white border border-slate-200 rounded-xl p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                    <div className="flex items-center gap-2 text-slate-500">
                      <span className="font-mono font-semibold text-slate-900">
                        Q{String(idx + 1).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{topic.title}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                      <InstructorReferenceButton
                        expanded={isHintExpanded}
                        onToggle={() => toggleHint(q.templateId)}
                      />
                      <LogicalExplanationButton
                        expanded={isLogicExpanded}
                        onToggle={() => toggleLogic(q.templateId)}
                      />
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          correct ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {correct ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            Correct ({q.correctLabel})
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            {chosen ? `Your Answer: ${chosen}` : 'Unanswered'} · Correct:{' '}
                            {q.correctLabel}
                          </>
                        )}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-slate-800 leading-relaxed">
                    <RichMathText text={q.prompt} />
                  </p>

                  {isHintExpanded && <InstructorReferenceBlock reference={q.instructorExample} />}

                  {isLogicExpanded && <BilingualLogicalPanel logic={q.logicalExplanation} />}

                  <div className="mt-4 pt-3 border-t border-slate-100 space-y-2.5">
                    {q.steps.map((s, sIdx) => (
                      <div key={sIdx} className="text-xs">
                        <span className="font-semibold text-slate-900">
                          Step {sIdx + 1}: {s.title} —{' '}
                        </span>
                        <span className="text-slate-600">
                          <RichMathText text={s.explanation} />
                        </span>
                        {s.formulaLatex && (
                          <div className="mt-1 px-3 py-1 bg-slate-50 border border-slate-200/70 rounded overflow-x-auto">
                            <MathFormula latex={s.formulaLatex} display />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
