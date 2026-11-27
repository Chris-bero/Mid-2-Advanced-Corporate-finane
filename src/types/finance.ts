export type ModuleId = 'midterm2' | 'full_curriculum';

export type WorkspaceTabId = 'formulas' | 'problems' | 'exam';

export type TopicId =
  | 'rights_offerings'
  | 'ipo_underpricing'
  | 'bond_valuation'
  | 'flotation_costs'
  | 'underwriting_syndicate'
  | 'leverage_dtl_dfl'
  | 'lease_vs_purchase'
  | 'wacc_cost_of_capital'
  | 'dividend_payout';

export interface TopicDefinition {
  id: TopicId;
  code: string;
  title: string;
  shortTitle: string;
  chapterRef: string;
  modules: ModuleId[];
  summary: string;
}

export interface CurriculumChapter {
  id: string;
  chapterNumber: string;
  unitTitle: string;
  title: string;
  status: 'active' | 'ready_slot';
  inMidterm2: boolean;
  topicIds: TopicId[];
  keyConcepts: string[];
  description: string;
}

export interface FormulaEquation {
  label: string;
  latex: string;
  note?: string;
}

export interface VariableDefinition {
  symbolLatex: string;
  meaning: string;
}

export interface DecisionRule {
  conditionLatex: string;
  verdict: string;
  tone: 'positive' | 'negative' | 'neutral';
  detail: string;
}

export interface LogicalExplanationContent {
  intuition: string;
  whyFormula: string;
  howItConnects: string;
}

export interface BilingualLogicalExplanation {
  en: LogicalExplanationContent;
  ar: LogicalExplanationContent;
}

export interface ProblemStep {
  title: string;
  explanation: string;
  formulaLatex?: string;
}

export interface WorkedFormulaExample {
  title: string;
  sourceLabel: string;
  scenario: string;
  steps: ProblemStep[];
  finalAnswer: string;
}

export interface FormulaCardData {
  id: string;
  topicId: TopicId;
  title: string;
  subtitle: string;
  equations: FormulaEquation[];
  variables: VariableDefinition[];
  decisionRules: DecisionRule[];
  conceptExplanation: BilingualLogicalExplanation;
  workedExample: WorkedFormulaExample;
}

export interface InstructorExampleReference {
  title: string;
  summary: string;
  formulaAnchorLatex?: string;
}

export interface SolvedProblem {
  id: string;
  topicId: TopicId;
  title: string;
  sourceLabel: string;
  difficulty: 'Core' | 'Intermediate' | 'Exam Challenge';
  prompt: string;
  givenData: { label: string; value: string }[];
  instructorExample: InstructorExampleReference;
  logicalExplanation: BilingualLogicalExplanation;
  steps: ProblemStep[];
  finalAnswer: string;
  examPitfall: string;
}

export interface ExamOption {
  label: 'A' | 'B' | 'C' | 'D' | 'E';
  text: string;
  isCorrect: boolean;
  distractorNote?: string;
}

export type CoreExamPatternId = 1 | 2 | 3 | 4 | 5 | 6;

export interface GeneratedQuestionInstance {
  templateId: string;
  variantSeed: number;
  topicId: TopicId;
  corePattern?: CoreExamPatternId;
  patternLabel?: string;
  title: string;
  difficulty: 'Core' | 'Intermediate' | 'Exam Challenge';
  prompt: string;
  instructorExample: InstructorExampleReference;
  logicalExplanation: BilingualLogicalExplanation;
  options: ExamOption[];
  correctLabel: 'A' | 'B' | 'C' | 'D' | 'E';
  steps: ProblemStep[];
  keyTakeaway: string;
}

export interface ExamQuestionTemplate {
  id: string;
  topicId: TopicId;
  corePattern?: CoreExamPatternId;
  patternLabel?: string;
  title: string;
  difficulty: 'Core' | 'Intermediate' | 'Exam Challenge';
  generate: (seed: number) => GeneratedQuestionInstance;
}
