import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, ChevronUp, ArrowRight, Layers, FolderPlus } from 'lucide-react';
import { CURRICULUM_CHAPTERS, TOPIC_MAP } from '../data/curriculum';
import { TopicId, WorkspaceTabId } from '../types/finance';
import { RichMathText } from './MathText';

interface CurriculumChapterBarProps {
  selectedTopic: TopicId | 'all';
  onSelectTopic: (topicId: TopicId | 'all', targetTab?: WorkspaceTabId) => void;
}

/**
 * Compact single-row chapter selector with a collapsible chapter directory
 * (CLOSED by default) so workspace content remains immediately visible above the fold.
 */
export const CurriculumGrid: React.FC<CurriculumChapterBarProps> = ({
  selectedTopic,
  onSelectTopic,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeChapters = CURRICULUM_CHAPTERS.filter((c) => c.status === 'active');
  const readySlots = CURRICULUM_CHAPTERS.filter((c) => c.status === 'ready_slot');

  const selectedChapter =
    selectedTopic !== 'all'
      ? CURRICULUM_CHAPTERS.find((c) => c.topicIds.includes(selectedTopic))
      : null;

  useEffect(() => {
    if (!dropdownOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownOpen]);

  return (
    <div ref={containerRef} className="relative no-print mb-3">
      {/* Compact Single-Row Chapter Selector Bar */}
      <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Layers className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
          <span className="text-xs font-semibold text-slate-700 whitespace-nowrap">Chapter:</span>
          <div className="flex items-center gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => {
                onSelectTopic('all');
                setDropdownOpen(false);
              }}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedTopic === 'all'
                  ? 'bg-[#0B1526] text-white'
                  : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
              }`}
            >
              All Chapters
            </button>

            {activeChapters.map((ch) => {
              const isSelected = selectedChapter?.id === ch.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    if (ch.topicIds.length > 0) {
                      onSelectTopic(ch.topicIds[0]);
                    }
                    setDropdownOpen(false);
                  }}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-[#1D4ED8] text-white'
                      : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
                  }`}
                >
                  {ch.chapterNumber.replace('Chapter ', 'Ch. ')}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setDropdownOpen((prev) => !prev)}
          aria-expanded={dropdownOpen}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <FolderPlus className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
          <span>
            Chapter Roadmap ({activeChapters.length} Active · {readySlots.length} Ready)
          </span>
          {dropdownOpen ? (
            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Collapsible Chapter Directory Dropdown (Closed by Default) */}
      {dropdownOpen && (
        <div className="mt-2 bg-white border border-slate-200 rounded-xl shadow-lg p-4 z-30">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-200">
            <span className="text-xs font-bold text-slate-900">
              Full Course Chapter Registry
            </span>
            <span className="text-[11px] text-slate-500">
              Expand upcoming chapters anytime via <code className="font-mono text-slate-700">src/data/curriculum.ts</code>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {CURRICULUM_CHAPTERS.map((chapter) => {
              const isReadySlot = chapter.status === 'ready_slot';
              return (
                <div
                  key={chapter.id}
                  className={`rounded-lg border p-3 ${
                    isReadySlot
                      ? 'bg-slate-50/80 border-dashed border-slate-300'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mb-0.5">
                    <span className="font-mono font-semibold text-slate-700">
                      {chapter.chapterNumber}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {chapter.inMidterm2
                        ? 'Midterm 2 Core'
                        : isReadySlot
                          ? 'Ready Slot'
                          : 'Active Chapter'}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-950">{chapter.title}</div>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                    <RichMathText text={chapter.keyConcepts.join(' · ')} />
                  </p>

                  {!isReadySlot && chapter.topicIds.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-slate-100 flex flex-wrap gap-1.5">
                      {chapter.topicIds.map((tId) => {
                        const topic = TOPIC_MAP[tId];
                        return (
                          <button
                            key={tId}
                            type="button"
                            onClick={() => {
                              onSelectTopic(tId);
                              setDropdownOpen(false);
                            }}
                            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-[#1D4ED8] bg-blue-50 hover:bg-blue-100 rounded transition-colors cursor-pointer"
                          >
                            <span>{topic.shortTitle}</span>
                            <ArrowRight className="w-3 h-3" aria-hidden="true" />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
