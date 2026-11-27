import { CurriculumChapter, ModuleId, TopicDefinition, TopicId } from '../types/finance';

export interface ModuleConfig {
  id: ModuleId;
  name: string;
  shortName: string;
  termLabel: string;
  description: string;
}

export const MODULES: Record<ModuleId, ModuleConfig> = {
  midterm2: {
    id: 'midterm2',
    name: 'Midterm 2 Revision',
    shortName: 'Midterm 2 Revision',
    termLabel: 'Active Exam Module · 7 Core Topics',
    description:
      'Focused revision workbench covering capital raising, fixed-income pricing, flotation adjustments, underwriting mechanics, leverage amplification, and lease-versus-buy valuation.',
  },
  full_curriculum: {
    id: 'full_curriculum',
    name: 'Full Curriculum (Chapters)',
    shortName: 'Full Curriculum',
    termLabel: 'Complete Course Architecture · Modular Chapter Registry',
    description:
      'End-to-end corporate finance curriculum map. Open any active chapter to filter formulas, solved problems, and exam generators, or inspect ready curriculum slots for upcoming course chapters.',
  },
};

export const TOPICS: TopicDefinition[] = [
  {
    id: 'rights_offerings',
    code: 'T01',
    title: 'Rights Offerings',
    shortTitle: 'Rights Offerings',
    chapterRef: 'Ch. 15',
    modules: ['midterm2', 'full_curriculum'],
    summary: 'Subscription pricing, ex-rights valuation, theoretical right value, and shareholder wealth invariance.',
  },
  {
    id: 'ipo_underpricing',
    code: 'T02',
    title: 'IPO Underpricing',
    shortTitle: 'IPO Underpricing',
    chapterRef: 'Ch. 15',
    modules: ['midterm2', 'full_curriculum'],
    summary: 'First-day initial returns, money left on the table, indirect issuance costs, and Rock’s winner’s curse.',
  },
  {
    id: 'bond_valuation',
    code: 'T03',
    title: 'Bond Valuation',
    shortTitle: 'Bond Valuation',
    chapterRef: 'Ch. 8',
    modules: ['midterm2', 'full_curriculum'],
    summary: 'Discounted coupon pricing, semi-annual compounding, current vs. capital gains yield, and Fisher parity.',
  },
  {
    id: 'flotation_costs',
    code: 'T04',
    title: 'Flotation Costs',
    shortTitle: 'Flotation Costs',
    chapterRef: 'Ch. 15',
    modules: ['midterm2', 'full_curriculum'],
    summary: 'Target-weighted average flotation rate, gross capital scaling, internal equity rules, and adjusted NPV.',
  },
  {
    id: 'underwriting_syndicate',
    code: 'T05',
    title: 'Underwriting & Syndicate',
    shortTitle: 'Underwriting & Syndicate',
    chapterRef: 'Ch. 15',
    modules: ['midterm2', 'full_curriculum'],
    summary: 'Firm commitment vs. best efforts, gross spread allocation, Green Shoe overallotment, and price stabilization.',
  },
  {
    id: 'leverage_dtl_dfl',
    code: 'T06',
    title: 'Leverage (DTL & DFL)',
    shortTitle: 'Leverage DTL & DFL',
    chapterRef: 'Ch. 16',
    modules: ['midterm2', 'full_curriculum'],
    summary: 'Operating, financial, and combined leverage elasticities, preferred tax gross-up, and EBIT-EPS indifference.',
  },
  {
    id: 'lease_vs_purchase',
    code: 'T07',
    title: 'Lease vs. Purchase (NAL)',
    shortTitle: 'Lease vs. Purchase NAL',
    chapterRef: 'Ch. 21',
    modules: ['midterm2', 'full_curriculum'],
    summary: 'Net Advantage to Leasing, after-tax debt discounting, lost depreciation tax shields, and break-even rentals.',
  },
  {
    id: 'wacc_cost_of_capital',
    code: 'T08',
    title: 'Cost of Capital (WACC)',
    shortTitle: 'WACC & CAPM',
    chapterRef: 'Ch. 13',
    modules: ['full_curriculum'],
    summary: 'CAPM cost of equity, after-tax cost of debt, and market-value weighted average cost of capital.',
  },
  {
    id: 'dividend_payout',
    code: 'T09',
    title: 'Dividend & Payout Policy',
    shortTitle: 'Payout Policy',
    chapterRef: 'Ch. 19',
    modules: ['full_curriculum'],
    summary: 'Ex-dividend price drop, share repurchase EPS impact, and Modigliani-Miller dividend irrelevance.',
  },
];

export const TOPIC_MAP: Record<TopicId, TopicDefinition> = TOPICS.reduce(
  (acc, topic) => {
    acc[topic.id] = topic;
    return acc;
  },
  {} as Record<TopicId, TopicDefinition>
);

