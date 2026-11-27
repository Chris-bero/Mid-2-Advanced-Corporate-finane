import React, { useState, useMemo, useRef } from 'react';
import { Sigma, BookOpenCheck, ClipboardCheck, Printer } from 'lucide-react';
import { ModuleId, TopicId, WorkspaceTabId } from './types/finance';
import { MODULES, getTopicsForModule } from './data/curriculum';
import { FORMULA_CARDS } from './data/formulas';
import { SOLVED_PROBLEMS } from './data/problems';
import { EXAM_QUESTION_TEMPLATES } from './data/examQuestions';
import { FormulaHub } from './components/FormulaHub';
import { SolvedProblemBank } from './components/SolvedProblemBank';
import { ExamSimulator } from './components/ExamSimulator';
import { CurriculumGrid } from './components/CurriculumGrid';

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>('midterm2');
  const [activeTab, setActiveTab] = useState<WorkspaceTabId>('formulas');
  const [selectedTopic, setSelectedTopic] = useState<TopicId | 'all'>('all');
  const workspaceTopRef = useRef<HTMLDivElement>(null);

  const moduleConfig = MODULES[activeModule];
  const moduleTopics = useMemo(() => getTopicsForModule(activeModule), [activeModule]);
  const moduleTopicIds = useMemo(
    () => new Set<TopicId>(moduleTopics.map((t) => t.id)),
    [moduleTopics]
  );

  const scrollToWorkspaceTop = () => {
    window.requestAnimationFrame(() => {
      workspaceTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  // Switch top-level module cleanly while keeping topic valid
  const handleSwitchModule = (nextModule: ModuleId) => {
    setActiveModule(nextModule);
    const nextTopics = getTopicsForModule(nextModule);
    if (selectedTopic !== 'all' && !nextTopics.some((t) => t.id === selectedTopic)) {
      setSelectedTopic('all');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTabChange = (nextTab: WorkspaceTabId) => {
    setActiveTab(nextTab);
    scrollToWorkspaceTop();
  };

  const handleSelectTopic = (topicId: TopicId | 'all', targetTab?: WorkspaceTabId) => {
    setSelectedTopic(topicId);
    if (targetTab) {
      setActiveTab(targetTab);
    }
    scrollToWorkspaceTop();
  };

  // Filtered datasets for the 3 Core Workspace Tabs
  const filteredFormulas = useMemo(() => {
    return FORMULA_CARDS.filter((f) => {
      if (!moduleTopicIds.has(f.topicId)) return false;
      return selectedTopic === 'all' || f.topicId === selectedTopic;
    });
  }, [moduleTopicIds, selectedTopic]);

  const filteredProblems = useMemo(() => {
    return SOLVED_PROBLEMS.filter((p) => {
      if (!moduleTopicIds.has(p.topicId)) return false;
      return selectedTopic === 'all' || p.topicId === selectedTopic;
    });
  }, [moduleTopicIds, selectedTopic]);

  const filteredExamTemplates = useMemo(() => {
    return EXAM_QUESTION_TEMPLATES.filter((q) => {
      if (!moduleTopicIds.has(q.topicId)) return false;
      return selectedTopic === 'all' || q.topicId === selectedTopic;
    });
  }, [moduleTopicIds, selectedTopic]);

  const allCoreExamTemplates = useMemo(
    () => EXAM_QUESTION_TEMPLATES.filter((q) => q.corePattern !== undefined),
    []
  );

  const handlePrintCheatSheet = () => {
    if (activeTab !== 'formulas') {
      setActiveTab('formulas');
      window.setTimeout(() => {
        window.print();
      }, 120);
    } else {
      window.print();
    }
  };

  const tabs: {
    id: WorkspaceTabId;
    label: string;
    shortLabel: string;
    count: number;
    icon: React.FC<{ className?: string }>;
  }[] = [
    {
      id: 'formulas',
      label: 'Formula Hub & Decision Rules',
      shortLabel: 'Formula Hub',
      count: filteredFormulas.length,
      icon: Sigma,
    },
    {
      id: 'problems',
      label: 'Solved Problem Bank',
      shortLabel: 'Solved Problems',
      count: filteredProblems.length,
      icon: BookOpenCheck,
    },
    {
      id: 'exam',
      label: 'Exam & Practice Simulator',
      shortLabel: 'Exam Simulator',
      count: filteredExamTemplates.length,
      icon: ClipboardCheck,
    },
  ];

  const totalProblemsInModule = useMemo(
    () => SOLVED_PROBLEMS.filter((p) => moduleTopicIds.has(p.topicId)).length,
    [moduleTopicIds]
  );

  const totalGeneratorsInModule = useMemo(
    () => EXAM_QUESTION_TEMPLATES.filter((q) => moduleTopicIds.has(q.topicId)).length,
    [moduleTopicIds]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-slate-900">
      {/* Compact 3-Zone Deep Navy Academic Top Bar */}
      <header className="no-print bg-[#0B1526] text-white border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-6">
          {/* Zone 1: Single-line Wordmark */}
          <button
            type="button"
            onClick={() => {
              handleSwitchModule('midterm2');
              setSelectedTopic('all');
              setActiveTab('formulas');
            }}
            className="text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            Advanced Corporate Finance
          </button>

          {/* Zone 2: Top Module Switcher Links */}
          <nav
            aria-label="Course Module Switcher"
            className="hidden md:flex items-center gap-7 text-sm font-medium h-full"
          >
            <button
              type="button"
              onClick={() => handleSwitchModule('midterm2')}
              className={`h-full border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeModule === 'midterm2'
                  ? 'border-blue-400 text-white'
                  : 'border-transparent text-slate-300 hover:text-white'
              }`}
            >
              Midterm 2 Revision
            </button>
            <button
              type="button"
              onClick={() => handleSwitchModule('full_curriculum')}
              className={`h-full border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeModule === 'full_curriculum'
                  ? 'border-blue-400 text-white'
                  : 'border-transparent text-slate-300 hover:text-white'
              }`}
            >
              Full Curriculum (Chapters)
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handlePrintCheatSheet}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-blue-600 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Print Cheat Sheet</span>
              <span className="sm:hidden">Print</span>
            </button>
          </div>
        </div>

        {/* Mobile Module Switcher Row */}
        <div className="md:hidden border-t border-slate-800/80 px-4 py-1.5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleSwitchModule('midterm2')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeModule === 'midterm2'
                ? 'bg-slate-800 text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Midterm 2 Revision
          </button>
          <button
            type="button"
            onClick={() => handleSwitchModule('full_curriculum')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              activeModule === 'full_curriculum'
                ? 'bg-slate-800 text-white'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Full Curriculum
          </button>
        </div>
      </header>

      {/* Compact Module Strip & Three Core Workspace Tabs */}
      <div className="no-print bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-0">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 pb-2.5">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 min-w-0">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-950">
                {moduleConfig.name}
              </h1>
              <span className="text-xs text-slate-500 hidden sm:inline">
                {moduleConfig.termLabel}
              </span>
            </div>

            {/* Quiet unboxed quantitative scope summary */}
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 font-mono tabular-nums shrink-0">
              <span>{moduleTopics.length} Topics</span>
              <span aria-hidden="true" className="text-slate-300">
                /
              </span>
              <span>{totalProblemsInModule} Solved Problems</span>
              <span aria-hidden="true" className="text-slate-300">
                /
              </span>
              <span>{totalGeneratorsInModule} Variant Generators</span>
            </div>
          </div>

          {/* Three Core Workspace Tabs */}
          <div
            role="tablist"
            aria-label="Core Workspace Tabs"
            className="flex items-center gap-1 sm:gap-2 overflow-x-auto -mb-px"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleTabChange(tab.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-[#1D4ED8] text-[#1D4ED8]'
                      : 'border-transparent text-slate-600 hover:text-slate-950 hover:border-slate-300'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.shortLabel}</span>
                  <span className="font-mono text-xs opacity-70 tabular-nums">({tab.count})</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5">
        {/* Compact Single-Row Chapter Selector Bar (Closed Dropdown by Default) */}
        {activeModule === 'full_curriculum' && (
          <CurriculumGrid selectedTopic={selectedTopic} onSelectTopic={handleSelectTopic} />
        )}

        {/* Compact Dynamic Topic Filter Bar */}
        <div className="no-print mb-4 pb-3 border-b border-slate-200/90 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-slate-500 mr-1 whitespace-nowrap">
            Topic:
          </span>

          <div
            role="group"
            aria-label="Topic Filter Bar"
            className="flex flex-wrap items-center gap-1.5 flex-1"
          >
            <button
              type="button"
              onClick={() => handleSelectTopic('all')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedTopic === 'all'
                  ? 'bg-[#0B1526] text-white border-[#0B1526]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              All Topics ({moduleTopics.length})
            </button>

            {moduleTopics.map((topic) => {
              const active = selectedTopic === topic.id;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => handleSelectTopic(topic.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span className="font-mono opacity-75 mr-1">{topic.code}</span>
                  {topic.shortTitle}
                </button>
              );
            })}
          </div>

          {selectedTopic !== 'all' && (
            <button
              type="button"
              onClick={() => handleSelectTopic('all')}
              className="text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 cursor-pointer ml-1"
            >
              Reset
            </button>
          )}
        </div>

        {/* Active Workspace Tab Stage (Auto-scroll anchor) */}
        <div id="workspace-stage" ref={workspaceTopRef} className="scroll-mt-4">
          {activeTab === 'formulas' && (
            <FormulaHub
              formulas={filteredFormulas}
              moduleTitle={moduleConfig.name}
              onPrintCheatSheet={handlePrintCheatSheet}
            />
          )}

          {activeTab === 'problems' && (
            <SolvedProblemBank
              problems={filteredProblems}
              totalModuleProblems={totalProblemsInModule}
              isMidterm2={activeModule === 'midterm2'}
            />
          )}

          {activeTab === 'exam' && (
            <ExamSimulator
              templates={filteredExamTemplates}
              allCoreTemplates={allCoreExamTemplates}
              moduleTitle={moduleConfig.name}
              selectedTopic={selectedTopic}
            />
          )}
        </div>
      </main>

      {/* Quiet Academic Footer */}
      <footer className="no-print border-t border-slate-200 bg-white mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>Advanced Corporate Finance · Academic Revision &amp; Valuation Workbench</span>
          <span>Bookmarks stored locally in browser · Formulas rendered via KaTeX</span>
        </div>
      </footer>
    </div>
  );
}
