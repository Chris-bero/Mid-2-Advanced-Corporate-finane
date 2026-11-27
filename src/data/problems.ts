import { SolvedProblem } from '../types/finance';

export const SOLVED_PROBLEMS: SolvedProblem[] = [
  // ============================================================================
  // RIGHTS OFFERINGS (Problems 1–3 of 15)
  // ============================================================================
  {
    id: 'prob-rights-novatech',
    topicId: 'rights_offerings',
    title: 'NovaTech Industries — Rights Ratio, Ex-Rights Price & Layla’s 15% Position',
    sourceLabel: 'Midterm 2 Revision · Problem 1 of 15',
    difficulty: 'Core',
    prompt:
      'NovaTech Industries has 2,400,000 shares outstanding trading rights-on at \\(M\\) = $30.00 per share. Layla owns 360,000 shares (15% of the firm). NovaTech announces a rights offering of 400,000 new shares at a subscription price of \\(S\\) = $18.00 per share. Determine: (a) rights required per new share (\\(N\\)), (b) theoretical ex-rights share price (\\(P_{\\text{ex}}\\)) and value of one right (\\(R\\)), and (c) Layla’s ownership percentage and net wealth if she exercises all rights versus sells all rights.',
    givenData: [
      { label: 'Old Shares (\\(N_{\\text{old}}\\))', value: '2,400,000' },
      { label: 'Layla’s Holdings', value: '360,000 sh (15%)' },
      { label: 'New Shares / \\(S\\)', value: '400,000 sh @ $18.00' },
      { label: 'Market Price (\\(M\\))', value: '$30.00' },
    ],
    instructorExample: {
      title: 'Midterm 2 Deck Reference — Rights Offering Mechanics',
      summary:
        'Each existing share receives 1 right. Divide old shares by new shares to get \\(N\\), average \\(N\\) shares at \\(M\\) with 1 new share at \\(S\\) to obtain \\(P_{\\text{ex}}\\), and confirm \\(M - P_{\\text{ex}} = R\\). Exercising preserves 15% ownership; selling dilutes ownership but keeps total wealth unchanged.',
      formulaAnchorLatex:
        'N = \\frac{N_{\\text{old}}}{N_{\\text{new}}}, \\qquad P_{\\text{ex}} = \\frac{N \\cdot M + S}{N + 1}, \\qquad R = M - P_{\\text{ex}} = \\frac{M - S}{N + 1}',
    },
    logicalExplanation: {
      en: {
        intuition:
          'NovaTech is selling 400,000 new shares at a $12.00 discount below the $30.00 market price. Blending cheaper new shares into the existing pool lowers the average post-offering share price to \\(P_{\\text{ex}}\\), while giving existing owners like Layla valuable rights worth \\(R\\) that exactly compensate for the price drop.',
        whyFormula:
          'Because every 6 existing shares worth $30.00 are paired with 1 new share worth $18.00, the weighted average across \\((N + 1) = 7\\) shares fixes \\(P_{\\text{ex}}\\) = $28.29 and \\(R\\) = $1.71.',
        howItConnects:
          'Layla starts with $10,800,000 in stock. Whether she invests $1,080,000 to buy 60,000 new shares (keeping her exact 15% stake) or sells her 360,000 rights for $617,142.86 cash (diluting to 12.86%), her net wealth remains $10,800,000.',
      },
      ar: {
        intuition:
          'تبيع شركة NovaTech عدد 400,000 سهم جديد بخصم $12.00 أقل من سعر السوق ($30.00). خلط أسهم أرخص مع الأسهم القائمة يخفض متوسط السعر النظري بعد الطرح إلى \\(P_{\\text{ex}}\\)، لكن المساهمين القدامى مثل ليلى يحصلون على حقوق أولوية بقيمة \\(R\\) تعوّضهم تماماً عن هذا الانخفاض.',
        whyFormula:
          'بما أن كل 6 أسهم قديمة بسعر $30.00 يقابلها سهم جديد واحد بسعر $18.00، نأخذ المتوسط المرجّح على \\((N + 1) = 7\\) أسهم لنحصل على \\(P_{\\text{ex}}\\) = $28.29 وقيمة الحق \\(R\\) = $1.71.',
        howItConnects:
          'تبدأ ليلى بثروة قدرها $10,800,000. سواء دفعت $1,080,000 لشراء 60,000 سهم جديد (لتحافظ على نسبة 15%) أو باعت حقوقها الـ 360,000 مقابل $617,142.86 نقداً (لتنخفض نسبتها إلى 12.86%)، تبقى ثروتها الصافية ثابتة تماماً عند $10,800,000.',
      },
    },
    steps: [
      {
        title: 'Calculate Rights Required per New Share (N)',
        explanation: 'Divide existing shares (2,400,000) by new shares issued (400,000). Total funds raised equal 400,000 × $18.00 = $7,200,000.',
        formulaLatex: 'N = \\frac{2{,}400{,}000}{400{,}000} = 6\\text{ rights per new share}',
      },
      {
        title: 'Compute Ex-Rights Share Price & Value of One Right',
        explanation: 'Weight 6 existing shares at $30.00 and 1 new share at $18.00 across 7 total shares, then verify parity \\(M - P_{\\text{ex}} = R\\).',
        formulaLatex:
          'P_{\\text{ex}} = \\frac{6(\\$30.00) + \\$18.00}{6 + 1} = \\frac{\\$198.00}{7} = \\$28.29\\;(\\$28.2857), \\qquad R = \\frac{\\$30.00 - \\$18.00}{7} = \\$1.71\\;(\\$1.7143)',
      },
      {
        title: 'Evaluate Layla Exercising All 360,000 Rights',
        explanation: 'Layla’s 360,000 rights let her buy 360,000 / 6 = 60,000 new shares for $1,080,000 cash. Total firm shares rise to 2,800,000.',
        formulaLatex:
          '\\text{Ownership} = \\frac{420{,}000}{2{,}800{,}000} = 15.00\\%, \\qquad \\text{Net Wealth} = 420{,}000(\\$28.2857) - \\$1{,}080{,}000 = \\$10{,}800{,}000',
      },
      {
        title: 'Evaluate Layla Selling All 360,000 Rights',
        explanation: 'Layla keeps 360,000 ex-rights shares and receives cash from selling her rights at $1.7143 each. Wealth stays invariant while ownership dilutes.',
        formulaLatex:
          '\\text{Ownership} = \\frac{360{,}000}{2{,}800{,}000} = 12.86\\%, \\qquad \\text{Total Wealth} = 360{,}000(\\$28.2857) + 360{,}000(\\$1.7143) = \\$10{,}182{,}857.14 + \\$617{,}142.86 = \\$10{,}800{,}000',
      },
    ],
    finalAnswer:
      '\\(N\\) = 6 rights · \\(P_{\\text{ex}}\\) = $28.29 · \\(R\\) = $1.71 · Layla buys 60,000 sh ($1,080,000) to keep 15% or sells rights for $617,142.86 (12.86% stake); Net Wealth = $10,800,000 in both cases',
    examPitfall:
      'Keep full unrounded fractions (198/7 and 12/7) during intermediate wealth checks so Layla’s net wealth reconciles to exactly $10,800,000 without rounding drift.',
  },
  {
    id: 'prob-rights-zenith',
    topicId: 'rights_offerings',
    title: 'Zenith Corp. — 10-for-1 Rights Issue & Omar’s 5% Stake',
    sourceLabel: 'Midterm 2 Revision · Problem 2 of 15',
    difficulty: 'Core',
    prompt:
      'Zenith Corp. has 5,000,000 shares outstanding trading rights-on at \\(M\\) = $20.00 per share. Omar owns 250,000 shares (5% of the firm). Zenith issues 500,000 new shares via a rights offering at \\(S\\) = $12.00 per share. Calculate: (a) rights required per new share (\\(N\\)), (b) theoretical ex-rights price (\\(P_{\\text{ex}}\\)) and right value (\\(R\\)), and (c) Omar’s ownership and wealth under exercising versus selling all rights.',
    givenData: [
      { label: 'Old Shares (\\(N_{\\text{old}}\\))', value: '5,000,000' },
      { label: 'Omar’s Holdings', value: '250,000 sh (5%)' },
      { label: 'New Shares / \\(S\\)', value: '500,000 sh @ $12.00' },
      { label: 'Market Price (\\(M\\))', value: '$20.00' },
    ],
    instructorExample: {
      title: 'Midterm 2 Deck Reference — Large-N Low-Dilution Rights Issue',
      summary:
        'When \\(N = 10\\) is large, new shares represent only a small fraction of total equity (500,000 / 5,500,000 = 9.09%), so the ex-rights price drop and right value \\(R = \\$8 / 11 = \\$0.73\\) are modest compared with deeper issues.',
      formulaAnchorLatex:
        'P_{\\text{ex}} = \\frac{10(\\$20.00) + \\$12.00}{10 + 1} = \\$19.27, \\qquad R = \\frac{\\$20.00 - \\$12.00}{11} = \\$0.73',
    },
    logicalExplanation: {
      en: {
        intuition:
          'Because Zenith is issuing only 1 new share for every 10 existing shares, the discounted $12.00 subscription price pulls the $20.00 stock price down by only $0.73. Every existing share loses $0.73 in price but receives one right worth $0.73.',
        whyFormula:
          'Dividing total post-offering value ($100,000,000 old equity + $6,000,000 new cash = $106,000,000) by 5,500,000 total shares gives the exact same \\(P_{\\text{ex}}\\) = $19.2727 as \\((10M + S)/11\\).',
        howItConnects:
          'Omar begins with $5,000,000 in Zenith stock. Exercising requires $300,000 to buy 25,000 new shares and keeps his 5.0% stake; selling his 250,000 rights yields $181,818.18 cash while diluting him to 4.55%—preserving $5,000,000 net wealth either way.',
      },
      ar: {
        intuition:
          'لأن شركة Zenith تصدر سهماً جديداً واحداً فقط مقابل كل 10 أسهم قديمة، فإن تأثير سعر الاكتتاب المخفض ($12.00) يكون خفيفاً؛ فينخفض السهم من $20.00 إلى $19.27 فقط، ويحصل كل سهم قديم على حق قيمته $0.73 يعوّض هذا الهبوط.',
        whyFormula:
          'قسمة إجمالي قيمة الشركة بعد الطرح ($100M قديمة + $6M كاش جديد = $106M) على 5,500,000 سهم تعطي نفس النتيجة \\(P_{\\text{ex}}\\) = $19.2727 تماماً مثل معادلة \\((10M + S)/11\\).',
        howItConnects:
          'يمتلك عمر أسهماً بقيمة $5,000,000 قبل الطرح. إذا مارس حقوقه يدفع $300,000 لشراء 25,000 سهم جديد ويحافظ على نسبة 5%؛ وإذا باع حقوقه يقبض $181,818.18 نقداً وتنخفض نسبته إلى 4.55%، وتظل ثروته الصافية $5,000,000 في الحالتين.',
      },
    },
    steps: [
      {
        title: 'Calculate Rights Ratio (N) & Total Funds Raised',
        explanation: 'Divide 5,000,000 old shares by 500,000 new shares. Gross proceeds equal 500,000 × $12.00 = $6,000,000.',
        formulaLatex: 'N = \\frac{5{,}000{,}000}{500{,}000} = 10\\text{ rights per new share}',
      },
      {
        title: 'Compute Ex-Rights Share Price & Right Value',
        explanation: 'Apply the cum-rights formulas with denominator \\(N + 1 = 11\\) and confirm parity.',
        formulaLatex:
          'P_{\\text{ex}} = \\frac{10(\\$20.00) + \\$12.00}{11} = \\frac{\\$212.00}{11} = \\$19.27\\;(\\$19.2727), \\qquad R = \\frac{\\$20.00 - \\$12.00}{11} = \\$0.73\\;(\\$0.7273)',
      },
      {
        title: 'Evaluate Omar Exercising All 250,000 Rights',
        explanation: 'Omar subscribes to 250,000 / 10 = 25,000 new shares at $12.00 ($300,000 cash outlay) out of 5,500,000 total shares.',
        formulaLatex:
          '\\text{Ownership} = \\frac{275{,}000}{5{,}500{,}000} = 5.00\\%, \\qquad \\text{Net Wealth} = 275{,}000(\\$19.2727) - \\$300{,}000 = \\$5{,}300{,}000 - \\$300{,}000 = \\$5{,}000{,}000',
      },
      {
        title: 'Evaluate Omar Selling All 250,000 Rights',
        explanation: 'Omar sells 250,000 rights at $0.7273 each while holding 250,000 ex-rights shares.',
        formulaLatex:
          '\\text{Ownership} = \\frac{250{,}000}{5{,}500{,}000} = 4.55\\%, \\qquad \\text{Total Wealth} = \\$4{,}818{,}181.82 + \\$181{,}818.18 = \\$5{,}000{,}000',
      },
    ],
    finalAnswer:
      '\\(N\\) = 10 rights · \\(P_{\\text{ex}}\\) = $19.27 · \\(R\\) = $0.73 · Omar buys 25,000 sh ($300,000) to keep 5% or sells rights for $181,818.18 (4.55% stake); Net Wealth = $5,000,000',
    examPitfall:
      'Do not divide ($20.00 − $12.00) by 10 ($0.80); starting from the cum-rights price \\(M\\) always requires dividing by \\(N + 1 = 11\\) to get $0.73.',
  },
  {
    id: 'prob-rights-atlas',
    topicId: 'rights_offerings',
    title: 'Atlas Materials — Deep-Discount 3-for-1 Rights Issue & Fatima’s 15% Position',
    sourceLabel: 'Midterm 2 Revision · Problem 3 of 15',
    difficulty: 'Intermediate',
    prompt:
      'Atlas Materials has 1,800,000 shares outstanding trading rights-on at \\(M\\) = $15.00 per share. Fatima owns 270,000 shares (15% of the firm). Atlas announces a rights offering of 600,000 new shares at \\(S\\) = $8.00 per share. Determine: (a) rights required per new share (\\(N\\)), (b) theoretical ex-rights share price (\\(P_{\\text{ex}}\\)) and right value (\\(R\\)), and (c) Fatima’s ownership and wealth if she exercises all rights, sells all rights, or lets them expire.',
    givenData: [
      { label: 'Old Shares (\\(N_{\\text{old}}\\))', value: '1,800,000' },
      { label: 'Fatima’s Holdings', value: '270,000 sh (15%)' },
      { label: 'New Shares / \\(S\\)', value: '600,000 sh @ $8.00' },
      { label: 'Market Price (\\(M\\))', value: '$15.00' },
    ],
    instructorExample: {
      title: 'Midterm 2 Deck Reference — Exact-Decimal Rights Valuation & Expiry Loss',
      summary:
        'With \\(N = 3\\), every 4 post-offering shares combine 3 old shares ($45.00) and 1 new share ($8.00), producing exact dollar results: \\(P_{\\text{ex}}\\) = $13.25 and \\(R\\) = $1.75. Allowing rights to expire causes an immediate wealth loss of \\(270{,}000 \\times \\$1.75\\) = $472,500.',
      formulaAnchorLatex:
        'P_{\\text{ex}} = \\frac{3(\\$15.00) + \\$8.00}{4} = \\$13.25, \\qquad R = \\$15.00 - \\$13.25 = \\$1.75',
    },
    logicalExplanation: {
      en: {
        intuition:
          'Because Atlas is issuing a large block of new shares (one-third of existing shares) at a steep discount ($8.00 vs. $15.00), each right carries a substantial $1.75 value. Fatima must either exercise or sell—ignoring her rights would throw away $472,500.',
        whyFormula:
          'Three old shares ($45.00) plus 1 new share ($8.00) equal $53.00 across 4 shares, fixing \\(P_{\\text{ex}}\\) = $13.25. Both \\((M - S)/(N + 1)\\) and \\((P_{\\text{ex}} - S)/N\\) confirm \\(R\\) = $1.75.',
        howItConnects:
          'Fatima’s pre-issue stake is worth $4,050,000. Exercising costs $720,000 for 90,000 new shares (preserving 15.0% ownership and $4,050,000 net wealth); selling rights yields $472,500 cash (11.25% ownership, $4,050,000 wealth); letting them lapse drops her wealth to $3,577,500.',
      },
      ar: {
        intuition:
          'لأن شركة Atlas تصدر عدداً كبيراً من الأسهم الجديدة (ثلث الأسهم القائمة) بخصم كبير ($8.00 مقارنة بـ $15.00)، تكون قيمة الحق الواحد مرتفعة جداً ($1.75). لذلك يجب على فاطمة إما ممارسة الحقوق أو بيعها، لأن إهمالها سيسبب خسارة فورية قدرها $472,500.',
        whyFormula:
          'ثلاثة أسهم قديمة ($45.00) زائد سهم جديد ($8.00) تساوي $53.00 موزعة على 4 أسهم، مما يعطي سعراً دقيقاً \\(P_{\\text{ex}}\\) = $13.25 وقيمة حق \\(R\\) = $1.75.',
        howItConnects:
          'قيمة أسهم فاطمة قبل الطرح هي $4,050,000. ممارسة الحقوق تكلفها $720,000 لشراء 90,000 سهم جديد (وتحافظ على 15% وثروة صافية $4,050,000)، وبيع الحقوق يمنحها $472,500 كاش (بنسبة ملكية 11.25% ونفس الثروة $4,050,000)، بينما ترك الحقوق تنتهي يخفض ثروتها إلى $3,577,500.',
      },
    },
    steps: [
      {
        title: 'Calculate Rights Required per New Share (N)',
        explanation: 'Divide 1,800,000 old shares by 600,000 new shares. Proceeds raised = 600,000 × $8.00 = $4,800,000.',
        formulaLatex: 'N = \\frac{1{,}800{,}000}{600{,}000} = 3\\text{ rights per new share}',
      },
      {
        title: 'Compute Exact Ex-Rights Price & Value of One Right',
        explanation: 'Average 3 old shares at $15.00 and 1 new share at $8.00 across 4 shares, then verify parity.',
        formulaLatex:
          'P_{\\text{ex}} = \\frac{3(\\$15.00) + \\$8.00}{3 + 1} = \\frac{\\$53.00}{4} = \\$13.25, \\qquad R = \\frac{\\$15.00 - \\$8.00}{4} = \\$1.75 \\quad (\\$15.00 - \\$13.25 = \\$1.75\\;\\checkmark)',
      },
      {
        title: 'Fatima Exercises All 270,000 Rights',
        explanation: 'Fatima buys 270,000 / 3 = 90,000 new shares for $720,000 cash. Total shares rise to 2,400,000.',
        formulaLatex:
          '\\text{Ownership} = \\frac{360{,}000}{2{,}400{,}000} = 15.00\\%, \\qquad \\text{Net Wealth} = 360{,}000(\\$13.25) - \\$720{,}000 = \\$4{,}770{,}000 - \\$720{,}000 = \\$4{,}050{,}000',
      },
      {
        title: 'Fatima Sells All Rights vs. Lets Them Expire',
        explanation: 'Selling 270,000 rights at $1.75 yields $472,500 cash; expiring forfeits that exact amount.',
        formulaLatex:
          '\\text{Sell: } 270{,}000(\\$13.25) + \\$472{,}500 = \\$4{,}050{,}000\\;(11.25\\%\\text{ stake}) \\quad | \\quad \\text{Expire: } \\$3{,}577{,}500\\;(-\\$472{,}500\\text{ loss})',
      },
    ],
    finalAnswer:
      '\\(N\\) = 3 rights · \\(P_{\\text{ex}}\\) = $13.25 · \\(R\\) = $1.75 · Fatima Exercise/Sell Wealth = $4,050,000 (15.0% vs. 11.25% stake) · Expire Loss = -$472,500',
    examPitfall:
      'Remember to deduct the $720,000 cash paid when calculating Fatima’s net wealth under the exercise option—otherwise you double-count her new investment.',
  },

  // ============================================================================
  // IPO UNDERPRICING (Problems 4–5 of 15)
  // ============================================================================
  {
    id: 'prob-ipo-horizon',
    topicId: 'ipo_underpricing',
    title: 'Horizon Robotics — First-Day IPO Underpricing & Money Left on the Table',
    sourceLabel: 'Midterm 2 Revision · Problem 4 of 15',
    difficulty: 'Core',
    prompt:
      'Horizon Robotics goes public by issuing 12,000,000 shares at an IPO offer price of \\(P_0\\) = $18.00 per share. At the end of its first day of trading, the stock closes at \\(P_1\\) = $24.30 per share. Compute: (a) gross proceeds raised by the firm, (b) percentage first-day underpricing (initial return \\(\\text{IR}\\)), and (c) total Money Left on the Table (\\(\\text{MLOT}\\)).',
    givenData: [
      { label: 'Shares Issued (\\(N_{\\text{shares}}\\))', value: '12,000,000' },
      { label: 'IPO Offer Price (\\(P_0\\))', value: '$18.00' },
      { label: 'First-Day Close (\\(P_1\\))', value: '$24.30' },
      { label: 'Per-Share Pop', value: '+$6.30 / share' },
    ],
    instructorExample: {
      title: 'Midterm 2 Deck Reference — Measuring Indirect IPO Cost',
      summary:
        'IPO underpricing measures the first-day return relative to the offer price \\(P_0\\). Multiplying the per-share price jump \\((P_1 - P_0)\\) by total shares issued gives Money Left on the Table—the additional capital Horizon Robotics could have raised at the Day-1 market price.',
      formulaAnchorLatex:
        '\\text{IR} = \\frac{P_1 - P_0}{P_0}, \\qquad \\text{MLOT} = (P_1 - P_0) \\times N_{\\text{shares}}',
    },
    logicalExplanation: {
      en: {
        intuition:
          'Investors who received shares at $18.00 earned an immediate $6.30 per-share windfall on Day 1. For Horizon Robotics’ pre-IPO owners, however, that $6.30 per share multiplied across 12,000,000 shares ($75,600,000) represents cash left on the table.',
        whyFormula:
          'Initial return divides the dollar pop ($6.30) by the offer price ($18.00) because $18.00 is the investor’s initial cost basis. \\(\\text{MLOT}\\) scales that per-share underpricing across all 12,000,000 primary shares sold.',
        howItConnects:
          'Notice the exact cross-check: Gross Proceeds ($216,000,000) × Underpricing % (35.00%) = $75,600,000, matching \\((P_1 - P_0) \\times N_{\\text{shares}}\\) to the penny.',
      },
      ar: {
        intuition:
          'المستثمرون الذين اشتروا السهم بسعر الطرح $18.00 حققوا مكسباً فورياً قدره $6.30 للسهم في اليوم الأول. لكن بالنسبة للملاك الأصليين لشركة Horizon Robotics، فإن هذا الفارق مضروباً في 12,000,000 سهم ($75,600,000) يمثل مالاً متروكاً على الطاولة كان بإمكان الشركة جمعه.',
        whyFormula:
          'نقسم الزيادة السعرية ($6.30) على سعر الطرح الأصلي \\(P_0\\) ($18.00) وليس على سعر الإغلاق لأن $18.00 هو السعر الذي دُفع في الاكتتاب، ثم نضرب الفارق في عدد الأسهم المطروحة لحساب \\(\\text{MLOT}\\).',
        howItConnects:
          'للتحقق السريع من حلك: إجمالي حصيلة الطرح ($216,000,000) × نسبة التسعير المنخفض (35.00%) = $75,600,000 بالضبط.',
      },
    },
    steps: [
      {
        title: 'Compute Gross IPO Proceeds',
        explanation: 'Multiply total shares issued (12,000,000) by the offer price ($18.00).',
        formulaLatex: '\\text{Gross Proceeds} = 12{,}000{,}000 \\times \\$18.00 = \\$216{,}000{,}000',
      },
      {
        title: 'Calculate First-Day Underpricing (Initial Return)',
        explanation: 'Divide the Day-1 dollar gain ($24.30 − $18.00 = $6.30) by the offer price ($18.00).',
        formulaLatex: '\\text{IR} = \\frac{\\$24.30 - \\$18.00}{\\$18.00} = \\frac{\\$6.30}{\\$18.00} = 35.00\\%',
      },
      {
        title: 'Compute Money Left on the Table (MLOT)',
        explanation: 'Multiply the per-share underpricing ($6.30) by 12,000,000 shares issued.',
        formulaLatex: '\\text{MLOT} = (\\$24.30 - \\$18.00) \\times 12{,}000{,}000 = \\$75{,}600{,}000',
      },
    ],
    finalAnswer: 'Gross Proceeds = $216,000,000 · Underpricing (\\(\\text{IR}\\)) = 35.00% · \\(\\text{MLOT}\\) = $75,600,000',
    examPitfall:
      'Never divide \\((P_1 - P_0)\\) by the closing price \\(P_1\\) ($24.30); IPO initial return always uses the offer price \\(P_0\\) ($18.00) in the denominator.',
  },
  {
    id: 'prob-ipo-bluewave',
    topicId: 'ipo_underpricing',
    title: 'BlueWave Analytics — IPO Underpricing & Indirect Cost Quantification',
    sourceLabel: 'Midterm 2 Revision · Problem 5 of 15',
    difficulty: 'Core',
    prompt:
      'BlueWave Analytics issues 6,500,000 shares in its initial public offering at an offer price of \\(P_0\\) = $14.00 per share. On the first day of public trading, the stock closes at \\(P_1\\) = $17.50 per share. Calculate: (a) gross proceeds raised, (b) first-day percentage underpricing (\\(\\text{IR}\\)), and (c) Money Left on the Table (\\(\\text{MLOT}\\)).',
    givenData: [
      { label: 'Shares Issued (\\(N_{\\text{shares}}\\))', value: '6,500,000' },
      { label: 'IPO Offer Price (\\(P_0\\))', value: '$14.00' },
      { label: 'First-Day Close (\\(P_1\\))', value: '$17.50' },
      { label: 'Per-Share Pop', value: '+$3.50 / share' },
    ],
    instructorExample: {
      title: 'Midterm 2 Deck Reference — Underpricing as Wealth Transfer',
      summary:
        'A $3.50 first-day jump on a $14.00 offer price represents exactly 25.00% underpricing. Across 6,500,000 shares, $22,750,000 of potential equity capital is transferred indirectly from pre-IPO shareholders to initial IPO buyers.',
      formulaAnchorLatex:
        '\\text{IR} = \\frac{\\$17.50 - \\$14.00}{\\$14.00} = 25.00\\%, \\qquad \\text{MLOT} = \\$3.50 \\times 6{,}500{,}000 = \\$22{,}750{,}000',
    },
    logicalExplanation: {
      en: {
        intuition:
          'When BlueWave’s stock jumps from $14.00 to $17.50 on Day 1, the market is signaling the shares were worth $113,750,000 in total—yet BlueWave raised only $91,000,000 gross at the offer price.',
        whyFormula:
          'The $22,750,000 gap between Day-1 market value ($113,750,000) and gross proceeds ($91,000,000) is identically equal to \\((P_1 - P_0) \\times N_{\\text{shares}}\\), and dividing by gross proceeds confirms 25.00% underpricing.',
        howItConnects:
          'Even before paying a single dollar of underwriting spread or legal fees, BlueWave’s existing owners already incurred an indirect cost equal to 25% of gross proceeds.',
      },
      ar: {
        intuition:
          'عندما يقفز سهم BlueWave من $14.00 إلى $17.50 في أول يوم تداول، فالسوق يقيّم الأسهم المطروحة بـ $113,750,000 بينما لم تجمع الشركة سوى $91,000,000 بسعر الطرح.',
        whyFormula:
          'الفارق البالغ $22,750,000 بين قيمة الإغلاق في اليوم الأول وحصيلة الطرح يساوي تماماً \\((P_1 - P_0) \\times N_{\\text{shares}}\\)، وقسمته على حصيلة الطرح تؤكد أن نسبة التسعير المنخفض هي 25.00%.',
        howItConnects:
          'حتى قبل دفع عمولة بنك الاستثمار والمصاريف القانونية، تكبد الملاك الأصليون تكلفة غير مباشرة تعادل 25% من إجمالي حصيلة الطرح.',
      },
    },
    steps: [
      {
        title: 'Compute Gross Proceeds & Day-1 Market Value',
        explanation: 'Compare capital raised at $14.00 with end-of-day market valuation at $17.50.',
        formulaLatex:
          '\\text{Gross Proceeds} = 6{,}500{,}000 \\times \\$14.00 = \\$91{,}000{,}000, \\qquad \\text{Day-1 Value} = 6{,}500{,}000 \\times \\$17.50 = \\$113{,}750{,}000',
      },
      {
        title: 'Calculate Percentage Underpricing (Initial Return)',
        explanation: 'Divide the $3.50 per-share price jump by the $14.00 offer price.',
        formulaLatex: '\\text{IR} = \\frac{\\$17.50 - \\$14.00}{\\$14.00} = \\frac{\\$3.50}{\\$14.00} = 25.00\\%',
      },
      {
        title: 'Compute Money Left on the Table (MLOT)',
        explanation: 'Multiply the $3.50 underpricing per share by 6,500,000 shares (or subtract Gross Proceeds from Day-1 Value).',
        formulaLatex: '\\text{MLOT} = (\\$17.50 - \\$14.00) \\times 6{,}500{,}000 = \\$22{,}750{,}000',
      },
    ],
    finalAnswer: 'Gross Proceeds = $91,000,000 · Underpricing (\\(\\text{IR}\\)) = 25.00% · \\(\\text{MLOT}\\) = $22,750,000',
    examPitfall:
      'Keep track of share units carefully (6.5 million shares, not 6.0 million); double-check \\(\\text{MLOT} = \\text{Gross Proceeds} \\times \\text{IR}\\).',
  },

  // ============================================================================
  // BOND VALUATION (Problems 6–8 of 15)
  // ============================================================================
  {
    id: 'prob-bond-coastal',
    topicId: 'bond_valuation',
    title: 'Coastal Rail — 12-Year Semi-Annual Discount Bond Valuation',
    sourceLabel: 'Midterm 2 Revision · Problem 6 of 15',
    difficulty: 'Core',
    prompt:
      'Coastal Rail has 12-year corporate bonds outstanding with a $1,000 face value and an 8.0% annual coupon rate paid semi-annually. If the bond’s annual yield to maturity (\\(\\text{YTM}\\)) is 10.0%, calculate the bond’s current market price \\(P_B\\) and state whether it trades at a premium, par, or discount.',
    givenData: [
      { label: 'Face Value (\\(F\\))', value: '$1,000' },
      { label: 'Coupon Rate (Semi-Annual)', value: '8.0% ($40 / 6 mos)' },
      { label: 'Maturity (\\(n\\))', value: '12 years (24 periods)' },
      { label: 'Annual YTM (\\(r\\))', value: '10.0% (5.0% / period)' },
    ],
    instructorExample: {
      title: 'Midterm 2 Deck Reference — Semi-Annual Discount Bond Pricing',
      summary:
        'For semi-annual bonds, halve the annual coupon ($80 / 2 = $40), halve the annual YTM (10% / 2 = 5%), and double the years to maturity (12 × 2 = 24). Since Coupon Rate (8%) < YTM (10%), Coastal Rail MUST price below $1,000.',
      formulaAnchorLatex:
        'P_B = \\frac{C}{2}\\left[\\frac{1 - (1 + r/2)^{-2n}}{r/2}\\right] + \\frac{F}{(1 + r/2)^{2n}}',
    },
    logicalExplanation: {
      en: {
        intuition:
          'Coastal Rail pays an 8.0% coupon while investors can earn 10.0% on comparable bonds today. Because its coupon is below market yields, buyers will only purchase this bond at a discount below $1,000 so that the extra $137.99 price gain over 12 years brings their total return up to 10.0%.',
        whyFormula:
          'Payments arrive every 6 months, so we convert all three inputs to a 6-month clock: $40 coupon per half-year, 5.0% periodic discount rate, and 24 semi-annual periods.',
        howItConnects:
          'Always check the Coupon vs. YTM rule before pressing equals: 8% < 10% guarantees a Discount Bond (\\(P_B < \\$1{,}000\\)), instantly confirming $862.01 is in the right direction.',
      },
      ar: {
        intuition:
          'يدفع سند Coastal Rail كوبوناً بنسبة 8% بينما يمنح السوق حالياً عائداً قدره 10%. وبما أن فائدة السند أقل من السوق، لن يشتريه أحد بـ $1,000؛ بل يجب أن يُباع بخصم تحت القيمة الاسمية حتى يعوّض الفارق السعري المشتري ويرفع عائده الإجمالي إلى 10%.',
        whyFormula:
          'لأن الكوبون يُدفع مرتين في السنة، نحوّل كل المعطيات إلى وحدة "نصف السنة": الكوبون $40، ومعدل الخصم 5% للفترة، وعدد الفترات 24 فترة نصف سنوية.',
        howItConnects:
          'تحقق دائماً من قاعدة المقارنة قبل الحساب: الكوبون (8%) أقل من الـ \\(\\text{YTM}\\) (10%)، وهذا يضمن فوراً أن السند Discount Bond بسعر أقل من $1,000 (وهو $862.01).',
      },
    },
    steps: [
      {
        title: 'Convert Annual Terms to Semi-Annual Basis',
        explanation: 'Halve the $80 annual coupon and 10% YTM, and double the 12-year maturity.',
        formulaLatex: 'C/2 = \\frac{\\$80}{2} = \\$40, \\qquad r/2 = \\frac{10\\%}{2} = 5\\%, \\qquad N = 12 \\times 2 = 24',
      },
      {
        title: 'Discount the 24 Semi-Annual Coupons',
        explanation: 'Use the 24-period annuity factor at 5.0% (\\(\\text{AF}_{24, 5\\%} = 13.79864\\)).',
        formulaLatex: '\\text{PV}_{\\text{coupons}} = \\$40\\left[\\frac{1 - (1.05)^{-24}}{0.05}\\right] = \\$40(13.79864) = \\$551.95',
      },
      {
        title: 'Discount the $1,000 Face Value & Sum Total Price',
        explanation: 'Discount $1,000 back 24 periods at 5.0% and add to coupon PV.',
        formulaLatex: '\\text{PV}_{\\text{face}} = \\frac{\\$1{,}000}{(1.05)^{24}} = \\$310.07 \\implies P_B = \\$551.95 + \\$310.07 = \\$862.01',
      },
    ],
    finalAnswer: '\\(P_B\\) = $862.01 · Discount Bond (Coupon Rate 8% < YTM 10%)',
    examPitfall:
      'Forgetting to double 12 years to 24 periods while halving YTM to 5% is the #1 semi-annual bond error—always adjust all three inputs (\\(C/2\\), \\(r/2\\), \\(2n\\)) together.',
  },
  {
    id: 'prob-bond-metro',
    topicId: 'bond_valuation',
    title: 'Metro Water — 6-Year Semi-Annual Premium Bond Valuation',
    sourceLabel: 'Midterm 2 Revision · Problem 7 of 15',
    difficulty: 'Core',
    prompt:
      'Metro Water issued 6-year municipal/utility bonds with a $1,000 face value and a 5.0% annual coupon rate paid semi-annually. If the current market yield to maturity is 4.0% APR (compounded semi-annually), determine the bond’s current market price \\(P_B\\) and classify it as a premium, par, or discount bond.',
    givenData: [
      { label: 'Face Value (\\(F\\))', value: '$1,000' },
      { label: 'Coupon Rate (Semi-Annual)', value: '5.0% ($25 / 6 mos)' },
      { label: 'Maturity (\\(n\\))', value: '6 years (12 periods)' },
      { label: 'Annual YTM (\\(r\\))', value: '4.0% (2.0% / period)' },
    ],
    instructorExample: {
      title: 'Midterm 2 Deck Reference — Semi-Annual Premium Bond Pricing',
      summary:
        'Convert to 12 semi-annual periods of $25 coupons discounted at 2.0% per period. Because Metro Water’s 5.0% coupon exceeds the 4.0% market yield, investors bid the bond up above par to $1,052.88.',
      formulaAnchorLatex:
        'P_B = \\$25\\left[\\frac{1 - (1.02)^{-12}}{0.02}\\right] + \\frac{\\$1{,}000}{(1.02)^{12}} = \\$1{,}052.88',
    },
    logicalExplanation: {
      en: {
        intuition:
          'Metro Water promises a 5.0% coupon in a market where similar bonds only pay 4.0%. Because investors get an extra $5.00 every six months compared with a 4% par bond, they are willing to pay a $52.88 premium above $1,000.',
        whyFormula:
          'Semi-annual compounding splits the $50 annual coupon into twelve $25 payments and splits the 4.0% APR into 2.0% per half-year across 12 periods.',
        howItConnects:
          'Notice the intuition shortcut: the extra $5.00 semi-annual coupon discounted for 12 periods at 2.0% equals $5.00 × 10.57534 = $52.88, which added to $1,000 par gives the exact $1,052.88 price!',
      },
      ar: {
        intuition:
          'يدفع سند Metro Water كوبوناً بنسبة 5% بينما يكتفي السوق بعائد 4% فقط. لأن السند يمنح المستثمر فائدة أعلى من السوق، يتنافس المشترون عليه فيرتفع سعره بعلاوة فوق $1,000 ليصل إلى $1,052.88.',
        whyFormula:
          'بسبب الدفع نصف السنوي، نقسم الكوبون السنوي ($50) إلى 12 دفعة قيمة كل منها $25، ونقسم العائد السنوي (4%) إلى 2% لكل نصف سنة.',
        howItConnects:
          'للتأكد السريع: بما أن معدل الكوبون (5%) أكبر من \\(\\text{YTM}\\) (4%)، يجب أن يكون السند Premium Bond بسعر أعلى من $1,000.',
      },
    },
    steps: [
      {
        title: 'Convert Annual Terms to Semi-Annual Basis',
        explanation: 'Halve the $50 annual coupon and 4.0% YTM, and double the 6-year maturity.',
        formulaLatex: 'C/2 = \\frac{\\$50}{2} = \\$25, \\qquad r/2 = \\frac{4\\%}{2} = 2\\%, \\qquad N = 6 \\times 2 = 12',
      },
      {
        title: 'Discount the 12 Semi-Annual Coupons',
        explanation: 'Apply the 12-period annuity factor at 2.0% (\\(\\text{AF}_{12, 2\\%} = 10.57534\\)).',
        formulaLatex: '\\text{PV}_{\\text{coupons}} = \\$25\\left[\\frac{1 - (1.02)^{-12}}{0.02}\\right] = \\$25(10.57534) = \\$264.38',
      },
      {
        title: 'Discount Par Value & Sum Total Bond Price',
        explanation: 'Add the present value of $1,000 repaid in 12 half-years ($788.49) to coupon PV ($264.38).',
        formulaLatex: '\\text{PV}_{\\text{face}} = \\frac{\\$1{,}000}{(1.02)^{12}} = \\$788.49 \\implies P_B = \\$264.38 + \\$788.49 = \\$1{,}052.88',
      },
    ],
    finalAnswer: '\\(P_B\\) = $1,052.88 · Premium Bond (Coupon Rate 5% > YTM 4%)',
    examPitfall:
      'Keep full decimals during addition ($264.3835 + $788.4932 = $1,052.8767 → $1,052.88) rather than prematurely rounding intermediate factors.',
  },
  {
    id: 'prob-bond-summit',
    topicId: 'bond_valuation',
    title: 'Summit Power — 8-Year Annual Bond Pricing & Premium/Discount Decision',
    sourceLabel: 'Midterm 2 Revision · Problem 8 of 15',
    difficulty: 'Core',
    prompt:
      'Summit Power has 8-year corporate bonds with a $1,000 face value paying a 9.0% annual coupon (once per year). Comparable bonds in the market currently yield 7.0% YTM. Calculate the bond’s current market price \\(P_B\\), state the Premium vs. Discount decision rule, and compute its current yield (\\(\\text{CY}\\)) and expected capital gains yield (\\(\\text{CGY}\\)).',
    givenData: [
      { label: 'Face Value (\\(F\\))', value: '$1,000' },
      { label: 'Annual Coupon (\\(C\\))', value: '9.0% ($90 / year)' },
      { label: 'Maturity (\\(n\\))', value: '8 years (annual)' },
      { label: 'Market YTM (\\(r\\))', value: '7.0% annual' },
    ],
    instructorExample: {
      title: 'Midterm 2 Deck Reference — Annual Compounding & Premium Decision Rule',
      summary:
        'Because Summit Power pays an ANNUAL coupon (\\(m = 1\\)), do NOT halve the coupon or yield. Use $90 coupons, 7.0% yield, and 8 periods. Since Coupon Rate (9%) > YTM (7%), the bond trades at a Premium ($1,119.43 > $1,000).',
      formulaAnchorLatex:
        'P_B = \\$90\\left[\\frac{1 - (1.07)^{-8}}{0.07}\\right] + \\frac{\\$1{,}000}{(1.07)^8} = \\$1{,}119.43',
    },
    logicalExplanation: {
      en: {
        intuition:
          'Unlike Coastal Rail and Metro Water, Summit Power pays coupons once a year—so there is no division by 2. Paying $90/year when the market requires only 7% makes the bond unusually attractive, lifting its price to a $119.43 premium above par.',
        whyFormula:
          'Discounting 8 annual $90 coupons at 7.0% ($537.42) plus $1,000 principal in 8 years ($582.01) yields $1,119.43. Because \\(\\text{YTM} = \\text{CY} + \\text{CGY}\\), the high 8.04% current yield is paired with a -1.04% annual pull-to-par price drift.',
        howItConnects:
          'Decision Rule: Coupon Rate (9%) > YTM (7%) → Premium Bond (\\(P_B > F\\)) → \\(\\text{Coupon Rate} > \\text{CY} > \\text{YTM}\\) and \\(\\text{CGY} < 0\\).',
      },
      ar: {
        intuition:
          'على عكس السندين السابقين، يدفع سند Summit Power كوبوناً سنوياً مرة واحدة في السنة، لذلك لا نقسم على 2. ولأن كوبون السند (9%) أعلى من عائد السوق (7%)، يُباع السند بعلاوة قدرها $119.43 فوق القيمة الاسمية.',
        whyFormula:
          'نخصم 8 دفعات سنوية بقيمة $90 بمعدل 7% ($537.42) ونضيف القيمة الحالية للـ $1,000 بعد 8 سنوات ($582.01) ليصبح السعر $1,119.43. ثم نقسم الكوبون على السعر لحساب العائد الجاري \\(\\text{CY}\\) ونطرحه من 7% لحساب \\(\\text{CGY}\\).',
        howItConnects:
          'قاعدة القرار: بما أن الكوبون (9%) > عائد السوق (7%)، فالسند Premium Bond (\\(P_B > F\\)) ويكون العائد الرأسمالي \\(\\text{CGY}\\) سالباً (-1.04%) لأن السعر سيهبط تدريجياً نحو $1,000 عند الاستحقاق.',
      },
    },
    steps: [
      {
        title: 'Confirm Annual Compounding & Premium Classification',
        explanation: 'Annual payment frequency means \\(m = 1\\): \\(C\\) = $90, \\(r\\) = 7.0%, \\(n\\) = 8. Since 9% > 7%, expect \\(P_B > \\$1{,}000\\).',
        formulaLatex: '\\text{Coupon Rate } (9\\%) > \\text{YTM } (7\\%) \\implies \\text{Premium Bond } (P_B > \\$1{,}000)',
      },
      {
        title: 'Discount the 8 Annual Coupons & Par Value',
        explanation: 'Apply the 8-year annuity factor at 7.0% (\\(\\text{AF}_{8, 7\\%} = 5.97130\\)) and discount $1,000 back 8 years.',
        formulaLatex:
          'P_B = \\$90(5.97130) + \\frac{\\$1{,}000}{(1.07)^8} = \\$537.42 + \\$582.01 = \\$1{,}119.43',
      },
      {
        title: 'Decompose Current Yield & Capital Gains Yield',
        explanation: 'Verify that a premium bond exhibits negative pull-to-par capital gains yield.',
        formulaLatex: '\\text{CY} = \\frac{\\$90}{\\$1{,}119.43} = 8.04\\%, \\qquad \\text{CGY} = 7.00\\% - 8.04\\% = -1.04\\%',
      },
    ],
    finalAnswer: '\\(P_B\\) = $1,119.43 · Premium Bond (9% > 7%) · \\(\\text{CY}\\) = 8.04% · \\(\\text{CGY}\\) = -1.04%',
    examPitfall:
      'Always check payment frequency first! Students who habitually divide by 2 on an annual-coupon bond will get $1,120.90 instead of $1,119.43.',
  },

  // ============================================================================
  // FLOTATION COSTS (Problems 9–10 of 15)
  // ============================================================================
  {
    id: 'prob-flotation-crestline',
    topicId: 'flotation_costs',
    title: 'Crestline Mining — Gross Proceeds, Shares to Issue & Flotation Burden',
    sourceLabel: 'Midterm 2 Revision · Problem 9 of 15',
    difficulty: 'Core',
    prompt:
      'Crestline Mining needs to raise $45,000,000 in net equity proceeds to fund a mine expansion. The underwriting syndicate charges a 5.0% underwriting spread, and Crestline will incur $800,000 in direct legal, accounting, and registration expenses. If the shares are offered to the public at \\(P_{\\text{offer}}\\) = $40.00 per share, calculate: (a) the gross proceeds Crestline must raise, (b) the number of shares to issue, and (c) total dollar flotation costs (and percentage of gross proceeds).',
    givenData: [
      { label: 'Net Funds Needed', value: '$45,000,000' },
      { label: 'Underwriting Spread (\\(s\\))', value: '5.0%' },
      { label: 'Direct Fixed Expenses', value: '$800,000' },
      { label: 'Offer Price (\\(P_{\\text{offer}}\\))', value: '$40.00 / share' },
    ],
    instructorExample: {
      title: 'Midterm 2 Deck Reference — Gross-Up with Fixed Direct Expenses',
      summary:
        'Add direct fixed expenses ($800,000) to net funds needed ($45,000,000) BEFORE dividing by \\((1 - s)\\). Because the 5% spread is skimmed off the total gross offering size, both the $45,000,000 project cash and the $800,000 expense check must come out of after-spread proceeds.',
      formulaAnchorLatex:
        '\\text{Gross Proceeds} = \\frac{\\text{Net Funds} + \\text{Direct Expenses}}{1 - s}, \\qquad N_{\\text{shares}} = \\frac{\\text{Gross Proceeds}}{P_{\\text{offer}}}',
    },
    logicalExplanation: {
      en: {
        intuition:
          'Crestline must end up with $45,000,000 for its mine AFTER paying $800,000 in fixed legal/filing bills AND paying the investment bank 5% of whatever gross amount is raised. So after the bank takes 5%, Crestline still needs $45,800,000 left over.',
        whyFormula:
          'Since 95% of Gross Proceeds must equal $45,800,000 (\\(0.95 \\times \\text{Gross} = \\$45{,}800{,}000\\)), dividing by \\((1 - 0.05) = 0.95\\) gives the exact gross issue size ($48,210,526.32). Dividing by the $40.00 offer price yields the share count.',
        howItConnects:
          'Verify backward: $48,210,526.32 gross − 5% spread ($2,410,526.32) − $800,000 direct fees = exactly $45,000,000 net funds!',
      },
      ar: {
        intuition:
          'تحتاج شركة Crestline Mining أن يتبقى في حسابها $45,000,000 صافية للمشروع بعد سداد $800,000 مصاريف قانونية ثابتة وبعد أن يقتطع بنك الاستثمار عمولة 5% من إجمالي الطرح. إذن بعد خصم عمولة الـ 5%، يجب أن يتبقى للشركة $45,800,000.',
        whyFormula:
          'لأن 95% من إجمالي حصيلة الطرح يجب أن تساوي $45,800,000، نقسم المجموع ($45,000,000 + $800,000) على \\((1 - 0.05) = 0.95\\) لنصل إلى إجمالي الطرح المطلوب ($48,210,526.32)، ثم نقسمه على سعر الطرح $40.00 لمعرفة عدد الأسهم.',
        howItConnects:
          'تأكد بالحل العكسي: $48,210,526.32 ناقص 5% عمولة ($2,410,526.32) ناقص $800,000 مصاريف مباشرة = $45,000,000 صافية بالضبط!',
      },
    },
    steps: [
      {
        title: 'Compute Required Proceeds After Spread (Before Fixed Expenses)',
        explanation: 'Add net project capital ($45,000,000) and fixed direct expenses ($800,000).',
        formulaLatex: '\\text{Net Needed Before Fixed Fees} = \\$45{,}000{,}000 + \\$800{,}000 = \\$45{,}800{,}000',
      },
      {
        title: 'Gross Up for the 5.0% Underwriting Spread',
        explanation: 'Divide $45,800,000 by \\((1 - 0.05) = 0.95\\) to find total gross offering proceeds.',
        formulaLatex: '\\text{Gross Proceeds} = \\frac{\\$45{,}800{,}000}{1 - 0.05} = \\frac{\\$45{,}800{,}000}{0.95} = \\$48{,}210{,}526.32',
      },
      {
        title: 'Determine Shares to Issue at $40.00 Offer Price',
        explanation: 'Divide gross proceeds by $40.00/share (round up to whole shares so net funds are fully covered).',
        formulaLatex: 'N_{\\text{shares}} = \\frac{\\$48{,}210{,}526.32}{\\$40.00} = 1{,}205{,}263.16 \\approx 1{,}205{,}264\\text{ shares}',
      },
      {
        title: 'Summarize Total Dollar & Percentage Flotation Costs',
        explanation: 'Total flotation cost equals underwriting spread ($2,410,526.32) plus direct expenses ($800,000).',
        formulaLatex:
          '\\text{Total Flotation} = \\$48{,}210{,}526.32 - \\$45{,}000{,}000 = \\$3{,}210{,}526.32 \\quad \\left(6.66\\%\\text{ of Gross Proceeds}\\right)',
      },
    ],
    finalAnswer:
      'Gross Proceeds = $48,210,526.32 · Shares to Issue = 1,205,264 shares (1,205,263.16 exact) · Total Flotation Cost = $3,210,526.32 (6.66% of gross)',
    examPitfall:
      'Do NOT divide only $45,000,000 by 0.95 and add $800,000 afterward—doing so forgets that the $800,000 must also be raised through the offering, which incurs the 5% spread too!',
  },
  {
    id: 'prob-flotation-redwood',
    topicId: 'flotation_costs',
    title: 'Redwood Solar — High-Spread Equity Offering & Share Count Sizing',
    sourceLabel: 'Midterm 2 Revision · Problem 10 of 15',
    difficulty: 'Core',
    prompt:
      'Redwood Solar needs $72,000,000 in net proceeds to finance a utility-scale solar farm. Its underwriters charge an 8.0% underwriting spread, and direct filing, audit, and legal expenses total $1,500,000. At a public offer price of \\(P_{\\text{offer}}\\) = $25.00 per share, compute: (a) gross proceeds required, (b) the number of new shares Redwood must sell, and (c) total flotation costs in dollars and as a percentage of gross proceeds.',
    givenData: [
      { label: 'Net Funds Needed', value: '$72,000,000' },
      { label: 'Underwriting Spread (\\(s\\))', value: '8.0%' },
      { label: 'Direct Fixed Expenses', value: '$1,500,000' },
      { label: 'Offer Price (\\(P_{\\text{offer}}\\))', value: '$25.00 / share' },
    ],
    instructorExample: {
      title: 'Midterm 2 Deck Reference — Full Issuance Cost Accounting',
      summary:
        'Combining $72,000,000 net funds with $1,500,000 direct costs gives $73,500,000 needed after the 8% spread. Dividing by 0.92 yields $79,891,304.35 gross proceeds, or 3,195,653 shares at $25.00.',
      formulaAnchorLatex:
        '\\text{Gross Proceeds} = \\frac{\\$72{,}000{,}000 + \\$1{,}500{,}000}{1 - 0.08} = \\$79{,}891{,}304.35',
    },
    logicalExplanation: {
      en: {
        intuition:
          'Because underwriters keep 8 cents of every gross dollar raised, Redwood Solar keeps only 92 cents per dollar to cover both the $72,000,000 solar project and the $1,500,000 in direct legal/SEC bills.',
        whyFormula:
          'Equating \\(0.92 \\times \\text{Gross Proceeds} = \\$73{,}500{,}000\\) immediately gives the gross offering size ($79,891,304.35), and dividing by $25.00 converts dollars into required shares.',
        howItConnects:
          'Notice how steep an 8% spread plus $1.5M in fees becomes: Redwood must raise nearly $7.89M extra (9.88% of gross proceeds) just to net $72.0M.',
      },
      ar: {
        intuition:
          'لأن بنك الاستثمار يأخذ 8 سنتات من كل دولار يتم جمعه، يتبقى لشركة Redwood Solar 92 سنتاً فقط من كل دولار لتغطية تكلفة المشروع ($72,000,000) والمصاريف القانونية المباشرة ($1,500,000) معاً.',
        whyFormula:
          'نساوي 92% من إجمالي الطرح بمبلغ $73,500,000، فنقسم $73,500,000 على 0.92 لنحصل على إجمالي الطرح المطلوب ($79,891,304.35)، ثم نقسمه على سعر السهم $25.00 لإيجاد عدد الأسهم.',
        howItConnects:
          'لاحظ ضخامة تكلفة الإصدار الفعلية: تحتاج الشركة لجمع $7,891,304.35 إضافية (بنسبة 9.88% من إجمالي الطرح) حتى يصل إلى خزينتها $72,000,000 صافية.',
      },
    },
    steps: [
      {
        title: 'Sum Net Funds Needed & Direct Fixed Expenses',
        explanation: 'Combine $72,000,000 project funding and $1,500,000 fixed issuance fees.',
        formulaLatex: '\\$72{,}000{,}000 + \\$1{,}500{,}000 = \\$73{,}500{,}000',
      },
      {
        title: 'Gross Up for the 8.0% Underwriting Spread',
        explanation: 'Divide $73,500,000 by \\((1 - 0.08) = 0.92\\) to determine gross offering proceeds.',
        formulaLatex: '\\text{Gross Proceeds} = \\frac{\\$73{,}500{,}000}{0.92} = \\$79{,}891{,}304.35',
      },
      {
        title: 'Calculate Number of Shares to Issue',
        explanation: 'Divide gross proceeds by the $25.00 public offer price and round up to whole shares.',
        formulaLatex: 'N_{\\text{shares}} = \\frac{\\$79{,}891{,}304.35}{\\$25.00} = 3{,}195{,}652.17 \\approx 3{,}195{,}653\\text{ shares}',
      },
      {
        title: 'Verify Spread & Total Flotation Cost',
        explanation: 'Spread equals 8% × $79,891,304.35 = $6,391,304.35; adding $1,500,000 gives total flotation cost.',
        formulaLatex:
          '\\text{Total Flotation} = \\$6{,}391{,}304.35 + \\$1{,}500{,}000 = \\$7{,}891{,}304.35 \\quad \\left(9.88\\%\\text{ of Gross Proceeds}\\right)',
      },
    ],
    finalAnswer:
      'Gross Proceeds = $79,891,304.35 · Shares to Issue = 3,195,653 shares (3,195,652.17 exact) · Total Flotation Cost = $7,891,304.35 (9.88% of gross)',
    examPitfall:
      'Never multiply $73,500,000 by 1.08 ($79,380,000)—that understates the required gross offering by over $511,000 and leaves Redwood short of its $72,000,000 target.',
  },

  // ============================================================================
  // UNDERWRITING SPREAD & SYNDICATE COMPENSATION (Problems 11–12 of 15)
  // ============================================================================
  {
    id: 'prob-uw-nexus',
    topicId: 'underwriting_syndicate',
    title: 'Nexus Networks — Gross Spread & Selling Concession Decomposition',
    sourceLabel: 'Midterm 2 Revision · Problem 11 of 15',
    difficulty: 'Core',
    prompt:
      'Nexus Networks conducts an equity offering at an offer price of \\(P_{\\text{offer}}\\) = $55.00 per share and receives net proceeds of \\(P_{\\text{net}}\\) = $51.70 per share from the underwriting syndicate. Within the spread, the management fee is $0.60 per share and the underwriting fee is $1.20 per share. Calculate: (a) the gross underwriting spread in dollars and as a percentage of the offer price, (b) the selling concession per share, and (c) the percentage share of each fee component within the total spread.',
    givenData: [
      { label: 'Offer Price (\\(P_{\\text{offer}}\\))', value: '$55.00 / share' },
      { label: 'Net Proceeds (\\(P_{\\text{net}}\\))', value: '$51.70 / share' },
      { label: 'Management Fee', value: '$0.60 / share' },
      { label: 'Underwriting Fee', value: '$1.20 / share' },
    ],
    instructorExample: {
      title: 'Midterm 2 Deck Reference — Three-Part Underwriting Spread Identity',
      summary:
        'The gross spread \\(P_{\\text{offer}} - P_{\\text{net}}\\) always splits exhaustively into three pieces: Management Fee + Underwriting Fee + Selling Concession. Given any two components and the spread, solve for the third by subtraction.',
      formulaAnchorLatex:
        '\\text{Spread} = P_{\\text{offer}} - P_{\\text{net}} = \\text{Mgmt Fee} + \\text{UW Fee} + \\text{Selling Concession}',
    },
    logicalExplanation: {
      en: {
        intuition:
          'Investors pay $55.00 per share while Nexus Networks receives $51.70. The $3.30 gap is the banking syndicate’s total gross spread, which pays the lead manager ($0.60), the syndicate risk-takers ($1.20), and whatever remains ($1.50) goes to the brokers who sell shares to end buyers.',
        whyFormula:
          'Percentage spread divides dollar spread ($3.30) by the public offer price ($55.00), yielding exactly 6.00%. Subtracting management and underwriting fees from $3.30 isolates the $1.50 selling concession.',
        howItConnects:
          'As in real Wall Street deals, the selling concession ($1.50, or 45.45% of the spread) is the single largest slice because placing shares with investors takes the broadest distribution effort.',
      },
      ar: {
        intuition:
          'يدفع المستثمر $55.00 للسهم بينما تحصل شركة Nexus Networks على $51.70 فقط. الفارق ($3.30) هو إجمالي عمولة الاكتتاب (Gross Spread)، ويُقسّم بين أتعاب الإدارة ($0.60) وأتعاب التعهد وتحمل المخاطر ($1.20)، وما يتبقى ($1.50) يذهب كعمولة بيع للوسطاء.',
        whyFormula:
          'نسبة العمولة تساوي الفارق ($3.30) مقسوماً على سعر الطرح للجمهور ($55.00) لتساوي 6.00%، ونطرح أتعاب الإدارة والتعهد من $3.30 لنوجد عمولة البيع ($1.50).',
        howItConnects:
          'لاحظ أن عمولة البيع ($1.50 أي 45.45% من إجمالي العمولة) هي الحصة الأكبر لأنها تكافئ الجهد الفعلي لتسويق الأسهم وبيعها للمستثمرين.',
      },
    },
    steps: [
      {
        title: 'Compute Dollar & Percentage Gross Spread',
        explanation: 'Subtract issuer net price ($51.70) from offer price ($55.00), then divide by $55.00.',
        formulaLatex:
          '\\text{Gross Spread} = \\$55.00 - \\$51.70 = \\$3.30/\\text{sh}, \\qquad s = \\frac{\\$3.30}{\\$55.00} = 6.00\\%',
      },
      {
        title: 'Solve for Selling Concession per Share',
        explanation: 'Subtract the $0.60 management fee and $1.20 underwriting fee from the $3.30 gross spread.',
        formulaLatex: '\\text{Selling Concession} = \\$3.30 - \\$0.60 - \\$1.20 = \\$1.50/\\text{sh}',
      },
      {
        title: 'Compute Component Proportions of Total Spread',
        explanation: 'Divide each per-share fee by the $3.30 total gross spread (verifying they sum to 100%).',
        formulaLatex:
          '\\text{Mgmt} = \\frac{0.60}{3.30} = 18.18\\%, \\qquad \\text{UW} = \\frac{1.20}{3.30} = 36.36\\%, \\qquad \\text{Selling} = \\frac{1.50}{3.30} = 45.45\\%',
      },
    ],
    finalAnswer:
      'Gross Spread = $3.30/sh (6.00%) · Selling Concession = $1.50/sh · Split: 18.18% Mgmt / 36.36% UW / 45.45% Selling',
    examPitfall:
      'Express percentage gross spread over the public offer price ($55.00), NOT over net proceeds ($51.70).',
  },
  {
    id: 'prob-uw-banka',
    topicId: 'underwriting_syndicate',
    title: 'Syndicate Bank A Compensation — Committed Allocation vs. Shares Sold',
    sourceLabel: 'Midterm 2 Revision · Problem 12 of 15',
    difficulty: 'Exam Challenge',
    prompt:
      'An underwriting syndicate manages an 8,000,000-share equity offering with syndicate commitments split as follows: Lead Manager 50%, Bank A 30%, and Bank B 20%. The per-share gross spread components are: Management Fee = $0.15, Underwriting Fee = $0.50, and Selling Concession = $0.90. Bank A commits to its full 30% allocation and actually sells 1,800,000 shares to investors. Calculate Bank A’s total dollar compensation.',
    givenData: [
      { label: 'Total Issue Size', value: '8,000,000 shares' },
      { label: 'Syndicate Split', value: 'Lead 50% · Bank A 30% · B 20%' },
      { label: 'Per-Share Fees', value: '$0.15 Mgmt · $0.50 UW · $0.90 Sell' },
      { label: 'Bank A Activity', value: 'Commits 30% · Sells 1,800,000 sh' },
    ],
    instructorExample: {
      title: 'Midterm 2 Deck Reference — Who Earns Which Syndicate Fee?',
      summary:
        'Three ironclad rules govern syndicate payouts: (1) Management Fee goes ONLY to the Lead Manager; (2) Underwriting Fee is earned on each bank’s COMMITTED share allocation; (3) Selling Concession is earned strictly on the number of shares ACTUALLY SOLD by that bank.',
      formulaAnchorLatex:
        '\\text{Bank A Comp} = \\$0_{\\text{mgmt}} + (N_{\\text{committed}, A} \\times \\text{UW Fee}) + (N_{\\text{sold}, A} \\times \\text{Selling Concession})',
    },
    logicalExplanation: {
      en: {
        intuition:
          'Each fee rewards a distinct job. Bank A is NOT the lead manager, so it receives $0 of the management fee. Bank A took balance-sheet underwriting risk on 30% of the deal (2,400,000 shares), earning $0.50/share on those 2.4M shares, AND its sales desk placed 1,800,000 shares with investors, earning $0.90/share on those 1.8M shares.',
        whyFormula:
          'Multiply Bank A’s committed shares (2,400,000) by the $0.50 underwriting fee ($1,200,000), and separately multiply Bank A’s sold shares (1,800,000) by the $0.90 selling concession ($1,620,000)—because underwriting risk and retail sales volume are paid on different share bases!',
        howItConnects:
          'Adding $1,200,000 + $1,620,000 gives $2,820,000 total compensation for Bank A. Meanwhile, whoever sold the remaining 600,000 shares of Bank A’s allocation earns the $0.90 selling concession on those shares.',
      },
      ar: {
        intuition:
          'كل جزء من العمولة يكافئ دوراً محدداً: البنك A ليس المدير الرئيسي (Lead Manager)، لذا يحصل على $0 من أتعاب الإدارة. لكنه تحمّل مخاطرة التعهد لـ 30% من الإصدار (2,400,000 سهم) فيأخذ $0.50 عن كل سهم تعهّد به، وباع فعلياً 1,800,000 سهم للمستثمرين فيأخذ $0.90 عن كل سهم باعه فقط.',
        whyFormula:
          'نضرب عدد الأسهم المتعهد بها (2,400,000) في رسوم التعهد ($0.50) = $1,200,000، ثم نضرب عدد الأسهم المباعة فعلياً (1,800,000) في عمولة البيع ($0.90) = $1,620,000؛ لأن كل رسوم تُحسب على أساس مختلف.',
        howItConnects:
          'بجمع الجزأين ($1,200,000 + $1,620,000) نحصل على إجمالي تعويض البنك A البالغ $2,820,000 (ولا نضيف أتعاب الإدارة إطلاقاً لأنها حصرية للمدير الرئيسي Lead Manager).',
      },
    },
    steps: [
      {
        title: 'Determine Bank A’s Management Fee ($0)',
        explanation: 'The $0.15/share management fee is paid exclusively to the Lead Manager (50% syndicate leader), so Bank A receives $0.',
        formulaLatex: '\\text{Management Fee}_A = \\$0',
      },
      {
        title: 'Compute Bank A’s Underwriting Fee (Based on 30% Commitment)',
        explanation: 'Bank A commits to 30% × 8,000,000 = 2,400,000 shares at $0.50 per committed share.',
        formulaLatex: 'N_{\\text{committed}, A} = 0.30 \\times 8{,}000{,}000 = 2{,}400{,}000 \\implies \\text{UW Fee}_A = 2{,}400{,}000 \\times \\$0.50 = \\$1{,}200{,}000',
      },
      {
        title: 'Compute Bank A’s Selling Concession (Based on Shares Sold)',
        explanation: 'Bank A sells 1,800,000 shares to investors at $0.90 per sold share.',
        formulaLatex: '\\text{Selling Concession}_A = 1{,}800{,}000 \\times \\$0.90 = \\$1{,}620{,}000',
      },
      {
        title: 'Sum Total Compensation for Bank A',
        explanation: 'Add Bank A’s underwriting fee and selling concession.',
        formulaLatex: '\\text{Total Compensation}_A = \\$0 + \\$1{,}200{,}000 + \\$1{,}620{,}000 = \\$2{,}820{,}000',
      },
    ],
    finalAnswer:
      'Bank A Total Compensation = $2,820,000 (Mgmt = $0 · Underwriting = $1,200,000 · Selling Concession = $1,620,000)',
    examPitfall:
      'Two classic exam traps: (1) mistakenly paying Bank A 30% of the $0.15 management fee (wrong—Lead Manager takes 100% of management fees), and (2) applying the $0.90 selling concession to 2,400,000 committed shares instead of 1,800,000 sold shares.',
  },

  // ============================================================================
  // LEVERAGE — DTL & DFL (Problems 13–14 of 15)
  // ============================================================================
  {
    id: 'prob-lev-orion',
    topicId: 'leverage_dtl_dfl',
    title: 'Orion Manufacturing — Degree of Total Leverage (DTL) with Preferred Stock',
    sourceLabel: 'Midterm 2 Revision · Problem 13 of 15',
    difficulty: 'Core',
    prompt:
      'Orion Manufacturing sells 20,000 units at $50.00 per unit with variable operating costs of $20.00 per unit and fixed operating costs of $200,000. The company pays $40,000 in annual interest expense and $12,000 in annual preferred stock dividends, and faces a 40% corporate tax rate. Compute Orion’s \\(\\text{DOL}\\), \\(\\text{DFL}\\), and Degree of Total Leverage (\\(\\text{DTL}\\)), and explain what \\(\\text{DTL}\\) implies for a 10% change in sales.',
    givenData: [
      { label: 'Units / Price / VC', value: '20,000 · $50 · $20/unit' },
      { label: 'Fixed Operating Costs', value: '$200,000' },
      { label: 'Interest (\\(I\\)) / Pref. Div (\\(PD\\))', value: '$40,000 / $12,000' },
      { label: 'Corporate Tax Rate (\\(T\\))', value: '40%' },
    ],
    instructorExample: {
      title: 'Midterm 2 Deck Reference — Pre-Tax Gross-Up of Preferred Dividends',
      summary:
        'Compute Contribution Margin \\(Q(P - v)\\) = $600,000 and \\(\\text{EBIT}\\) = $400,000. Convert after-tax preferred dividends ($12,000) to pre-tax dollars via \\(PD / (1 - T) = \\$12{,}000 / 0.60 = \\$20{,}000\\) before computing \\(\\text{DFL}\\) and \\(\\text{DTL}\\).',
      formulaAnchorLatex:
        '\\text{DTL} = \\text{DOL} \\times \\text{DFL} = \\frac{Q(P - v)}{Q(P - v) - FC - I - \\frac{PD}{1 - T}}',
    },
    logicalExplanation: {
      en: {
        intuition:
          'Orion faces fixed obligations at two levels: $200,000 in fixed operating overhead magnifies sales swings into EBIT (\\(\\text{DOL} = 1.50\\)), and $40,000 interest plus preferred dividends magnify EBIT swings into EPS (\\(\\text{DFL} = 1.18\\)). Multiplying both amplifiers gives \\(\\text{DTL} = 1.76\\).',
        whyFormula:
          'Preferred dividends ($12,000) are paid after taxes, meaning Orion must earn \\(\\$12{,}000 / (1 - 0.40) = \\$20{,}000\\) in pre-tax EBIT just to pay $12,000 to preferred stockholders. Putting all denominator terms on a pre-tax basis ensures an apples-to-apples ratio.',
        howItConnects:
          'With \\(\\text{DTL} = 1.76\\) (1.7647), every 1% increase (or decrease) in unit sales generates a 1.76% increase (or decrease) in EPS—so a +10% rise in sales lifts EPS by +17.65%.',
      },
      ar: {
        intuition:
          'تواجه شركة Orion التزامات ثابتة على مستويين: تكاليف تشغيلية ثابتة ($200,000) تضخّم أثر المبيعات على \\(\\text{EBIT}\\) بمقدار 1.50، وفوائد وتوزيعات ممتازة تضخّم أثر \\(\\text{EBIT}\\) على \\(\\text{EPS}\\) بمقدار 1.18. وبضربهما معاً نحصل على الرافعة الكلية \\(\\text{DTL} = 1.76\\).',
        whyFormula:
          'لأن توزيعات الأسهم الممتازة ($12,000) تُدفع بعد الضريبة (40%)، تحتاج الشركة لكسب \\(\\$12{,}000 / 0.60 = \\$20{,}000\\) قبل الضريبة لتسديدها. قسمة \\(PD\\) على \\((1 - T)\\) توحّد كل حدود المقام على أساس "ما قبل الضريبة".',
        howItConnects:
          'تعني \\(\\text{DTL} = 1.76\\) (1.7647) أن كل تغيّر بنسبة 1% في المبيعات يؤدي إلى تغيّر بنسبة 1.76% في ربحية السهم \\(\\text{EPS}\\) (أي زيادة 10% في المبيعات ترفع \\(\\text{EPS}\\) بنسبة +17.65%).',
      },
    },
    steps: [
      {
        title: 'Calculate Contribution Margin, EBIT & DOL',
        explanation: 'Unit contribution margin is $50 − $20 = $30/unit across 20,000 units.',
        formulaLatex:
          '\\text{CM} = 20{,}000(\\$50 - \\$20) = \\$600{,}000, \\quad \\text{EBIT} = \\$600{,}000 - \\$200{,}000 = \\$400{,}000 \\implies \\text{DOL} = \\frac{\\$600{,}000}{\\$400{,}000} = 1.50',
      },
      {
        title: 'Gross Up Preferred Dividends to Pre-Tax Dollars & Compute DFL',
        explanation: 'Divide $12,000 preferred dividends by \\((1 - 0.40) = 0.60\\) to get $20,000 pre-tax burden.',
        formulaLatex:
          '\\frac{PD}{1 - T} = \\frac{\\$12{,}000}{0.60} = \\$20{,}000 \\implies \\text{DFL} = \\frac{\\$400{,}000}{\\$400{,}000 - \\$40{,}000 - \\$20{,}000} = \\frac{\\$400{,}000}{\\$340{,}000} = 1.1765',
      },
      {
        title: 'Compute Degree of Total Leverage (DTL)',
        explanation: 'Multiply \\(\\text{DOL} \\times \\text{DFL}\\) (or directly divide CM by $340,000).',
        formulaLatex:
          '\\text{DTL} = 1.50 \\times 1.1765 = \\frac{\\$600{,}000}{\\$340{,}000} = 1.7647 \\approx 1.76',
      },
    ],
    finalAnswer: '\\(\\text{DOL}\\) = 1.50 · \\(\\text{DFL}\\) = 1.18 (1.1765) · \\(\\text{DTL}\\) = 1.76 (1.7647) → +10% sales yields +17.65% EPS',
    examPitfall:
      'Forgetting to divide $12,000 preferred dividends by (1 − 0.40) gives denominator $348,000 and an understated \\(\\text{DTL}\\) of 1.72 instead of 1.76.',
  },
  {
    id: 'prob-lev-vertex',
    topicId: 'leverage_dtl_dfl',
    title: 'Vertex Dynamics — Degree of Financial Leverage (DFL) & Interpretation',
    sourceLabel: 'Midterm 2 Revision · Problem 14 of 15',
    difficulty: 'Core',
    prompt:
      'Vertex Dynamics generates an operating income (\\(\\text{EBIT}\\)) of $80,000. Its capital structure includes $150,000 of corporate bonds carrying an 8.0% annual coupon rate and 2,000 shares of preferred stock paying a $4.00 annual dividend per share. The corporate tax rate is \\(T\\) = 30%. Compute the firm’s Degree of Financial Leverage (\\(\\text{DFL}\\)) and interpret what this figure means for common shareholders.',
    givenData: [
      { label: 'Operating Income (\\(\\text{EBIT}\\))', value: '$80,000' },
      { label: 'Corporate Bonds', value: '$150,000 @ 8.0% ($12,000 \\(I\\))' },
      { label: 'Preferred Stock', value: '2,000 sh @ $4.00 ($8,000 \\(PD\\))' },
      { label: 'Corporate Tax Rate (\\(T\\))', value: '30%' },
    ],
    instructorExample: {
      title: 'Midterm 2 Deck Reference — Computing Interest & Preferred Dividends from Securities',
      summary:
        'First translate bond principal into annual interest (\\(I = \\$150{,}000 \\times 8\\% = \\$12{,}000\\)) and preferred shares into total preferred dividends (\\(PD = 2{,}000 \\times \\$4 = \\$8{,}000\\)). Then divide \\(PD\\) by \\((1 - 0.30)\\) before plugging into \\(\\text{DFL}\\).',
      formulaAnchorLatex:
        '\\text{DFL} = \\frac{\\text{EBIT}}{\\text{EBIT} - I - \\frac{PD}{1 - T}} = \\frac{\\$80{,}000}{\\$80{,}000 - \\$12{,}000 - \\frac{\\$8{,}000}{0.70}} = 1.41',
    },
    logicalExplanation: {
      en: {
        intuition:
          'Financial leverage measures how strongly fixed financing claims (bond interest and preferred dividends) amplify operating profit swings for common stockholders. Because Vertex Dynamics must pay bondholders and preferred owners first regardless of how well the business performs, common EPS fluctuates 1.41× faster than EBIT.',
        whyFormula:
          'Bond interest ($12,000) is tax-deductible so it stays as-is, while $8,000 in preferred dividends must be grossed up by \\((1 - 0.30) = 0.70\\) to $11,428.57 pre-tax. Subtracting both from $80,000 leaves $56,571.43 of pre-tax income available to common equity.',
        howItConnects:
          'Interpretation: Every 1% increase in EBIT produces a 1.41% increase in EPS (e.g., +10% EBIT → +14.14% EPS), and symmetrically every 1% drop in EBIT reduces EPS by 1.41%—highlighting both higher upside potential and higher financial risk.',
      },
      ar: {
        intuition:
          'تقيس الرافعة المالية \\(\\text{DFL}\\) مدى تضخيم الالتزامات التمويلية الثابتة (فوائد السندات وتوزيعات الأسهم الممتازة) لتقلبات ربحية السهم العادي. ولأن حملة السندات والأسهم الممتازة يأخذون حقهم أولاً بصرف النظر عن الأرباح، تتذبذب \\(\\text{EPS}\\) بمعدل 1.41 ضعف تذبذب \\(\\text{EBIT}\\).',
        whyFormula:
          'نحسب الفائدة السنوية ($150,000 × 8% = $12,000) وتوزيعات الممتازة (2,000 × $4 = $8,000). الفائدة معفاة ضريبياً فتبقى $12,000، أما التوزيعات الممتازة فنقسمها على \\((1 - 0.30) = 0.70\\) لتصبح $11,428.57 قبل الضريبة.',
        howItConnects:
          'التفسير: كل تغيّر بنسبة 1% في \\(\\text{EBIT}\\) يؤدي إلى تغيّر بنسبة 1.41% في \\(\\text{EPS}\\) في نفس الاتجاه (فزيادة 10% في \\(\\text{EBIT}\\) ترفع \\(\\text{EPS}\\) بنسبة 14.14%، وانخفاضها 10% يخفضها 14.14%).',
      },
    },
    steps: [
      {
        title: 'Calculate Annual Interest Expense & Preferred Dividends',
        explanation: 'Multiply bond principal by coupon rate for \\(I\\), and preferred shares by dividend per share for \\(PD\\).',
        formulaLatex: 'I = \\$150{,}000 \\times 8\\% = \\$12{,}000, \\qquad PD = 2{,}000 \\times \\$4.00 = \\$8{,}000',
      },
      {
        title: 'Convert Preferred Dividends to Pre-Tax Equivalent',
        explanation: 'Divide after-tax preferred dividends ($8,000) by \\((1 - 0.30) = 0.70\\).',
        formulaLatex: '\\frac{PD}{1 - T} = \\frac{\\$8{,}000}{1 - 0.30} = \\frac{\\$8{,}000}{0.70} = \\$11{,}428.57',
      },
      {
        title: 'Compute Degree of Financial Leverage (DFL) & Interpret',
        explanation: 'Divide EBIT ($80,000) by pre-tax earnings available to common shareholders ($56,571.43).',
        formulaLatex:
          '\\text{DFL} = \\frac{\\$80{,}000}{\\$80{,}000 - \\$12{,}000 - \\$11{,}428.57} = \\frac{\\$80{,}000}{\\$56{,}571.43} = 1.4141 \\approx 1.41',
      },
    ],
    finalAnswer:
      '\\(\\text{DFL}\\) = 1.41 (1.4141) · Interpretation: A 1% change in EBIT causes a 1.41% change in EPS (e.g., ±10% EBIT → ±14.14% EPS)',
    examPitfall:
      'Do NOT plug the $150,000 bond principal into the DFL formula—use only the annual interest payment ($12,000)—and always divide $8,000 preferred dividends by 0.70.',
  },

  // ============================================================================
  // LEASE VS. PURCHASE — NAL (Problem 15 of 15)
  // ============================================================================
  {
    id: 'prob-nal-medtech',
    topicId: 'lease_vs_purchase',
    title: 'MedTech Solutions — Scanner NAL with Salvage Value & Lease vs. Buy Decision',
    sourceLabel: 'Midterm 2 Revision · Problem 15 of 15',
    difficulty: 'Exam Challenge',
    prompt:
      'MedTech Solutions needs a diagnostic scanner costing \\(I_0\\) = $100,000 that will be depreciated straight-line to zero over 5 years ($20,000/year). At the end of Year 5, the scanner is expected to have a market salvage value of $8,000. Alternatively, MedTech can sign a 5-year lease requiring end-of-year pre-tax payments of \\(L\\) = $24,000 per year. The corporate tax rate is \\(T\\) = 30% and MedTech’s pre-tax cost of secured debt is \\(r_D\\) = 8.0%. Compute the Net Advantage to Leasing (\\(\\text{NAL}\\)) and recommend whether MedTech should Lease or Buy.',
    givenData: [
      { label: 'Scanner Cost (\\(I_0\\))', value: '$100,000 (5-yr SL to $0)' },
      { label: 'Annual Lease (\\(L\\))', value: '$24,000 / yr (end-of-yr)' },
      { label: 'Year-5 Salvage (\\(S_5\\))', value: '$8,000 (\\(BV_5 = \\$0\\))' },
      { label: 'Pre-Tax \\(r_D\\) / Tax \\(T\\)', value: '8.0% / 30% (\\(r_{\\text{AT}}\\) = 5.60%)' },
    ],
    instructorExample: {
      title: 'Midterm 2 Deck Reference — Full NAL Model Including After-Tax Salvage',
      summary:
        'When leasing instead of buying, MedTech saves $100,000 at Year 0, but gives up three cash flows: (1) after-tax lease payments $16,800/yr, (2) lost depreciation tax shields $6,000/yr, and (3) lost after-tax Year-5 salvage value $8,000(1 − 0.30) = $5,600. Discount ALL incremental lease flows at \\(r_{\\text{AT}} = r_D(1 - T) = 5.60\\%\\).',
      formulaAnchorLatex:
        '\\text{NAL} = I_0 - \\big[L(1 - T) + D \\cdot T\\big] \\cdot \\text{AF}_{5, 5.6\\%} - \\frac{S_5(1 - T)}{(1.056)^5}',
    },
    logicalExplanation: {
      en: {
        intuition:
          'Leasing saves MedTech $100,000 upfront, which looks appealing at first glance. However, over the 5 years MedTech must pay $16,800/year after tax in rent, forfeit $6,000/year in depreciation tax shields, AND give up the scanner’s $5,600 after-tax resale value in Year 5—and that lost salvage value tips the balance in favor of buying.',
        whyFormula:
          'Because the scanner is fully depreciated to \\(BV_5 = \\$0\\), the entire $8,000 Year-5 salvage proceeds are taxable at 30%, leaving $5,600 after tax. Discounting all contractual lease outflows at after-tax debt cost \\(r_{\\text{AT}} = 8\\%(0.70) = 5.60\\%\\) yields PV costs of $101,360.58 versus $100,000 saved.',
        howItConnects:
          'Without the salvage value, leasing would have looked positive (+$2,903.93). Including the lost $4,264.50 PV of after-tax salvage flips \\(\\text{NAL}\\) to -$1,360.58 < 0, proving that BUYING creates $1,360.58 more value than leasing.',
      },
      ar: {
        intuition:
          'الاستئجار يوفّر على شركة MedTech دفع $100,000 اليوم، لكنه يُلزمها سنوياً بدفع إيجار بعد الضريبة ($16,800) ويحرمها من الوفر الضريبي للإهلاك ($6,000 سنوياً) كما يحرمها من بيع الجهاز كخردة في السنة الخامسة ($5,600 بعد الضريبة). فقدان قيمة الخردة هنا هو ما يرجّح كفة الشراء.',
        whyFormula:
          'لأن الجهاز يُستهلك بالكامل حتى قيمة دفترية صفر، يخضع كامل مبلغ الخردة ($8,000) للضريبة بنسبة 30% فيتبقى $5,600 صافية في السنة 5. نخصم جميع التدفقات بمعدل الدين بعد الضريبة \\(r_{\\text{AT}} = 8\\% \\times 0.70 = 5.60\\%\\).',
        howItConnects:
          'تبلغ القيمة الحالية لتكاليف الاستئجار $97,096.07 + $4,264.50 = $101,360.58 وهي أعلى من سعر الشراء ($100,000)، لذا يكون \\(\\text{NAL} = -\\$1{,}360.58 < 0\\) والقرار الأمثل هو الشراء (BUY).',
      },
    },
    steps: [
      {
        title: 'Compute After-Tax Discount Rate & 5-Year Annuity Factor',
        explanation: 'Multiply pre-tax cost of debt (8.0%) by \\((1 - 0.30)\\) to get \\(r_{\\text{AT}}\\) = 5.60%.',
        formulaLatex:
          'r_{\\text{AT}} = 8.0\\%(1 - 0.30) = 5.60\\%, \\qquad \\text{AF}_{5, 5.60\\%} = \\frac{1 - (1.056)^{-5}}{0.056} = 4.25860',
      },
      {
        title: 'Compute Annual Incremental Lease Outflows (Years 1–5)',
        explanation: 'Combine after-tax lease payment ($16,800) and lost annual depreciation tax shield ($6,000).',
        formulaLatex:
          'L(1 - T) = \\$24{,}000(0.70) = \\$16{,}800, \\quad D \\cdot T = \\left(\\frac{\\$100{,}000}{5}\\right)(0.30) = \\$6{,}000 \\implies \\text{Annual Outflow} = \\$22{,}800/\\text{yr}',
      },
      {
        title: 'Discount Annual Outflows & Lost After-Tax Salvage Value',
        explanation: 'Since ending book value is $0, after-tax salvage value is $8,000 × (1 − 0.30) = $5,600 at Year 5.',
        formulaLatex:
          '\\text{PV}_{\\text{annual}} = \\$22{,}800(4.25860) = \\$97{,}096.07, \\qquad \\text{PV}_{\\text{salvage}} = \\frac{\\$8{,}000(1 - 0.30)}{(1.056)^5} = \\frac{\\$5{,}600}{1.31317} = \\$4{,}264.50',
      },
      {
        title: 'Calculate Net Advantage to Leasing (NAL) & Final Decision',
        explanation: 'Subtract both PV outflows from the $100,000 upfront purchase price saved.',
        formulaLatex:
          '\\text{NAL} = \\$100{,}000 - \\$97{,}096.07 - \\$4{,}264.50 = -\\$1{,}360.58 < 0 \\implies \\textbf{BUY (Borrow \\& Purchase)}',
      },
    ],
    finalAnswer: '\\(\\text{NAL}\\) = -$1,360.58 < 0 → BUY (Purchasing saves $1,360.58 in PV relative to leasing)',
    examPitfall:
      'Forgetting to tax the $8,000 salvage value (since \\(BV_5 = \\$0\\)) OR omitting salvage altogether flips the decision from BUY (-$1,360.58) to a false LEASE (+$2,903.93)!',
  },

  // ============================================================================
  // FULL CURRICULUM ADDITIONAL CHAPTER PROBLEMS (Chapters 13 & 19)
  // ============================================================================
  {
    id: 'prob-wacc-1',
    topicId: 'wacc_cost_of_capital',
    title: 'Market-Value WACC with CAPM Equity & Corporate Bonds',
    sourceLabel: 'Chapter 13 · Full Curriculum',
    difficulty: 'Core',
    prompt:
      'Pacific Rail has 10,000,000 shares trading at $40.00 (\\(\\beta_E = 1.20\\)) and corporate debt with a market value of $200,000,000 yielding 6.0% pre-tax. The risk-free rate is 4.0%, the market risk premium is 6.5%, and the corporate tax rate is 25%. Compute the firm’s \\(\\text{WACC}\\).',
    givenData: [
      { label: 'Market Equity (\\(E\\))', value: '$400,000,000' },
      { label: 'Market Debt (\\(D\\))', value: '$200,000,000' },
      { label: 'CAPM Inputs', value: '4.0% \\(R_f\\) · 6.5% MRP · 1.2 \\(\\beta\\)' },
      { label: 'Debt YTM / Tax', value: '6.0% / 25%' },
    ],
    instructorExample: {
      title: 'Chapter 13 Reference — Market-Value Hurdle Rate',
      summary:
        'Enterprise WACC blends market-value weights of equity (priced via CAPM) and debt (adjusted by \\((1 - T)\\) for interest tax deductibility). Never use historical accounting book values.',
      formulaAnchorLatex: '\\text{WACC} = \\frac{E}{V}R_E + \\frac{D}{V}R_D(1 - T)',
    },
    logicalExplanation: {
      en: {
        intuition:
          'WACC is the firm’s blended funding cost across equity and debt, weighted by what investors currently pay in the market.',
        whyFormula:
          'Equity return \\(R_E\\) comes from CAPM, while debt yield is multiplied by \\((1 - T)\\) because corporate interest is tax-deductible.',
        howItConnects:
          'Multiply each source’s market-value share (2/3 equity, 1/3 debt) by its after-tax cost to get the enterprise hurdle rate of 9.37%.',
      },
      ar: {
        intuition:
          'يمثل \\(\\text{WACC}\\) الحد الأدنى للعائد الذي يجب أن يحققه أي مشروع جديد ليرضي كلاً من المساهمين والدائنين معاً، كلٌّ حسب حصته السوقية الفعلية في تمويل الشركة.',
        whyFormula:
          'نحسب تكلفة حقوق الملكية عبر نموذج CAPM (\\(R_E\\)) لأنها تعكس مخاطر السوق، ونخفض تكلفة الدين بالضرب في \\((1 - T)\\) لأن فوائد الديون تُخصم من الوعاء الضريبي وتوفر ضرائب على الشركة.',
        howItConnects:
          'بعد إيجاد الوزن السوقي لكل مصدر تمويل (\\(E/V\\) و \\(D/V\\))، نضرب كل وزن في تكلفته بعد الضريبة لنحصل على متوسط تكلفة رأس المال للشركة بالكامل.',
      },
    },
    steps: [
      {
        title: 'Compute CAPM Cost of Equity',
        explanation: 'Apply the Security Market Line using the 6.5% market risk premium.',
        formulaLatex: 'R_E = 4.0\\% + 1.20(6.5\\%) = 11.80\\%',
      },
      {
        title: 'Compute Market-Value Weights & After-Tax Debt Cost',
        explanation: 'Total firm value \\(V\\) = $400,000,000 + $200,000,000 = $600,000,000.',
        formulaLatex:
          '\\frac{E}{V} = \\frac{2}{3} = 66.67\\%, \\quad \\frac{D}{V} = \\frac{1}{3} = 33.33\\%, \\quad R_D(1-T) = 6.0\\%(0.75) = 4.50\\%',
      },
      {
        title: 'Combine into Enterprise WACC',
        explanation: 'Weight both capital costs by their market proportions.',
        formulaLatex: '\\text{WACC} = \\frac{2}{3}(11.80\\%) + \\frac{1}{3}(4.50\\%) = 7.87\\% + 1.50\\% = 9.37\\%',
      },
    ],
    finalAnswer: '\\(R_E\\) = 11.80% · After-Tax \\(R_D\\) = 4.50% · \\(\\text{WACC}\\) = 9.37%',
    examPitfall:
      'Watch whether the problem quotes the Market Risk Premium \\((E[R_M] - R_f)\\) directly or the Expected Market Return \\(E[R_M]\\)—never subtract \\(R_f\\) twice.',
  },
  {
    id: 'prob-payout-1',
    topicId: 'dividend_payout',
    title: 'Share Repurchase EPS Accretion vs. Shareholder Wealth',
    sourceLabel: 'Chapter 19 · Full Curriculum',
    difficulty: 'Core',
    prompt:
      'Summit Software earns $18,000,000 in net income with 6,000,000 shares trading at $60.00 per share. Management uses $36,000,000 of excess cash to repurchase shares at the current market price. Calculate the number of shares repurchased (\\(N_{\\text{rep}}\\)), the new \\(\\text{EPS}\\), and explain the impact on the P/E ratio in perfect capital markets.',
    givenData: [
      { label: 'Net Income', value: '$18,000,000' },
      { label: 'Current Shares / Price', value: '6,000,000 sh @ $60.00' },
      { label: 'Repurchase Budget', value: '$36,000,000' },
    ],
    instructorExample: {
      title: 'Chapter 19 Reference — Buyback EPS Illusion',
      summary:
        'Retiring shares with idle cash automatically raises \\(\\text{EPS}\\) because unchanged earnings are divided by fewer shares. However, in perfect capital markets, the P/E ratio drops proportionally so share price stays unchanged.',
      formulaAnchorLatex:
        'N_{\\text{rep}} = \\frac{\\text{Cash Spent}}{P_0}, \\qquad \\text{EPS}_{\\text{new}} = \\frac{\\text{Net Income}}{N_{\\text{old}} - N_{\\text{rep}}}',
    },
    logicalExplanation: {
      en: {
        intuition:
          'Buying back shares reduces the share count in the denominator while total profit stays flat, lifting EPS automatically. Yet shareholder wealth does not jump simply from arithmetic—the company gave up $36M in cash.',
        whyFormula:
          'Divide buyback cash by current share price to get retired shares \\(N_{\\text{rep}}\\), then divide net income by the reduced share base.',
        howItConnects:
          'Share price holds at $60.00 while EPS rises from $3.00 to $3.33, compressing the P/E ratio from 20.0× to 18.0×.',
      },
      ar: {
        intuition:
          'إعادة شراء الأسهم تقلل عدد الشركاء الذين يتقاسمون نفس صافي الربح، لذا ترتفع ربحية السهم \\(\\text{EPS}\\) تلقائياً. لكن في سوق كفء، لا يعني ارتفاع \\(\\text{EPS}\\) أن سعر السهم سيزيد تلقائياً لأن الشركة أنفقت جزءاً من نقديتها.',
        whyFormula:
          'نقسم ميزانية إعادة الشراء على سعر السهم لنعرف كم سهماً خرج من التداول (\\(N_{\\text{rep}}\\))، ثم نقسم صافي الربح الثابت على الأسهم المتبقية فقط.',
        howItConnects:
          'يبقى سعر السهم ثابتاً عند $60.00 بينما ترتفع \\(\\text{EPS}\\) من $3.00 إلى $3.33، وبالتالي ينخفض مكرر الربحية P/E من 20.0 إلى 18.0 لتبقى ثروة المساهم متوازنة تماماً.',
      },
    },
    steps: [
      {
        title: 'Calculate Shares Repurchased & Remaining Shares',
        explanation: 'Divide the $36,000,000 buyback budget by the $60.00 share price.',
        formulaLatex:
          'N_{\\text{rep}} = \\frac{\\$36{,}000{,}000}{\\$60.00} = 600{,}000\\text{ shares} \\implies N_{\\text{new}} = 5{,}400{,}000\\text{ shares}',
      },
      {
        title: 'Compare Pre- and Post-Buyback EPS',
        explanation: 'With fewer shares outstanding, earnings per share increase automatically.',
        formulaLatex:
          '\\text{EPS}_{\\text{old}} = \\frac{\\$18\\text{M}}{6.0\\text{M}} = \\$3.00, \\qquad \\text{EPS}_{\\text{new}} = \\frac{\\$18\\text{M}}{5.4\\text{M}} = \\$3.33',
      },
      {
        title: 'Evaluate Post-Buyback Share Price & P/E Ratio',
        explanation: 'In perfect capital markets, share price stays $60.00, so P/E compresses from 20.0× to 18.0×.',
        formulaLatex:
          'P/E_{\\text{old}} = \\frac{\\$60.00}{\\$3.00} = 20.0\\times \\longrightarrow P/E_{\\text{new}} = \\frac{\\$60.00}{\\$3.33} = 18.0\\times',
      },
    ],
    finalAnswer:
      '600,000 shares retired · New \\(\\text{EPS}\\) = $3.33 (+11.1%) · Share Price stays $60.00 (P/E drops to 18.0×)',
    examPitfall:
      'Higher EPS after a share repurchase does NOT automatically increase share price—the P/E ratio adjusts downward in perfect markets so shareholder wealth is unchanged.',
  },
];