export const CURRICULUM_CHAPTERS: CurriculumChapter[] = [
  {
    id: 'ch08',
    chapterNumber: 'Chapter 08',
    unitTitle: 'Unit I · Fixed Income Valuation',
    title: 'Interest Rates & Bond Valuation',
    status: 'active',
    inMidterm2: true,
    topicIds: ['bond_valuation'],
    keyConcepts: ['Semi-Annual Pricing', 'Premium vs. Discount Dynamics', 'Current & Capital Gains Yield', 'Fisher Parity'],
    description: 'Valuation of corporate debt securities, term structure effects, and yield decomposition across compounding frequencies.',
  },
  {
    id: 'ch13',
    chapterNumber: 'Chapter 13',
    unitTitle: 'Unit II · Risk & Cost of Capital',
    title: 'Risk, Cost of Capital & Valuation',
    status: 'active',
    inMidterm2: false,
    topicIds: ['wacc_cost_of_capital'],
    keyConcepts: ['CAPM Equity Cost', 'After-Tax Cost of Debt', 'Market-Value WACC', 'Divisional Hurdle Rates'],
    description: 'Determining the enterprise hurdle rate using market-value weights, beta estimation, and debt tax shields.',
  },
  {
    id: 'ch15',
    chapterNumber: 'Chapter 15',
    unitTitle: 'Unit III · Capital Raising & Issuance',
    title: 'Raising Capital, IPOs & Rights Issues',
    status: 'active',
    inMidterm2: true,
    topicIds: ['rights_offerings', 'ipo_underpricing', 'flotation_costs', 'underwriting_syndicate'],
    keyConcepts: ['Rights Parity (\\(M - P_{\\text{ex}} = R\\))', 'IPO Underpricing & Winner’s Curse', 'Weighted Flotation Adjustment', 'Syndicate Spreads & Green Shoe'],
    description: 'Primary market issuance mechanics, investment bank syndication, direct and indirect issuance costs, and seasoned equity offerings.',
  },
  {
    id: 'ch16',
    chapterNumber: 'Chapter 16',
    unitTitle: 'Unit IV · Capital Structure & Leverage',
    title: 'Capital Structure & Financial Leverage',
    status: 'active',
    inMidterm2: true,
    topicIds: ['leverage_dtl_dfl'],
    keyConcepts: ['Degree of Operating Leverage', 'Degree of Financial Leverage', 'Degree of Total Leverage', 'EBIT-EPS Indifference'],
    description: 'How fixed operating commitments and debt financing amplify operating income and earnings-per-share sensitivity.',
  },
  {
    id: 'ch19',
    chapterNumber: 'Chapter 19',
    unitTitle: 'Unit V · Payout Policy',
    title: 'Dividends & Share Repurchases',
    status: 'active',
    inMidterm2: false,
    topicIds: ['dividend_payout'],
    keyConcepts: ['Ex-Dividend Price Drop', 'Homemade Dividends', 'Repurchase vs. Cash Dividend', 'Tax Clienteles'],
    description: 'Corporate cash distribution mechanics, share buyback equivalence, and dividend signaling effects.',
  },
  {
    id: 'ch21',
    chapterNumber: 'Chapter 21',
    unitTitle: 'Unit VI · Specialized Financing',
    title: 'Leasing & Equipment Financing',
    status: 'active',
    inMidterm2: true,
    topicIds: ['lease_vs_purchase'],
    keyConcepts: ['Net Advantage to Leasing (NAL)', 'After-Tax Debt Rate', 'Lost Depreciation Tax Shields', 'Break-Even Lease Payment'],
    description: 'Incremental cash flow valuation comparing operating/financial lease contracts against borrowing to purchase.',
  },
  {
    id: 'ch17_slot',
    chapterNumber: 'Chapter 17',
    unitTitle: 'Unit IV · Capital Structure (Upcoming)',
    title: 'Limits to the Use of Debt & Distress Costs',
    status: 'ready_slot',
    inMidterm2: false,
    topicIds: [],
    keyConcepts: ['Trade-Off Theory', 'Agency Costs of Debt', 'Pecking Order Theory', 'Bankruptcy Costs'],
    description: 'Ready curriculum slot. Add topic definitions to src/data/curriculum.ts and attach formula/problem modules to activate.',
  },
  {
    id: 'ch22_slot',
    chapterNumber: 'Chapter 22',
    unitTitle: 'Unit VII · Derivatives & Options (Upcoming)',
    title: 'Options & Corporate Finance',
    status: 'ready_slot',
    inMidterm2: false,
    topicIds: [],
    keyConcepts: ['Put-Call Parity', 'Black-Scholes Valuation', 'Equity as a Call Option', 'Real Options'],
    description: 'Ready curriculum slot. Plug in option payoff formulas, Black-Scholes calculator, and exam generators.',
  },
  {
    id: 'ch29_slot',
    chapterNumber: 'Chapter 29',
    unitTitle: 'Unit VIII · Corporate Restructuring (Upcoming)',
    title: 'Mergers, Acquisitions & Divestitures',
    status: 'ready_slot',
    inMidterm2: false,
    topicIds: [],
    keyConcepts: ['Synergy Valuation', 'Cash vs. Stock Deals', 'Exchange Ratio Bounds', 'Takeover Defenses'],
    description: 'Ready curriculum slot. Supports M&A accretion/dilution calculator and synergy NPV variant questions.',
  },
];

export function getTopicsForModule(moduleId: ModuleId): TopicDefinition[] {
  return TOPICS.filter((topic) => topic.modules.includes(moduleId));
}
