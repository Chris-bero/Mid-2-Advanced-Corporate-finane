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

export const EXAM_QUESTION_TEMPLATES: ExamQuestionTemplate[] = [
  // 1A: Rights Offerings — Ex-Rights Price
  {
    id: 'q-rights-exprice',
    topicId: 'rights_offerings',
    title: 'Ex-Rights Share Price Valuation',
    difficulty: 'Core',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 97 + 11);
      const nOldMillions = pick(rng, [2, 3, 4, 5, 6]);
      const N = pick(rng, [3, 4, 5, 6]);
      const M = pick(rng, [36, 42, 48, 54, 60, 72]);
      const discount = pick(rng, [6, 8, 10, 12]);
      const S = M - discount;
      const nOld = nOldMillions * 1_000_000;
      const nNew = nOld / N;
      const funds = nNew * S;

      const pEx = (N * M + S) / (N + 1);
      const R = M - pEx;

      const d1 = (N * M + S) / N;
      const d2 = M - (M - S) / N;
      const d3 = (M + S) / 2;
      const d4 = pEx - R;

      const { options, correctLabel } = buildOptions(
        pEx,
        [
          { value: d2, note: 'Used \\(R = (M - S)/N\\) instead of \\((M - S)/(N + 1)\\)' },
          { value: d3, note: 'Took unweighted average \\((M + S)/2\\)' },
          { value: d4, note: 'Subtracted the right value \\(R\\) twice' },
          { value: d1 > M ? M - R * 0.65 : d1, note: 'Denominator mismatch in weighted average' },
        ],
        (v) => fmtMoney(v, 2),
        rng,
        0.55
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `A corporation has ${nOld.toLocaleString('en-US')} shares outstanding trading rights-on at \\(M\\) = ${fmtMoney(M, 2)}. To raise ${fmtMoney(funds, 0)} in new equity, it announces a rights offering at a subscription price of \\(S\\) = ${fmtMoney(S, 2)}. What is the theoretical ex-rights share price \\(P_{\\text{ex}}\\)?`,
        instructorExample: {
          title: 'Revision Reference — Weighted Average Ex-Rights Pricing',
          summary:
            'In Problem 1A ($48.00 stock raising $20,000,000 at \\(S\\) = $40.00 across 2,000,000 old shares), \\(N = 4\\) rights are needed per new share, yielding \\(P_{\\text{ex}}\\) = $46.40 and \\(R\\) = $1.60.',
          formulaAnchorLatex: 'P_{\\text{ex}} = \\frac{N \\cdot M + S}{N + 1}, \\qquad M - P_{\\text{ex}} = R',
        },
        logicalExplanation: {
          en: {
            intuition:
              'Issuing new shares at a discounted subscription price \\(S < M\\) blends lower-priced new equity with higher-priced existing shares, so the post-offering share price naturally settles at their weighted average.',
            whyFormula:
              'Every \\(N\\) existing shares worth \\(M\\) are paired with 1 new share worth \\(S\\), creating \\((N + 1)\\) total shares that divide the combined value.',
            howItConnects:
              'First divide target funds by \\(S\\) to find new shares, then compute \\(N = N_{\\text{old}} / N_{\\text{new}}\\), and finally plug \\(N\\), \\(M\\), and \\(S\\) into the weighted-average ex-rights formula.',
          },
          ar: {
            intuition:
              'بعد إصدار أسهم جديدة بسعر اكتتاب مخفض \\(S\\) أقل من سعر السوق \\(M\\)، ينخفض السعر النظري للسهم تلقائياً إلى متوسط مرجّح يجمع بين قيمة الأسهم القديمة وقيمة السهم الجديد.',
            whyFormula:
              'لأن كل \\(N\\) أسهم قديمة بسعر \\(M\\) يقابلها سهم جديد واحد بسعر \\(S\\)، يصبح المقام دائماً \\(N + 1\\) وهو إجمالي الأسهم بعد الاكتتاب.',
            howItConnects:
              'احسب أولاً عدد الأسهم الجديدة بقسمة التمويل المطلوب على \\(S\\)، ثم أوجد \\(N = N_{\\text{old}} / N_{\\text{new}}\\)، ثم طبّق معادلة المتوسط المرجّح للوصول إلى \\(P_{\\text{ex}}\\).',
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Determine New Shares & Rights Ratio',
            explanation:
              'Divide target funds by subscription price \\(S\\) to find new shares, then divide old shares by new shares to get \\(N\\).',
            formulaLatex: `N_{\\text{new}} = \\frac{${fmtMoneyLatex(funds, 0)}}{${fmtMoneyLatex(S, 2)}} = ${nNew.toLocaleString('en-US', { maximumFractionDigits: 0 })}, \\qquad N = \\frac{${nOld.toLocaleString('en-US')}}{${nNew.toLocaleString('en-US', { maximumFractionDigits: 0 })}} = ${N}`,
          },
          {
            title: 'Compute Theoretical Ex-Rights Share Price',
            explanation:
              'Weight \\(N\\) existing shares at \\(M\\) and 1 new share at \\(S\\) across \\((N + 1)\\) total shares.',
            formulaLatex: `P_{\\text{ex}} = \\frac{N \\cdot M + S}{N + 1} = \\frac{${N}(${fmtMoneyLatex(M, 2)}) + ${fmtMoneyLatex(S, 2)}}{${N} + 1} = ${fmtMoneyLatex(pEx, 2)}`,
          },
          {
            title: 'Verify Parity Check',
            explanation: 'Confirm \\(M - P_{\\text{ex}} = R = (M - S)/(N + 1)\\).',
            formulaLatex: `R = ${fmtMoneyLatex(M, 2)} - ${fmtMoneyLatex(pEx, 2)} = ${fmtMoneyLatex(R, 2)} = \\frac{${fmtMoneyLatex(M, 2)} - ${fmtMoneyLatex(S, 2)}}{${N + 1}} \\quad \\checkmark`,
          },
        ],
        keyTakeaway: `Always divide by \\((N + 1) = ${N + 1}\\) when starting from the cum-rights price \\(M\\).`,
      };
    },
  },

  // 1B: Rights Offerings — Value of One Right
  {
    id: 'q-rights-value',
    topicId: 'rights_offerings',
    title: 'Theoretical Value of One Right',
    difficulty: 'Intermediate',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 131 + 23);
      const M = pick(rng, [34, 45, 52, 64, 78, 85]);
      const spread = pick(rng, [7, 9, 12, 14, 15, 18]);
      const S = M - spread;
      const N = pick(rng, [3, 4, 5, 6, 7]);

      const R = (M - S) / (N + 1);
      const pEx = M - R;

      const d1 = (M - S) / N;
      const d2 = (M - S) / (N - 1);
      const d3 = (M - S) / (N + 2);
      const d4 = (pEx - S) / (N + 1);

      const { options, correctLabel } = buildOptions(
        R,
        [
          { value: d1, note: 'Divided \\((M - S)\\) by \\(N\\) instead of \\((N + 1)\\)' },
          { value: d4, note: 'Used \\((P_{\\text{ex}} - S)/(N + 1)\\) instead of \\((P_{\\text{ex}} - S)/N\\)' },
          { value: d3, note: 'Divided by \\((N + 2)\\)' },
          { value: d2, note: 'Divided by \\((N - 1)\\)' },
        ],
        (v) => fmtMoney(v, 2),
        rng,
        0.35
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `Shares of Vertex Materials currently trade rights-on at \\(M\\) = ${fmtMoney(M, 2)}. Shareholders are offered 1 new share at a subscription price of \\(S\\) = ${fmtMoney(S, 2)} for every \\(N = ${N}\\) rights held. Ignoring taxes and transaction costs, what is the theoretical value of one right \\(R\\)?`,
        instructorExample: {
          title: 'Revision Reference — Cum-Rights vs. Ex-Rights Formula',
          summary:
            'In Problem 1B (\\(M\\) = $62.00, \\(S\\) = $50.00, \\(N = 5\\)), dividing the $12.00 discount by \\(N + 1 = 6\\) gives \\(R\\) = $2.00 directly, matching \\((P_{\\text{ex}} - S)/N = (\\$60 - \\$50)/5\\) = $2.00.',
          formulaAnchorLatex: 'R = \\frac{M - S}{N + 1} = \\frac{P_{\\text{ex}} - S}{N}',
        },
        logicalExplanation: {
          en: {
            intuition:
              'A single right is a coupon capturing a slice of the discount available on a new share. Because the stock is still trading cum-rights at \\(M\\), the market price itself still carries one attached right.',
            whyFormula:
              'Starting from the cum-rights price \\(M\\) requires dividing \\((M - S)\\) by \\((N + 1)\\) to account for the right embedded inside \\(M\\); once the stock goes ex-rights at \\(P_{\\text{ex}}\\), you divide by \\(N\\).',
            howItConnects:
              'By no-arbitrage parity, the value of one right \\(R\\) must equal the exact drop in the stock price on the ex-rights date (\\(M - P_{\\text{ex}} = R\\)).',
          },
          ar: {
            intuition:
              'الحق الواحد هو تذكرة تمنحك جزءاً من الخصم المتاح لشراء السهم الجديد. وبما أن السهم لا يزال يتداول شاملاً للحق (Cum-Rights)، فإن السعر \\(M\\) يحتوي في داخله على قيمة هذا الحق.',
            whyFormula:
              'عندما نبدأ بسعر السوق الشامل للحق \\(M\\) نقسم الخصم \\((M - S)\\) على \\((N + 1)\\) لأن السهم المشتَرى يحمل حقاً إضافياً، أما لو أُعطي السعر بدون حق \\(P_{\\text{ex}}\\) فنقسم على \\(N\\) فقط.',
            howItConnects:
              'قيمة الحق \\(R\\) تساوي دائماً مقدار الهبوط المتوقع في سعر السهم عند انفصال الحق (\\(M - P_{\\text{ex}} = R\\))، مما يمنع أي فرص أرباح عديمة المخاطر.',
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Apply Cum-Rights Valuation Formula',
            explanation:
              'Because the stock is trading rights-on at \\(M\\), divide \\((M - S)\\) by \\((N + 1)\\).',
            formulaLatex: `R = \\frac{M - S}{N + 1} = \\frac{${fmtMoneyLatex(M, 2)} - ${fmtMoneyLatex(S, 2)}}{${N} + 1} = \\frac{${fmtMoneyLatex(spread, 2)}}{${N + 1}} = ${fmtMoneyLatex(R, 2)}`,
          },
          {
            title: 'Cross-Check Using Ex-Rights Formula',
            explanation: `Ex-rights price is \\(P_{\\text{ex}}\\) = ${fmtMoney(M, 2)} - ${fmtMoney(R, 2)} = ${fmtMoney(pEx, 2)}.`,
            formulaLatex: `R = \\frac{P_{\\text{ex}} - S}{N} = \\frac{${fmtMoneyLatex(pEx, 2)} - ${fmtMoneyLatex(S, 2)}}{${N}} = ${fmtMoneyLatex(R, 2)} \\quad \\checkmark`,
          },
        ],
        keyTakeaway:
          'Use denominator \\((N + 1)\\) with cum-rights price \\(M\\), and denominator \\(N\\) with ex-rights price \\(P_{\\text{ex}}\\).',
      };
    },
  },

  // 2A: IPO Underpricing — Total Direct & Indirect Cost %
  {
    id: 'q-ipo-totalcost',
    topicId: 'ipo_underpricing',
    title: 'Total Direct & Indirect IPO Issuance Cost',
    difficulty: 'Core',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 157 + 31);
      const sharesM = pick(rng, [4, 5, 6, 8, 10]);
      const p0 = pick(rng, [18, 20, 22, 25, 28, 30]);
      const popPct = pick(rng, [15, 20, 25, 30, 35]);
      const p1 = Number((p0 * (1 + popPct / 100)).toFixed(2));
      const spreadPct = pick(rng, [6, 6.5, 7, 7.5]);
      const adminM = pick(rng, [0.8, 1.0, 1.2, 1.5, 1.8]);

      const grossProceeds = sharesM * p0;
      const spreadCost = grossProceeds * (spreadPct / 100);
      const mlot = sharesM * (p1 - p0);
      const totalCost = spreadCost + adminM + mlot;
      const totalCostPct = (totalCost / grossProceeds) * 100;

      const d1 = ((spreadCost + adminM) / grossProceeds) * 100;
      const d2 = ((spreadCost + mlot) / grossProceeds) * 100;
      const d3 = (totalCost / (sharesM * p1)) * 100;
      const d4 = popPct + spreadPct - 1.5;

      const { options, correctLabel } = buildOptions(
        totalCostPct,
        [
          { value: d2, note: 'Omitted fixed administrative and legal fees' },
          { value: d3, note: 'Divided total cost by Day-1 closing value instead of gross proceeds \\(P_0 \\times N_{\\text{shares}}\\)' },
          { value: d1, note: 'Omitted Money Left on the Table (\\(\\text{MLOT}\\))' },
          { value: d4, note: 'Incorrect percentage aggregation' },
        ],
        (v) => fmtPct(v, 2),
        rng,
        1.4
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `A fintech firm issues ${sharesM} million shares in its IPO at an offer price of \\(P_0\\) = ${fmtMoney(p0, 2)} with a ${spreadPct}% gross underwriting spread and $${adminM.toFixed(1)} million in direct legal and filing costs. The stock closes its first trading day at \\(P_1\\) = ${fmtMoney(p1, 2)}. What is the total direct and indirect cost of the IPO as a percentage of gross proceeds?`,
        instructorExample: {
          title: 'Revision Reference — Total Cost of Going Public',
          summary:
            'In Problem 2A (8,000,000 shares at $24.00 closing at $31.20 with 7% spread and $1.4M admin), direct costs ($14.84M) plus \\(\\text{MLOT}\\) ($57.60M) equal $72.44M, or 37.73% of the $192M gross proceeds.',
          formulaAnchorLatex:
            '\\text{Total Cost \\%} = \\frac{\\text{Spread} + \\text{Admin} + \\text{MLOT}}{P_0 \\times N_{\\text{shares}}}',
        },
        logicalExplanation: {
          en: {
            intuition:
              'The true cost of going public combines out-of-pocket cash fees (underwriting spread plus legal/filing expenses) with the hidden indirect cost of selling shares below their Day-1 market value ("Money Left on the Table").',
            whyFormula:
              'We sum all three dollar costs (\\(\\text{Spread} + \\text{Admin} + \\text{MLOT}\\)) and express them as a percentage of gross proceeds raised at the offer price \\(P_0 \\times N_{\\text{shares}}\\), not Day-1 closing value.',
            howItConnects:
              'Notice that the first-day underpricing percentage (\\(\\text{IR}\\)) stacks directly on top of the underwriting spread and fixed-fee ratio, often making underpricing the largest cost of an IPO.',
          },
          ar: {
            intuition:
              'تكلفة الطرح الأولي الحقيقية تضم شقين: مصاريف مباشرة تُدفع نقداً (عمولة البنك والمحامين)، وتكلفة غير مباشرة هي "المال المتروك على الطاولة" لأن السوق قيّم السهم أعلى من سعر الطرح فور بدء التداول.',
            whyFormula:
              'نقسم مجموع التكاليف الثلاثة (\\(\\text{Spread} + \\text{Admin} + \\text{MLOT}\\)) على إجمالي حصيلة الطرح المحسوبة بسعر الطرح \\(P_0 \\times N_{\\text{shares}}\\) وليس بسعر الإغلاق \\(P_1\\).',
            howItConnects:
              'لاحظ كيف أن نسبة القفزة في اليوم الأول (\\(\\text{IR}\\)) تُضاف مباشرة فوق نسبة العمولة المباشرة ونسبة المصاريف الثابتة لتكشف التكلفة الكلية الحقيقية على الملاك القدامى.',
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Compute Gross Proceeds & Direct Issuance Costs',
            explanation: 'Gross proceeds equal shares issued multiplied by offer price \\(P_0\\).',
            formulaLatex: `\\text{Gross Proceeds} = ${sharesM}\\text{M} \\times ${fmtMoneyLatex(p0, 2)} = \\$${grossProceeds.toFixed(2)}\\text{M}, \\quad \\text{Direct} = ${spreadPct}\\%(\\$${grossProceeds.toFixed(2)}\\text{M}) + \\$${adminM.toFixed(1)}\\text{M} = \\$${(spreadCost + adminM).toFixed(2)}\\text{M}`,
          },
          {
            title: 'Compute Money Left on the Table (Indirect Cost)',
            explanation: 'Multiply the first-day price jump \\((P_1 - P_0)\\) by total shares sold.',
            formulaLatex: `\\text{MLOT} = (${fmtMoneyLatex(p1, 2)} - ${fmtMoneyLatex(p0, 2)}) \\times ${sharesM}\\text{M} = \\$${mlot.toFixed(2)}\\text{M}`,
          },
          {
            title: 'Total Cost as % of Gross Proceeds',
            explanation: 'Sum direct costs and \\(\\text{MLOT}\\), then divide by gross proceeds.',
            formulaLatex: `\\text{Total Cost \\%} = \\frac{\\$${(spreadCost + adminM).toFixed(2)}\\text{M} + \\$${mlot.toFixed(2)}\\text{M}}{\\$${grossProceeds.toFixed(2)}\\text{M}} = ${totalCostPct.toFixed(2)}\\%`,
          },
        ],
        keyTakeaway:
          'Total IPO cost includes gross spread + direct administrative fees + Money Left on the Table, expressed over gross proceeds.',
      };
    },
  },

  // 2B: IPO Underpricing — Winner's Curse Expected Profit
  {
    id: 'q-ipo-winnerscurse',
    topicId: 'ipo_underpricing',
    title: 'Rock’s Winner’s Curse Expected Profit',
    difficulty: 'Exam Challenge',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 179 + 41);
      const qReq = pick(rng, [500, 1000, 1500, 2000]);
      const pHot = pick(rng, [0.4, 0.5, 0.6]);
      const pCold = Number((1 - pHot).toFixed(2));
      const gainHot = pick(rng, [4, 5, 6, 8]);
      const lossCold = pick(rng, [2, 3, 4, 5]);
      const fillRatio = pick(rng, [0.2, 0.25, 0.3, 0.4]);

      const qAlloc = qReq * fillRatio;
      const expectedProfit = pHot * qAlloc * gainHot - pCold * qReq * lossCold;

      const d1 = pHot * qReq * gainHot - pCold * qReq * lossCold;
      const d2 = pHot * qAlloc * gainHot - pCold * qAlloc * lossCold;
      const d3 = qAlloc * gainHot - qReq * lossCold;
      const d4 = expectedProfit + pCold * qReq * (lossCold * 0.5);

      const { options, correctLabel } = buildOptions(
        expectedProfit,
        [
          { value: d1, note: 'Ignored share rationing in hot IPOs' },
          { value: d2, note: 'Applied rationing to cold IPOs as well' },
          { value: d3, note: 'Omitted probability weights \\(p_{\\text{hot}}\\) and \\(p_{\\text{cold}}\\)' },
          { value: d4, note: 'Misweighted cold IPO downside' },
        ],
        (v) => fmtMoney(v, 0),
        rng,
        250
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `An uninformed investor orders ${qReq.toLocaleString('en-US')} shares of every IPO. With probability ${(pHot * 100).toFixed(0)}%, an IPO is underpriced by ${fmtMoney(gainHot, 2)}/share, but oversubscription rations the investor to ${(fillRatio * 100).toFixed(0)}% of her order. With probability ${(pCold * 100).toFixed(0)}%, an IPO is overpriced by ${fmtMoney(lossCold, 2)}/share and she receives 100% of her order. What is her expected dollar profit \\(E[\\Pi]\\) per IPO?`,
        instructorExample: {
          title: 'Revision Reference — Asymmetric Rationing (Problem 2B)',
          summary:
            'In Problem 2B (1,000 shares ordered, 25% fill on +$6.00 hot IPOs, 100% fill on -$3.00 cold IPOs, 50/50 odds), hot profit is +$1,500 and cold loss is -$3,000, yielding \\(E[\\Pi]\\) = -$750.',
          formulaAnchorLatex:
            'E[\\Pi] = p_{\\text{hot}} \\cdot Q_{\\text{alloc}}(\\Delta P_{\\text{hot}}) + p_{\\text{cold}} \\cdot Q_{\\text{req}}(\\Delta P_{\\text{cold}})',
        },
        logicalExplanation: {
          en: {
            intuition:
              'Uninformed investors suffer asymmetric rationing: when an IPO is a winner, informed buyers flood the order book so the uninformed investor gets a small fraction, but when an IPO is a loser, informed buyers stay away and she gets 100% of her order.',
            whyFormula:
              'Expected dollar profit multiplies the hot-deal probability by the rationed share gain (\\(Q_{\\text{alloc}} \\cdot \\Delta P_{\\text{hot}}\\)) and adds the cold-deal probability times the full-order loss (\\(Q_{\\text{req}} \\cdot \\Delta P_{\\text{cold}}\\)).',
            howItConnects:
              'Because losing allocations are much larger than winning allocations, \\(E[\\Pi]\\) can be negative even when the per-share gain on hot deals exceeds the per-share loss on cold deals.',
          },
          ar: {
            intuition:
              'المستثمر غير المطلع يعاني من "تخصيص غير متماثل": في الصفقات الرابحة يتقاسم الأسهم مع المحترفين فيحصل على نسبة ضئيلة من طلبه، أما في الصفقات الخاسرة فيُمنح كامل الكمية التي طلبها!',
            whyFormula:
              'نحسب الربح المتوقع بضرب احتمال الطرح الساخن في (الكمية المخفضة × الربح للسهم)، ثم نجمع معه احتمال الطرح البارد في (كامل الكمية المطلوبة × الخسارة للسهم).',
            howItConnects:
              'بسبب هذا الاختلال في الكميات المخصصة، قد تكون النتيجة النهائية \\(E[\\Pi]\\) سالبة رغم أن الربح للسهم الواحد في الطرح الساخن أكبر من الخسارة للسهم الواحد في الطرح البارد.',
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Compute Profit in Hot (Rationed) IPOs',
            explanation: `Allocation is ${(fillRatio * 100).toFixed(0)}% × ${qReq.toLocaleString('en-US')} = ${qAlloc.toLocaleString('en-US')} shares.`,
            formulaLatex: `\\Pi_{\\text{hot}} = ${qAlloc.toLocaleString('en-US')} \\times (+${fmtMoneyLatex(gainHot, 2)}) = +${fmtMoneyLatex(qAlloc * gainHot, 0)}`,
          },
          {
            title: 'Compute Loss in Cold (Unrationed) IPOs',
            explanation: `Investor receives all ${qReq.toLocaleString('en-US')} shares in overpriced issues.`,
            formulaLatex: `\\Pi_{\\text{cold}} = ${qReq.toLocaleString('en-US')} \\times (-${fmtMoneyLatex(lossCold, 2)}) = -${fmtMoneyLatex(qReq * lossCold, 0)}`,
          },
          {
            title: 'Calculate Probability-Weighted Expected Profit',
            explanation: 'Combine hot and cold outcomes using their respective probabilities.',
            formulaLatex: `E[\\Pi] = ${pHot.toFixed(2)}(${fmtMoneyLatex(qAlloc * gainHot, 0)}) + ${pCold.toFixed(2)}(-${fmtMoneyLatex(qReq * lossCold, 0)}) = ${fmtMoneyLatex(expectedProfit, 0)}`,
          },
        ],
        keyTakeaway:
          'Under the Winner’s Curse, uninformed investors get full allocations in losing deals and rationed allocations in winning deals.',
      };
    },
  },

  // 3A: Bond Valuation — Semi-Annual Corporate Bond Price
  {
    id: 'q-bond-semiannual',
    topicId: 'bond_valuation',
    title: 'Semi-Annual Corporate Bond Pricing',
    difficulty: 'Core',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 193 + 53);
      const face = 1000;
      const couponRate = pick(rng, [5, 6, 7, 8, 9, 10]);
      const delta = pick(rng, [-2, -1.5, 1.5, 2, 2.5]);
      const ytm = Math.max(3, couponRate + delta);
      const years = pick(rng, [6, 8, 10, 12, 15]);

      const cSemi = (face * (couponRate / 100)) / 2;
      const rSemi = ytm / 100 / 2;
      const nSemi = years * 2;

      const pvCoup = cSemi * ((1 - Math.pow(1 + rSemi, -nSemi)) / rSemi);
      const pvFace = face / Math.pow(1 + rSemi, nSemi);
      const price = pvCoup + pvFace;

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
      const wrongC =
        face * (couponRate / 100) * ((1 - Math.pow(1 + rSemi, -nSemi)) / rSemi) + pvFace;

      const { options, correctLabel } = buildOptions(
        price,
        [
          { value: priceAnnual, note: 'Used annual compounding instead of semi-annual' },
          { value: swappedPrice, note: 'Swapped coupon rate and \\(\\text{YTM}\\)' },
          { value: wrongN, note: 'Halved \\(\\text{YTM}\\) but forgot to double periods (\\(N = n\\) instead of \\(2n\\))' },
          { value: wrongC > 1800 ? price + 28.4 : wrongC, note: 'Used full annual coupon per semi-annual period' },
        ],
        (v) => fmtMoney(v, 2),
        rng,
        14.5
      );

      const bondType = couponRate > ytm ? 'Premium' : 'Discount';

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `A ${years}-year corporate bond with a $1,000 par value pays a ${couponRate.toFixed(1)}% annual coupon semi-annually. If the market yield to maturity is ${ytm.toFixed(1)}% APR (compounded semi-annually), what is the bond’s current market price \\(P_B\\)?`,
        instructorExample: {
          title: 'Revision Reference — Semi-Annual Adjustment (Problem 3A)',
          summary:
            'In Problem 3A (10-year, 8% semi-annual bond yielding 10%), convert to $40.00 coupons, 5.0% periodic rate, and 20 periods to obtain \\(P_B\\) = $875.38 (Discount Bond).',
          formulaAnchorLatex:
            'P_B = \\frac{C}{2}\\left[\\frac{1 - (1 + r/2)^{-2n}}{r/2}\\right] + \\frac{F}{(1 + r/2)^{2n}}',
        },
        logicalExplanation: {
          en: {
            intuition:
              'Bond prices move inversely to market yields: if a bond pays a higher coupon than the market \\(\\text{YTM}\\), investors pay a premium above $1,000; if its coupon is lower, it trades at a discount below $1,000.',
            whyFormula:
              'Because coupons arrive twice per year, every input must match the 6-month clock: halve the annual coupon (\\(C/2\\)), halve the APR yield (\\(r/2\\)), and double the number of years (\\(2n\\)).',
            howItConnects:
              'Before calculating, compare Coupon Rate vs. \\(\\text{YTM}\\) to immediately predict whether your answer must sit above or below $1,000—an instant sanity check against sign or swap errors.',
          },
          ar: {
            intuition:
              'سعر السند يتحرك دائماً بعكس سعر الفائدة في السوق: إذا كان كوبون السند أعلى من عائد السوق \\(\\text{YTM}\\) يُباع بعلاوة فوق $1,000، وإذا كان أقل يُباع بخصم تحت $1,000.',
            whyFormula:
              'لأن الكوبون يُدفع مرتين سنوياً، نعامل كل "نصف سنة" كفترة مستقلة: نقسم الكوبون السنوي والـ \\(\\text{YTM}\\) على 2، ونضرب عدد السنوات في 2 قبل حساب القيمة الحالية.',
            howItConnects:
              'قبل أن تبدأ بالحساب، قارن سريعاً بين معدل الكوبون ومعدل السوق \\(\\text{YTM}\\) لتعرف فوراً هل إجابتك الصحيحة يجب أن تكون أكبر من $1,000 أم أصغر منه.',
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Convert Coupon, Yield, and Maturity to Semi-Annual Terms',
            explanation: 'Divide annual coupon and \\(\\text{YTM}\\) by 2, and multiply years by 2.',
            formulaLatex: `C/2 = ${fmtMoneyLatex(cSemi, 2)}, \\qquad r/2 = ${(rSemi * 100).toFixed(2)}\\%, \\qquad N = ${years} \\times 2 = ${nSemi}`,
          },
          {
            title: 'Discount Coupon Annuity & Par Value',
            explanation:
              'Sum the present value of all semi-annual coupons and par value at maturity.',
            formulaLatex: `P_B = ${fmtMoneyLatex(cSemi, 2)}\\left[\\frac{1 - (1 + ${rSemi.toFixed(4)})^{-${nSemi}}}{${rSemi.toFixed(4)}}\\right] + \\frac{\\$1{,}000}{(1 + ${rSemi.toFixed(4)})^{${nSemi}}} = ${fmtMoneyLatex(pvCoup, 2)} + ${fmtMoneyLatex(pvFace, 2)} = ${fmtMoneyLatex(price, 2)}`,
          },
        ],
        keyTakeaway: `Because Coupon Rate (${couponRate.toFixed(1)}%) ${couponRate > ytm ? '>' : '<'} YTM (${ytm.toFixed(1)}%), the bond trades as a ${bondType} bond.`,
      };
    },
  },

  // 3B: Bond Valuation — Current Yield & Capital Gains Yield
  {
    id: 'q-bond-yieldsplit',
    topicId: 'bond_valuation',
    title: 'Bond Capital Gains Yield Decomposition',
    difficulty: 'Intermediate',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 211 + 67);
      const couponRate = pick(rng, [5, 6, 7, 8, 9, 10]);
      const ytm = pick(
        rng,
        [4.5, 5.5, 6.5, 7.5, 8.5, 9.5, 10.5].filter((y) => Math.abs(y - couponRate) >= 1)
      );
      const years = pick(rng, [5, 7, 8, 10, 12]);
      const c = 1000 * (couponRate / 100);
      const r = ytm / 100;
      const price = c * ((1 - Math.pow(1 + r, -years)) / r) + 1000 / Math.pow(1 + r, years);

      const cy = (c / price) * 100;
      const cgy = ytm - cy;

      const d1 = cy;
      const d2 = -cgy;
      const d3 = ytm - couponRate;
      const d4 = (c / 1000) * 100 - ytm;

      const { options, correctLabel } = buildOptions(
        cgy,
        [
          { value: d2, note: 'Reversed sign (confused \\(\\text{CY} - \\text{YTM}\\) with \\(\\text{YTM} - \\text{CY}\\))' },
          { value: d3, note: 'Subtracted Coupon Rate instead of Current Yield from \\(\\text{YTM}\\)' },
          { value: d1, note: 'Reported Current Yield (\\(\\text{CY}\\)) instead of Capital Gains Yield' },
          { value: d4, note: 'Divided coupon by par value instead of market price \\(P_B\\)' },
        ],
        (v) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`,
        rng,
        0.45
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `An annual-pay corporate bond with ${years} years to maturity, $1,000 par value, and a ${couponRate.toFixed(1)}% coupon rate currently trades at ${fmtMoney(price, 2)} to yield ${ytm.toFixed(2)}%. Assuming \\(\\text{YTM}\\) stays constant, what is the bond’s expected capital gains yield (\\(\\text{CGY}\\)) over the coming year?`,
        instructorExample: {
          title: 'Revision Reference — Yield Decomposition (Problem 3B)',
          summary:
            'In Problem 3B (9% coupon trading at $1,143.23 to yield 6.08%), \\(\\text{CY} = \\$90 / \\$1{,}143.23 = 7.87\\%\\), so \\(\\text{CGY} = 6.08\\% - 7.87\\% = -1.79\\%\\) (negative pull-to-par).',
          formulaAnchorLatex:
            '\\text{YTM} = \\text{CY} + \\text{CGY} \\implies \\text{CGY} = \\text{YTM} - \\frac{C}{P_B}',
        },
        logicalExplanation: {
          en: {
            intuition:
              'A bond’s total annual return (\\(\\text{YTM}\\)) splits into two parts: cash income paid as coupons (\\(\\text{CY}\\)) and the annual price drift toward $1,000 maturity value (\\(\\text{CGY}\\)).',
            whyFormula:
              'Because \\(\\text{YTM} = \\text{CY} + \\text{CGY}\\) holds whenever yields remain constant, simply compute \\(\\text{CY} = C / P_B\\) and subtract it from \\(\\text{YTM}\\).',
            howItConnects:
              'Check the sign intuitively: premium bonds must drift down toward $1,000 (negative \\(\\text{CGY}\\)), whereas discount bonds must rise toward $1,000 (positive \\(\\text{CGY}\\)).',
          },
          ar: {
            intuition:
              'العائد الإجمالي للسند (\\(\\text{YTM}\\)) يأتي من مصدرين: الكوبون النقدي الذي تقبضه سنوياً (\\(\\text{CY}\\))، وتغيّر سعر السند وهو يقترب من $1,000 كل سنة (\\(\\text{CGY}\\)).',
            whyFormula:
              'لأن \\(\\text{YTM} = \\text{CY} + \\text{CGY}\\) دائماً عند ثبات سعر الفائدة، يكفي أن تحسب العائد الجاري بقسمة الكوبون السنوي على السعر السوقي الحالي ثم تطرحه من \\(\\text{YTM}\\).',
            howItConnects:
              'تأكد من الإشارة منطقياً: إذا كان السند يُباع بعلاوة فوق $1,000 فسعره سيهبط نحو القيمة الاسمية (\\(\\text{CGY}\\) سالب)، وإذا كان يُباع بخصم تحت $1,000 فسعره سيرتفع (\\(\\text{CGY}\\) موجب).',
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Compute Current Yield (CY)',
            explanation: 'Divide annual dollar coupon by current market price \\(P_B\\).',
            formulaLatex: `\\text{CY} = \\frac{C}{P_B} = \\frac{${fmtMoneyLatex(c, 2)}}{${fmtMoneyLatex(price, 2)}} = ${cy.toFixed(2)}\\%`,
          },
          {
            title: 'Solve for Capital Gains Yield (CGY)',
            explanation:
              'Since \\(\\text{YTM} = \\text{CY} + \\text{CGY}\\), subtract Current Yield from \\(\\text{YTM}\\).',
            formulaLatex: `\\text{CGY} = \\text{YTM} - \\text{CY} = ${ytm.toFixed(2)}\\% - ${cy.toFixed(2)}\\% = ${cgy >= 0 ? '+' : ''}${cgy.toFixed(2)}\\%`,
          },
        ],
        keyTakeaway:
          'Premium bonds always have negative capital gains yield (pull-to-par downward); discount bonds have positive capital gains yield.',
      };
    },
  },

  // 4A: Flotation Costs — Target-Weighted Adjusted NPV
  {
    id: 'q-flotation-npv',
    topicId: 'flotation_costs',
    title: 'Flotation-Adjusted Project NPV',
    difficulty: 'Core',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 229 + 79);
      const i0M = pick(rng, [8, 10, 12, 15, 20]);
      const pvInflowsM = Number((i0M * pick(rng, [1.06, 1.08, 1.1, 1.12])).toFixed(2));
      const deRatio = pick(rng, [0.25, 0.5, 0.6, 0.75, 1.0]);
      const fE = pick(rng, [7, 8, 9, 10]);
      const fD = pick(rng, [2, 3, 4]);

      const wD = deRatio / (1 + deRatio);
      const wE = 1 - wD;
      const fA = wE * (fE / 100) + wD * (fD / 100);
      const trueCost = (i0M * 1_000_000) / (1 - fA);
      const adjNpv = pvInflowsM * 1_000_000 - trueCost;

      const d1 = pvInflowsM * 1_000_000 - i0M * 1_000_000 * (1 + fA);
      const d2 = pvInflowsM * 1_000_000 - i0M * 1_000_000;
      const d3 = pvInflowsM * 1_000_000 - (i0M * 1_000_000) / (1 - (fE + fD) / 200);
      const d4 = pvInflowsM * 1_000_000 - (i0M * 1_000_000) / (1 - wD * (fD / 100));

      const { options, correctLabel } = buildOptions(
        adjNpv,
        [
          { value: d1, note: 'Used \\(I_0 \\times (1 + f_A)\\) instead of \\(I_0 / (1 - f_A)\\)' },
          { value: d2, note: 'Omitted flotation costs completely' },
          { value: d3, note: 'Used equal 50/50 weights instead of target \\(D/E\\) weights' },
          { value: d4, note: 'Ignored external equity flotation cost \\(f_E\\)' },
        ],
        (v) => fmtMoney(v, 0),
        rng,
        85000
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `A project requires an initial net outlay of \\(I_0\\) = $${i0M.toFixed(0)} million and generates future cash inflows with a present value of $${pvInflowsM.toFixed(2)} million (discounted at WACC). The firm’s target debt-to-equity ratio is \\(D/E = ${deRatio.toFixed(2)}\\). External equity flotation costs are \\(f_E\\) = ${fE}% and debt flotation costs are \\(f_D\\) = ${fD}%. What is the flotation-adjusted \\(\\text{NPV}_{\\text{adj}}\\)?`,
        instructorExample: {
          title: 'Revision Reference — Target Weights & Gross-Up (Problem 4A)',
          summary:
            'In Problem 4A ($12M cost, $13.1M PV inflows, \\(D/E = 0.60\\), \\(f_E = 8\\%\\), \\(f_D = 3\\%\\)), \\(f_A = 6.125\\%\\) scales initial cost to $12,782,956, yielding \\(\\text{NPV}_{\\text{adj}}\\) = +$317,044.',
          formulaAnchorLatex:
            '\\frac{D}{V} = \\frac{D/E}{1 + D/E}, \\qquad \\text{NPV}_{\\text{adj}} = \\text{PV}(\\text{Inflows}) - \\frac{I_0}{1 - f_A}',
        },
        logicalExplanation: {
          en: {
            intuition:
              'Flotation fees are a one-time upfront issuance cost, not a recurring annual return—so you keep WACC unchanged and scale up the Year-0 outlay to find the gross capital you must raise.',
            whyFormula:
              'First convert \\(D/E\\) into total-value weights (\\(D/V\\) and \\(E/V\\)) to compute weighted flotation \\(f_A\\), then divide \\(I_0\\) by \\((1 - f_A)\\) because underwriters skim their fee off the gross amount raised.',
            howItConnects:
              'Once you find the true gross financing outlay \\(I_0 / (1 - f_A)\\), subtract it from the present value of inflows; accept the project only if \\(\\text{NPV}_{\\text{adj}} > 0\\).',
          },
          ar: {
            intuition:
              'عمولة الإصدار ليست عائداً سنوياً يُضاف إلى WACC، بل هي خصم يُقتطع مرة واحدة عند جمع رأس المال في البداية. لذلك نرفع تكلفة الاستثمار الأولي فقط لنعرف كم نحتاج أن نجمع إجمالاً.',
            whyFormula:
              'نحوّل أولاً \\(D/E\\) إلى أوزان من إجمالي قيمة الشركة (\\(D/V\\) و \\(E/V\\)) لحساب المتوسط \\(f_A\\)، ثم نقسم \\(I_0\\) على \\((1 - f_A)\\) لأن البنك يخصم العمولة من المبلغ الكلي المجموع.',
            howItConnects:
              'بمجرد الحصول على التكلفة الإجمالية الحقيقية للتمويل \\(I_0 / (1 - f_A)\\)، نطرحها من القيمة الحالية للتدفقات الداخلة؛ فإذا ظل الناتج موجباً نقبل المشروع.',
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Convert Target D/E Ratio into Capital Weights',
            explanation: 'Use \\(D/V = (D/E)/(1 + D/E)\\) and \\(E/V = 1 - D/V\\).',
            formulaLatex: `\\frac{D}{V} = \\frac{${deRatio.toFixed(2)}}{${(1 + deRatio).toFixed(2)}} = ${(wD * 100).toFixed(2)}\\%, \\qquad \\frac{E}{V} = ${(wE * 100).toFixed(2)}\\%`,
          },
          {
            title: 'Calculate Weighted Average Flotation Cost',
            explanation: 'Weight \\(f_E\\) and \\(f_D\\) by target market-value capital structure.',
            formulaLatex: `f_A = ${wE.toFixed(4)}(${fE}\\%) + ${wD.toFixed(4)}(${fD}\\%) = ${(fA * 100).toFixed(3)}\\%`,
          },
          {
            title: 'Compute True Initial Cost & Adjusted NPV',
            explanation: 'Divide \\(I_0\\) by \\((1 - f_A)\\) and subtract from PV of inflows.',
            formulaLatex: `\\text{True Cost} = \\frac{${fmtMoneyLatex(i0M * 1_000_000, 0)}}{1 - ${fA.toFixed(5)}} = ${fmtMoneyLatex(trueCost, 0)} \\implies \\text{NPV}_{\\text{adj}} = ${fmtMoneyLatex(adjNpv, 0)}`,
          },
        ],
        keyTakeaway:
          'Always scale the Year-0 investment by dividing by \\((1 - f_A)\\) using target capital weights—never add \\(f_A\\) to WACC.',
      };
    },
  },

  // 4B: Flotation Costs — Internal Equity Rule
  {
    id: 'q-flotation-gross',
    topicId: 'flotation_costs',
    title: 'Dollar Flotation Cost with Retained Earnings',
    difficulty: 'Intermediate',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 251 + 83);
      const i0 = pick(rng, [4, 6, 8, 10, 14]) * 1_000_000;
      const wD = pick(rng, [0.3, 0.35, 0.4, 0.45, 0.5]);
      const wE = Number((1 - wD).toFixed(2));
      const fD = pick(rng, [3, 4, 5]);
      const fE = pick(rng, [8, 9, 10, 11]);

      const fA = wD * (fD / 100);
      const grossRaised = i0 / (1 - fA);
      const dollarFlotation = grossRaised - i0;

      const d1 = i0 / (1 - (wE * (fE / 100) + wD * (fD / 100))) - i0;
      const d2 = i0 * fA;
      const d3 = i0 / (1 - fD / 100) - i0;
      const d4 = dollarFlotation * 1.35;

      const { options, correctLabel } = buildOptions(
        dollarFlotation,
        [
          { value: d1, note: 'Included external equity flotation \\(f_E\\) despite ample retained earnings' },
          { value: d2, note: 'Computed \\(I_0 \\times f_A\\) instead of \\(I_0 / (1 - f_A) - I_0\\)' },
          { value: d3, note: 'Applied debt flotation rate \\(f_D\\) to 100% of project cost' },
          { value: d4, note: 'Overstated financing fee' },
        ],
        (v) => fmtMoney(v, 0),
        rng,
        24000
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `A firm with target weights of ${(wD * 100).toFixed(0)}% debt and ${(wE * 100).toFixed(0)}% equity plans a $${(i0 / 1_000_000).toFixed(0)} million capital project. New debt carries a flotation cost of \\(f_D\\) = ${fD}% and new external equity costs \\(f_E\\) = ${fE}%. If the firm has ample retained earnings to fund the entire equity portion internally, what is the total dollar flotation cost incurred?`,
        instructorExample: {
          title: 'Revision Reference — Internal Equity Exemption (Problem 4B)',
          summary:
            'In Problem 4B ($5M project, 40% debt at 4% flotation, 60% internal equity), setting \\(f_E = 0\\%\\) yields \\(f_A = 1.60\\%\\), gross cost $5,081,301, and dollar flotation cost $81,301.',
          formulaAnchorLatex:
            'f_A = \\left(\\frac{D}{V}\\right)f_D, \\qquad \\text{Flotation Cost} = \\frac{I_0}{1 - f_A} - I_0',
        },
        logicalExplanation: {
          en: {
            intuition:
              'When the equity slice comes from internal retained earnings, no new stock is sold to the public—so equity flotation cost drops to \\(f_E = 0\\%\\) and issuance fees apply only to the debt weight.',
            whyFormula:
              'Compute \\(f_A = (D/V)f_D\\), gross up the net project outlay via \\(I_0 / (1 - f_A)\\), and subtract \\(I_0\\) to isolate the exact dollar fee paid to underwriters.',
            howItConnects:
              'Watch for this classic exam distractor: the problem deliberately gives you \\(f_E\\) as a decoy, but the phrase "ample retained earnings" tells you to override \\(f_E\\) with 0%.',
          },
          ar: {
            intuition:
              'عندما تموّل الشركة حصة حقوق الملكية من أرباحها المحتجزة (Retained Earnings)، لا توجد أي عمولات طرح لأسهم جديدة، لذلك تصبح \\(f_E = 0\\%\\) ويبقى العبء محصوراً في حصة الديون فقط.',
            whyFormula:
              'نحسب \\(f_A\\) بضرب وزن الدين في نسبة إصدار الدين فقط، ثم نحسب إجمالي المبلغ اللازم جمعه \\(I_0 / (1 - f_A)\\) ونطرح منه \\(I_0\\) لإيجاد قيمة العمولة بالدولار.',
            howItConnects:
              'هذه النقطة من أشهر فخاخ الامتحان: السؤال يعطيك رقم \\(f_E\\) للتمويه، لكن جملة "ample retained earnings" تعني أنك تتجاهل \\(f_E\\) وتضعه بصفر.',
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Set Internal Equity Flotation Cost to 0%',
            explanation: 'Retained earnings require no security issuance, so \\(f_E = 0\\%\\).',
            formulaLatex: `f_A = ${wE.toFixed(2)}(0\\%) + ${wD.toFixed(2)}(${fD}\\%) = ${(fA * 100).toFixed(2)}\\%`,
          },
          {
            title: 'Compute Gross Financing & Dollar Flotation Cost',
            explanation: 'Subtract net project cost \\(I_0\\) from gross capital required.',
            formulaLatex: `\\text{Gross Capital} = \\frac{${fmtMoneyLatex(i0, 0)}}{1 - ${fA.toFixed(4)}} = ${fmtMoneyLatex(grossRaised, 0)} \\implies \\text{Flotation Cost} = ${fmtMoneyLatex(dollarFlotation, 0)}`,
          },
        ],
        keyTakeaway:
          'When internal retained earnings cover the equity weight, \\(f_E = 0\\%\\), dramatically lowering total issuance costs.',
      };
    },
  },

  // 5A: Underwriting & Syndicate — Firm Commitment Net Proceeds
  {
    id: 'q-uw-proceeds',
    topicId: 'underwriting_syndicate',
    title: 'Firm Commitment Issuer Net Proceeds',
    difficulty: 'Core',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 271 + 97);
      const sharesM = pick(rng, [3, 4, 5, 6, 8]);
      const offerPrice = pick(rng, [18, 22, 25, 30, 35]);
      const spreadPct = pick(rng, [5.5, 6, 6.5, 7, 7.5]);
      const fixedAdmin = pick(rng, [400_000, 500_000, 650_000, 800_000, 950_000]);

      const gross = sharesM * 1_000_000 * offerPrice;
      const spreadDollars = gross * (spreadPct / 100);
      const netProceeds = gross - spreadDollars - fixedAdmin;

      const d1 = gross - spreadDollars;
      const d2 = gross - fixedAdmin;
      const d3 = gross - spreadDollars - fixedAdmin * 2;
      const d4 = gross / (1 + spreadPct / 100) - fixedAdmin;

      const { options, correctLabel } = buildOptions(
        netProceeds,
        [
          { value: d1, note: 'Omitted fixed legal and SEC registration expenses' },
          { value: d4, note: 'Divided by \\((1 + s)\\) instead of multiplying by \\((1 - s)\\)' },
          { value: d2, note: 'Omitted underwriter gross spread' },
          { value: d3, note: 'Double-counted fixed fees' },
        ],
        (v) => fmtMoney(v, 0),
        rng,
        450_000
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `A company issues ${sharesM} million shares in a firm-commitment offering at \\(P_{\\text{offer}}\\) = ${fmtMoney(offerPrice, 2)} per share. The syndicate charges a ${spreadPct.toFixed(1)}% gross spread, and the issuer pays ${fmtMoney(fixedAdmin, 0)} in direct legal and SEC filing fees. What are the issuer’s guaranteed net proceeds?`,
        instructorExample: {
          title: 'Revision Reference — Firm Commitment Proceeds (Problem 5A)',
          summary:
            'In Problem 5A (4,000,000 shares at $25.00, 7% spread giving \\(P_{\\text{net}}\\) = $23.25, and $600,000 fixed fees), issuer net proceeds equal $93,000,000 - $600,000 = $92,400,000.',
          formulaAnchorLatex:
            '\\text{Net Proceeds} = N \\cdot P_{\\text{offer}}(1 - s) - \\text{Fixed Admin}',
        },
        logicalExplanation: {
          en: {
            intuition:
              'Issuer net proceeds represent the exact cash landing in the firm’s bank account after the investment bank takes its percentage spread and the firm pays fixed legal, audit, and SEC filing bills.',
            whyFormula:
              'Multiplying \\(P_{\\text{offer}}\\) by \\((1 - s)\\) gives the net price per share \\(P_{\\text{net}}\\) paid by the syndicate; multiplying by \\(N\\) and deducting fixed admin fees yields total net proceeds.',
            howItConnects:
              'Under a firm-commitment contract, the issuer’s net proceeds are locked in upfront—even if public demand drops later, the underwriter bears the resale risk.',
          },
          ar: {
            intuition:
              'صافي المتحصلات للشركة (Net Proceeds) هو المبلغ الحقيقي الذي يدخل حسابها البنكي بعد أن يأخذ بنك الاستثمار عمولته النسبية (Spread) وبعد سداد فواتير المحامين والتدقيق الثابتة.',
            whyFormula:
              'نخصم نسبة العمولة مباشرة بضرب سعر الطرح في \\((1 - s)\\) للحصول على \\(P_{\\text{net}}\\)، ثم نضربه في عدد الأسهم ونطرح المصاريف الإدارية الثابتة.',
            howItConnects:
              'في نظام التعهد الثابت (Firm Commitment)، هذا المبلغ مضمون للشركة بالكامل حتى لو واجه البنك صعوبة لاحقاً في بيع الأسهم للجمهور.',
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Compute Net Price & Proceeds After Gross Spread',
            explanation: `Issuer receives \\(P_{\\text{net}}\\) = ${fmtMoney(offerPrice, 2)} × (1 - ${(spreadPct / 100).toFixed(3)}) = ${fmtMoney(offerPrice * (1 - spreadPct / 100), 4)} per share.`,
            formulaLatex: `\\text{Proceeds After Spread} = ${sharesM}\\text{M} \\times ${fmtMoneyLatex(offerPrice, 2)}(1 - ${(spreadPct / 100).toFixed(3)}) = ${fmtMoneyLatex(gross - spreadDollars, 0)}`,
          },
          {
            title: 'Deduct Fixed Administrative Expenses',
            explanation: 'Subtract issuer-borne legal and accounting costs.',
            formulaLatex: `\\text{Net Proceeds} = ${fmtMoneyLatex(gross - spreadDollars, 0)} - ${fmtMoneyLatex(fixedAdmin, 0)} = ${fmtMoneyLatex(netProceeds, 0)}`,
          },
        ],
        keyTakeaway:
          'In a firm-commitment deal, the issuer’s net proceeds are contractually guaranteed regardless of aftermarket price moves.',
      };
    },
  },

  // 5B: Underwriting & Syndicate — Cold Issue Syndicate Profit/Loss
  {
    id: 'q-uw-greenshoe',
    topicId: 'underwriting_syndicate',
    title: 'Firm Commitment Underwriter Profit Under Weak Demand',
    difficulty: 'Exam Challenge',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 293 + 109);
      const baseSharesM = pick(rng, [4, 5, 6, 8]);
      const pOffer = pick(rng, [24, 28, 30, 35, 40]);
      const spreadPct = pick(rng, [6, 7, 7.5, 8]);
      const pNet = pOffer * (1 - spreadPct / 100);
      const soldRatio = pick(rng, [0.75, 0.8, 0.85]);
      const soldShares = baseSharesM * 1_000_000 * soldRatio;
      const unsoldShares = baseSharesM * 1_000_000 - soldShares;
      const markdown = pick(rng, [4, 5, 6, 7]);
      const pMarket = pOffer - markdown;

      const rev = soldShares * pOffer + unsoldShares * pMarket;
      const cost = baseSharesM * 1_000_000 * pNet;
      const profit = rev - cost;

      const baseSpreadTotal = baseSharesM * 1_000_000 * (pOffer - pNet);
      const d1 = baseSpreadTotal;
      const d2 = soldShares * (pOffer - pNet);
      const d3 = baseSpreadTotal - unsoldShares * (pOffer - pMarket) * 0.5;
      const d4 = -unsoldShares * (pNet - pMarket);

      const { options, correctLabel } = buildOptions(
        profit,
        [
          { value: d1, note: 'Ignored markdown loss on unsold shares' },
          { value: d2, note: 'Counted spread on sold shares but omitted loss on unsold inventory' },
          { value: d4, note: 'Only computed loss on unsold shares' },
          { value: d3, note: 'Miscalculated inventory liquidation loss' },
        ],
        (v) => fmtMoney(v, 0),
        rng,
        650_000
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `A syndicate underwrites ${baseSharesM} million shares on a firm-commitment basis at \\(P_{\\text{offer}}\\) = ${fmtMoney(pOffer, 2)} with a ${spreadPct}% gross spread (\\(P_{\\text{net}}\\) = ${fmtMoney(pNet, 2)}). Demand weakens and only ${(soldRatio * 100).toFixed(0)}% of the shares sell at the offer price; the remaining shares must be liquidated in the open market at ${fmtMoney(pMarket, 2)}. What is the syndicate’s net profit (or loss)?`,
        instructorExample: {
          title: 'Revision Reference — Cold-Issue Inventory Risk (Problem 5B)',
          summary:
            'In Problem 5B (5M shares at \\(P_{\\text{offer}}\\) = $30.00, \\(P_{\\text{net}}\\) = $28.20), selling 4.2M at $30.00 and 0.8M at $24.00 yields $145.2M revenue minus $141.0M paid to the issuer = +$4.20M net profit.',
          formulaAnchorLatex:
            '\\Pi_{\\text{uw}} = (N_{\\text{sold}} \\cdot P_{\\text{offer}} + N_{\\text{unsold}} \\cdot P_{\\text{mkt}}) - (N_{\\text{total}} \\cdot P_{\\text{net}})',
        },
        logicalExplanation: {
          en: {
            intuition:
              'Picture the syndicate as a wholesale retailer that already bought 100% of the shares at \\(P_{\\text{net}}\\): shares sold at \\(P_{\\text{offer}}\\) earn the spread, while leftover shares dumped below cost eat into—or wipe out—that profit.',
            whyFormula:
              'The cleanest error-proof approach is Total Cash In minus Total Cash Out: add revenue from shares sold at \\(P_{\\text{offer}}\\) plus unsold shares liquidated at \\(P_{\\text{mkt}}\\), then subtract the full upfront purchase \\(N_{\\text{total}} \\cdot P_{\\text{net}}\\).',
            howItConnects:
              'In a cold issue the Green Shoe option is never exercised because \\(P_{\\text{mkt}} < P_{\\text{offer}}\\), and the spread earned on sold shares acts as a buffer against inventory markdown losses.',
          },
          ar: {
            intuition:
              'تخيل البنك كمتجر اشترى كامل البضاعة مسبقاً بسعر الجملة \\(P_{\\text{net}}\\): الجزء الذي نجح في بيعه بسعر الطرح \\(P_{\\text{offer}}\\) يحقق له ربحاً، أما البضاعة الراكدة التي اضطر لتصفيتها بسعر أقل من تكلفتها فتلتهم جزءاً من أرباحه أو تحولها إلى خسارة.',
            whyFormula:
              'أبسط طريقة خالية من الأخطاء هي حساب إجمالي الإيراد النقدي الفعلي الذي جمعه البنك من البيع (الأسهم المباعة بسعر الطرح + المتبقية بسعر السوق) ثم طرح التكلفة الثابتة التي دفعها للشركة \\(N \\times P_{\\text{net}}\\).',
            howItConnects:
              'في الطرح البارد لا يُستخدم خيار الـ Green Shoe أبداً لأن سعر السوق أقل من سعر الطرح، وتتحول عمولة التعهد إلى درع يمتص جزءاً من خسارة التصفية.',
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Compute Syndicate Sales Revenue',
            explanation: `Sold ${(soldShares / 1_000_000).toFixed(2)}M shares at ${fmtMoney(pOffer, 2)} and ${(unsoldShares / 1_000_000).toFixed(2)}M shares at ${fmtMoney(pMarket, 2)}.`,
            formulaLatex: `\\text{Revenue} = (${(soldShares / 1_000_000).toFixed(2)}\\text{M} \\times ${fmtMoneyLatex(pOffer, 2)}) + (${(unsoldShares / 1_000_000).toFixed(2)}\\text{M} \\times ${fmtMoneyLatex(pMarket, 2)}) = ${fmtMoneyLatex(rev, 0)}`,
          },
          {
            title: 'Subtract Firm-Commitment Purchase Cost Paid to Issuer',
            explanation: `Syndicate must pay \\(P_{\\text{net}}\\) = ${fmtMoney(pNet, 2)} for all ${baseSharesM}M shares.`,
            formulaLatex: `\\Pi_{\\text{uw}} = ${fmtMoneyLatex(rev, 0)} - (${baseSharesM}\\text{M} \\times ${fmtMoneyLatex(pNet, 2)}) = ${fmtMoneyLatex(profit, 0)}`,
          },
        ],
        keyTakeaway:
          'Under firm commitment, the underwriter absorbs 100% of unsold inventory markdowns while still paying \\(P_{\\text{net}}\\) for the entire issue.',
      };
    },
  },

  // 6A: Leverage — DTL & Projected %ΔEPS with Preferred Dividends
  {
    id: 'q-lev-dtl',
    topicId: 'leverage_dtl_dfl',
    title: 'Degree of Total Leverage (DTL) with Preferred Stock',
    difficulty: 'Core',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 313 + 127);
      const cmK = pick(rng, [1800, 2000, 2400, 2800, 3200]);
      const fcK = pick(rng, [800, 1000, 1100, 1200, 1400]);
      const ebitK = cmK - fcK;
      const intK = pick(rng, [150, 200, 250, 300]);
      const taxPct = pick(rng, [20, 25, 30]);
      const tax = taxPct / 100;
      const pdK = pick(rng, [60, 75, 90, 120]);
      const salesShock = pick(rng, [8, 10, 12, 15]);

      const pdPreTax = pdK / (1 - tax);
      const dol = cmK / ebitK;
      const dfl = ebitK / (ebitK - intK - pdPreTax);
      const dtl = dol * dfl;
      const epsChange = dtl * salesShock;

      const dflNoGrossUp = ebitK / (ebitK - intK - pdK);
      const dflNoPd = ebitK / (ebitK - intK);
      const d1 = dol * dflNoGrossUp * salesShock;
      const d2 = dol * dflNoPd * salesShock;
      const d3 = (dol + dfl) * salesShock;
      const d4 = dol * salesShock;

      const { options, correctLabel } = buildOptions(
        epsChange,
        [
          { value: d1, note: 'Forgot to divide preferred dividends \\(PD\\) by \\((1 - T)\\)' },
          { value: d2, note: 'Omitted preferred dividends from \\(\\text{DFL}\\) denominator' },
          { value: d3, note: 'Added \\(\\text{DOL} + \\text{DFL}\\) instead of multiplying \\(\\text{DOL} \\times \\text{DFL}\\)' },
          { value: d4, note: 'Applied \\(\\text{DOL}\\) instead of \\(\\text{DTL}\\) to the sales shock' },
        ],
        (v) => `+${v.toFixed(2)}%`,
        rng,
        2.6
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `A manufacturer reports total contribution margin of ${fmtMoney(cmK * 1000, 0)}, fixed operating costs of ${fmtMoney(fcK * 1000, 0)}, annual interest expense of ${fmtMoney(intK * 1000, 0)}, and annual preferred dividends of ${fmtMoney(pdK * 1000, 0)}. The corporate tax rate is \\(T\\) = ${taxPct}%. If unit sales rise by +${salesShock}%, what is the predicted percentage increase in \\(\\text{EPS}\\)?`,
        instructorExample: {
          title: 'Revision Reference — DTL Amplification (Problem 6A)',
          summary:
            'In Problem 6A (CM $2.0M, FC $1.2M, Interest $200k, PD $75k at 25% tax), \\(\\text{DOL} = 2.50\\) and \\(\\text{DFL} = 1.60\\), giving \\(\\text{DTL} = 4.00\\), so a +12% sales jump lifts EPS by +48.0%.',
          formulaAnchorLatex:
            '\\text{DTL} = \\text{DOL} \\times \\text{DFL} = \\frac{\\text{CM}}{\\text{EBIT} - I - \\frac{PD}{1 - T}}',
        },
        logicalExplanation: {
          en: {
            intuition:
              'Total leverage \\(\\text{DTL}\\) measures how strongly a percentage change in sales gets magnified into \\(\\text{EPS}\\). Every layer of fixed costs—operating overhead, debt interest, and preferred dividends—multiplies that sensitivity.',
            whyFormula:
              'Because preferred dividends \\(PD\\) are paid out of after-tax income whereas \\(\\text{EBIT}\\) and interest \\(I\\) are pre-tax, dividing \\(PD\\) by \\((1 - T)\\) puts every term in the denominator on an equal pre-tax footing. Then multiply \\(\\text{DOL} \\times \\text{DFL}\\).',
            howItConnects: `Once you have \\(\\text{DTL}\\), multiply it directly by the percentage sales shock (+${salesShock}%) to forecast \\(\\%\\Delta\\text{EPS}\\).`,
          },
          ar: {
            intuition:
              'الرافعة الكلية \\(\\text{DTL}\\) تقيس حساسية ربحية السهم لتغيّر المبيعات. كلما زادت التكاليف الثابتة (سواء تشغيلية أو فوائد أو توزيعات ممتازة)، زاد التضخيم في ربحية السهم عند ارتفاع أو هبوط المبيعات.',
            whyFormula:
              'لأن التوزيعات الممتازة \\(PD\\) تُدفع بعد الضريبة على عكس الفائدة \\(I\\)، نقسمها على \\((1 - T)\\) حتى تصبح جميع أرقام المقام بعملة "ما قبل الضريبة" مثل \\(\\text{EBIT}\\). ثم نضرب \\(\\text{DOL} \\times \\text{DFL}\\).',
            howItConnects:
              'بعد إيجاد \\(\\text{DTL}\\)، اضربها مباشرة في نسبة تغيّر المبيعات لتحصل على نسبة التغيّر المتوقعة في \\(\\text{EPS}\\).',
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Compute EBIT & DOL',
            explanation: 'Subtract fixed operating costs from contribution margin.',
            formulaLatex: `\\text{EBIT} = \\$${cmK.toLocaleString('en-US')}\\text{k} - \\$${fcK.toLocaleString('en-US')}\\text{k} = \\$${ebitK.toLocaleString('en-US')}\\text{k}, \\qquad \\text{DOL} = \\frac{${cmK}}{${ebitK}} = ${dol.toFixed(3)}`,
          },
          {
            title: 'Compute DFL (With Preferred Dividend Tax Gross-Up)',
            explanation: `Pre-tax preferred dividend burden is $${pdK}k / (1 - ${tax.toFixed(2)}) = $${pdPreTax.toFixed(2)}k.`,
            formulaLatex: `\\text{DFL} = \\frac{${ebitK}}{${ebitK} - ${intK} - ${pdPreTax.toFixed(2)}} = ${dfl.toFixed(3)}`,
          },
          {
            title: 'Multiply for DTL & Apply Sales Shock',
            explanation:
              'Multiply \\(\\text{DOL}\\) by \\(\\text{DFL}\\), then scale by the percentage change in sales.',
            formulaLatex: `\\text{DTL} = ${dol.toFixed(3)} \\times ${dfl.toFixed(3)} = ${dtl.toFixed(3)} \\implies \\%\\Delta \\text{EPS} = ${dtl.toFixed(3)} \\times ${salesShock}\\% = +${epsChange.toFixed(2)}\\%`,
          },
        ],
        keyTakeaway:
          'Preferred dividends are paid after tax, so always divide \\(PD\\) by \\((1 - T)\\) inside the \\(\\text{DFL}\\) and \\(\\text{DTL}\\) denominators.',
      };
    },
  },

  // 6B: Leverage — EBIT-EPS Indifference Point
  {
    id: 'q-lev-indiff',
    topicId: 'leverage_dtl_dfl',
    title: 'EBIT–EPS Indifference Point',
    difficulty: 'Intermediate',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 337 + 139);
      const nBaseM = pick(rng, [1, 2, 2.5, 4]);
      const capitalM = pick(rng, [8, 10, 12, 16, 20]);
      const sharePrice = pick(rng, [20, 25, 40, 50]);
      const nNewM = capitalM / sharePrice;
      const nEqM = nBaseM + nNewM;
      const debtRate = pick(rng, [6, 7, 8, 9]);
      const interest = capitalM * 1_000_000 * (debtRate / 100);
      const taxPct = pick(rng, [21, 25, 30]);

      const ebitStar = (nEqM * interest) / nNewM;

      const d1 = (nBaseM * interest) / nNewM;
      const d2 = ebitStar * (1 - taxPct / 100);
      const d3 = interest * (nEqM / nBaseM);
      const d4 = ebitStar + interest;

      const { options, correctLabel } = buildOptions(
        ebitStar,
        [
          { value: d1, note: 'Used debt-plan share count \\(N_B\\) instead of equity-plan share count \\(N_A\\) in numerator' },
          { value: d2, note: 'Multiplied \\(\\text{EBIT}^*\\) by \\((1 - T)\\), forgetting that \\((1 - T)\\) cancels out' },
          { value: d3, note: 'Divided by \\(N_{\\text{debt}}\\) instead of \\((N_{\\text{equity}} - N_{\\text{debt}})\\)' },
          { value: d4, note: 'Added annual interest twice' },
        ],
        (v) => fmtMoney(v, 0),
        rng,
        180_000
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `An all-equity firm with ${nBaseM} million shares needs $${capitalM} million for expansion. Plan A issues new shares at ${fmtMoney(sharePrice, 2)} each; Plan B issues $${capitalM} million of debt at ${debtRate}% annual interest. The tax rate is \\(T\\) = ${taxPct}%. At what level of \\(\\text{EBIT}^*\\) will both financing plans produce identical \\(\\text{EPS}\\)?`,
        instructorExample: {
          title: 'Revision Reference — Indifference Point (Problem 6B)',
          summary:
            'In Problem 6B (1.0M base shares, $10M raised via 400k shares at $25 or 7% debt with $700k interest), cancelling \\((1 - T)\\) gives \\(\\text{EBIT}^*\\) = $2,450,000.',
          formulaAnchorLatex:
            '\\frac{\\text{EBIT}^*}{N_A} = \\frac{\\text{EBIT}^* - I_B}{N_B} \\implies \\text{EBIT}^* = \\frac{N_A \\cdot I_B}{N_A - N_B}',
        },
        logicalExplanation: {
          en: {
            intuition:
              'The indifference point \\(\\text{EBIT}^*\\) is the exact crossover line between equity and debt financing: above it, debt wins because higher profits are shared across fewer shares; below it, equity wins by avoiding fixed interest.',
            whyFormula:
              'Setting \\(\\text{EPS}_A = \\text{EPS}_B\\) lets the common \\((1 - T)\\) factor cancel cleanly on both sides (when there is no preferred stock), leaving a one-step linear equation in \\(\\text{EBIT}^*\\).',
            howItConnects:
              'Remember the algebraic shortcut: multiply the debt interest \\(I_B\\) by the larger equity-plan share count \\(N_A\\), then divide by the newly issued share difference \\((N_A - N_B)\\).',
          },
          ar: {
            intuition:
              'نقطة التساوي \\(\\text{EBIT}^*\\) هي الخط الفاصل بين التمويل بالأسهم والتمويل بالدين: فوقها يتفوق الدين لأن الأرباح الزائدة تتوزع على عدد أسهم أقل، وتحتها تتفوق الأسهم لأن الشركة تتجنب عبء الفائدة الثابت.',
            whyFormula:
              'نساوي معادلة \\(\\text{EPS}\\) بين الخطتين، وبما أن معدل الضريبة \\((1 - T)\\) مضروب في كلا الطرفين دون وجود أسهم ممتازة، يُختصر تلقائياً وتبقى معادلة خطية بسيطة.',
            howItConnects:
              'تذكّر دائماً أن عدد الأسهم الجديدة في المقام هو الفارق \\((N_A - N_B)\\)، بينما نضرب الفائدة السنوية في إجمالي أسهم خطة الأسهم \\(N_A\\).',
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Find Share Counts & Annual Interest',
            explanation:
              'Plan A adds new shares; Plan B keeps existing shares and adds debt interest.',
            formulaLatex: `N_A = ${nBaseM}\\text{M} + \\frac{\\$${capitalM}\\text{M}}{${fmtMoneyLatex(sharePrice, 0)}} = ${nEqM.toFixed(2)}\\text{M}, \\quad N_B = ${nBaseM}\\text{M}, \\quad I_B = ${fmtMoneyLatex(interest, 0)}`,
          },
          {
            title: 'Solve EBIT–EPS Indifference Equation',
            explanation:
              'Equate EPS under both plans and cancel the common \\((1 - T)\\) factor.',
            formulaLatex: `\\frac{\\text{EBIT}^*}{${nEqM.toFixed(2)}\\text{M}} = \\frac{\\text{EBIT}^* - ${fmtMoneyLatex(interest, 0)}}{${nBaseM}\\text{M}} \\implies \\text{EBIT}^* = \\frac{${nEqM.toFixed(2)}(${fmtMoneyLatex(interest, 0)})}{${nNewM.toFixed(2)}} = ${fmtMoneyLatex(ebitStar, 0)}`,
          },
        ],
        keyTakeaway:
          'Above \\(\\text{EBIT}^*\\), debt financing delivers higher EPS; below \\(\\text{EBIT}^*\\), equity financing delivers higher EPS.',
      };
    },
  },

  // 7A: Lease vs. Purchase — Ordinary Annuity NAL
  {
    id: 'q-nal-ordinary',
    topicId: 'lease_vs_purchase',
    title: 'Net Advantage to Leasing (NAL) Evaluation',
    difficulty: 'Core',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 359 + 149);
      const cost = pick(rng, [300_000, 400_000, 500_000, 600_000]);
      const years = pick(rng, [4, 5]);
      const rD = pick(rng, [6, 8, 10, 12]);
      const taxPct = pick(rng, [20, 25, 30]);
      const tax = taxPct / 100;
      const rAT = (rD / 100) * (1 - tax);

      const dep = cost / years;
      const dts = dep * tax;
      const af = (1 - Math.pow(1 + rAT, -years)) / rAT;
      const breakEvenL = (cost / af - dts) / (1 - tax);
      const offsetFactor = pick(rng, [0.92, 0.95, 1.04, 1.07]);
      const leasePay = Math.round((breakEvenL * offsetFactor) / 1000) * 1000;

      const leaseAT = leasePay * (1 - tax);
      const annualOutflow = leaseAT + dts;
      const nal = cost - annualOutflow * af;

      const afPreTax = (1 - Math.pow(1 + rD / 100, -years)) / (rD / 100);
      const d1 = cost - annualOutflow * afPreTax;
      const d2 = cost - leaseAT * af;
      const d3 = cost - (leasePay + dts) * af;
      const d4 = cost - (leaseAT - dts) * af;

      const { options, correctLabel } = buildOptions(
        nal,
        [
          { value: d1, note: 'Discounted at pre-tax \\(r_D\\) instead of after-tax \\(r_D(1 - T)\\)' },
          { value: d2, note: 'Omitted lost depreciation tax shields \\(D \\cdot T\\)' },
          { value: d3, note: 'Forgot that lease payments are tax-deductible' },
          { value: d4, note: 'Treated depreciation tax shield as a benefit of leasing instead of a lost benefit' },
        ],
        (v) => `${fmtMoney(v, 0)} (${v >= 0 ? 'Lease' : 'Buy'})`,
        rng,
        6500
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `A company needs equipment costing \\(I_0\\) = ${fmtMoney(cost, 0)} that will be depreciated straight-line to zero over ${years} years with zero salvage value. A ${years}-year lease requires end-of-year pre-tax payments of \\(L\\) = ${fmtMoney(leasePay, 0)}. The firm’s pre-tax secured borrowing rate is \\(r_D\\) = ${rD}% and its tax rate is \\(T\\) = ${taxPct}%. What is the Net Advantage to Leasing (\\(\\text{NAL}\\)) and optimal decision?`,
        instructorExample: {
          title: 'Revision Reference — Ordinary NAL Decision (Problem 7A)',
          summary:
            'In Problem 7A ($400,000 MRI, $115,000 lease, 4 years, \\(r_D\\) = 8%, \\(T\\) = 25%), discounting $111,250 annual outflows at \\(r_{\\text{AT}}\\) = 6% yields \\(\\text{NAL}\\) = +$14,507 > 0 (Lease).',
          formulaAnchorLatex:
            '\\text{NAL} = I_0 - \\big[L(1 - T) + D \\cdot T\\big] \\cdot \\text{AF}_{n, r_D(1-T)}',
        },
        logicalExplanation: {
          en: {
            intuition:
              'Leasing saves the purchase price \\(I_0\\) today, but commits you each year to two cash drains: the after-tax lease rent \\(L(1 - T)\\) plus the lost depreciation tax shield \\(D \\cdot T\\) you surrender by not owning the asset.',
            whyFormula:
              'Because a non-cancelable financial lease substitutes directly for secured debt, discount the contractual annual cash outflows at the after-tax cost of debt \\(r_D(1 - T)\\) and compare their PV against \\(I_0\\).',
            howItConnects:
              'If \\(\\text{NAL} > 0\\), the present value of lease costs is smaller than buying outright, so Lease; if \\(\\text{NAL} < 0\\), Buy with secured borrowing.',
          },
          ar: {
            intuition:
              'الاستئجار يوفّر لك دفع ثمن الآلة اليوم (\\(I_0\\))، لكنه يحمّلك سنوياً شيئين: دفع الإيجار بعد الوفورات الضريبية \\(L(1 - T)\\)، بالإضافة إلى ضياع الوفر الضريبي للإهلاك \\(D \\cdot T\\) الذي كان سيحصل عليه المالك.',
            whyFormula:
              'لأن الإيجار بديل مباشر للاقتراض المضمون، نخصم التدفقات السنوية بسعر الفائدة بعد الضريبة \\(r_D(1 - T)\\) ثم نقارن القيمة الحالية للتكاليف مع ثمن الشراء الذي وفّرناه اليوم.',
            howItConnects:
              'إذا كان الناتج \\(\\text{NAL} > 0\\) فهذا يعني أن الاستئجار أرخص من الشراء فنختار Lease؛ وإذا كان \\(\\text{NAL} < 0\\) فالشراء أرخص فنختار Buy.',
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Compute After-Tax Discount Rate & Annuity Factor',
            explanation: 'Discount incremental lease cash flows at \\(r_{\\text{AT}} = r_D(1 - T)\\).',
            formulaLatex: `r_{\\text{AT}} = ${rD}\\%(1 - ${tax.toFixed(2)}) = ${(rAT * 100).toFixed(2)}\\%, \\qquad \\text{AF}_{${years},${(rAT * 100).toFixed(2)}\\%} = ${af.toFixed(4)}`,
          },
          {
            title: 'Calculate Annual Incremental Lease Outflows',
            explanation: 'Include after-tax lease rent plus lost annual depreciation tax shield.',
            formulaLatex: `L(1-T) = ${fmtMoneyLatex(leasePay, 0)}(${(1 - tax).toFixed(2)}) = ${fmtMoneyLatex(leaseAT, 0)}, \\quad D\\cdot T = ${fmtMoneyLatex(dep, 0)}(${tax.toFixed(2)}) = ${fmtMoneyLatex(dts, 0)}`,
          },
          {
            title: 'Compute NAL & Decision',
            explanation: 'Subtract PV of annual lease outflows from saved purchase cost \\(I_0\\).',
            formulaLatex: `\\text{NAL} = ${fmtMoneyLatex(cost, 0)} - (${fmtMoneyLatex(annualOutflow, 0)} \\times ${af.toFixed(4)}) = ${fmtMoneyLatex(nal, 0)} \\implies \\text{${nal >= 0 ? 'LEASE' : 'BUY'}}`,
          },
        ],
        keyTakeaway: `Decision Rule: \\(\\text{NAL} > 0\\) means LEASE; \\(\\text{NAL} < 0\\) means BUY. Always discount at \\(r_D(1 - T)\\) = ${(rAT * 100).toFixed(2)}%.`,
      };
    },
  },

  // 7B: Lease vs. Purchase — Break-Even Pre-Tax Lease Payment
  {
    id: 'q-nal-breakeven',
    topicId: 'lease_vs_purchase',
    title: 'Break-Even Pre-Tax Annual Lease Payment',
    difficulty: 'Exam Challenge',
    generate(seed: number): GeneratedQuestionInstance {
      const rng = createRng(seed * 383 + 163);
      const cost = pick(rng, [240_000, 320_000, 450_000, 500_000, 600_000]);
      const years = pick(rng, [4, 5]);
      const rD = pick(rng, [8, 10, 12]);
      const taxPct = pick(rng, [20, 25, 30]);
      const tax = taxPct / 100;
      const rAT = (rD / 100) * (1 - tax);

      const dep = cost / years;
      const dts = dep * tax;
      const af = (1 - Math.pow(1 + rAT, -years)) / rAT;

      const annualTotalBreakEven = cost / af;
      const leaseATBreakEven = annualTotalBreakEven - dts;
      const leasePreTaxBreakEven = leaseATBreakEven / (1 - tax);

      const d1 = leaseATBreakEven;
      const d2 = annualTotalBreakEven / (1 - tax);
      const afPreTax = (1 - Math.pow(1 + rD / 100, -years)) / (rD / 100);
      const d3 = (cost / afPreTax - dts) / (1 - tax);
      const d4 = annualTotalBreakEven;

      const { options, correctLabel } = buildOptions(
        leasePreTaxBreakEven,
        [
          { value: d1, note: 'Reported after-tax lease payment instead of pre-tax payment \\(L^*\\)' },
          { value: d2, note: 'Omitted lost depreciation tax shield before dividing by \\((1 - T)\\)' },
          { value: d3, note: 'Used pre-tax cost of debt \\(r_D\\) instead of \\(r_D(1 - T)\\)' },
          { value: d4, note: 'Reported total annual cash flow without adjusting for taxes' },
        ],
        (v) => fmtMoney(v, 0),
        rng,
        4200
      );

      return {
        templateId: this.id,
        variantSeed: seed,
        topicId: this.topicId,
        title: this.title,
        difficulty: this.difficulty,
        prompt: `A firm is evaluating a ${years}-year end-of-year lease on a ${fmtMoney(cost, 0)} machine (straight-line depreciated to zero over ${years} years, zero salvage). Its pre-tax borrowing cost is \\(r_D\\) = ${rD}% and its tax rate is \\(T\\) = ${taxPct}%. What is the maximum pre-tax annual lease payment \\(L^*\\) the firm would be willing to pay?`,
        instructorExample: {
          title: 'Revision Reference — Solving for Break-Even Rent (Problem 7A)',
          summary:
            'In Problem 7A ($400,000 asset, 4 years, \\(r_{\\text{AT}}\\) = 6%), dividing $400,000 by \\(\\text{AF} = 3.46511\\) gives $115,436.60 total outflow; subtracting $25,000 DTS and dividing by 0.75 yields \\(L^*\\) = $120,582.',
          formulaAnchorLatex:
            'L^*(1 - T) + D \\cdot T = \\frac{I_0}{\\text{AF}_{n, r_{\\text{AT}}}} \\implies L^* = \\frac{I_0/\\text{AF} - D \\cdot T}{1 - T}',
        },
        logicalExplanation: {
          en: {
            intuition:
              'The maximum acceptable lease payment is the exact rent that makes leasing and buying tie (\\(\\text{NAL} = 0\\))—even one dollar above this cap makes buying cheaper.',
            whyFormula:
              'Work backward from \\(\\text{NAL} = 0\\): divide \\(I_0\\) by the after-tax annuity factor to get the maximum total annual outflow, then subtract the lost depreciation tax shield \\(D \\cdot T\\) to isolate the after-tax rent.',
            howItConnects:
              'Don’t stop early: lease contracts quote pre-tax rent, so the final step divides the after-tax rent by \\((1 - T)\\) to obtain the break-even pre-tax quote \\(L^*\\).',
          },
          ar: {
            intuition:
              'أقصى إيجار تقبله الشركة هو الإيجار الذي يجعل الاستئجار والشراء متساويين تماماً (\\(\\text{NAL} = 0\\))؛ أي دولار إضافي فوق هذا الرقم يجعل الشراء أفضل.',
            whyFormula:
              'نبدأ بالعكس من \\(\\text{NAL} = 0\\): نقسم ثمن الآلة \\(I_0\\) على معامل الدفعة السنوية لنعرف أقصى تدفق سنوي كلي، ثم نطرح منه الوفر الضريبي المفقود للإهلاك \\(D \\cdot T\\) ليتبقى الإيجار بعد الضريبة.',
            howItConnects:
              'الخطوة الأخيرة حاسمة: لأن السؤال يطلب الإيجار "قبل الضريبة" (Pre-Tax Lease Quote)، لا بد أن نقسم الإيجار بعد الضريبة على \\((1 - T)\\) لنعيده إلى قيمته الإجمالية.',
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Set NAL = 0 Using After-Tax Discount Rate',
            explanation: `At \\(r_{\\text{AT}}\\) = ${(rAT * 100).toFixed(2)}%, the ${years}-year annuity factor is ${af.toFixed(4)}.`,
            formulaLatex: `\\text{Annual Total Outflow}^* = \\frac{${fmtMoneyLatex(cost, 0)}}{${af.toFixed(4)}} = ${fmtMoneyLatex(annualTotalBreakEven, 2)}`,
          },
          {
            title: 'Isolate After-Tax Rent & Gross Up to Pre-Tax L*',
            explanation: `Subtract lost depreciation tax shield (\\(D \\cdot T\\) = ${fmtMoney(dts, 0)}) and divide by \\((1 - T)\\).`,
            formulaLatex: `L^*(${(1 - tax).toFixed(2)}) = ${fmtMoneyLatex(annualTotalBreakEven, 2)} - ${fmtMoneyLatex(dts, 0)} = ${fmtMoneyLatex(leaseATBreakEven, 2)} \\implies L^* = \\frac{${fmtMoneyLatex(leaseATBreakEven, 2)}}{${(1 - tax).toFixed(2)}} = ${fmtMoneyLatex(leasePreTaxBreakEven, 0)}`,
          },
        ],
        keyTakeaway:
          'Break-even lease rentals always require subtracting lost DTS first, then dividing by \\((1 - T)\\) to obtain the pre-tax rental quote.',
      };
    },
  },

  // Full Curriculum 8: WACC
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

  // Full Curriculum 9: Payout Policy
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
              'تذكّر القاعدة النظرية: ارتفاع \\(\\text{EPS}\\) هنا أثر محاسبي ولا يرفع سعر السهم تلقائياً في سوق كفء لأن النقدية غادرت الشركة.',
          },
        },
        options,
        correctLabel,
        steps: [
          {
            title: 'Calculate Retired & Remaining Shares',
            explanation: 'Divide repurchase cash by current share price.',
            formulaLatex: `N_{\\text{rep}} = \\frac{\\$${buybackM}\\text{M}}{${fmtMoneyLatex(price, 2)}} = ${sharesRep.toFixed(3)}\\text{M} \\implies N_{\\text{new}} = ${remainingShares.toFixed(3)}\\text{M}`,
          },
          {
            title: 'Compute Post-Repurchase EPS',
            explanation: 'Divide unchanged net income by remaining shares.',
            formulaLatex: `\\text{EPS}_{\\text{new}} = \\frac{\\$${netIncomeM}\\text{M}}{${remainingShares.toFixed(3)}\\text{M}} = ${fmtMoneyLatex(newEps, 2)}`,
          },
        ],
        keyTakeaway: `EPS rises from ${fmtMoney(oldEps, 2)} to ${fmtMoney(newEps, 2)}, while share price stays ${fmtMoney(price, 2)} in perfect capital markets.`,
      };
    },
  },
];

export function generateQuestionSet(
  templates: ExamQuestionTemplate[],
  seedMap: Record<string, number>
): GeneratedQuestionInstance[] {
  return templates.map((tpl) => tpl.generate(seedMap[tpl.id] ?? 1));
}
