import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, Languages, Lightbulb } from 'lucide-react';
import {
  BilingualLogicalExplanation,
  InstructorExampleReference,
} from '../types/finance';
import { MathFormula, RichMathText } from './MathText';

interface InstructorReferenceBlockProps {
  reference: InstructorExampleReference;
}

export const InstructorReferenceBlock: React.FC<InstructorReferenceBlockProps> = ({ reference }) => {
  return (
    <div className="mt-4 px-4 py-3 bg-slate-50/90 border border-slate-200/90 rounded-lg">
      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-600 mb-1">
        <BookOpen className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
        <span>Instructor Reference</span>
        <span aria-hidden="true" className="text-slate-300">
          ·
        </span>
        <span className="text-slate-800">{reference.title}</span>
      </div>
      <p className="text-xs text-slate-700 leading-relaxed">
        <RichMathText text={reference.summary} />
      </p>
      {reference.formulaAnchorLatex && (
        <div className="mt-2 pt-2 border-t border-slate-200/70 overflow-x-auto">
          <MathFormula latex={reference.formulaAnchorLatex} display />
        </div>
      )}
    </div>
  );
};

interface InstructorReferenceButtonProps {
  expanded: boolean;
  onToggle: () => void;
}

export const InstructorReferenceButton: React.FC<InstructorReferenceButtonProps> = ({
  expanded,
  onToggle,
}) => {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={expanded}
      className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
        expanded
          ? 'bg-slate-800 text-white border-slate-800'
          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:text-slate-950 hover:border-slate-300'
      }`}
    >
      <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{expanded ? 'Hide Hint / Reference' : 'Show Hint / Formula Reference'}</span>
      {expanded ? (
        <ChevronUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      )}
    </button>
  );
};

interface LogicalExplanationButtonProps {
  expanded: boolean;
  onToggle: () => void;
}

export const LogicalExplanationButton: React.FC<LogicalExplanationButtonProps> = ({
  expanded,
  onToggle,
}) => {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={expanded}
      className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
        expanded
          ? 'bg-sky-950 text-white border-sky-950'
          : 'bg-sky-50/80 text-sky-950 border-sky-200 hover:bg-sky-100/80 hover:border-sky-300'
      }`}
    >
      <Lightbulb className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>Logical Explanation</span>
      {expanded ? (
        <ChevronUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      )}
    </button>
  );
};

interface BilingualLogicalPanelProps {
  logic: BilingualLogicalExplanation;
  heading?: string;
  compact?: boolean;
}

/**
 * Displays simplified logical intuition in clear English by default,
 * paired with a one-click "ترجمة للعربي / Show English" toggle button.
 */
export const BilingualLogicalPanel: React.FC<BilingualLogicalPanelProps> = ({
  logic,
  heading = 'Simplified Logical Intuition',
  compact = false,
}) => {
  const [lang, setLang] = useState<'en' | 'ar'>('en');
  const isArabic = lang === 'ar';
  const active = isArabic ? logic.ar : logic.en;

  return (
    <div
      className={`${compact ? '' : 'mt-4'} px-4 sm:px-5 py-4 bg-sky-50/55 border border-sky-200/90 rounded-lg space-y-3`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-sky-200/70">
        <div className="flex items-center gap-2 text-xs font-bold text-sky-950">
          <Lightbulb className="w-3.5 h-3.5 text-sky-700 shrink-0" aria-hidden="true" />
          <span className={isArabic ? 'font-arabic' : ''} dir={isArabic ? 'rtl' : 'ltr'}>
            {isArabic ? 'الفكرة المنطقية والحدس المالي' : heading}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setLang((prev) => (prev === 'en' ? 'ar' : 'en'))}
          className="no-print inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md bg-white text-sky-900 border border-sky-200 hover:bg-sky-100/70 hover:border-sky-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Languages className="w-3.5 h-3.5 text-sky-700 shrink-0" aria-hidden="true" />
          {isArabic ? (
            <span>Show English</span>
          ) : (
            <span dir="rtl" className="font-arabic">
              ترجمة للعربي
            </span>
          )}
        </button>
      </div>

      {isArabic ? (
        <div
          dir="rtl"
          className="font-arabic text-right space-y-2.5 text-[13.5px] leading-7 text-slate-800"
        >
          <div>
            <span className="font-bold text-sky-950">الفكرة المنطقية: </span>
            <RichMathText text={active.intuition} />
          </div>
          <div>
            <span className="font-bold text-sky-950">لماذا نستخدم هذه المعادلة؟ </span>
            <RichMathText text={active.whyFormula} />
          </div>
          <div>
            <span className="font-bold text-sky-950">كيف ترتبط الأجزاء معاً؟ </span>
            <RichMathText text={active.howItConnects} />
          </div>
        </div>
      ) : (
        <div className="space-y-2 text-xs sm:text-[13px] leading-relaxed text-slate-800">
          <div>
            <span className="font-semibold text-sky-950">Core Intuition: </span>
            <RichMathText text={active.intuition} />
          </div>
          <div>
            <span className="font-semibold text-sky-950">Why This Formula Applies: </span>
            <RichMathText text={active.whyFormula} />
          </div>
          <div>
            <span className="font-semibold text-sky-950">How the Pieces Connect: </span>
            <RichMathText text={active.howItConnects} />
          </div>
        </div>
      )}
    </div>
  );
};
