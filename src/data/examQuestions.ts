import { ExamOption, ExamQuestionTemplate, GeneratedQuestionInstance } from '../types/finance';

function createRng(seed: number) {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rng: () => number, items: readonly T[]): T {
  return items[Math.floor(rng() * items.length)];
}

function fmtMoney(val: number, decimals = 2): string {
  const sign = val < 0 ? '-' : '';
  const abs = Math.abs(val);
  return `${sign}$${abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

function fmtMoneyLatex(val: number, decimals = 2): string {
  const sign = val < 0 ? '-' : '';
  const abs = Math.abs(val);
  return `${sign}\\$${abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

function fmtPct(val: number, decimals = 2): string {
  return `${val.toFixed(decimals)}%`;
}

function fmtInt(val: number): string {
  return Math.round(val).toLocaleString('en-US');
}

interface CandidateOption {
  value: number;
  note?: string;
}

function buildOptions(
  correctVal: number,
  distractors: CandidateOption[],
  formatter: (v: number) => string,
  rng: () => number,
  fallbackStep: number
): { options: ExamOption[]; correctLabel: 'A' | 'B' | 'C' | 'D' | 'E' } {
  const correctText = formatter(correctVal);
  const used = new Set<string>([correctText]);
  const finalItems: { text: string; isCorrect: boolean; distractorNote?: string }[] = [
    { text: correctText, isCorrect: true },
  ];

  for (const d of distractors) {
    if (finalItems.length >= 5) break;
    if (!Number.isFinite(d.value)) continue;
    const text = formatter(d.value);
    if (!used.has(text)) {
      used.add(text);
      finalItems.push({ text, isCorrect: false, distractorNote: d.note });
    }
  }

  const nudges = [1, -1, 2, -2, 3, -3, 4, -4];
  for (const n of nudges) {
    if (finalItems.length >= 5) break;
    const candidate = correctVal + n * fallbackStep;
    const text = formatter(candidate);
    if (!used.has(text)) {
      used.add(text);
      finalItems.push({ text, isCorrect: false, distractorNote: 'Close numerical distractor' });
    }
  }

  for (let i = finalItems.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [finalItems[i], finalItems[j]] = [finalItems[j], finalItems[i]];
  }

  const labels: ('A' | 'B' | 'C' | 'D' | 'E')[] = ['A', 'B', 'C', 'D', 'E'];
  let correctLabel: 'A' | 'B' | 'C' | 'D' | 'E' = 'A';

  const options: ExamOption[] = finalItems.map((item, idx) => {
    const label = labels[idx];
    if (item.isCorrect) correctLabel = label;
    return {
      label,
      text: item.text,
      isCorrect: item.isCorrect,
      distractorNote: item.distractorNote,
    };
  });

  return { options, correctLabel };
}

interface CustomTextOption {
  text: string;
  note?: string;
}

function buildTextOptions(
  correctText: string,
  distractors: CustomTextOption[],
  fallbacks: string[],
  rng: () => number
): { options: ExamOption[]; correctLabel: 'A' | 'B' | 'C' | 'D' | 'E' } {
  const used = new Set<string>([correctText]);
  const finalItems: { text: string; isCorrect: boolean; distractorNote?: string }[] = [
    { text: correctText, isCorrect: true },
  ];

  for (const d of distractors) {
    if (finalItems.length >= 5) break;
    if (!used.has(d.text)) {
      used.add(d.text);
      finalItems.push({ text: d.text, isCorrect: false, distractorNote: d.note });
    }
  }

  for (const fb of fallbacks) {
    if (finalItems.length >= 5) break;
    if (!used.has(fb)) {
      used.add(fb);
      finalItems.push({ text: fb, isCorrect: false, distractorNote: 'Close numerical distractor' });
    }
  }

  for (let i = finalItems.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [finalItems[i], finalItems[j]] = [finalItems[j], finalItems[i]];
  }

  const fixedLabels: ('A' | 'B' | 'C' | 'D' | 'E')[] = ['A', 'B', 'C', 'D', 'E'];
  let correctLabel: 'A' | 'B' | 'C' | 'D' | 'E' = 'A';

  const options: ExamOption[] = finalItems.map((item, idx) => {
    const label = fixedLabels[idx];
    if (item.isCorrect) correctLabel = label;
    return {
      label,
      text: item.text,
      isCorrect: item.isCorrect,
      distractorNote: item.distractorNote,
    };
  });

  return { options, correctLabel };
}

export const EXAM_QUESTION_TEMPLATES: ExamQuestionTemplate[] = [
  // ============================================================================
  // PATTERN 1 — RIGHTS OFFERINGS (Mirrors NovaTech, Zenith, Atlas)
  // Given: Old Shares, Investor Shares (or Ownership %), New Shares Issued,
  //        Subscription Price (S), Market Price (M)
  // Ask: Investor's New Shares, Value of One Right (R), and/or Ex-Rights Price (P_ex)
  // ============================================================================
  {
    id: 'q-rights-exprice',
    topicId: 'rights_offerings',
    corePattern: 1,
    patternLabel: 'Pattern 1 · Rights Offerings',
    title: 'Rights Offering — Ex-Rights Price & Value of One Right',
    difficulty: 'Core',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 97 + 11);
      const company = pick(rng, [
        'NovaTech Industries',
        'Zenith Corp.',
        'Atlas Materials',
        'Vanguard Systems',
        'Meridian Industrial',
      ]);
      const investor = pick(rng, ['Layla', 'Omar', 'Fatima', 'Nadia', 'Karim']);
      const N = pick(rng, [3, 4, 5, 6, 8, 10]);
      const nNewK = pick(rng, [200, 300, 400, 500, 600]);
      const nNew = nNewK * 1_000;
      const nOld = nNew * N;
      const ownershipPct = pick(rng, [5, 10, 15, 20]);
      const investorShares = Math.round(nOld * (ownershipPct / 100));
      const investorNewShares = Math.round(investorShares / N);

      const M = pick(rng, [18, 20, 24, 28, 30, 36, 42]);
      const discount = pick(rng, [6, 7, 8, 10, 12]);
      const S = M - discount;

      const pEx = (N * M + S) / (N + 1);
      const R = (M - S) / (N + 1);

      const rWrongN = (M - S) / N;
      const pExWrongN = M - rWrongN;
      const pExAvg = (M + S) / 2;
      const rAvg = M - pExAvg;
      const rWrongN2 = (M - S) / (N + 2);
      const pExWrongN2 = M - rWrongN2;
      const pExTwice = pEx - R;

      const { options, correctLabel } = buildTextOptions(
        `P_ex ${fmtMoney(pEx, 2)} · R = ${fmtMoney(R, 2)}`,
        [
          {
            text: `P_ex ${fmtMoney(pExWrongN, 2)} · R = ${fmtMoney(rWrongN, 2)}`,
            note: 'Divided \\((M - S)\\) by \\(N\\) instead of \\((N + 1)\\) for a cum-rights share',
          },
          {
            text: `P_ex ${fmtMoney(pExAvg, 2)} · R = ${fmtMoney(rAvg, 2)}`,
            note: 'Used unweighted midpoint \\((M + S)/2\\) instead of weighting by \\(N\\) old shares',
          },
          {
            text: `P_ex ${fmtMoney(pExWrongN2, 2)} · R = ${fmtMoney(rWrongN2, 2)}`,
            note: 'Used \\((N + 2)\\) instead of \\((N + 1)\\) in the denominator',
          },
          {
            text: `P_ex ${fmtMoney(pExTwice, 2)} · R = ${fmtMoney(R, 2)}`,
            note: 'Subtracted the right value \\(R\\) twice from the market price \\(M\\)',
          },
        ],
        [
          `P_ex ${fmtMoney(pEx + 0.65, 2)} · R = ${fmtMoney(Math.max(0.25, R - 0.65), 2)}`,
          `P_ex ${fmtMoney(pEx - 0.75, 2)} · R = ${fmtMoney(R + 0.75, 2)}`,
        ],
        rng
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        corePattern: this.corePattern,
        patternLabel: this.patternLabel,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `${company} has ${fmtInt(nOld)} shares outstanding trading rights-on at \\(M\\) = ${fmtMoney(M, 2)} per share. ${investor} owns ${fmtInt(investorShares)} shares (${ownershipPct}% ownership). The firm announces a rights offering of ${fmtInt(nNew)} new shares at a subscription price of \\(S\\) = ${fmtMoney(S, 2)} per share. What are the theoretical ex-rights share price (\\(P_{\\text{ex}}\\)) and the value of one right (\\(R\\))?`,
        instructorExample: {
          title: 'Midterm 2 Deck Reference — NovaTech / Zenith / Atlas Pattern',
          summary:
            'In NovaTech Industries (2,400,000 old shares, Layla 360,000 / 15%, 400,000 new shares at \\(S\\) = $18, \\(M\\) = $30), \\(N = 6\\), giving \\(P_{\\text{ex}}\\) = $28.29 and \\(R\\) = $1.71 (check: \\(M - P_{\\text{ex}} = R\\)).',
          formulaAnchorLatex:
            'N = \\frac{N_{\\text{old}}}{N_{\\text{new}}}, \\qquad P_{\\text{ex}} = \\frac{N \\cdot M + S}{N + 1}, \\qquad R = \\frac{M - S}{N + 1} = M - P_{\\text{ex}}',
        },
        logicalExplanation: {
          en: {
            intuition:
              'Issuing new shares at a discounted subscription price \\(S < M\\) blends cheaper new shares into the existing pool, lowering the post-offering share price to \\(P_{\\text{ex}}\\) while granting each existing share one right worth \\(R\\) that exactly offsets the price drop.',
            whyFormula:
              'First divide old shares by new shares to find \\(N\\) rights required per new share. Because every \\(N\\) existing shares worth \\(M\\) combine with 1 new share worth \\(S\\), divide their combined value by \\((N + 1)\\) total shares.',
            howItConnects:
              `Always verify the no-arbitrage identity \\(M - P_{\\text{ex}} = R\\). Note also that ${investor}’s ${ownershipPct}% stake entitles them to buy ${fmtInt(investorNewShares)} new shares if exercising all rights.`,
          },
          ar: {
            intuition:
              'إصدار أسهم جديدة بسعر اكتتاب مخفض \\(S\\) أقل من سعر السوق \\(M\\) يمزج أسهماً أرخص مع الأسهم القائمة، فينخفض السعر النظري بعد الطرح إلى \\(P_{\\text{ex}}\\) بينما يحصل كل سهم قديم على حق بقيمة \\(R\\) يعوّض هذا الانخفاض تماماً.',
            whyFormula:
              'نقسم أولاً عدد الأسهم القديمة على الجديدة لنعرف \\(N\\) (عدد الحقوق المطلوبة لكل سهم جديد). ولأن كل \\(N\\) أسهم قديمة بسعر \\(M\\) يقابلها سهم جديد بسعر \\(S\\)، يكون المقام دائماً \\((N + 1)\\).',
            howItConnects:
              `تحقق دائماً من معادلة التكافؤ \\(M - P_{\\text{ex}} = R\\). وتُظهر البيانات أيضاً أن حصة المستثمر (${ownershipPct}%) تتيح له شراء ${fmtInt(investorNewShares)} سهماً جديداً عند ممارسة كامل حقوقه.`,
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Compute Rights Required per New Share (N)',
            explanation: 'Divide existing shares by new shares issued in the rights offering.',
            formulaLatex: `N = \\frac{N_{\\text{old}}}{N_{\\text{new}}} = \\frac{${fmtInt(nOld)}}{${fmtInt(nNew)}} = ${N}\\text{ rights per new share}`,
          },
          {
            title: 'Calculate Theoretical Ex-Rights Share Price (P_ex)',
            explanation: 'Weight \\(N\\) existing shares at \\(M\\) with 1 new share at \\(S\\) across \\((N + 1)\\) shares.',
            formulaLatex: `P_{\\text{ex}} = \\frac{N \\cdot M + S}{N + 1} = \\frac{${N}(${fmtMoneyLatex(M, 2)}) + ${fmtMoneyLatex(S, 2)}}{${N} + 1} = ${fmtMoneyLatex(pEx, 2)}`,
          },
          {
            title: 'Compute Value of One Right (R) & Verify Parity',
            explanation: `Confirm \\(M - P_{\\text{ex}} = R\\). (${investor} can also buy ${fmtInt(investorShares)} / ${N} = ${fmtInt(investorNewShares)} new shares to maintain ${ownershipPct}% ownership.)`,
            formulaLatex: `R = \\frac{M - S}{N + 1} = \\frac{${fmtMoneyLatex(M, 2)} - ${fmtMoneyLatex(S, 2)}}{${N + 1}} = ${fmtMoneyLatex(R, 2)} = ${fmtMoneyLatex(M, 2)} - ${fmtMoneyLatex(pEx, 2)} \\quad \\checkmark`,
          },
        ],
        keyTakeaway: `Always divide by \\((N + 1) = ${N + 1}\\) when starting from the cum-rights market price \\(M\\), and confirm \\(M - P_{\\text{ex}} = R\\).`,
      };
    },
  },

  {
    id: 'q-rights-investor',
    topicId: 'rights_offerings',
    corePattern: 1,
    patternLabel: 'Pattern 1 · Rights Offerings',
    title: 'Rights Offering — Investor’s New Shares & Right Value (R)',
    difficulty: 'Core',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 131 + 23);
      const company = pick(rng, [
        'Zenith Corp.',
        'Atlas Materials',
        'NovaTech Industries',
        'Helios Industrial',
        'Beacon Robotics',
      ]);
      const investor = pick(rng, ['Omar', 'Fatima', 'Layla', 'Tariq', 'Salma']);
      const N = pick(rng, [3, 4, 5, 6, 8, 10]);
      const nNewK = pick(rng, [300, 400, 500, 600, 800]);
      const nNew = nNewK * 1_000;
      const nOld = nNew * N;
      const ownershipPct = pick(rng, [5, 10, 15, 20]);
      const investorShares = Math.round(nOld * (ownershipPct / 100));
      const investorNewShares = Math.round(investorShares / N);

      const M = pick(rng, [15, 20, 25, 30, 35, 40]);
      const discount = pick(rng, [5, 7, 8, 10, 12]);
      const S = M - discount;

      const R = (M - S) / (N + 1);
      const pEx = M - R;

      const rWrongN = (M - S) / N;
      const rWrongN2 = (M - S) / (N + 2);
      const wrongSharesN1 = Math.round(investorShares / (N + 1));
      const wrongSharesDiluted = Math.round(investorShares * (nNew / (nOld + nNew)));

      const { options, correctLabel } = buildTextOptions(
        `${fmtInt(investorNewShares)} sh · R = ${fmtMoney(R, 2)}`,
        [
          {
            text: `${fmtInt(investorNewShares)} sh · R = ${fmtMoney(rWrongN, 2)}`,
            note: 'Used \\(R = (M - S)/N\\) instead of \\((M - S)/(N + 1)\\)',
          },
          {
            text: `${fmtInt(wrongSharesN1)} sh · R = ${fmtMoney(R, 2)}`,
            note: 'Divided investor’s rights by \\((N + 1)\\) instead of \\(N\\) to find new shares',
          },
          {
            text: `${fmtInt(wrongSharesDiluted)} sh · R = ${fmtMoney(rWrongN, 2)}`,
            note: 'Used post-offering share count for investor entitlement and \\(N\\) for right value',
          },
          {
            text: `${fmtInt(investorNewShares)} sh · R = ${fmtMoney(rWrongN2, 2)}`,
            note: 'Divided discount \\((M - S)\\) by \\((N + 2)\\)',
          },
        ],
        [
          `${fmtInt(Math.round(investorNewShares * 1.2))} sh · R = ${fmtMoney(R, 2)}`,
          `${fmtInt(investorNewShares)} sh · R = ${fmtMoney(R + 0.5, 2)}`,
        ],
        rng
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        corePattern: this.corePattern,
        patternLabel: this.patternLabel,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `${company} has ${fmtInt(nOld)} shares outstanding trading at \\(M\\) = ${fmtMoney(M, 2)}. ${investor} holds ${fmtInt(investorShares)} shares (${ownershipPct}% of the company). ${company} issues ${fmtInt(nNew)} new shares through a rights offering at \\(S\\) = ${fmtMoney(S, 2)} per share. How many new shares can ${investor} purchase to preserve their ${ownershipPct}% stake, and what is the value of one right (\\(R\\))?`,
        instructorExample: {
          title: 'Midterm 2 Deck Reference — Zenith Corp. & Atlas Materials',
          summary:
            'In Zenith Corp. (5,000,000 old, Omar 250,000 / 5%, 500,000 new at $12, $20 market), \\(N = 10\\), Omar buys 250,000 / 10 = 25,000 new shares (5% × 500,000), and \\(R = (\\$20 - \\$12)/11 = \\$0.73\\).',
          formulaAnchorLatex:
            '\\text{Investor New Shares} = \\frac{\\text{Investor Shares}}{N} = \\text{Ownership \\%} \\times N_{\\text{new}}, \\qquad R = \\frac{M - S}{N + 1}',
        },
        logicalExplanation: {
          en: {
            intuition:
              `Every existing share receives exactly 1 right, and it takes \\(N\\) rights to subscribe to 1 new share. So an investor who owns ${ownershipPct}% of the firm automatically gets enough rights to buy ${ownershipPct}% of the new issue.`,
            whyFormula:
              `Divide the investor’s rights (${fmtInt(investorShares)}) by \\(N = ${N}\\) (NOT \\(N + 1\\)) to find their new share entitlement; meanwhile, divide the per-share discount \\((M - S)\\) by \\((N + 1)\\) to value one right while the stock still trades cum-rights.`,
            howItConnects:
              'Notice the two denominators: use \\(N\\) to convert rights into new shares, and use \\((N + 1)\\) to compute \\(R\\) and \\(P_{\\text{ex}}\\) from the cum-rights price \\(M\\).',
          },
          ar: {
            intuition:
              `كل سهم قديم يمنح صاحبه حقاً واحداً، ويحتاج المستثمر إلى \\(N\\) حقوق لشراء سهم جديد واحد. لذلك فإن المستثمر الذي يمتلك ${ownershipPct}% من الشركة يحصل تلقائياً على حقوق تكفي لشراء ${ownershipPct}% من الأسهم الجديدة.`,
            whyFormula:
              'لحساب عدد الأسهم الجديدة للمستثمر نقسم عدد حقوقه على \\(N\\) (وليس \\(N + 1\\))، بينما لحساب قيمة الحق الواحد \\(R\\) من سعر السوق الشامل للحق \\(M\\) نقسم الفارق \\((M - S)\\) على \\((N + 1)\\).',
            howItConnects:
              'انتبه للفرق الحاسم بين المقامين: نستخدم \\(N\\) لتحويل الحقوق إلى أسهم جديدة، ونستخدم \\((N + 1)\\) لتسعير الحق \\(R\\) والسعر بدون حق \\(P_{\\text{ex}}\\).',
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Find Rights Required per New Share (N)',
            explanation: 'Divide old shares by new shares issued.',
            formulaLatex: `N = \\frac{${fmtInt(nOld)}}{${fmtInt(nNew)}} = ${N}\\text{ rights per new share}`,
          },
          {
            title: `Compute ${investor}’s New Share Entitlement`,
            explanation: `Divide ${investor}’s ${fmtInt(investorShares)} rights by \\(N = ${N}\\) (matches ${ownershipPct}% × ${fmtInt(nNew)}).`,
            formulaLatex: `\\text{New Shares} = \\frac{${fmtInt(investorShares)}}{${N}} = ${fmtInt(investorNewShares)}\\text{ shares} \\quad (\\text{Cash needed} = ${fmtMoneyLatex(investorNewShares * S, 0)})`,
          },
          {
            title: 'Compute Value of One Right (R) & Ex-Rights Price (P_ex)',
            explanation: 'Divide \\((M - S)\\) by \\((N + 1)\\) since shares trade rights-on at \\(M\\).',
            formulaLatex: `R = \\frac{${fmtMoneyLatex(M, 2)} - ${fmtMoneyLatex(S, 2)}}{${N} + 1} = ${fmtMoneyLatex(R, 2)}, \\qquad P_{\\text{ex}} = ${fmtMoneyLatex(M, 2)} - ${fmtMoneyLatex(R, 2)} = ${fmtMoneyLatex(pEx, 2)}`,
          },
        ],
        keyTakeaway:
          'Divide investor rights by \\(N\\) for new shares purchased, and divide \\((M - S)\\) by \\((N + 1)\\) for the value of one right \\(R\\).',
      };
    },
  },

  // ============================================================================
  // PATTERN 2 — IPO UNDERPRICING (Mirrors Horizon Robotics & BlueWave Analytics)
  // Given: Shares Offered, Offer Price (P_0), First-Day Closing Price (P_1)
  // Ask: First-Day Return (%) and/or Money Left on the Table ($)
  // ============================================================================
  {
    id: 'q-ipo-return',
    topicId: 'ipo_underpricing',
    corePattern: 2,
    patternLabel: 'Pattern 2 · IPO Underpricing',
    title: 'IPO Underpricing — First-Day Return (%)',
    difficulty: 'Core',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 157 + 31);
      const company = pick(rng, [
        'Horizon Robotics',
        'BlueWave Analytics',
        'Quantum Cloud Corp.',
        'Stratos BioTech',
        'Cinder Systems',
      ]);
      const sharesM = pick(rng, [4.5, 6, 6.5, 8, 10, 12, 15]);
      const shares = Math.round(sharesM * 1_000_000);
      const p0 = pick(rng, [12, 14, 16, 18, 20, 22, 25]);
      const irPct = pick(rng, [15, 20, 25, 30, 35, 40]);
      const p1 = Number((p0 * (1 + irPct / 100)).toFixed(2));
      const pop = p1 - p0;
      const mlot = pop * shares;
      const gross = p0 * shares;

      const d1 = ((p1 - p0) / p1) * 100;
      const d2 = ((p1 - p0) / ((p1 + p0) / 2)) * 100;
      const d3 = (p1 / p0) * 100;
      const d4 = irPct + 5;

      const { options, correctLabel } = buildOptions(
        irPct,
        [
          { value: d1, note: 'Divided \\((P_1 - P_0)\\) by closing price \\(P_1\\) instead of offer price \\(P_0\\)' },
          { value: d2, note: 'Divided by the midpoint of \\(P_0\\) and \\(P_1\\) instead of \\(P_0\\)' },
          { value: d3, note: 'Computed \\(P_1 / P_0\\) without subtracting 1' },
          { value: d4, note: 'Misstated initial percentage return' },
        ],
        (v) => fmtPct(v, 2),
        rng,
        3.5
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        corePattern: this.corePattern,
        patternLabel: this.patternLabel,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `${company} offers ${fmtInt(shares)} shares in its IPO at an offer price of \\(P_0\\) = ${fmtMoney(p0, 2)} per share. At the end of its first day of trading, the stock closes at \\(P_1\\) = ${fmtMoney(p1, 2)} per share. What is the IPO’s first-day return (percentage underpricing \\(\\text{IR}\\))?`,
        instructorExample: {
          title: 'Midterm 2 Deck Reference — Horizon Robotics & BlueWave Analytics',
          summary:
            'In Horizon Robotics (12,000,000 shares, \\(P_0\\) = $18.00, \\(P_1\\) = $24.30), \\(\\text{IR} = (\\$24.30 - \\$18.00) / \\$18.00 = 35.00\\%\\) and \\(\\text{MLOT} = \\$6.30 \\times 12{,}000{,}000 = \\$75{,}600{,}000\\).',
          formulaAnchorLatex:
            '\\text{IR} = \\frac{P_1 - P_0}{P_0} \\times 100\\%, \\qquad \\text{MLOT} = (P_1 - P_0) \\times N_{\\text{shares}}',
        },
        logicalExplanation: {
          en: {
            intuition:
              'IPO underpricing measures the percentage windfall earned by initial IPO buyers on Day 1 relative to the price they actually paid (\\(P_0\\)).',
            whyFormula:
              'Always put the offer price \\(P_0\\) in the denominator because \\(P_0\\) is the investor’s initial cost basis—dividing by the closing price \\(P_1\\) is the most common exam mistake.',
            howItConnects:
              `That same percentage connects directly to Money Left on the Table: Gross Proceeds (${fmtMoney(gross, 0)}) × ${irPct.toFixed(2)}% = ${fmtMoney(mlot, 0)}.`,
          },
          ar: {
            intuition:
              'يقيس التسعير المنخفض (IPO Underpricing) نسبة المكسب الفوري الذي حققه مشترو الطرح في اليوم الأول مقارنة بسعر الطرح \\(P_0\\) الذي دفعوه فعلياً.',
            whyFormula:
              'نضع سعر الطرح \\(P_0\\) دائماً في المقام لأنه يمثل تكلفة الشراء الأصلية للمستثمر؛ أما القسمة على سعر الإغلاق \\(P_1\\) فهي أشهر خطأ في الامتحان.',
            howItConnects:
              `ترتبط هذه النسبة مباشرة بالمال المتروك على الطاولة: إجمالي حصيلة الطرح (${fmtMoney(gross, 0)}) × ${irPct.toFixed(2)}% = ${fmtMoney(mlot, 0)}.`,
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Compute Per-Share First-Day Price Jump',
            explanation: 'Subtract offer price \\(P_0\\) from first-day closing price \\(P_1\\).',
            formulaLatex: `P_1 - P_0 = ${fmtMoneyLatex(p1, 2)} - ${fmtMoneyLatex(p0, 2)} = ${fmtMoneyLatex(pop, 2)}/\\text{share}`,
          },
          {
            title: 'Calculate First-Day Return (Underpricing %)',
            explanation: 'Divide the dollar gain by the offer price \\(P_0\\).',
            formulaLatex: `\\text{IR} = \\frac{${fmtMoneyLatex(p1, 2)} - ${fmtMoneyLatex(p0, 2)}}{${fmtMoneyLatex(p0, 2)}} = \\frac{${fmtMoneyLatex(pop, 2)}}{${fmtMoneyLatex(p0, 2)}} = ${irPct.toFixed(2)}\\%`,
          },
          {
            title: 'Cross-Check Money Left on the Table (MLOT)',
            explanation: 'Multiply per-share underpricing by total shares offered.',
            formulaLatex: `\\text{MLOT} = ${fmtMoneyLatex(pop, 2)} \\times ${fmtInt(shares)} = ${fmtMoneyLatex(mlot, 0)}`,
          },
        ],
        keyTakeaway:
          'First-day IPO return always divides \\((P_1 - P_0)\\) by the offer price \\(P_0\\)—never by the closing price \\(P_1\\).',
      };
    },
  },

  {
    id: 'q-ipo-mlot',
    topicId: 'ipo_underpricing',
    corePattern: 2,
    patternLabel: 'Pattern 2 · IPO Underpricing',
    title: 'IPO Underpricing — Money Left on the Table (MLOT)',
    difficulty: 'Core',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 179 + 41);
      const company = pick(rng, [
        'BlueWave Analytics',
        'Horizon Robotics',
        'NovaGrid Energy',
        'PulsePay Fintech',
        'AeroLogic Labs',
      ]);
      const sharesM = pick(rng, [5, 6.5, 8, 9.5, 11, 12, 14]);
      const shares = Math.round(sharesM * 1_000_000);
      const p0 = pick(rng, [12, 14, 16, 18, 20, 24]);
      const pop = pick(rng, [2.5, 3.0, 3.5, 4.2, 5.0, 6.3]);
      const p1 = Number((p0 + pop).toFixed(2));

      const mlot = pop * shares;
      const gross = p0 * shares;
      const day1Val = p1 * shares;
      const irPct = (pop / p0) * 100;

      const d1 = gross;
      const d2 = day1Val;
      const d3 = ((p1 - p0) / p1) * gross;
      const d4 = mlot * 1.25;

      const { options, correctLabel } = buildOptions(
        mlot,
        [
          { value: d3, note: 'Applied \\((P_1 - P_0)/P_1\\) to gross proceeds instead of \\((P_1 - P_0) \\times N_{\\text{shares}}\\)' },
          { value: d1, note: 'Reported Gross Proceeds (\\(P_0 \\times N_{\\text{shares}}\\)) instead of MLOT' },
          { value: d2, note: 'Reported Day-1 Market Value (\\(P_1 \\times N_{\\text{shares}}\\)) instead of MLOT' },
          { value: d4, note: 'Miscalculated share count or per-share price jump' },
        ],
        (v) => fmtMoney(v, 0),
        rng,
        2_500_000
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        corePattern: this.corePattern,
        patternLabel: this.patternLabel,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `${company} issues ${fmtInt(shares)} shares in its IPO at an offer price of \\(P_0\\) = ${fmtMoney(p0, 2)} per share. On its first trading day, the stock closes at \\(P_1\\) = ${fmtMoney(p1, 2)} per share. How much Money Left on the Table (\\(\\text{MLOT}\\)) did the firm incur?`,
        instructorExample: {
          title: 'Midterm 2 Deck Reference — BlueWave Analytics & Horizon Robotics',
          summary:
            'In BlueWave Analytics (6,500,000 shares, \\(P_0\\) = $14.00, \\(P_1\\) = $17.50), the $3.50 jump yields \\(\\text{IR} = 25.00\\%\\) and \\(\\text{MLOT} = \\$3.50 \\times 6{,}500{,}000 = \\$22{,}750{,}000\\).',
          formulaAnchorLatex:
            '\\text{MLOT} = (P_1 - P_0) \\times N_{\\text{shares}}, \\qquad \\text{IR} = \\frac{P_1 - P_0}{P_0}',
        },
        logicalExplanation: {
          en: {
            intuition:
              'Money Left on the Table is the extra equity cash the company could have raised if the shares had been priced at their Day-1 market closing value \\(P_1\\) instead of the lower offer price \\(P_0\\).',
            whyFormula:
              'Multiply the per-share underpricing gap \\((P_1 - P_0)\\) by total shares offered \\(N_{\\text{shares}}\\)—equivalently, subtract Gross Proceeds from Day-1 Closing Market Value.',
            howItConnects:
              `Cross-check with the initial return: Gross Proceeds (${fmtMoney(gross, 0)}) × \\(\\text{IR}\\) (${irPct.toFixed(2)}%) reproduces ${fmtMoney(mlot, 0)} exactly.`,
          },
          ar: {
            intuition:
              'المال المتروك على الطاولة (\\(\\text{MLOT}\\)) هو المبلغ الإضافي الذي كان بإمكان الشركة جمعه لو طُرحت الأسهم بسعر إغلاق اليوم الأول \\(P_1\\) بدلاً من سعر الطرح المنخفض \\(P_0\\).',
            whyFormula:
              'نضرب فارق السعر للسهم الواحد \\((P_1 - P_0)\\) في إجمالي عدد الأسهم المطروحة \\(N_{\\text{shares}}\\) — وهو يساوي تماماً (القيمة السوقية في اليوم الأول − حصيلة الطرح الإجمالية).',
            howItConnects:
              `للتحقق السريع: اضرب حصيلة الطرح (${fmtMoney(gross, 0)}) في نسبة العائد الأولي (${irPct.toFixed(2)}%) لتصل إلى نفس الرقم ${fmtMoney(mlot, 0)}.`,
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Compute Per-Share Underpricing & First-Day Return',
            explanation: 'Find the dollar gap \\((P_1 - P_0)\\) and verify the initial return percentage.',
            formulaLatex: `P_1 - P_0 = ${fmtMoneyLatex(p1, 2)} - ${fmtMoneyLatex(p0, 2)} = ${fmtMoneyLatex(pop, 2)}/\\text{sh}, \\qquad \\text{IR} = \\frac{${fmtMoneyLatex(pop, 2)}}{${fmtMoneyLatex(p0, 2)}} = ${irPct.toFixed(2)}\\%`,
          },
          {
            title: 'Calculate Money Left on the Table (MLOT)',
            explanation: 'Multiply the per-share gap by total shares offered.',
            formulaLatex: `\\text{MLOT} = (${fmtMoneyLatex(p1, 2)} - ${fmtMoneyLatex(p0, 2)}) \\times ${fmtInt(shares)} = ${fmtMoneyLatex(mlot, 0)}`,
          },
          {
            title: 'Verify via Day-1 Market Value Minus Gross Proceeds',
            explanation: 'Confirm \\(\\text{Day-1 Value} - \\text{Gross Proceeds} = \\text{MLOT}\\).',
            formulaLatex: `${fmtMoneyLatex(day1Val, 0)} - ${fmtMoneyLatex(gross, 0)} = ${fmtMoneyLatex(mlot, 0)} \\quad \\checkmark`,
          },
        ],
        keyTakeaway:
          '\\(\\text{MLOT} = (P_1 - P_0) \\times N_{\\text{shares}}\\) represents the indirect wealth transfer from pre-IPO owners to initial IPO investors.',
      };
    },
  },

  // ============================================================================
  // PATTERN 3 — BOND VALUATION (Mirrors Coastal Rail, Metro Water, Summit Power)
  // Given: Face Value ($1,000), Maturity (years), Coupon Rate (annual or semi-annual),
  //        Market YTM
  // Ask: Bond Price (P) and Premium vs. Discount classification
  // ============================================================================
  {
    id: 'q-bond-semiannual',
    topicId: 'bond_valuation',
    corePattern: 3,
    patternLabel: 'Pattern 3 · Bond Valuation',
    title: 'Semi-Annual Bond Valuation & Premium/Discount Decision',
    difficulty: 'Core',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 193 + 53);
      const company = pick(rng, [
        'Coastal Rail',
        'Metro Water',
        'Pacific Utilities',
        'Harbor Transit',
        'Granite Grid Corp.',
      ]);
      const face = 1000;
      const couponRate = pick(rng, [5, 6, 7, 8, 9, 10]);
      const delta = pick(rng, [-2, -1, 1, 2]);
      const ytm = Math.max(3, couponRate + delta);
      const years = pick(rng, [6, 8, 10, 12, 15]);

      const cSemi = (face * (couponRate / 100)) / 2;
      const rSemi = ytm / 100 / 2;
      const nSemi = years * 2;

      const pvCoup = cSemi * ((1 - Math.pow(1 + rSemi, -nSemi)) / rSemi);
      const pvFace = face / Math.pow(1 + rSemi, nSemi);
      const price = pvCoup + pvFace;

      const bondType = couponRate > ytm ? 'Premium' : 'Discount';
      const wrongType = bondType === 'Premium' ? 'Discount' : 'Premium';

      const rAnn = ytm / 100;
      const priceAnnual =
        face * (couponRate / 100) * ((1 - Math.pow(1 + rAnn, -years)) / rAnn) +
        face / Math.pow(1 + rAnn, years);
      const swappedPrice =
        ((face * (ytm / 100)) / 2) *
          ((1 - Math.pow(1 + couponRate / 200, -nSemi)) / (couponRate / 200)) +
        face / Math.pow(1 + couponRate / 200, nSemi);
      const wrongN =
        cSemi * ((1 - Math.pow(1 + rSemi, -years)) / rSemi) + face / Math.pow(1 + rSemi, years);

      const { options, correctLabel } = buildTextOptions(
        `${fmtMoney(price, 2)} (${bondType})`,
        [
          {
            text: `${fmtMoney(priceAnnual, 2)} (${bondType})`,
            note: 'Used annual compounding instead of semi-annual (forgot to halve \\(C\\) & \\(r\\) and double \\(n\\))',
          },
          {
            text: `${fmtMoney(price, 2)} (${wrongType})`,
            note: `Reversed Premium/Discount rule: Coupon (${couponRate}%) ${couponRate > ytm ? '>' : '<'} YTM (${ytm}%) means ${bondType}`,
          },
          {
            text: `${fmtMoney(swappedPrice, 2)} (${wrongType})`,
            note: 'Swapped Coupon Rate and Market \\(\\text{YTM}\\) in the valuation formula',
          },
          {
            text: `${fmtMoney(wrongN, 2)} (${wrongN >= 1000 ? 'Premium' : 'Discount'})`,
            note: 'Halved \\(\\text{YTM}\\) and coupon but forgot to double maturity periods (\\(2n\\))',
          },
        ],
        [
          `${fmtMoney(price + 18.5, 2)} (${bondType})`,
          `${fmtMoney(price - 18.5, 2)} (${bondType})`,
        ],
        rng
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        corePattern: this.corePattern,
        patternLabel: this.patternLabel,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `${company} has ${years}-year corporate bonds with a $1,000 face value and a ${couponRate.toFixed(1)}% annual coupon rate paid semi-annually. If the bond’s annual market yield to maturity (\\(\\text{YTM}\\)) is ${ytm.toFixed(1)}%, what is the bond’s current price (\\(P_B\\)) and classification?`,
        instructorExample: {
          title: 'Midterm 2 Deck Reference — Coastal Rail & Metro Water',
          summary:
            'In Coastal Rail (12-yr, 8% semi-annual, 10% YTM), use $40 coupons, 5% rate, and 24 periods → $862.01 (Discount). In Metro Water (6-yr, 5% semi-annual, 4% YTM), use $25, 2%, 12 periods → $1,052.88 (Premium).',
          formulaAnchorLatex:
            'P_B = \\frac{C}{2}\\left[\\frac{1 - (1 + r/2)^{-2n}}{r/2}\\right] + \\frac{F}{(1 + r/2)^{2n}}',
        },
        logicalExplanation: {
          en: {
            intuition:
              'Bond prices move opposite to market yields: if the bond pays a higher coupon than the market \\(\\text{YTM}\\), buyers bid it up to a Premium above $1,000; if its coupon is lower, it must sell at a Discount below $1,000.',
            whyFormula:
              'Because coupons are paid semi-annually, convert every input to a 6-month clock: halve the annual coupon (\\(C/2\\)), halve the annual \\(\\text{YTM}\\) (\\(r/2\\)), and double the years (\\(2n\\)).',
            howItConnects:
              `Check Coupon (${couponRate.toFixed(1)}%) vs. YTM (${ytm.toFixed(1)}%) before computing to lock in the ${bondType} classification and immediately catch any swapped-rate errors.`,
          },
          ar: {
            intuition:
              'سعر السند يتحرك دائماً بعكس عائد السوق \\(\\text{YTM}\\): إذا كان معدل الكوبون أعلى من عائد السوق يُباع السند بعلاوة (Premium) فوق $1,000، وإذا كان أقل يُباع بخصم (Discount) تحت $1,000.',
            whyFormula:
              'لأن الكوبون يُدفع نصف سنوياً، نضبط المدخلات الثلاثة على أساس 6 أشهر: نقسم الكوبون السنوي على 2، ونقسم الـ \\(\\text{YTM}\\) على 2، ونضرب عدد السنوات في 2.',
            howItConnects:
              `قارن معدل الكوبون (${couponRate.toFixed(1)}%) بعائد السوق (${ytm.toFixed(1)}%) قبل البدء لتتأكد فوراً أن السند ${bondType} وأن السعر يجب أن يكون ${bondType === 'Premium' ? 'أعلى' : 'أقل'} من $1,000.`,
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Adjust Coupon, YTM & Maturity for Semi-Annual Payments',
            explanation: 'Divide annual coupon and \\(\\text{YTM}\\) by 2, and multiply years by 2.',
            formulaLatex: `C/2 = ${fmtMoneyLatex(cSemi, 2)}, \\qquad r/2 = ${(rSemi * 100).toFixed(2)}\\%, \\qquad 2n = ${years} \\times 2 = ${nSemi}`,
          },
          {
            title: 'Discount Semi-Annual Coupons & $1,000 Face Value',
            explanation: 'Sum the present value of the coupon annuity and the par repayment at maturity.',
            formulaLatex: `P_B = ${fmtMoneyLatex(cSemi, 2)}\\left[\\frac{1 - (1 + ${rSemi.toFixed(4)})^{-${nSemi}}}{${rSemi.toFixed(4)}}\\right] + \\frac{\\$1{,}000}{(1 + ${rSemi.toFixed(4)})^{${nSemi}}} = ${fmtMoneyLatex(pvCoup, 2)} + ${fmtMoneyLatex(pvFace, 2)} = ${fmtMoneyLatex(price, 2)}`,
          },
          {
            title: 'Classify Premium vs. Discount',
            explanation: `Compare Coupon Rate (${couponRate.toFixed(1)}%) to Market YTM (${ytm.toFixed(1)}%).`,
            formulaLatex: `\\text{Coupon } (${couponRate.toFixed(1)}\\%) ${couponRate > ytm ? '>' : '<'} \\text{YTM } (${ytm.toFixed(1)}\\%) \\implies \\text{${bondType} Bond } (P_B ${couponRate > ytm ? '>' : '<'} \\$1{,}000)`,
          },
        ],
        keyTakeaway: `Coupon (${couponRate.toFixed(1)}%) ${couponRate > ytm ? '>' : '<'} YTM (${ytm.toFixed(1)}%) → ${bondType} Bond; always halve \\(C\\) & \\(r\\) and double \\(n\\) for semi-annual bonds.`,
      };
    },
  },

  {
    id: 'q-bond-annual',
    topicId: 'bond_valuation',
    corePattern: 3,
    patternLabel: 'Pattern 3 · Bond Valuation',
    title: 'Annual Bond Valuation & Premium/Discount Classification',
    difficulty: 'Core',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 211 + 67);
      const company = pick(rng, [
        'Summit Power',
        'Cascade Energy',
        'Sierra Telecom',
        'Highland Logistics',
        'Keystone Gas',
      ]);
      const face = 1000;
      const couponRate = pick(rng, [5, 6, 7, 8, 9, 10]);
      const delta = pick(rng, [-2, -1.5, 1.5, 2]);
      const ytm = Math.max(3, couponRate + delta);
      const years = pick(rng, [5, 6, 8, 10, 12]);

      const c = face * (couponRate / 100);
      const r = ytm / 100;
      const pvCoup = c * ((1 - Math.pow(1 + r, -years)) / r);
      const pvFace = face / Math.pow(1 + r, years);
      const price = pvCoup + pvFace;

      const bondType = couponRate > ytm ? 'Premium' : 'Discount';
      const wrongType = bondType === 'Premium' ? 'Discount' : 'Premium';

      // Classic Summit Power trap: dividing by 2 on an annual bond
      const rSemi = r / 2;
      const nSemi = years * 2;
      const priceSemiWrong =
        (c / 2) * ((1 - Math.pow(1 + rSemi, -nSemi)) / rSemi) + face / Math.pow(1 + rSemi, nSemi);
      const swappedPrice =
        face * (ytm / 100) * ((1 - Math.pow(1 + couponRate / 100, -years)) / (couponRate / 100)) +
        face / Math.pow(1 + couponRate / 100, years);
      const wrongFaceDisc = pvCoup + face / Math.pow(1 + r, years - 1);

      const { options, correctLabel } = buildTextOptions(
        `${fmtMoney(price, 2)} (${bondType})`,
        [
          {
            text: `${fmtMoney(priceSemiWrong, 2)} (${bondType})`,
            note: 'Applied semi-annual compounding to an annual-pay bond (do NOT divide by 2 when coupons are annual)',
          },
          {
            text: `${fmtMoney(price, 2)} (${wrongType})`,
            note: `Reversed Premium/Discount rule: Coupon (${couponRate}%) ${couponRate > ytm ? '>' : '<'} YTM (${ytm}%) means ${bondType}`,
          },
          {
            text: `${fmtMoney(swappedPrice, 2)} (${wrongType})`,
            note: 'Swapped Coupon Rate and Market \\(\\text{YTM}\\)',
          },
          {
            text: `${fmtMoney(wrongFaceDisc, 2)} (${wrongFaceDisc >= 1000 ? 'Premium' : 'Discount'})`,
            note: 'Miscounted discount periods on the $1,000 face value',
          },
        ],
        [
          `${fmtMoney(price + 14.25, 2)} (${bondType})`,
          `${fmtMoney(price - 14.25, 2)} (${bondType})`,
        ],
        rng
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        corePattern: this.corePattern,
        patternLabel: this.patternLabel,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `${company} has ${years}-year corporate bonds with a $1,000 face value paying a ${couponRate.toFixed(1)}% annual coupon (paid once per year). Comparable bonds currently yield ${ytm.toFixed(1)}% annual \\(\\text{YTM}\\). What is the bond’s current market price (\\(P_B\\)) and classification?`,
        instructorExample: {
          title: 'Midterm 2 Deck Reference — Summit Power (Annual Compounding)',
          summary:
            'In Summit Power (8-yr, $1,000 face, 9% annual coupon, 7% YTM), do NOT halve coupon or YTM: $90 coupons for 8 periods at 7% give \\(P_B\\) = $1,119.43 (Premium Bond because 9% > 7%).',
          formulaAnchorLatex:
            'P_B = C\\left[\\frac{1 - (1 + r)^{-n}}{r}\\right] + \\frac{F}{(1 + r)^n}',
        },
        logicalExplanation: {
          en: {
            intuition:
              'Read the payment frequency carefully: when a bond pays an ANNUAL coupon once per year, use the annual coupon \\(C\\), annual \\(\\text{YTM}\\) \\(r\\), and exact years \\(n\\) with zero division by 2.',
            whyFormula:
              'Sum the present value of \\(n\\) annual coupons discounted at \\(r\\) plus the present value of the $1,000 par repayment in Year \\(n\\).',
            howItConnects:
              `Because Coupon Rate (${couponRate.toFixed(1)}%) ${couponRate > ytm ? '>' : '<'} Market YTM (${ytm.toFixed(1)}%), the bond must trade at a ${bondType} (${couponRate > ytm ? 'above' : 'below'} $1,000).`,
          },
          ar: {
            intuition:
              'اقرأ دورية الدفع بدقة: عندما يدفع السند كوبوناً سنوياً (مرة واحدة في السنة)، لا نقسم على 2 إطلاقاً، بل نستخدم الكوبون السنوي \\(C\\) والعائد السنوي \\(r\\) وعدد السنوات \\(n\\) كما هي.',
            whyFormula:
              'نجمع القيمة الحالية لدفعات الكوبون السنوية مخصومة بمعدل \\(r\\) مع القيمة الحالية للقيمة الاسمية $1,000 في السنة \\(n\\).',
            howItConnects:
              `بما أن معدل الكوبون (${couponRate.toFixed(1)}%) ${couponRate > ytm ? 'أكبر من' : 'أصغر من'} عائد السوق (${ytm.toFixed(1)}%)، فالسند يُصنّف ${bondType} ويكون سعره ${bondType === 'Premium' ? 'أعلى' : 'أقل'} من $1,000.`,
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Confirm Annual Frequency (m = 1) & Classification',
            explanation: `Annual coupon is \\(C\\) = ${fmtMoney(c, 2)}, \\(r\\) = ${ytm.toFixed(1)}%, \\(n\\) = ${years}. Since ${couponRate.toFixed(1)}% ${couponRate > ytm ? '>' : '<'} ${ytm.toFixed(1)}%, this is a ${bondType} bond.`,
            formulaLatex: `\\text{Coupon } (${couponRate.toFixed(1)}\\%) ${couponRate > ytm ? '>' : '<'} \\text{YTM } (${ytm.toFixed(1)}\\%) \\implies \\text{${bondType} Bond}`,
          },
          {
            title: 'Discount Annual Coupons & $1,000 Par Value',
            explanation: 'Compute PV of the annual coupon annuity and PV of face value.',
            formulaLatex: `P_B = ${fmtMoneyLatex(c, 2)}\\left[\\frac{1 - (1 + ${r.toFixed(4)})^{-${years}}}{${r.toFixed(4)}}\\right] + \\frac{\\$1{,}000}{(1 + ${r.toFixed(4)})^{${years}}} = ${fmtMoneyLatex(pvCoup, 2)} + ${fmtMoneyLatex(pvFace, 2)} = ${fmtMoneyLatex(price, 2)}`,
          },
        ],
        keyTakeaway:
          'Always verify annual vs. semi-annual payment frequency first—habitually halving an annual-pay bond causes a classic pricing error.',
      };
    },
  },

  // ============================================================================
  // PATTERN 4 — FLOTATION COSTS (Mirrors Crestline Mining & Redwood Solar)
  // Given: Net Proceeds Needed, Direct Expenses ($), Underwriting Spread (f %),
  //        Offer Price
  // Ask: Target Amount, Gross Proceeds (X), and/or Number of Shares to Issue
  // ============================================================================
  {
    id: 'q-flotation-gross',
    topicId: 'flotation_costs',
    corePattern: 4,
    patternLabel: 'Pattern 4 · Flotation Costs',
    title: 'Flotation Costs — Target Amount & Gross Proceeds (X)',
    difficulty: 'Core',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 229 + 79);
      const company = pick(rng, [
        'Crestline Mining',
        'Redwood Solar',
        'IronRidge Resources',
        'Solstice Energy',
        'Granite Industrial',
      ]);
      const netM = pick(rng, [30, 40, 45, 50, 60, 72, 85]);
      const net = netM * 1_000_000;
      const directK = pick(rng, [600, 800, 1000, 1200, 1500]);
      const direct = directK * 1_000;
      const fPct = pick(rng, [5, 6, 7, 8]);
      const f = fPct / 100;
      const offerPrice = pick(rng, [20, 25, 30, 40, 50]);

      const target = net + direct;
      const gross = target / (1 - f);
      const shares = Math.ceil(gross / offerPrice);

      const d1 = net / (1 - f) + direct;
      const d2 = target * (1 + f);
      const d3 = net / (1 - f);
      const d4 = target;

      const { options, correctLabel } = buildOptions(
        gross,
        [
          { value: d1, note: 'Added direct expenses AFTER dividing by \\((1 - f)\\) instead of inside Target Amount' },
          { value: d2, note: 'Multiplied Target Amount by \\((1 + f)\\) instead of dividing by \\((1 - f)\\)' },
          { value: d3, note: 'Omitted direct fixed expenses from the Target Amount numerator' },
          { value: d4, note: 'Reported Target Amount without grossing up for the underwriting spread \\(f\\)' },
        ],
        (v) => fmtMoney(v, 2),
        rng,
        650_000
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        corePattern: this.corePattern,
        patternLabel: this.patternLabel,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `${company} needs ${fmtMoney(net, 0)} in net equity proceeds for a capital expansion. The underwriting syndicate charges an underwriting spread of \\(f\\) = ${fPct.toFixed(1)}%, and the firm will pay ${fmtMoney(direct, 0)} in direct legal, audit, and registration expenses. If shares are offered at ${fmtMoney(offerPrice, 2)} per share, what are the gross proceeds (\\(X\\)) ${company} must raise?`,
        instructorExample: {
          title: 'Midterm 2 Deck Reference — Crestline Mining & Redwood Solar',
          summary:
            'In Crestline Mining ($45,000,000 net, 5% spread, $800,000 direct, $40 offer), Target Amount = $45,800,000, Gross Proceeds \\(X = \\$45{,}800{,}000 / 0.95 = \\$48{,}210{,}526.32\\), requiring 1,205,264 shares.',
          formulaAnchorLatex:
            '\\text{Target Amount} = \\text{Net Proceeds} + \\text{Direct Expenses}, \\qquad X = \\frac{\\text{Target Amount}}{1 - f}',
        },
        logicalExplanation: {
          en: {
            intuition:
              `After the investment bank takes its ${fPct}% spread off the top of the gross offering, the firm still needs enough cash left over to pay BOTH its ${fmtMoney(net, 0)} project AND its ${fmtMoney(direct, 0)} direct legal/filing bills.`,
            whyFormula:
              `First add Net Proceeds + Direct Expenses to get the Target Amount (${fmtMoney(target, 0)}). Because \\((1 - f) \\times X = \\text{Target Amount}\\), divide by \\((1 - f) = ${(1 - f).toFixed(2)}\\) rather than multiplying by \\((1 + f)\\).`,
            howItConnects:
              `Verify backward: ${fmtMoney(gross, 2)} gross − ${fPct}% spread (${fmtMoney(gross * f, 2)}) − ${fmtMoney(direct, 0)} direct expenses = exactly ${fmtMoney(net, 0)} net proceeds (requiring ${fmtInt(shares)} shares at ${fmtMoney(offerPrice, 2)}).`,
          },
          ar: {
            intuition:
              `بعد أن يقتطع بنك الاستثمار عمولته (${fPct}%) من إجمالي الطرح، يجب أن يتبقى للشركة ما يكفي لتغطية كلٍّ من صافي تمويل المشروع (${fmtMoney(net, 0)}) والمصاريف المباشرة الثابتة (${fmtMoney(direct, 0)}) معاً.`,
            whyFormula:
              `نجمع أولاً صافي التمويل + المصاريف المباشرة لنحصل على المبلغ المستهدف (Target Amount = ${fmtMoney(target, 0)}). وبما أن \\((1 - f) \\times X = \\text{Target}\\), نقسم على \\((1 - f) = ${(1 - f).toFixed(2)}\\) وليس بالضرب في \\((1 + f)\\).`,
            howItConnects:
              `تأكد بالحل العكسي: ${fmtMoney(gross, 2)} ناقص عمولة ${fPct}% (${fmtMoney(gross * f, 2)}) ناقص ${fmtMoney(direct, 0)} مصاريف مباشرة = ${fmtMoney(net, 0)} صافية بالضبط (أي ${fmtInt(shares)} سهم بسعر ${fmtMoney(offerPrice, 2)}).`,
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Compute Target Amount (Net Proceeds + Direct Expenses)',
            explanation: 'Add fixed direct expenses to net funds needed BEFORE grossing up for the spread.',
            formulaLatex: `\\text{Target Amount} = ${fmtMoneyLatex(net, 0)} + ${fmtMoneyLatex(direct, 0)} = ${fmtMoneyLatex(target, 0)}`,
          },
          {
            title: 'Solve for Gross Proceeds (X)',
            explanation: `Divide the Target Amount by \\((1 - ${f.toFixed(2)}) = ${(1 - f).toFixed(2)}\\).`,
            formulaLatex: `X = \\frac{${fmtMoneyLatex(target, 0)}}{1 - ${f.toFixed(2)}} = \\frac{${fmtMoneyLatex(target, 0)}}{${(1 - f).toFixed(2)}} = ${fmtMoneyLatex(gross, 2)}`,
          },
          {
            title: 'Cross-Check Required Shares to Issue',
            explanation: `Divide gross proceeds by the ${fmtMoney(offerPrice, 2)} offer price and round up to whole shares.`,
            formulaLatex: `N_{\\text{shares}} = \\frac{${fmtMoneyLatex(gross, 2)}}{${fmtMoneyLatex(offerPrice, 2)}} = ${(gross / offerPrice).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} \\approx ${fmtInt(shares)}\\text{ shares}`,
          },
        ],
        keyTakeaway:
          'Always include direct expenses inside Target Amount BEFORE dividing by \\((1 - f)\\)—never multiply by \\((1 + f)\\).',
      };
    },
  },

  {
    id: 'q-flotation-shares',
    topicId: 'flotation_costs',
    corePattern: 4,
    patternLabel: 'Pattern 4 · Flotation Costs',
    title: 'Flotation Costs — Required Number of Shares to Issue',
    difficulty: 'Core',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 251 + 83);
      const company = pick(rng, [
        'Redwood Solar',
        'Crestline Mining',
        'Helios Wind Corp.',
        'Canyon Materials',
        'Verdant Power',
      ]);
      const netM = pick(rng, [36, 45, 54, 64, 72, 80]);
      const net = netM * 1_000_000;
      const directK = pick(rng, [800, 1000, 1200, 1500, 1800]);
      const direct = directK * 1_000;
      const fPct = pick(rng, [5, 6, 7, 8]);
      const f = fPct / 100;
      const offerPrice = pick(rng, [20, 25, 32, 40, 50]);

      const target = net + direct;
      const gross = target / (1 - f);
      const exactShares = gross / offerPrice;
      const shares = Math.ceil(exactShares);

      const d1 = Math.ceil((net / (1 - f) + direct) / offerPrice);
      const d2 = Math.ceil((target * (1 + f)) / offerPrice);
      const d3 = Math.ceil((net / (1 - f)) / offerPrice);
      const d4 = Math.ceil(target / offerPrice);

      const { options, correctLabel } = buildOptions(
        shares,
        [
          { value: d1, note: 'Added direct expenses AFTER dividing by \\((1 - f)\\)' },
          { value: d2, note: 'Multiplied Target Amount by \\((1 + f)\\) instead of dividing by \\((1 - f)\\)' },
          { value: d3, note: 'Omitted direct fixed expenses from the offering size' },
          { value: d4, note: 'Divided Target Amount by offer price without grossing up for the spread \\(f\\)' },
        ],
        (v) => `${fmtInt(v)} sh`,
        rng,
        25_000
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        corePattern: this.corePattern,
        patternLabel: this.patternLabel,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `${company} needs ${fmtMoney(net, 0)} in net proceeds to fund a new facility. Underwriters charge a ${fPct.toFixed(1)}% underwriting spread (\\(f\\)), and direct filing and legal expenses total ${fmtMoney(direct, 0)}. At a public offer price of ${fmtMoney(offerPrice, 2)} per share, how many new shares must ${company} issue (rounded up to the nearest whole share)?`,
        instructorExample: {
          title: 'Midterm 2 Deck Reference — Redwood Solar & Crestline Mining',
          summary:
            'In Redwood Solar ($72,000,000 net, 8% spread, $1,500,000 direct, $25 offer), Target = $73,500,000, Gross \\(X = \\$73{,}500{,}000 / 0.92 = \\$79{,}891{,}304.35\\), and Shares = $79,891,304.35 / $25 = 3,195,653 shares.',
          formulaAnchorLatex:
            'X = \\frac{\\text{Net Proceeds} + \\text{Direct Expenses}}{1 - f}, \\qquad N_{\\text{shares}} = \\frac{X}{P_{\\text{offer}}}',
        },
        logicalExplanation: {
          en: {
            intuition:
              `Every gross dollar raised loses ${fPct} cents to the underwriting spread, leaving ${(100 - fPct)} cents to cover both the ${fmtMoney(net, 0)} project and ${fmtMoney(direct, 0)} direct expenses. Once you find the gross offering size \\(X\\), divide by the offer price to convert dollars into shares.`,
            whyFormula:
              'Compute Target Amount = Net + Direct, divide by \\((1 - f)\\) to get Gross Proceeds \\(X\\), then divide \\(X\\) by \\(P_{\\text{offer}}\\) and round up to whole shares so net proceeds are never short.',
            howItConnects:
              `Multiplying by \\((1 + f)\\) or omitting direct expenses under-sizes the issue and leaves the firm short of its ${fmtMoney(net, 0)} capital target.`,
          },
          ar: {
            intuition:
              `كل دولار يُجمع من الطرح يُخصم منه ${fPct} سنتاً للبنك، فيتبقى ${(100 - fPct)} سنتاً لتغطية المشروع (${fmtMoney(net, 0)}) والمصاريف المباشرة (${fmtMoney(direct, 0)}) معاً. وبعد إيجاد إجمالي الطرح \\(X\\)، نقسمه على سعر الطرح لنعرف عدد الأسهم.`,
            whyFormula:
              'نجمع صافي المبلغ المطلوب + المصاريف المباشرة، ثم نقسم على \\((1 - f)\\) لإيجاد إجمالي الطرح \\(X\\)، ثم نقسم \\(X\\) على سعر الطرح \\(P_{\\text{offer}}\\) ونقرّب للأعلى لأقرب سهم صحيح.',
            howItConnects:
              'الضرب في \\((1 + f)\\) أو نسيان المصاريف المباشرة يؤدي إلى إصدار عدد أسهم أقل من اللازم وعجز في صافي التمويل المطلوب.',
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Compute Target Amount & Gross Proceeds (X)',
            explanation: 'Add net proceeds and direct expenses, then divide by \\((1 - f)\\).',
            formulaLatex: `\\text{Target} = ${fmtMoneyLatex(net, 0)} + ${fmtMoneyLatex(direct, 0)} = ${fmtMoneyLatex(target, 0)} \\implies X = \\frac{${fmtMoneyLatex(target, 0)}}{${(1 - f).toFixed(2)}} = ${fmtMoneyLatex(gross, 2)}`,
          },
          {
            title: 'Divide Gross Proceeds by Offer Price',
            explanation: 'Convert required gross proceeds into shares and round up to the nearest whole share.',
            formulaLatex: `N_{\\text{shares}} = \\frac{${fmtMoneyLatex(gross, 2)}}{${fmtMoneyLatex(offerPrice, 2)}} = ${exactShares.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} \\approx ${fmtInt(shares)}\\text{ shares}`,
          },
        ],
        keyTakeaway:
          'Compute \\(\\text{Target} = \\text{Net} + \\text{Direct}\\), gross up by dividing by \\((1 - f)\\), and divide by \\(P_{\\text{offer}}\\) (rounding up to whole shares).',
      };
    },
  },

  // ============================================================================
  // PATTERN 5 — UNDERWRITING & SYNDICATE (Mirrors Nexus Networks & Bank A Comp)
  // (a) Offer Price, Net Proceeds, Mgmt Fee, UW Fee -> Total Spread & Selling Concession
  // (b) Total Shares, Syndicate % shares, per-share fees, shares sold -> Bank Total Comp
  // ============================================================================
  {
    id: 'q-uw-spread',
    topicId: 'underwriting_syndicate',
    corePattern: 5,
    patternLabel: 'Pattern 5 · Underwriting & Syndicate',
    title: 'Underwriting Spread & Selling Concession Breakdown',
    difficulty: 'Core',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 271 + 97);
      const company = pick(rng, [
        'Nexus Networks',
        'Vector Telecom',
        'ClearPath Systems',
        'Aether Cloud',
        'Orbit Data Corp.',
      ]);
      const pOffer = pick(rng, [40, 45, 50, 55, 60, 65]);
      const spreadPct = pick(rng, [5, 6, 7, 8]);
      const spread = Number((pOffer * (spreadPct / 100)).toFixed(2));
      const pNet = Number((pOffer - spread).toFixed(2));

      const mgmt = Number((Math.round(spread * 0.18 * 20) / 20).toFixed(2));
      const uw = Number((Math.round(spread * 0.36 * 20) / 20).toFixed(2));
      const selling = Number((spread - mgmt - uw).toFixed(2));

      const wrongNoMgmt = Number((spread - uw).toFixed(2));
      const wrongNoUw = Number((spread - mgmt).toFixed(2));
      const wrongAdded = Number((spread + mgmt + uw).toFixed(2));
      const wrongNetSpread = Number((pNet * (spreadPct / 100)).toFixed(2));
      const wrongNetSell = Number(Math.max(0.25, wrongNetSpread - mgmt - uw).toFixed(2));

      const { options, correctLabel } = buildTextOptions(
        `Spread ${fmtMoney(spread, 2)} · Sell ${fmtMoney(selling, 2)}`,
        [
          {
            text: `Spread ${fmtMoney(spread, 2)} · Sell ${fmtMoney(wrongNoMgmt, 2)}`,
            note: 'Subtracted only the Underwriting Fee and forgot to subtract the Management Fee',
          },
          {
            text: `Spread ${fmtMoney(spread, 2)} · Sell ${fmtMoney(wrongNoUw, 2)}`,
            note: 'Subtracted only the Management Fee and forgot to subtract the Underwriting Fee',
          },
          {
            text: `Spread ${fmtMoney(wrongNetSpread, 2)} · Sell ${fmtMoney(wrongNetSell, 2)}`,
            note: 'Applied spread percentage to \\(P_{\\text{net}}\\) instead of computing \\(P_{\\text{offer}} - P_{\\text{net}}\\)',
          },
          {
            text: `Spread ${fmtMoney(spread, 2)} · Sell ${fmtMoney(wrongAdded, 2)}`,
            note: 'Added fees to the gross spread instead of subtracting them',
          },
        ],
        [
          `Spread ${fmtMoney(spread + 0.3, 2)} · Sell ${fmtMoney(selling + 0.3, 2)}`,
          `Spread ${fmtMoney(spread - 0.25, 2)} · Sell ${fmtMoney(Math.max(0.2, selling - 0.25), 2)}`,
        ],
        rng
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        corePattern: this.corePattern,
        patternLabel: this.patternLabel,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `${company} conducts a stock offering at an offer price of \\(P_{\\text{offer}}\\) = ${fmtMoney(pOffer, 2)} per share and receives net proceeds of \\(P_{\\text{net}}\\) = ${fmtMoney(pNet, 2)} per share. Within the underwriting spread, the management fee is ${fmtMoney(mgmt, 2)}/share and the underwriting fee is ${fmtMoney(uw, 2)}/share. What are the total gross spread per share and the selling concession per share?`,
        instructorExample: {
          title: 'Midterm 2 Deck Reference — Nexus Networks',
          summary:
            'In Nexus Networks (\\(P_{\\text{offer}}\\) = $55.00, \\(P_{\\text{net}}\\) = $51.70, Mgmt = $0.60, UW = $1.20), Total Spread = $55.00 − $51.70 = $3.30/share (6.00%) and Selling Concession = $3.30 − $0.60 − $1.20 = $1.50/share.',
          formulaAnchorLatex:
            '\\text{Total Spread} = P_{\\text{offer}} - P_{\\text{net}} = \\text{Mgmt Fee} + \\text{UW Fee} + \\text{Selling Concession}',
        },
        logicalExplanation: {
          en: {
            intuition:
              'The gap between what investors pay (\\(P_{\\text{offer}}\\)) and what the issuing company receives (\\(P_{\\text{net}}\\)) is the total underwriting spread. That spread splits exhaustively into three buckets: Management Fee, Underwriting Fee, and Selling Concession.',
            whyFormula:
              `Subtract \\(P_{\\text{net}}\\) from \\(P_{\\text{offer}}\\) to find the total spread per share (${fmtMoney(spread, 2)}, or ${spreadPct.toFixed(2)}% of \\(P_{\\text{offer}}\\)), then subtract both given fees to isolate the selling concession.`,
            howItConnects:
              `The selling concession (${fmtMoney(selling, 2)}/share) is typically the largest slice of the spread because it compensates brokers for placing shares with investors.`,
          },
          ar: {
            intuition:
              'الفارق بين سعر الطرح للجمهور (\\(P_{\\text{offer}}\\)) وصافي ما تحصل عليه الشركة (\\(P_{\\text{net}}\\)) هو إجمالي عمولة الاكتتاب (Total Spread)، ويُقسّم بالكامل إلى ثلاثة أجزاء: أتعاب الإدارة، وأتعاب التعهد، وعمولة البيع.',
            whyFormula:
              `نطرح \\(P_{\\text{net}}\\) من \\(P_{\\text{offer}}\\) لإيجاد إجمالي العمولة (${fmtMoney(spread, 2)} بنسبة ${spreadPct.toFixed(2)}%)، ثم نطرح منه أتعاب الإدارة وأتعاب التعهد لنحصل على عمولة البيع (Selling Concession).`,
            howItConnects:
              `عمولة البيع (${fmtMoney(selling, 2)} للسهم) تمثل عادةً الحصة الأكبر من إجمالي العمولة لأنها تكافئ الجهد الفعلي لبيع الأسهم للمستثمرين.`,
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Compute Total Gross Spread (Dollars & % of Offer Price)',
            explanation: 'Subtract issuer net price \\(P_{\\text{net}}\\) from public offer price \\(P_{\\text{offer}}\\).',
            formulaLatex: `\\text{Total Spread} = ${fmtMoneyLatex(pOffer, 2)} - ${fmtMoneyLatex(pNet, 2)} = ${fmtMoneyLatex(spread, 2)}/\\text{sh} \\quad \\left(\\frac{${fmtMoneyLatex(spread, 2)}}{${fmtMoneyLatex(pOffer, 2)}} = ${spreadPct.toFixed(2)}\\%\\right)`,
          },
          {
            title: 'Solve for Selling Concession per Share',
            explanation: 'Subtract Management Fee and Underwriting Fee from the Total Gross Spread.',
            formulaLatex: `\\text{Selling Concession} = ${fmtMoneyLatex(spread, 2)} - ${fmtMoneyLatex(mgmt, 2)} - ${fmtMoneyLatex(uw, 2)} = ${fmtMoneyLatex(selling, 2)}/\\text{sh}`,
          },
        ],
        keyTakeaway:
          'Gross Spread always equals \\(P_{\\text{offer}} - P_{\\text{net}} = \\text{Mgmt Fee} + \\text{UW Fee} + \\text{Selling Concession}\\).',
      };
    },
  },

  {
    id: 'q-uw-syndicate',
    topicId: 'underwriting_syndicate',
    corePattern: 5,
    patternLabel: 'Pattern 5 · Underwriting & Syndicate',
    title: 'Syndicate Bank Total Compensation',
    difficulty: 'Exam Challenge',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 293 + 109);
      const totalM = pick(rng, [6, 8, 10, 12]);
      const totalShares = totalM * 1_000_000;
      const split = pick(rng, [
        { lead: 50, bankA: 30, bankB: 20 },
        { lead: 45, bankA: 35, bankB: 20 },
        { lead: 50, bankA: 25, bankB: 25 },
        { lead: 40, bankA: 30, bankB: 30 },
      ]);
      const mgmt = pick(rng, [0.15, 0.2, 0.25]);
      const uw = pick(rng, [0.4, 0.5, 0.6]);
      const sell = pick(rng, [0.8, 0.9, 1.0, 1.1]);

      const committedA = Math.round(totalShares * (split.bankA / 100));
      const sellFraction = pick(rng, [0.7, 0.75, 0.8, 0.85]);
      const soldA = Math.round((committedA * sellFraction) / 100_000) * 100_000;

      const uwComp = committedA * uw;
      const sellComp = soldA * sell;
      const totalComp = uwComp + sellComp;

      const d1 = totalComp + committedA * mgmt;
      const d2 = committedA * (uw + sell);
      const d3 = soldA * (uw + sell);
      const d4 = committedA * (mgmt + uw + sell);

      const { options, correctLabel } = buildOptions(
        totalComp,
        [
          { value: d1, note: 'Mistakenly paid Bank A a share of the Management Fee (Lead Manager takes 100% of Management Fee)' },
          { value: d2, note: 'Applied Selling Concession to committed shares instead of actual shares sold' },
          { value: d3, note: 'Applied Underwriting Fee to shares sold instead of committed allocation' },
          { value: d4, note: 'Multiplied committed allocation by the entire gross spread including Management Fee' },
        ],
        (v) => fmtMoney(v, 0),
        rng,
        180_000
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        corePattern: this.corePattern,
        patternLabel: this.patternLabel,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `An underwriting syndicate manages a ${fmtInt(totalShares)}-share equity offering with commitments split as follows: Lead Manager ${split.lead}%, Bank A ${split.bankA}%, and Bank B ${split.bankB}%. Per-share spread fees are: Management Fee = ${fmtMoney(mgmt, 2)}, Underwriting Fee = ${fmtMoney(uw, 2)}, and Selling Concession = ${fmtMoney(sell, 2)}. Bank A commits to its full ${split.bankA}% allocation and actually sells ${fmtInt(soldA)} shares to investors. What is Bank A’s total dollar compensation?`,
        instructorExample: {
          title: 'Midterm 2 Deck Reference — Syndicate Bank A Compensation',
          summary:
            'In Syndicate Bank A (8M shares, Lead 50% / Bank A 30% / Bank B 20%, $0.15 Mgmt / $0.50 UW / $0.90 Sell, Bank A sells 1.8M), Bank A gets $0 Mgmt + 2.4M × $0.50 ($1,200,000) + 1.8M × $0.90 ($1,620,000) = $2,820,000.',
          formulaAnchorLatex:
            '\\text{Comp}_A = \\$0_{\\text{mgmt}} + (N_{\\text{committed}, A} \\times \\text{UW Fee}) + (N_{\\text{sold}, A} \\times \\text{Selling Concession})',
        },
        logicalExplanation: {
          en: {
            intuition:
              `Each fee rewards a distinct job: the Management Fee goes exclusively to the Lead Manager ($0 for Bank A), the Underwriting Fee pays Bank A for taking risk on its committed allocation (${fmtInt(committedA)} shares), and the Selling Concession pays Bank A strictly on shares it actually sells (${fmtInt(soldA)} shares).`,
            whyFormula:
              `Use two separate share counts: multiply committed shares (${fmtInt(committedA)}) by the underwriting fee (${fmtMoney(uw, 2)}), and multiply actual sold shares (${fmtInt(soldA)}) by the selling concession (${fmtMoney(sell, 2)}).`,
            howItConnects:
              'Never give a non-lead syndicate member any portion of the management fee, and never multiply selling concession by committed shares when actual sales differ.',
          },
          ar: {
            intuition:
              `كل رسم يكافئ دوراً مختلفاً: أتعاب الإدارة تذهب حصرياً للمدير الرئيسي Lead Manager ($0 للبنك A)، وأتعاب التعهد تُدفع للبنك A مقابل تحمّله مخاطرة الحصة المتعهد بها (${fmtInt(committedA)} سهم)، أما عمولة البيع فتُدفع فقط على الأسهم التي باعها فعلياً (${fmtInt(soldA)} سهم).`,
            whyFormula:
              `نستخدم رقمين مختلفين للأسهم: نضرب الأسهم المتعهد بها (${fmtInt(committedA)}) في أتعاب التعهد (${fmtMoney(uw, 2)})، ونضرب الأسهم المباعة فعلياً (${fmtInt(soldA)}) في عمولة البيع (${fmtMoney(sell, 2)}) ثم نجمعهما.`,
            howItConnects:
              'احذر من الفخين الأشهر: لا تعطِ البنك A أي نسبة من أتعاب الإدارة، ولا تحسب عمولة البيع على الأسهم المتعهد بها بدلاً من الأسهم المباعة فعلياً.',
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Assign Management Fee ($0 for Non-Lead Bank)',
            explanation: 'Only the Lead Manager earns the Management Fee, so Bank A receives $0.',
            formulaLatex: '\\text{Management Fee}_A = \\$0',
          },
          {
            title: `Compute Underwriting Fee on ${split.bankA}% Committed Allocation`,
            explanation: `Bank A commits to ${split.bankA}% × ${fmtInt(totalShares)} = ${fmtInt(committedA)} shares.`,
            formulaLatex: `\\text{UW Fee}_A = ${fmtInt(committedA)} \\times ${fmtMoneyLatex(uw, 2)} = ${fmtMoneyLatex(uwComp, 0)}`,
          },
          {
            title: 'Compute Selling Concession on Actual Shares Sold & Sum Total',
            explanation: `Bank A actually sells ${fmtInt(soldA)} shares at ${fmtMoney(sell, 2)}/share.`,
            formulaLatex: `\\text{Selling}_A = ${fmtInt(soldA)} \\times ${fmtMoneyLatex(sell, 2)} = ${fmtMoneyLatex(sellComp, 0)} \\implies \\text{Total}_A = ${fmtMoneyLatex(uwComp, 0)} + ${fmtMoneyLatex(sellComp, 0)} = ${fmtMoneyLatex(totalComp, 0)}`,
          },
        ],
        keyTakeaway:
          'Management Fee = Lead Manager only; Underwriting Fee = Committed Shares; Selling Concession = Actual Shares Sold.',
      };
    },
  },

  // ============================================================================
  // PATTERN 6A — LEVERAGE (DTL & DFL) (Mirrors Orion Manufacturing & Vertex Dynamics)
  // Given: Units, Price, VC/unit, FC, Interest, Preferred Dividends, Tax Rate -> DTL
  //   OR:  EBIT, Bond Principal & Coupon %, Preferred Stock, Tax Rate -> DFL
  // ============================================================================
  {
    id: 'q-lev-dtl',
    topicId: 'leverage_dtl_dfl',
    corePattern: 6,
    patternLabel: 'Pattern 6A · Leverage (DTL)',
    title: 'Degree of Total Leverage (DTL) with Preferred Stock',
    difficulty: 'Core',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 313 + 127);
      const company = pick(rng, [
        'Orion Manufacturing',
        'Apex Precision',
        'Titan Industrial',
        'Vanguard Robotics',
        'Delta Fabrication',
      ]);
      const units = pick(rng, [15_000, 20_000, 25_000, 30_000]);
      const price = pick(rng, [45, 50, 60, 75]);
      const vc = pick(rng, [18, 20, 25, 30]);
      const unitCm = price - vc;
      const cm = units * unitCm;
      const fcRatio = pick(rng, [0.3, 0.35, 0.4, 0.45]);
      const fc = Math.round((cm * fcRatio) / 10_000) * 10_000;
      const ebit = cm - fc;

      const interest = pick(rng, [30_000, 40_000, 50_000, 60_000]);
      const taxPct = pick(rng, [25, 30, 35, 40]);
      const tax = taxPct / 100;
      const pd = pick(rng, [9_000, 12_000, 15_000, 18_000]);

      const pdPreTax = pd / (1 - tax);
      const dol = cm / ebit;
      const denom = ebit - interest - pdPreTax;
      const dfl = ebit / denom;
      const dtl = cm / denom;

      const d1 = cm / (ebit - interest - pd);
      const d2 = cm / (ebit - interest);
      const d3 = dol + dfl;
      const d4 = dol;

      const { options, correctLabel } = buildOptions(
        dtl,
        [
          { value: d1, note: 'Forgot to divide preferred dividends \\(PD\\) by \\((1 - T)\\)' },
          { value: d2, note: 'Omitted preferred dividends from the \\(\\text{DTL}\\) denominator' },
          { value: d3, note: 'Added \\(\\text{DOL} + \\text{DFL}\\) instead of multiplying \\(\\text{DOL} \\times \\text{DFL}\\)' },
          { value: d4, note: 'Reported \\(\\text{DOL}\\) instead of \\(\\text{DTL}\\)' },
        ],
        (v) => `${v.toFixed(2)}×`,
        rng,
        0.18
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        corePattern: this.corePattern,
        patternLabel: this.patternLabel,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `${company} sells ${fmtInt(units)} units at ${fmtMoney(price, 2)}/unit with variable costs of ${fmtMoney(vc, 2)}/unit and fixed operating costs of ${fmtMoney(fc, 0)}. The company pays ${fmtMoney(interest, 0)} in annual interest expense and ${fmtMoney(pd, 0)} in annual preferred stock dividends, and faces a ${taxPct}% corporate tax rate. What is ${company}’s Degree of Total Leverage (\\(\\text{DTL}\\))?`,
        instructorExample: {
          title: 'Midterm 2 Deck Reference — Orion Manufacturing',
          summary:
            'In Orion Manufacturing (20,000 units @ $50, VC $20, FC $200,000, Interest $40,000, PD $12,000, Tax 40%), CM = $600,000, EBIT = $400,000, \\(PD/(1-T) = \\$20{,}000\\), giving \\(\\text{DOL} = 1.50\\), \\(\\text{DFL} = 1.18\\), and \\(\\text{DTL} = 1.76\\).',
          formulaAnchorLatex:
            '\\text{DTL} = \\text{DOL} \\times \\text{DFL} = \\frac{Q(P - v)}{Q(P - v) - FC - I - \\frac{PD}{1 - T}}',
        },
        logicalExplanation: {
          en: {
            intuition:
              'Total leverage \\(\\text{DTL}\\) measures how strongly a 1% change in unit sales is amplified into a percentage change in \\(\\text{EPS}\\) by combining fixed operating costs and fixed financing claims.',
            whyFormula:
              'Preferred dividends \\(PD\\) are paid out of after-tax income, so divide \\(PD\\) by \\((1 - T)\\) to convert them into pre-tax EBIT dollars before subtracting them alongside interest \\(I\\).',
            howItConnects:
              'Compute \\(\\text{CM} = Q(P - v)\\), then \\(\\text{EBIT} = \\text{CM} - FC\\), and divide \\(\\text{CM}\\) by \\(\\text{EBIT} - I - PD/(1 - T)\\)—which identically equals \\(\\text{DOL} \\times \\text{DFL}\\).',
          },
          ar: {
            intuition:
              'تقيس الرافعة الكلية \\(\\text{DTL}\\) مدى تضخيم كل تغيّر بنسبة 1% في المبيعات إلى تغيّر في ربحية السهم \\(\\text{EPS}\\) نتيجة اجتماع التكاليف التشغيلية الثابتة مع الالتزامات التمويلية الثابتة.',
            whyFormula:
              'لأن توزيعات الأسهم الممتازة \\(PD\\) تُدفع بعد الضريبة على عكس الفائدة \\(I\\)، نقسم \\(PD\\) على \\((1 - T)\\) لتحويلها إلى قيمة ما قبل الضريبة قبل طرحها في المقام.',
            howItConnects:
              'نحسب هامش المساهمة \\(\\text{CM} = Q(P - v)\\) ثم \\(\\text{EBIT} = \\text{CM} - FC\\)، ثم نقسم \\(\\text{CM}\\) على \\(\\text{EBIT} - I - PD/(1 - T)\\) وهو يساوي تماماً \\(\\text{DOL} \\times \\text{DFL}\\).',
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Compute Contribution Margin (CM), EBIT & DOL',
            explanation: `Unit contribution margin is ${fmtMoney(price, 2)} − ${fmtMoney(vc, 2)} = ${fmtMoney(unitCm, 2)}/unit.`,
            formulaLatex: `\\text{CM} = ${fmtInt(units)}(${fmtMoneyLatex(unitCm, 2)}) = ${fmtMoneyLatex(cm, 0)}, \\quad \\text{EBIT} = ${fmtMoneyLatex(cm, 0)} - ${fmtMoneyLatex(fc, 0)} = ${fmtMoneyLatex(ebit, 0)} \\implies \\text{DOL} = ${dol.toFixed(3)}`,
          },
          {
            title: 'Convert Preferred Dividends to Pre-Tax Equivalent & Compute DFL',
            explanation: `Divide after-tax preferred dividends (${fmtMoney(pd, 0)}) by \\((1 - ${tax.toFixed(2)}) = ${(1 - tax).toFixed(2)}\\).`,
            formulaLatex: `\\frac{PD}{1 - T} = \\frac{${fmtMoneyLatex(pd, 0)}}{${(1 - tax).toFixed(2)}} = ${fmtMoneyLatex(pdPreTax, 2)} \\implies \\text{DFL} = \\frac{${fmtMoneyLatex(ebit, 0)}}{${fmtMoneyLatex(ebit, 0)} - ${fmtMoneyLatex(interest, 0)} - ${fmtMoneyLatex(pdPreTax, 2)}} = ${dfl.toFixed(4)}`,
          },
          {
            title: 'Compute Degree of Total Leverage (DTL)',
            explanation: 'Multiply \\(\\text{DOL} \\times \\text{DFL}\\) (equivalently divide CM by the DFL denominator).',
            formulaLatex: `\\text{DTL} = ${dol.toFixed(3)} \\times ${dfl.toFixed(4)} = \\frac{${fmtMoneyLatex(cm, 0)}}{${fmtMoneyLatex(denom, 2)}} = ${dtl.toFixed(4)} \\approx ${dtl.toFixed(2)}\\times`,
          },
        ],
        keyTakeaway:
          'Always gross up preferred dividends by \\((1 - T)\\) in the denominator and multiply \\(\\text{DOL} \\times \\text{DFL}\\) (never add them).',
      };
    },
  },

  {
    id: 'q-lev-dfl',
    topicId: 'leverage_dtl_dfl',
    corePattern: 6,
    patternLabel: 'Pattern 6A · Leverage (DFL)',
    title: 'Degree of Financial Leverage (DFL) from Bonds & Preferred Stock',
    difficulty: 'Core',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 337 + 139);
      const company = pick(rng, [
        'Vertex Dynamics',
        'Pinnacle Systems',
        'Sterling Aerospace',
        'Cobalt Logistics',
        'Summit Medical',
      ]);
      const ebit = pick(rng, [80_000, 100_000, 120_000, 150_000, 200_000]);
      const bondFace = pick(rng, [150_000, 200_000, 250_000, 300_000]);
      const bondRate = pick(rng, [6, 7, 8, 9]);
      const interest = bondFace * (bondRate / 100);

      const prefShares = pick(rng, [1_500, 2_000, 2_500, 3_000]);
      const prefDivPerShare = pick(rng, [3, 4, 5]);
      const pd = prefShares * prefDivPerShare;
      const taxPct = pick(rng, [25, 30, 35, 40]);
      const tax = taxPct / 100;

      const pdPreTax = pd / (1 - tax);
      const denom = ebit - interest - pdPreTax;
      const dfl = ebit / denom;

      const d1 = ebit / (ebit - interest - pd);
      const d2 = ebit / (ebit - interest);
      const d3 = ebit / (ebit - interest * (1 - tax) - pd);
      const d4 = (ebit - interest) / denom;

      const { options, correctLabel } = buildOptions(
        dfl,
        [
          { value: d1, note: 'Forgot to divide preferred dividends \\(PD\\) by \\((1 - T)\\)' },
          { value: d2, note: 'Omitted preferred stock dividends from the \\(\\text{DFL}\\) denominator' },
          { value: d3, note: 'Multiplied interest by \\((1 - T)\\) instead of dividing \\(PD\\) by \\((1 - T)\\)' },
          { value: d4, note: 'Used \\(\\text{EBT}\\) instead of \\(\\text{EBIT}\\) in the numerator' },
        ],
        (v) => `${v.toFixed(2)}×`,
        rng,
        0.14
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        corePattern: this.corePattern,
        patternLabel: this.patternLabel,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `${company} generates operating income (\\(\\text{EBIT}\\)) of ${fmtMoney(ebit, 0)}. Its capital structure includes ${fmtMoney(bondFace, 0)} of corporate bonds carrying a ${bondRate.toFixed(1)}% annual coupon rate and ${fmtInt(prefShares)} shares of preferred stock paying a ${fmtMoney(prefDivPerShare, 2)} annual dividend per share. The corporate tax rate is \\(T\\) = ${taxPct}%. What is ${company}’s Degree of Financial Leverage (\\(\\text{DFL}\\))?`,
        instructorExample: {
          title: 'Midterm 2 Deck Reference — Vertex Dynamics',
          summary:
            'In Vertex Dynamics (EBIT $80,000, $150,000 bonds @ 8% → $12,000 \\(I\\), 2,000 pref sh @ $4 → $8,000 \\(PD\\), Tax 30%), \\(PD/(1-T) = \\$11{,}428.57\\), giving \\(\\text{DFL} = \\$80{,}000 / \\$56{,}571.43 = 1.41\\).',
          formulaAnchorLatex:
            '\\text{DFL} = \\frac{\\text{EBIT}}{\\text{EBIT} - I - \\frac{PD}{1 - T}}',
        },
        logicalExplanation: {
          en: {
            intuition:
              '\\(\\text{DFL}\\) measures how strongly fixed financing obligations (bond interest and preferred stock dividends) magnify percentage changes in \\(\\text{EBIT}\\) into percentage changes in common \\(\\text{EPS}\\).',
            whyFormula:
              'First translate bond principal into annual interest (\\(I = \\text{Principal} \\times \\text{Coupon Rate}\\)) and preferred shares into total dividends (\\(PD\\)). Because interest is pre-tax while preferred dividends are paid after tax, divide \\(PD\\) by \\((1 - T)\\).',
            howItConnects:
              `A \\(\\text{DFL}\\) of ${dfl.toFixed(2)}× means every 1% change in \\(\\text{EBIT}\\) produces a ${dfl.toFixed(2)}% change in \\(\\text{EPS}\\) in the same direction.`,
          },
          ar: {
            intuition:
              'تقيس الرافعة المالية \\(\\text{DFL}\\) مدى تضخيم الالتزامات التمويلية الثابتة (فوائد السندات وتوزيعات الأسهم الممتازة) لتقلبات \\(\\text{EBIT}\\) عند انتقالها إلى ربحية السهم العادي \\(\\text{EPS}\\).',
            whyFormula:
              'نحسب أولاً الفائدة السنوية (قيمة السندات × معدل الكوبون) وتوزيعات الأسهم الممتازة الإجمالية \\(PD\\). وبما أن الفائدة قبل الضريبة بينما التوزيعات الممتازة بعد الضريبة، نقسم \\(PD\\) على \\((1 - T)\\).',
            howItConnects:
              `قيمة \\(\\text{DFL} = ${dfl.toFixed(2)}\\times\\) تعني أن كل تغيّر بنسبة 1% في \\(\\text{EBIT}\\) يؤدي إلى تغيّر بنسبة ${dfl.toFixed(2)}% في \\(\\text{EPS}\\) في نفس الاتجاه.`,
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Compute Annual Interest (I) & Preferred Dividends (PD)',
            explanation: 'Use annual bond interest (not bond principal) and total preferred dividends.',
            formulaLatex: `I = ${fmtMoneyLatex(bondFace, 0)} \\times ${bondRate.toFixed(1)}\\% = ${fmtMoneyLatex(interest, 0)}, \\qquad PD = ${fmtInt(prefShares)} \\times ${fmtMoneyLatex(prefDivPerShare, 2)} = ${fmtMoneyLatex(pd, 0)}`,
          },
          {
            title: 'Gross Up Preferred Dividends to Pre-Tax Dollars',
            explanation: `Divide ${fmtMoney(pd, 0)} by \\((1 - ${tax.toFixed(2)}) = ${(1 - tax).toFixed(2)}\\).`,
            formulaLatex: `\\frac{PD}{1 - T} = \\frac{${fmtMoneyLatex(pd, 0)}}{${(1 - tax).toFixed(2)}} = ${fmtMoneyLatex(pdPreTax, 2)}`,
          },
          {
            title: 'Compute Degree of Financial Leverage (DFL)',
            explanation: 'Divide EBIT by pre-tax earnings available to common shareholders.',
            formulaLatex: `\\text{DFL} = \\frac{${fmtMoneyLatex(ebit, 0)}}{${fmtMoneyLatex(ebit, 0)} - ${fmtMoneyLatex(interest, 0)} - ${fmtMoneyLatex(pdPreTax, 2)}} = \\frac{${fmtMoneyLatex(ebit, 0)}}{${fmtMoneyLatex(denom, 2)}} = ${dfl.toFixed(4)} \\approx ${dfl.toFixed(2)}\\times`,
          },
        ],
        keyTakeaway:
          'Never plug bond principal into \\(\\text{DFL}\\)—always compute annual interest \\(I\\) and divide preferred dividends \\(PD\\) by \\((1 - T)\\).',
      };
    },
  },

  // ============================================================================
  // PATTERN 6B — LEASE VS. PURCHASE (NAL) (Mirrors MedTech Solutions)
  // Given: Asset Cost, Life (straight-line to zero), Annual Lease Payment,
  //        Tax Rate, Pre-tax Cost of Debt, Salvage Value
  // Ask: NAL and Buy vs. Lease decision
  // ============================================================================
  {
    id: 'q-nal-salvage',
    topicId: 'lease_vs_purchase',
    corePattern: 6,
    patternLabel: 'Pattern 6B · Lease vs. Purchase (NAL)',
    title: 'Lease vs. Purchase — NAL with Salvage Value & Decision',
    difficulty: 'Exam Challenge',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 359 + 149);
      const company = pick(rng, [
        'MedTech Solutions',
        'BioScan Diagnostics',
        'Precision Imaging',
        'Vanguard Clinic Systems',
        'NovaLab Robotics',
      ]);
      const cost = pick(rng, [100_000, 120_000, 150_000, 200_000, 250_000]);
      const years = pick(rng, [4, 5]);
      const rD = pick(rng, [6, 8, 10]);
      const taxPct = pick(rng, [25, 30, 35, 40]);
      const tax = taxPct / 100;
      const rAT = (rD / 100) * (1 - tax);

      const dep = cost / years;
      const dts = dep * tax;
      const salvagePct = pick(rng, [0.08, 0.1, 0.12]);
      const salvage = Math.round((cost * salvagePct) / 1000) * 1000;
      const salvageAT = salvage * (1 - tax);

      const af = (1 - Math.pow(1 + rAT, -years)) / rAT;
      const pvSalvage = salvageAT / Math.pow(1 + rAT, years);

      // Calibrate lease payment cleanly above or below break-even so ~half Lease and ~half Buy
      const breakEvenL = ((cost - pvSalvage) / af - dts) / (1 - tax);
      const offsetFactor = pick(rng, [0.91, 0.94, 1.05, 1.08]);
      let leasePay = Math.round((breakEvenL * offsetFactor) / 500) * 500;

      const calcNal = (l: number) => cost - (l * (1 - tax) + dts) * af - pvSalvage;
      if (Math.abs(calcNal(leasePay)) < 600) {
        leasePay += offsetFactor < 1 ? -1000 : 1000;
      }

      const leaseAT = leasePay * (1 - tax);
      const annualOutflow = leaseAT + dts;
      const pvAnnual = annualOutflow * af;
      const nal = cost - pvAnnual - pvSalvage;

      const afPreTax = (1 - Math.pow(1 + rD / 100, -years)) / (rD / 100);
      const d1 = cost - pvAnnual; // Omitted salvage value completely
      const d2 = cost - annualOutflow * afPreTax - salvageAT / Math.pow(1 + rD / 100, years); // Pre-tax discount rate
      const d3 = cost - pvAnnual - salvage / Math.pow(1 + rAT, years); // Forgot to tax salvage value
      const d4 = cost - leaseAT * af - pvSalvage; // Omitted lost depreciation tax shield

      const { options, correctLabel } = buildOptions(
        nal,
        [
          { value: d1, note: 'Omitted lost after-tax salvage value at Year ' + years },
          { value: d2, note: 'Discounted at pre-tax \\(r_D\\) instead of after-tax \\(r_D(1 - T)\\)' },
          { value: d3, note: 'Forgot to tax salvage value by \\((1 - T)\\) even though ending book value is $0' },
          { value: d4, note: 'Omitted lost annual depreciation tax shields \\(D \\cdot T\\)' },
        ],
        (v) => `${fmtMoney(v, 0)} (${v >= 0 ? 'Lease' : 'Buy'})`,
        rng,
        2_500
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        corePattern: this.corePattern,
        patternLabel: this.patternLabel,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `${company} needs equipment costing \\(I_0\\) = ${fmtMoney(cost, 0)} that will be depreciated straight-line to zero over ${years} years (${fmtMoney(dep, 0)}/year). At the end of Year ${years}, the equipment has an expected market salvage value of ${fmtMoney(salvage, 0)}. Alternatively, ${company} can sign a ${years}-year lease requiring end-of-year pre-tax payments of \\(L\\) = ${fmtMoney(leasePay, 0)}/year. The corporate tax rate is \\(T\\) = ${taxPct}% and the pre-tax cost of secured debt is \\(r_D\\) = ${rD.toFixed(1)}%. What is the Net Advantage to Leasing (\\(\\text{NAL}\\)) and optimal decision?`,
        instructorExample: {
          title: 'Midterm 2 Deck Reference — MedTech Solutions (NAL with Salvage)',
          summary:
            'In MedTech Solutions ($100,000 scanner, 5-yr SL to $0, $24,000 lease, 30% tax, 8% \\(r_D\\), $8,000 salvage), \\(r_{\\text{AT}} = 5.60\\%\\), PV annual outflows = $97,096.07, PV after-tax salvage = $4,264.50, giving \\(\\text{NAL} = -\\$1{,}360.58 < 0 \\implies \\text{Buy}\\).',
          formulaAnchorLatex:
            '\\text{NAL} = I_0 - \\big[L(1 - T) + D \\cdot T\\big] \\cdot \\text{AF}_{n, r_D(1-T)} - \\frac{S_n(1 - T)}{(1 + r_D(1-T))^n}',
        },
        logicalExplanation: {
          en: {
            intuition:
              `Leasing saves the purchase price \\(I_0\\) today, but commits the firm to three outflows relative to buying: (1) after-tax lease payments \\(L(1 - T)\\), (2) lost annual depreciation tax shields \\(D \\cdot T\\), and (3) the lost after-tax salvage proceeds \\(S_n(1 - T)\\) at the end of Year ${years}.`,
            whyFormula:
              `Because the asset is depreciated straight-line to $0 book value, the entire Year-${years} salvage value is taxable, leaving \\(S_n(1 - T)\\) = ${fmtMoney(salvageAT, 0)} after tax. Discount ALL incremental lease flows at the after-tax cost of debt \\(r_{\\text{AT}} = r_D(1 - T) = ${(rAT * 100).toFixed(2)}\\%\\).`,
            howItConnects:
              'Decision Rule: If \\(\\text{NAL} > 0\\), leasing beats buying (Lease); if \\(\\text{NAL} < 0\\), borrowing and purchasing creates more value (Buy).',
          },
          ar: {
            intuition:
              `الاستئجار يوفّر عليك ثمن الشراء \\(I_0\\) اليوم، لكنه يحمّلك ثلاثة بنود مقارنة بالشراء: (1) الإيجار السنوي بعد الضريبة \\(L(1 - T)\\)، و(2) الوفر الضريبي المفقود للإهلاك \\(D \\cdot T\\)، و(3) قيمة الخردة المفقودة بعد الضريبة \\(S_n(1 - T)\\) في نهاية السنة ${years}.`,
            whyFormula:
              `بما أن الأصل يُستهلك بالكامل حتى قيمة دفترية صفر، يخضع كامل مبلغ الخردة للضريبة فيتبقى \\(S_n(1 - T)\\) = ${fmtMoney(salvageAT, 0)}. ونخصم جميع التدفقات بمعدل الدين بعد الضريبة \\(r_{\\text{AT}} = r_D(1 - T) = ${(rAT * 100).toFixed(2)}\\%\\).`,
            howItConnects:
              'قاعدة القرار: إذا كانت \\(\\text{NAL} > 0\\) فالقرار هو الاستئجار (Lease)، وإذا كانت \\(\\text{NAL} < 0\\) فالقرار هو الشراء (Buy).',
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Compute After-Tax Cost of Debt & Annuity Factor',
            explanation: 'Discount all lease cash flows at \\(r_{\\text{AT}} = r_D(1 - T)\\).',
            formulaLatex: `r_{\\text{AT}} = ${rD.toFixed(1)}\\%(1 - ${tax.toFixed(2)}) = ${(rAT * 100).toFixed(2)}\\%, \\qquad \\text{AF}_{${years},${(rAT * 100).toFixed(2)}\\%} = ${af.toFixed(5)}`,
          },
          {
            title: 'Compute Annual Incremental Lease Outflows',
            explanation: 'Add after-tax lease payment and lost annual depreciation tax shield.',
            formulaLatex: `L(1-T) = ${fmtMoneyLatex(leaseAT, 0)}, \\quad D\\cdot T = ${fmtMoneyLatex(dep, 0)}(${tax.toFixed(2)}) = ${fmtMoneyLatex(dts, 0)} \\implies \\text{Annual Outflow} = ${fmtMoneyLatex(annualOutflow, 0)}/\\text{yr}`,
          },
          {
            title: `Discount Annual Outflows & Lost After-Tax Year-${years} Salvage`,
            explanation: `Since ending book value is $0, after-tax salvage is ${fmtMoney(salvage, 0)} × (1 − ${tax.toFixed(2)}) = ${fmtMoney(salvageAT, 0)}.`,
            formulaLatex: `\\text{PV}_{\\text{annual}} = ${fmtMoneyLatex(pvAnnual, 2)}, \\qquad \\text{PV}_{\\text{salvage}} = \\frac{${fmtMoneyLatex(salvageAT, 0)}}{(1 + ${rAT.toFixed(4)})^{${years}}} = ${fmtMoneyLatex(pvSalvage, 2)}`,
          },
          {
            title: 'Compute NAL & Final Buy vs. Lease Decision',
            explanation: 'Subtract both present value outflows from saved purchase cost \\(I_0\\).',
            formulaLatex: `\\text{NAL} = ${fmtMoneyLatex(cost, 0)} - ${fmtMoneyLatex(pvAnnual, 2)} - ${fmtMoneyLatex(pvSalvage, 2)} = ${fmtMoneyLatex(nal, 2)} \\implies \\textbf{${nal >= 0 ? 'LEASE' : 'BUY'}}`,
          },
        ],
        keyTakeaway: `Decision Rule: \\(\\text{NAL} > 0\\) → Lease; \\(\\text{NAL} < 0\\) → Buy. Always discount at \\(r_D(1 - T)\\) = ${(rAT * 100).toFixed(2)}% and include taxed salvage \\(S_n(1 - T)\\).`,
      };
    },
  },

  // ============================================================================
  // FULL CURRICULUM ADDITIONAL CHAPTER TEMPLATES (Chapters 13 & 19)
  // ============================================================================
  {
    id: 'q-wacc-calc',
    topicId: 'wacc_cost_of_capital',
    title: 'Enterprise Market-Value WACC',
    difficulty: 'Core',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 401 + 173);
      const wE = pick(rng, [0.55, 0.6, 0.65, 0.7, 0.75]);
      const wD = Number((1 - wE).toFixed(2));
      const rf = pick(rng, [3.0, 3.5, 4.0, 4.5]);
      const beta = pick(rng, [0.9, 1.1, 1.2, 1.35, 1.5]);
      const mrp = pick(rng, [5.5, 6.0, 6.5, 7.0]);
      const rD = pick(rng, [5.5, 6.0, 6.5, 7.0, 7.5]);
      const taxPct = pick(rng, [21, 25, 30]);

      const rE = rf + beta * mrp;
      const wacc = wE * rE + wD * rD * (1 - taxPct / 100);

      const d1 = wE * rE + wD * rD;
      const d2 = wE * (rf + beta * (mrp - rf)) + wD * rD * (1 - taxPct / 100);
      const d3 = wD * rE + wE * rD * (1 - taxPct / 100);
      const d4 = (rE + rD * (1 - taxPct / 100)) / 2;

      const { options, correctLabel } = buildOptions(
        wacc,
        [
          { value: d1, note: 'Omitted debt interest tax shield \\((1 - T)\\)' },
          { value: d2, note: 'Subtracted \\(R_f\\) from an already-stated Market Risk Premium' },
          { value: d3, note: 'Swapped debt and equity weights' },
          { value: d4, note: 'Used unweighted average of capital costs' },
        ],
        (v) => fmtPct(v, 2),
        rng,
        0.45
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `A firm’s market-value capital structure is ${(wE * 100).toFixed(0)}% equity and ${(wD * 100).toFixed(0)}% debt. The risk-free rate is ${rf.toFixed(1)}%, the market risk premium is ${mrp.toFixed(1)}%, equity beta is \\(\\beta_E = ${beta.toFixed(2)}\\), pre-tax debt yield is ${rD.toFixed(1)}%, and the corporate tax rate is ${taxPct}%. What is the firm’s \\(\\text{WACC}\\)?`,
        instructorExample: {
          title: 'Chapter 13 Reference — Market-Value WACC',
          summary:
            'Compute \\(R_E\\) with CAPM first, multiply pre-tax debt yield by \\((1 - T)\\), then weight both by their market-value proportions.',
          formulaAnchorLatex: '\\text{WACC} = \\frac{E}{V}R_E + \\frac{D}{V}R_D(1 - T)',
        },
        logicalExplanation: {
          en: {
            intuition:
              '\\(\\text{WACC}\\) is the firm’s blended after-tax cost per dollar of financing, weighting what shareholders require and what bondholders require according to their market-value shares.',
            whyFormula:
              'Debt cost is multiplied by \\((1 - T)\\) because interest is tax-deductible, while equity cost \\(R_E\\) receives no tax adjustment because dividends are paid after tax.',
            howItConnects:
              'In CAPM, read carefully: when "Market Risk Premium" is given directly, it already equals \\((E[R_M] - R_f)\\), so never subtract \\(R_f\\) a second time.',
          },
          ar: {
            intuition:
              'متوسط تكلفة رأس المال (\\(\\text{WACC}\\)) هو المتوسط المرجّح لتكلفة كل دولار تمويل تستخدمه الشركة من المساهمين والمقرضين.',
            whyFormula:
              'نضرب تكلفة الدين في \\((1 - T)\\) لأن فوائد القروض معفاة ضريبياً، بينما نترك \\(R_E\\) كما هي لأن توزيعات الأسهم لا توفر ضرائب.',
            howItConnects:
              'انتبه في CAPM: إذا أعطاك السؤال "Market Risk Premium" مباشرة فهذا هو القوس \\((E[R_M] - R_f)\\) جاهزاً فلا تطرح \\(R_f\\) مرة ثانية.',
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Compute CAPM Cost of Equity',
            explanation: 'Apply \\(R_E = R_f + \\beta_E \\cdot \\text{MRP}\\).',
            formulaLatex: `R_E = ${rf.toFixed(1)}\\% + ${beta.toFixed(2)}(${mrp.toFixed(1)}\\%) = ${rE.toFixed(2)}\\%`,
          },
          {
            title: 'Combine After-Tax Capital Costs',
            explanation: 'Weight equity and after-tax debt by market-value proportions.',
            formulaLatex: `\\text{WACC} = ${wE.toFixed(2)}(${rE.toFixed(2)}\\%) + ${wD.toFixed(2)}(${rD.toFixed(1)}\\%)(1 - ${(taxPct / 100).toFixed(2)}) = ${wacc.toFixed(2)}\\%`,
          },
        ],
        keyTakeaway:
          'Always apply \\((1 - T)\\) to pre-tax debt cost and never subtract \\(R_f\\) twice when Market Risk Premium is given.',
      };
    },
  },

  {
    id: 'q-payout-repurchase',
    topicId: 'dividend_payout',
    title: 'Share Repurchase Post-Buyback EPS',
    difficulty: 'Core',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 431 + 191);
      const netIncomeM = pick(rng, [12, 15, 18, 24, 30]);
      const sharesM = pick(rng, [5, 6, 8, 10]);
      const price = pick(rng, [40, 50, 60, 75]);
      const buybackM = pick(rng, [20, 30, 36, 45, 60]);

      const sharesRep = buybackM / price;
      const remainingShares = sharesM - sharesRep;
      const oldEps = netIncomeM / sharesM;
      const newEps = netIncomeM / remainingShares;

      const d1 = oldEps;
      const d2 = netIncomeM / (sharesM + sharesRep);
      const d3 = (netIncomeM - buybackM * 0.05) / remainingShares;
      const d4 = oldEps * (1 + (buybackM / (sharesM * price)) * 0.5);

      const { options, correctLabel } = buildOptions(
        newEps,
        [
          { value: d1, note: 'Assumed \\(\\text{EPS}\\) stays unchanged after buyback' },
          { value: d2, note: 'Added repurchased shares instead of subtracting them' },
          { value: d3, note: 'Deducted arbitrary financing cost on zero-yield excess cash' },
          { value: d4, note: 'Approximated accretion inaccurately' },
        ],
        (v) => fmtMoney(v, 2),
        rng,
        0.18
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `A firm generates $${netIncomeM} million in annual net income with ${sharesM} million shares trading at ${fmtMoney(price, 2)}. If it deploys $${buybackM} million of excess cash (currently earning zero return) to repurchase shares at the market price, what is the firm’s post-repurchase \\(\\text{EPS}_{\\text{new}}\\)?`,
        instructorExample: {
          title: 'Chapter 19 Reference — Share Buyback Mechanics',
          summary:
            'Divide cash spent by market price to compute retired shares \\(N_{\\text{rep}}\\), subtract from existing shares, and divide unchanged net income by remaining shares.',
          formulaAnchorLatex:
            'N_{\\text{rep}} = \\frac{\\text{Cash}}{P_0}, \\qquad \\text{EPS}_{\\text{new}} = \\frac{\\text{Net Income}}{N_{\\text{old}} - N_{\\text{rep}}}',
        },
        logicalExplanation: {
          en: {
            intuition:
              'When a firm buys back and retires shares using idle cash, net income in the numerator stays unchanged while the share count in the denominator shrinks—immediately boosting \\(\\text{EPS}\\).',
            whyFormula:
              'First divide cash spent by the current share price to find retired shares \\(N_{\\text{rep}}\\), subtract them from \\(N_{\\text{old}}\\), and re-divide net income by the smaller share count.',
            howItConnects:
              'Remember the MM payout insight: this \\(\\text{EPS}\\) jump is purely mechanical—in perfect capital markets, the stock price remains unchanged because the firm’s cash balance fell by the same value.',
          },
          ar: {
            intuition:
              'عندما تشتري الشركة جزءاً من أسهمها وتلغيه، يتقلص عدد الأسهم المتداولة في المقام بينما يبقى صافي الربح في البسط ثابتاً، فترتفع ربحية السهم فوراً.',
            whyFormula:
              'نحسب عدد الأسهم المشتراة بقسمة مبلغ الشراء على سعر السهم، ثم نطرحه من إجمالي الأسهم السابقة ونعيد قسمة صافي الربح.',
            howItConnects:
              'تذكّر القاعدة النظرية: ارتفاع \\(\\text{EPS}\\) هنا ميكانيكي فقط، لأن سعر السهم في السوق المثالي لا يتغير نظراً لخروج نفس القيمة من النقدية.',
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Compute Retired Shares',
            explanation: 'Divide buyback cash by current market share price.',
            formulaLatex: `N_{\\text{rep}} = \\frac{\\$${buybackM}\\text{M}}{${fmtMoneyLatex(price, 2)}} = ${sharesRep.toFixed(3)}\\text{M shares}`,
          },
          {
            title: 'Divide Net Income by Remaining Shares',
            explanation: 'Remaining share count equals existing shares minus retired shares.',
            formulaLatex: `\\text{EPS}_{\\text{new}} = \\frac{\\$${netIncomeM}\\text{M}}{${sharesM}\\text{M} - ${sharesRep.toFixed(3)}\\text{M}} = ${fmtMoneyLatex(newEps, 2)}`,
          },
        ],
        keyTakeaway:
          'Using idle cash to repurchase shares mechanically raises \\(\\text{EPS}\\) by shrinking the denominator without creating operating value.',
      };
    },
  },
];
