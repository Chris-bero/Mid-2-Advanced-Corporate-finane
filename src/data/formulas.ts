import { FormulaCardData } from '../types/finance';

export const FORMULA_CARDS: FormulaCardData[] = [
  {
    id: 'formula-rights-offerings',
    topicId: 'rights_offerings',
    title: 'Rights Offerings & Ex-Rights Parity',
    subtitle: 'Seasoned equity issuance to existing shareholders at a discounted subscription price',
    equations: [
      {
        label: 'New Shares & Rights Ratio',
        latex: 'N_{\\text{new}} = \\frac{\\text{Funds Needed}}{S}, \\qquad N = \\frac{N_{\\text{old}}}{N_{\\text{new}}}',
      },
      {
        label: 'Ex-Rights Share Price',
        latex:
          'P_{\\text{ex}} = \\frac{N \\cdot M + S}{N + 1} = \\frac{N_{\\text{old}} \\cdot M + N_{\\text{new}} \\cdot S}{N_{\\text{old}} + N_{\\text{new}}}',
      },
      {
        label: 'Value of One Right (Cum-Rights & Ex-Rights)',
        latex: 'R = M - P_{\\text{ex}} = \\frac{M - S}{N + 1} = \\frac{P_{\\text{ex}} - S}{N}',
      },
    ],
    variables: [
      { symbolLatex: 'M', meaning: 'Rights-on (cum-rights) market price per share' },
      { symbolLatex: 'S', meaning: 'Subscription price per new share, where \\(S < M\\)' },
      { symbolLatex: 'N', meaning: 'Number of rights needed to purchase 1 new share' },
      { symbolLatex: 'P_{\\text{ex}}', meaning: 'Theoretical share price once the stock trades ex-rights' },
      { symbolLatex: 'R', meaning: 'Theoretical market value of one right' },
    ],
    decisionRules: [
      {
        conditionLatex: 'M - P_{\\text{ex}} = R',
        verdict: 'Mandatory Parity Check',
        tone: 'neutral',
        detail:
          'Always verify that the ex-rights price drop equals the value of one right; otherwise arbitrage exists.',
      },
      {
        conditionLatex: '\\text{Exercise or Sell } R',
        verdict: 'Wealth Invariant',
        tone: 'positive',
        detail:
          'Shareholder total wealth stays identical whether exercising rights (keeps ownership %) or selling them at fair value \\(R\\).',
      },
      {
        conditionLatex: '\\text{Let Rights Expire}',
        verdict: 'Wealth Destroyed',
        tone: 'negative',
        detail:
          'Allowing valuable rights to lapse destroys shareholder wealth by \\(R\\) per existing share held.',
      },
    ],
    conceptExplanation: {
      en: {
        intuition:
          'A rights offering does not create or destroy firm value—it simply sells new shares to existing owners at a discount \\(S < M\\). Blending lower-priced new shares with higher-priced old shares naturally pulls the post-offering average price down to \\(P_{\\text{ex}}\\).',
        whyFormula:
          'Every bundle of \\(N\\) old shares priced at \\(M\\) combines with 1 newly subscribed share at \\(S\\), creating \\(N + 1\\) total shares. The price drop \\(M - P_{\\text{ex}}\\) equals the exact value of the detached right \\(R\\) so no free arbitrage exists.',
        howItConnects:
          'First find \\(N = N_{\\text{old}} / N_{\\text{new}}\\), compute \\(P_{\\text{ex}}\\), confirm \\(M - P_{\\text{ex}} = R\\), and check shareholder wealth under exercising vs. selling rights.',
      },
      ar: {
        intuition:
          'طرح حقوق الأولوية لا يخلق قيمة من العدم ولا يظلم المساهمين؛ هو ببساطة بيع أسهم جديدة للمساهمين الحاليين بسعر مخفض \\(S\\) أقل من سعر السوق \\(M\\). وعند خلط أسهم جديدة رخيصة مع الأسهم القديمة، ينخفض متوسط السعر تلقائياً إلى \\(P_{\\text{ex}}\\).',
        whyFormula:
          'كل مجموعة من \\(N\\) أسهم قديمة بسعر \\(M\\) ينضم إليها سهم جديد بسعر \\(S\\)، ليصبح المجموع \\(N + 1\\) أسهم. والهبوط في سعر السهم \\(M - P_{\\text{ex}}\\) يساوي بالضبط قيمة الحق الواحد \\(R\\) حتى لا توجد أرباح مجانية.',
        howItConnects:
          'أولاً نحسب \\(N = N_{\\text{old}} / N_{\\text{new}}\\)، ثم نحسب \\(P_{\\text{ex}}\\) ونتحقق دائماً من التوازن \\(M - P_{\\text{ex}} = R\\)، ثم نتحقق من ثبات ثروة المساهم عند ممارسة الحقوق أو بيعها.',
      },
    },
    workedExample: {
      title: 'NovaTech Industries — Rights Offering Valuation & Layla’s 15% Position',
      sourceLabel: 'Midterm 2 Revision · Problem 1 of 15',
      scenario:
        'NovaTech Industries has 2,400,000 shares trading rights-on at \\(M\\) = $30.00 (Layla owns 360,000 shares / 15%) and issues 400,000 new shares at \\(S\\) = $18.00. Compute \\(N\\), \\(P_{\\text{ex}}\\), \\(R\\), and verify Layla’s net wealth.',
      steps: [
        {
          title: 'Find Rights Ratio (N) & Ex-Rights Price',
          explanation: 'Divide 2,400,000 old shares by 400,000 new shares to get \\(N = 6\\), then average across \\(N + 1 = 7\\) shares.',
          formulaLatex:
            'N = \\frac{2{,}400{,}000}{400{,}000} = 6, \\qquad P_{\\text{ex}} = \\frac{6(\\$30.00) + \\$18.00}{7} = \\$28.29\\;(\\$28.2857)',
        },
        {
          title: 'Compute Value of One Right & Layla’s Invariant Wealth',
          explanation: 'Layla buys 60,000 new shares for $1,080,000 (keeping 15% ownership) or sells 360,000 rights for $617,142.86.',
          formulaLatex:
            'R = \\frac{\\$30.00 - \\$18.00}{7} = \\$1.71\\;(\\$1.7143), \\qquad \\text{Net Wealth}_{\\text{Layla}} = \\$10{,}800{,}000\\;(\\text{Invariant})',
        },
      ],
      finalAnswer:
        '\\(N\\) = 6 rights · \\(P_{\\text{ex}}\\) = $28.29 · \\(R\\) = $1.71 · Also in Problem Bank: Zenith Corp. (#2) & Atlas Materials (#3)',
    },
  },
  {
    id: 'formula-ipo-underpricing',
    topicId: 'ipo_underpricing',
    title: 'IPO Underpricing & Winner’s Curse',
    subtitle: 'Measuring indirect issuance cost and rationing bias in initial public offerings',
    equations: [
      {
        label: 'First-Day Initial Return (Underpricing %)',
        latex: '\\text{IR} = \\frac{P_1 - P_0}{P_0}',
      },
      {
        label: 'Money Left on the Table (Indirect Cost)',
        latex: '\\text{MLOT} = (P_1 - P_0) \\times N_{\\text{shares}}',
      },
      {
        label: 'Total Issuance Cost (% of Gross Proceeds)',
        latex:
          '\\text{Total Cost \\%} = \\frac{\\text{Spread} + \\text{Admin} + \\text{MLOT}}{P_0 \\times N_{\\text{shares}}}',
      },
      {
        label: 'Winner’s Curse Expected Profit (Uninformed Investor)',
        latex:
          'E[\\Pi] = p_{\\text{hot}} \\cdot Q_{\\text{alloc}}(P_{1,\\text{hot}} - P_0) + p_{\\text{cold}} \\cdot Q_{\\text{req}}(P_{1,\\text{cold}} - P_0)',
      },
    ],
    variables: [
      { symbolLatex: 'P_0', meaning: 'IPO offer price set by the underwriting syndicate' },
      { symbolLatex: 'P_1', meaning: 'First-day closing market price' },
      { symbolLatex: 'N_{\\text{shares}}', meaning: 'Total number of primary shares issued in the IPO' },
      { symbolLatex: 'Q_{\\text{alloc}}', meaning: 'Rationed share allocation received in oversubscribed (hot) issues' },
    ],
    decisionRules: [
      {
        conditionLatex: 'P_1 > P_0 \\; (\\text{IR} > 0)',
        verdict: 'Underpriced Issue',
        tone: 'neutral',
        detail:
          'Money left on the table is an indirect wealth transfer from existing pre-IPO owners to new IPO investors.',
      },
      {
        conditionLatex: 'E[\\Pi]_{\\text{uninformed}} < 0',
        verdict: 'Winner’s Curse Active',
        tone: 'negative',
        detail:
          'Uninformed investors receive 100% of cold IPO orders but are rationed in hot IPOs; average underpricing must compensate.',
      },
    ],
    conceptExplanation: {
      en: {
        intuition:
          'When an IPO jumps on Day 1 (\\(P_1 > P_0\\)), new investors celebrate, but the original owners sold their shares below market value. That foregone cash is "Money Left on the Table" (\\(\\text{MLOT}\\))—a real indirect cost of going public.',
        whyFormula:
          'Initial return divides the first-day price jump by the offer price \\(P_0\\) (never \\(P_1\\)), while \\(\\text{MLOT}\\) multiplies the per-share jump by total primary shares sold (\\(N_{\\text{shares}}\\)).',
        howItConnects:
          'Cross-check your math instantly: \\(\\text{Gross Proceeds} \\times \\text{IR}\\) always equals \\(\\text{MLOT}\\).',
      },
      ar: {
        intuition:
          'عندما يقفز سعر السهم في أول يوم تداول بعد الطرح العام الأولي (\\(P_1 > P_0\\))، يفرح المشترون الجدد لكن الملاك الأصليين باعوا أسهمهم بأقل من قيمتها السوقية. هذا الفارق يُسمى "المال المتروك على الطاولة" (\\(\\text{MLOT}\\)) وهو تكلفة غير مباشرة حقيقية.',
        whyFormula:
          'نحسب العائد الأولي بقسمة الزيادة السعرية على سعر الطرح \\(P_0\\) (وليس \\(P_1\\))، بينما نضرب الفارق للسهم في إجمالي عدد الأسهم المطروحة لإيجاد \\(\\text{MLOT}\\).',
        howItConnects:
          'للتحقق السريع: إجمالي حصيلة الطرح مضروباً في نسبة \\(\\text{IR}\\) يساوي دائماً قيمة \\(\\text{MLOT}\\).',
      },
    },
    workedExample: {
      title: 'Horizon Robotics — IPO Underpricing & Money Left on the Table',
      sourceLabel: 'Midterm 2 Revision · Problem 4 of 15',
      scenario:
        'Horizon Robotics issues 12,000,000 shares at \\(P_0\\) = $18.00 and closes Day 1 at \\(P_1\\) = $24.30. Compute Gross Proceeds, Underpricing (\\(\\text{IR}\\)), and \\(\\text{MLOT}\\).',
      steps: [
        {
          title: 'Compute Gross Proceeds & First-Day Underpricing %',
          explanation: 'Gross proceeds equal 12,000,000 × $18.00 = $216,000,000; per-share pop is $6.30.',
          formulaLatex:
            '\\text{IR} = \\frac{\\$24.30 - \\$18.00}{\\$18.00} = \\frac{\\$6.30}{\\$18.00} = 35.00\\%',
        },
        {
          title: 'Compute Money Left on the Table (MLOT)',
          explanation: 'Multiply the $6.30 per-share jump by all 12,000,000 shares issued.',
          formulaLatex:
            '\\text{MLOT} = (\\$24.30 - \\$18.00) \\times 12{,}000{,}000 = \\$75{,}600{,}000',
        },
      ],
      finalAnswer:
        'Gross Proceeds = $216,000,000 · \\(\\text{IR}\\) = 35.00% · \\(\\text{MLOT}\\) = $75,600,000 · Also in Problem Bank: BlueWave Analytics (#5)',
    },
  },
  {
    id: 'formula-bond-valuation',
    topicId: 'bond_valuation',
    title: 'Bond Valuation & Yield Decomposition',
    subtitle: 'Present value of fixed-income cash flows, compounding frequency, and inflation parity',
    equations: [
      {
        label: 'General Bond Price (m Payments / Year)',
        latex:
          'P_B = \\frac{C}{m}\\left[\\frac{1 - (1 + r/m)^{-n \\cdot m}}{r/m}\\right] + \\frac{F}{(1 + r/m)^{n \\cdot m}}',
      },
      {
        label: 'Yield Decomposition (YTM = CY + CGY)',
        latex: '\\text{CY} = \\frac{C}{P_B}, \\qquad \\text{CGY} = \\text{YTM} - \\text{CY} = \\frac{P_1 - P_0}{P_0}',
      },
      {
        label: 'Exact Fisher Equation & Effective Annual Rate',
        latex:
          '(1 + R) = (1 + r_{\\text{real}})(1 + h), \\qquad \\text{EAR} = \\left(1 + \\frac{\\text{APR}}{m}\\right)^m - 1',
      },
    ],
    variables: [
      { symbolLatex: 'C', meaning: 'Annual coupon dollar payment (Coupon Rate times Face Value)' },
      { symbolLatex: 'F', meaning: 'Par / Face value repaid at maturity (typically $1,000)' },
      { symbolLatex: 'r', meaning: 'Annualized Yield to Maturity (\\(\\text{YTM}\\) / APR)' },
      { symbolLatex: 'm, n', meaning: 'Compounding periods per year (\\(m = 2\\) semi-annual, \\(m = 1\\) annual) and years to maturity (\\(n\\))' },
      { symbolLatex: 'h', meaning: 'Expected annual inflation rate' },
    ],
    decisionRules: [
      {
        conditionLatex: '\\text{Coupon Rate} > \\text{YTM}',
        verdict: 'Premium Bond (\\(P_B > F\\))',
        tone: 'positive',
        detail:
          'Trades above par; \\(\\text{Coupon Rate} > \\text{CY} > \\text{YTM}\\), with a negative Capital Gains Yield as price pulls to par.',
      },
      {
        conditionLatex: '\\text{Coupon Rate} < \\text{YTM}',
        verdict: 'Discount Bond (\\(P_B < F\\))',
        tone: 'negative',
        detail:
          'Trades below par; \\(\\text{Coupon Rate} < \\text{CY} < \\text{YTM}\\), with a positive Capital Gains Yield.',
      },
      {
        conditionLatex: '\\text{Coupon Rate} = \\text{YTM}',
        verdict: 'Par Bond (\\(P_B = F\\))',
        tone: 'neutral',
        detail:
          'Trades exactly at face value; Current Yield equals \\(\\text{YTM}\\) and Capital Gains Yield is 0%.',
      },
    ],
    conceptExplanation: {
      en: {
        intuition:
          'A bond’s price is simply the fair market value of its promised coupons and face value compared with today’s market interest rate (\\(\\text{YTM}\\)). If the bond pays less interest than new market bonds, buyers demand a discount below $1,000; if it pays more, it commands a premium above $1,000.',
        whyFormula:
          'Bond cash flows consist of a fixed annuity (periodic coupons) plus a single lump sum (par value \\(F\\) at maturity). When coupons are paid semi-annually (\\(m = 2\\)), every input—coupon, yield, and number of periods—must be expressed on a semi-annual basis.',
        howItConnects:
          'Always check Coupon vs. YTM first (for an instant premium/discount prediction), and check whether payment frequency is semi-annual (\\(m = 2\\), e.g., Coastal Rail & Metro Water) or annual (\\(m = 1\\), e.g., Summit Power).',
      },
      ar: {
        intuition:
          'سعر السند يعكس مقارنة مباشرة بين الفائدة التي يدفعها السند (الكوبون) والعائد السائد في السوق حالياً (\\(\\text{YTM}\\)). إذا كان كوبون السند أقل من السوق يُباع بخصم تحت $1,000، وإذا كان أعلى يُباع بعلاوة فوق $1,000.',
        whyFormula:
          'تتكون تدفقات السند من دفعات كوبون متساوية (Annuity) زائد القيمة الاسمية \\(F\\) عند الاستحقاق. وعندما يكون الدفع نصف سنوي (\\(m = 2\\))، نقسم الكوبون والـ \\(\\text{YTM}\\) على 2 ونضرب السنوات في 2 لتوحيد وحدة الزمن.',
        howItConnects:
          'تأكد دائماً أولاً من دورية الدفع (نصف سنوي أم سنوي) ثم قارن الكوبون بـ \\(\\text{YTM}\\) لتعرف فوراً هل السند Discount أم Premium قبل إجراء الحسابات.',
      },
    },
    workedExample: {
      title: 'Coastal Rail — 12-Year Semi-Annual Discount Bond Valuation',
      sourceLabel: 'Midterm 2 Revision · Problem 6 of 15',
      scenario:
        'Coastal Rail’s 12-year bond ($1,000 face value) pays an 8.0% annual coupon semi-annually and yields 10.0% annual YTM. Compute \\(P_B\\) and classify the bond.',
      steps: [
        {
          title: 'Convert to Semi-Annual Terms (m = 2)',
          explanation: 'Halve coupon ($40) and YTM (5.0%), and double 12 years to 24 semi-annual periods.',
          formulaLatex: 'C/2 = \\$40, \\qquad r/2 = 5.0\\%, \\qquad N = 12 \\times 2 = 24',
        },
        {
          title: 'Discount Coupon Annuity & Par Value',
          explanation: 'Apply the 24-period annuity factor at 5.0% (13.79864) and discount $1,000 back 24 periods.',
          formulaLatex:
            'P_B = \\$40(13.79864) + \\frac{\\$1{,}000}{(1.05)^{24}} = \\$551.95 + \\$310.07 = \\$862.01',
        },
      ],
      finalAnswer:
        '\\(P_B\\) = $862.01 (Discount Bond: 8% < 10%) · Also in Problem Bank: Metro Water (#7) & Summit Power (#8)',
    },
  },
  {
    id: 'formula-flotation-costs',
    topicId: 'flotation_costs',
    title: 'Flotation Costs, Offering Size & Adjusted NPV',
    subtitle: 'Grossing up equity offerings with spread & fixed expenses, plus target-weighted NPV',
    equations: [
      {
        label: 'Gross Offering Proceeds & Shares to Issue (With Direct Fixed Expenses)',
        latex:
          '\\text{Gross Proceeds} = \\frac{\\text{Net Funds Needed} + \\text{Direct Expenses}}{1 - s}, \\qquad N_{\\text{shares}} = \\frac{\\text{Gross Proceeds}}{P_{\\text{offer}}}',
      },
      {
        label: 'Weighted Average Flotation Cost (Target Capital Structure)',
        latex: 'f_A = \\left(\\frac{E}{V}\\right) f_E + \\left(\\frac{D}{V}\\right) f_D',
      },
      {
        label: 'Flotation-Adjusted Project NPV',
        latex: '\\text{NPV}_{\\text{adj}} = \\text{PV}(\\text{Cash Inflows}) - \\frac{I_0}{1 - f_A}',
      },
    ],
    variables: [
      { symbolLatex: 's', meaning: 'Underwriting spread percentage deducted from gross offering proceeds' },
      { symbolLatex: 'P_{\\text{offer}}', meaning: 'Public offer price per newly issued share' },
      { symbolLatex: 'I_0', meaning: 'Net cash investment required to fund the project' },
      { symbolLatex: 'f_A', meaning: 'Target-weighted average flotation rate across equity and debt' },
    ],
    decisionRules: [
      {
        conditionLatex: '\\text{Direct Fixed Expenses} > 0',
        verdict: 'Add to Net Funds BEFORE Dividing by \\((1 - s)\\)',
        tone: 'neutral',
        detail:
          'Fixed legal/audit costs must also be financed out of after-spread proceeds, so add them in the numerator.',
      },
      {
        conditionLatex: '\\text{Internal Equity Used}',
        verdict: 'Set \\(f_E = 0\\%\\)',
        tone: 'positive',
        detail:
          'Retained earnings carry zero flotation cost; only external debt or new stock issues incur flotation.',
      },
      {
        conditionLatex: '\\text{Never Multiply by } (1 + s)',
        verdict: 'Always Divide by \\((1 - s)\\)',
        tone: 'negative',
        detail:
          'Underwriting spread is skimmed off gross proceeds, so \\(\\text{Gross}(1 - s) = \\text{Net} + \\text{Direct}\\).',
      },
    ],
    conceptExplanation: {
      en: {
        intuition:
          'Issuing new securities requires paying both a percentage underwriting spread and fixed direct expenses (legal, audit, SEC registration). Because the bank skims its spread off the gross offering size, you must raise a larger gross sum so that after paying the spread AND fixed fees, your exact net project capital remains.',
        whyFormula:
          'Since \\(\\text{Gross}(1 - s) = \\text{Net Funds} + \\text{Direct Expenses}\\), dividing the combined numerator by \\((1 - s)\\) yields exact gross proceeds, and dividing by \\(P_{\\text{offer}}\\) gives the exact number of shares to issue.',
        howItConnects:
          'Always verify backward: subtract the percentage spread and fixed expenses from your Gross Proceeds—you must land back on the exact Net Funds Needed.',
      },
      ar: {
        intuition:
          'عند طرح أسهم جديدة، تدفع الشركة عمولة نسبية لبنك الاستثمار بالإضافة إلى مصاريف قانونية ومحاسبية ثابتة. وبما أن البنك يقتطع نسبته من إجمالي الطرح، يجب جمع مبلغ إجمالي أكبر حتى يتبقى صافي التمويل المطلوب بعد خصم العمولة والمصاريف الثابتة معاً.',
        whyFormula:
          'نجمع أولاً صافي المبلغ المطلوب مع المصاريف المباشرة الثابتة في البسط، ثم نقسم على \\((1 - s)\\) لنصل إلى إجمالي الطرح (Gross Proceeds)، ثم نقسمه على سعر الطرح \\(P_{\\text{offer}}\\) لمعرفة عدد الأسهم.',
        howItConnects:
          'تأكد دائماً بالحل العكسي: اطرح نسبة العمولة والمصاريف المباشرة من إجمالي الطرح؛ يجب أن يتبقى لديك صافي التمويل المطلوب بالضبط.',
      },
    },
    workedExample: {
      title: 'Crestline Mining — Gross Proceeds & Share Sizing with Fixed Expenses',
      sourceLabel: 'Midterm 2 Revision · Problem 9 of 15',
      scenario:
        'Crestline Mining needs $45,000,000 net, faces a 5.0% underwriting spread and $800,000 in direct expenses, and offers shares at $40.00. Compute Gross Proceeds, Shares to Issue, and Total Flotation Cost.',
      steps: [
        {
          title: 'Add Direct Expenses & Gross Up by (1 − s)',
          explanation: 'Combine $45,000,000 net + $800,000 direct expenses = $45,800,000, then divide by 0.95.',
          formulaLatex:
            '\\text{Gross Proceeds} = \\frac{\\$45{,}000{,}000 + \\$800{,}000}{1 - 0.05} = \\frac{\\$45{,}800{,}000}{0.95} = \\$48{,}210{,}526.32',
        },
        {
          title: 'Compute Shares to Issue & Total Flotation Cost',
          explanation: 'Divide gross proceeds by $40.00 offer price and subtract $45,000,000 net to get total flotation.',
          formulaLatex:
            'N_{\\text{shares}} = \\frac{\\$48{,}210{,}526.32}{\\$40.00} = 1{,}205{,}264\\text{ sh}, \\qquad \\text{Total Flotation} = \\$3{,}210{,}526.32\\;(6.66\\%)',
        },
      ],
      finalAnswer:
        'Gross Proceeds = $48,210,526.32 · 1,205,264 shares · Total Flotation = $3,210,526.32 · Also in Problem Bank: Redwood Solar (#10)',
    },
  },
  {
    id: 'formula-underwriting-syndicate',
    topicId: 'underwriting_syndicate',
    title: 'Underwriting Spread & Syndicate Compensation',
    subtitle: 'Gross spread decomposition, role-based syndicate payouts, and Green Shoe mechanics',
    equations: [
      {
        label: 'Gross Spread & Fee Decomposition',
        latex:
          '\\text{Spread} = P_{\\text{offer}} - P_{\\text{net}} = \\text{Management Fee} + \\text{Underwriting Fee} + \\text{Selling Concession}',
      },
      {
        label: 'Syndicate Member Compensation (Non-Lead Bank)',
        latex:
          '\\text{Comp}_{\\text{member}} = (N_{\\text{committed}} \\times \\text{UW Fee}) + (N_{\\text{sold}} \\times \\text{Selling Concession})',
      },
      {
        label: 'Issuer Net Proceeds & Green Shoe Capacity',
        latex:
          '\\text{Net Proceeds} = N \\cdot P_{\\text{offer}}(1 - s) - \\text{Fixed Admin}, \\qquad N_{\\text{max}} = N_{\\text{base}}(1 + g)',
      },
    ],
    variables: [
      { symbolLatex: 'P_{\\text{offer}}, \\; P_{\\text{net}}', meaning: 'Public offer price and net proceeds per share paid to the issuer' },
      { symbolLatex: 'N_{\\text{committed}}', meaning: 'Shares a syndicate bank commits to underwrite (earns Underwriting Fee)' },
      { symbolLatex: 'N_{\\text{sold}}', meaning: 'Shares a bank actually sells to investors (earns Selling Concession)' },
      { symbolLatex: 'g', meaning: 'Green Shoe overallotment option percentage (standard 15%)' },
    ],
    decisionRules: [
      {
        conditionLatex: '\\text{Management Fee}',
        verdict: 'Lead Manager ONLY',
        tone: 'neutral',
        detail:
          'Non-lead syndicate members (e.g., Bank A) earn $0 of the management fee; only the Lead Manager collects it.',
      },
      {
        conditionLatex: '\\text{UW Fee vs. Selling Concession}',
        verdict: 'Committed Shares vs. Sold Shares',
        tone: 'positive',
        detail:
          'Underwriting Fee is paid on committed allocation; Selling Concession is paid strictly on shares actually placed with investors.',
      },
      {
        conditionLatex: 'P_{\\text{mkt}} > P_{\\text{offer}}',
        verdict: 'Exercise Green Shoe',
        tone: 'positive',
        detail:
          'Syndicate buys up to 15% extra shares from the issuer at \\(P_{\\text{net}}\\) to cover its overallotment short profitably.',
      },
    ],
    conceptExplanation: {
      en: {
        intuition:
          'The gross spread (\\(P_{\\text{offer}} - P_{\\text{net}}\\)) is split into three distinct paychecks: the Management Fee rewards the Lead Manager alone for structuring the deal, the Underwriting Fee rewards every bank for the shares it commits to underwrite, and the Selling Concession rewards whoever actually sells shares to buyers.',
        whyFormula:
          'When calculating a non-lead syndicate bank’s total pay (like Bank A), never mix up committed shares and sold shares: multiply committed shares by the underwriting fee, multiply sold shares by the selling concession, and set management fee to $0.',
        howItConnects:
          'Always check whether the question asks for per-share spread decomposition (Nexus Networks) or total dollar syndicate member payout (Bank A Compensation).',
      },
      ar: {
        intuition:
          'تنقسم عمولة الاكتتاب (\\(P_{\\text{offer}} - P_{\\text{net}}\\)) إلى ثلاثة أتعاب منفصلة: أتعاب الإدارة وتذهب للمدير الرئيسي (Lead Manager) وحده، وأتعاب التعهد وتُدفع لكل بنك حسب عدد الأسهم التي تعهد بضمانها، وعمولة البيع وتُدفع حسب عدد الأسهم التي باعها فعلياً للمستثمرين.',
        whyFormula:
          'عند حساب تعويض بنك مشارك (مثل البنك A)، لا تخلط بين الأسهم المتعهد بها والأسهم المباعة: اضرب الأسهم المتعهد بها في رسوم التعهد، واضرب الأسهم المباعة فعلياً في عمولة البيع، واجعل أتعاب الإدارة تساوي صفراً.',
        howItConnects:
          'ميّز دائماً بين مسائل تفكيك عمولة السهم الواحد (مثل Nexus Networks) ومسائل حساب إجمالي أرباح بنك مشارك في التحالف (مثل Bank A).',
      },
    },
    workedExample: {
      title: 'Nexus Networks — Gross Spread & Selling Concession Breakdown',
      sourceLabel: 'Midterm 2 Revision · Problem 11 of 15',
      scenario:
        'Nexus Networks offers shares at \\(P_{\\text{offer}}\\) = $55.00 and nets \\(P_{\\text{net}}\\) = $51.70/share. Management fee is $0.60 and underwriting fee is $1.20. Compute Gross Spread, Spread %, and Selling Concession.',
      steps: [
        {
          title: 'Compute Dollar & Percentage Gross Spread',
          explanation: 'Take \\(P_{\\text{offer}} - P_{\\text{net}}\\) and divide by the $55.00 offer price.',
          formulaLatex:
            '\\text{Gross Spread} = \\$55.00 - \\$51.70 = \\$3.30/\\text{sh}, \\qquad s = \\frac{\\$3.30}{\\$55.00} = 6.00\\%',
        },
        {
          title: 'Solve for Selling Concession per Share',
          explanation: 'Subtract $0.60 management fee and $1.20 underwriting fee from the $3.30 spread.',
          formulaLatex:
            '\\text{Selling Concession} = \\$3.30 - \\$0.60 - \\$1.20 = \\$1.50/\\text{sh}\\;(45.45\\%\\text{ of spread})',
        },
      ],
      finalAnswer:
        'Gross Spread = $3.30/sh (6.00%) · Selling Concession = $1.50/sh · Also in Problem Bank: Syndicate Bank A Compensation (#12)',
    },
  },
  {
    id: 'formula-leverage-dtl-dfl',
    topicId: 'leverage_dtl_dfl',
    title: 'Operating, Financial & Total Leverage (DOL, DFL, DTL)',
    subtitle: 'Measuring fixed-cost amplification from sales to EBIT and EPS',
    equations: [
      {
        label: 'Degree of Operating Leverage (DOL)',
        latex:
          '\\text{DOL} = \\frac{\\%\\Delta \\text{EBIT}}{\\%\\Delta \\text{Sales}} = \\frac{Q(P - v)}{Q(P - v) - FC} = 1 + \\frac{FC}{\\text{EBIT}}',
      },
      {
        label: 'Degree of Financial Leverage (DFL)',
        latex:
          '\\text{DFL} = \\frac{\\%\\Delta \\text{EPS}}{\\%\\Delta \\text{EBIT}} = \\frac{\\text{EBIT}}{\\text{EBIT} - I - \\frac{PD}{1 - T}}',
      },
      {
        label: 'Degree of Total Leverage (DTL)',
        latex:
          '\\text{DTL} = \\text{DOL} \\times \\text{DFL} = \\frac{\\%\\Delta \\text{EPS}}{\\%\\Delta \\text{Sales}} = \\frac{Q(P - v)}{Q(P - v) - FC - I - \\frac{PD}{1 - T}}',
      },
      {
        label: 'EBIT-EPS Indifference Point',
        latex:
          '\\frac{(\\text{EBIT}^* - I_1)(1 - T) - PD_1}{N_1} = \\frac{(\\text{EBIT}^* - I_2)(1 - T) - PD_2}{N_2}',
      },
    ],
    variables: [
      { symbolLatex: 'Q(P - v)', meaning: 'Total contribution margin (Sales minus Total Variable Costs)' },
      { symbolLatex: 'FC', meaning: 'Fixed operating costs (excluding interest)' },
      { symbolLatex: 'I', meaning: 'Annual tax-deductible debt interest expense' },
      { symbolLatex: 'PD', meaning: 'Annual preferred stock dividends (must be grossed up by \\(1 - T\\))' },
      { symbolLatex: 'T', meaning: 'Corporate marginal tax rate' },
    ],
    decisionRules: [
      {
        conditionLatex: 'PD > 0',
        verdict: 'Divide \\(PD\\) by \\((1 - T)\\)',
        tone: 'neutral',
        detail:
          'Preferred dividends are not tax-deductible, so pre-tax EBIT needed to cover them is \\(PD / (1 - T)\\).',
      },
      {
        conditionLatex: '\\text{Expected EBIT} > \\text{EBIT}^*',
        verdict: 'Debt Yields Higher EPS',
        tone: 'positive',
        detail:
          'Above the indifference point, financial leverage magnifies returns to common equity holders.',
      },
      {
        conditionLatex: '\\text{Expected EBIT} < \\text{EBIT}^*',
        verdict: 'Equity Yields Higher EPS',
        tone: 'negative',
        detail:
          'Below the indifference point, fixed interest charges erode EPS faster than share dilution.',
      },
    ],
    conceptExplanation: {
      en: {
        intuition:
          'Leverage works like a two-stage amplifier. Fixed operating costs magnify how sales changes affect operating profit (\\(\\text{DOL}\\)), and fixed financing charges magnify how operating profit changes affect earnings per share (\\(\\text{DFL}\\)). Because the two stages stack in sequence, total leverage multiplies: \\(\\text{DTL} = \\text{DOL} \\times \\text{DFL}\\).',
        whyFormula:
          'Debt interest \\(I\\) is paid before taxes, whereas preferred dividends \\(PD\\) are paid out of after-tax income. Dividing \\(PD\\) by \\((1 - T)\\) converts preferred dividends into the pre-tax \\(\\text{EBIT}\\) dollars required to pay them.',
        howItConnects:
          'Compute Contribution Margin → subtract \\(FC\\) to get \\(\\text{EBIT}\\) → compute \\(\\text{DOL}\\) and \\(\\text{DFL}\\) → multiply for \\(\\text{DTL}\\). A 1% sales move causes a \\(\\text{DTL}\\%\\) move in \\(\\text{EPS}\\).',
      },
      ar: {
        intuition:
          'الرافعة تعمل كمضخّم على مرحلتين: التكاليف التشغيلية الثابتة تضخّم أثر المبيعات على الربح التشغيلي (\\(\\text{DOL}\\))، والالتزامات التمويلية الثابتة تضخّم أثر الربح التشغيلي على ربحية السهم (\\(\\text{DFL}\\)). وعند دمجهما نضربهما معاً: \\(\\text{DTL} = \\text{DOL} \\times \\text{DFL}\\).',
        whyFormula:
          'فوائد الدين \\(I\\) تُخصم قبل الضرائب، أما توزيعات الأسهم الممتازة \\(PD\\) فتُدفع بعد الضرائب؛ لذلك نقسم \\(PD\\) على \\((1 - T)\\) لتحويلها إلى ما يعادلها قبل الضريبة في مقام \\(\\text{DFL}\\).',
        howItConnects:
          'ابدأ بهامش المساهمة ثم اطرح \\(FC\\) لإيجاد \\(\\text{EBIT}\\)، ثم احسب \\(\\text{DOL}\\) و \\(\\text{DFL}\\) واضربهما للحصول على \\(\\text{DTL}\\) التي تفسّر حساسية \\(\\text{EPS}\\) لتغيّر المبيعات.',
      },
    },
    workedExample: {
      title: 'Orion Manufacturing — Degree of Total Leverage (DTL)',
      sourceLabel: 'Midterm 2 Revision · Problem 13 of 15',
      scenario:
        'Orion Manufacturing sells 20,000 units at $50 (VC $20/unit, \\(FC\\) = $200,000) with interest $40,000, preferred dividends $12,000, and tax rate 40%. Compute \\(\\text{DOL}\\), \\(\\text{DFL}\\), and \\(\\text{DTL}\\).',
      steps: [
        {
          title: 'Compute Contribution Margin, EBIT & DOL',
          explanation: '\\(\\text{CM} = 20{,}000(\\$50 - \\$20) = \\$600{,}000\\); \\(\\text{EBIT} = \\$600{,}000 - \\$200{,}000 = \\$400{,}000\\).',
          formulaLatex: '\\text{DOL} = \\frac{\\$600{,}000}{\\$400{,}000} = 1.50, \\qquad \\frac{PD}{1 - T} = \\frac{\\$12{,}000}{1 - 0.40} = \\$20{,}000',
        },
        {
          title: 'Compute DFL & DTL',
          explanation: 'Subtract $40,000 interest and $20,000 pre-tax preferred burden from $400,000 EBIT.',
          formulaLatex:
            '\\text{DFL} = \\frac{\\$400{,}000}{\\$340{,}000} = 1.18\\;(1.1765) \\implies \\text{DTL} = 1.50 \\times 1.1765 = 1.76\\;(1.7647)',
        },
      ],
      finalAnswer:
        '\\(\\text{DOL}\\) = 1.50 · \\(\\text{DFL}\\) = 1.18 · \\(\\text{DTL}\\) = 1.76 · Also in Problem Bank: Vertex Dynamics (#14)',
    },
  },
  {
    id: 'formula-lease-vs-purchase',
    topicId: 'lease_vs_purchase',
    title: 'Lease vs. Purchase Analysis (NAL)',
    subtitle: 'Evaluating incremental lease cash flows relative to borrowing and buying',
    equations: [
      {
        label: 'After-Tax Cost of Debt (Discount Rate)',
        latex: 'r_{\\text{AT}} = r_D (1 - T)',
      },
      {
        label: 'Net Advantage to Leasing (Ordinary Annuity + Salvage)',
        latex:
          '\\text{NAL} = I_0 - \\sum_{t=1}^{n} \\frac{L(1 - T) + D_t \\cdot T}{(1 + r_{\\text{AT}})^t} - \\frac{S_n - T(S_n - BV_n)}{(1 + r_{\\text{AT}})^n}',
      },
      {
        label: 'Break-Even Pre-Tax Lease Payment (NAL = 0)',
        latex:
          'L^* = \\frac{I_0 - \\text{PV}(\\text{Lost DTS}) - \\text{PV}(\\text{Lost } S_{\\text{AT}})}{(1 - T) \\cdot \\text{AF}_{n, r_{\\text{AT}}}}',
      },
    ],
    variables: [
      { symbolLatex: 'I_0', meaning: 'Purchase price of the asset saved at \\(t = 0\\) by leasing' },
      { symbolLatex: 'L', meaning: 'Pre-tax annual lease payment (tax-deductible for a true lease)' },
      { symbolLatex: 'D_t \\cdot T', meaning: 'Lost annual depreciation tax shield when leasing instead of owning' },
      { symbolLatex: 'r_{\\text{AT}}', meaning: 'After-tax borrowing rate \\(r_D(1 - T)\\); never use WACC' },
      { symbolLatex: 'S_n, \\; BV_n', meaning: 'Expected market salvage value and ending book value at year \\(n\\)' },
    ],
    decisionRules: [
      {
        conditionLatex: '\\text{NAL} > 0',
        verdict: 'LEASE (Positive Net Value)',
        tone: 'positive',
        detail:
          'Present value of leasing costs is strictly lower than purchasing; leasing creates shareholder value.',
      },
      {
        conditionLatex: '\\text{NAL} < 0',
        verdict: 'BUY (Borrow & Purchase)',
        tone: 'negative',
        detail:
          'Leasing destroys value relative to borrowing at \\(r_D\\) and purchasing the asset outright.',
      },
      {
        conditionLatex: 'S_n > 0 \\; (BV_n = 0)',
        verdict: 'Deduct \\(\\text{PV}[S_n(1 - T)]\\)',
        tone: 'neutral',
        detail:
          'When leasing, you forfeit the asset’s after-tax Year-\\(n\\) salvage value; omitting it overstates NAL.',
      },
    ],
    conceptExplanation: {
      en: {
        intuition:
          'Net Advantage to Leasing (\\(\\text{NAL}\\)) asks one clear question: "How much value do we save by leasing instead of borrowing to buy?" Leasing saves the purchase cost \\(I_0\\) upfront, but forces you to pay after-tax rent \\(L(1 - T)\\) and forfeit the owner’s depreciation tax shield \\(D \\cdot T\\) and after-tax salvage value.',
        whyFormula:
          'Because lease payments are fixed contractual obligations just like secured debt, the only correct discount rate is the after-tax cost of secured debt \\(r_{\\text{AT}} = r_D(1 - T)\\)—never WACC.',
        howItConnects:
          'Start with +\\(I_0\\) saved at Year 0, subtract the PV of after-tax lease payments, lost depreciation tax shields, and lost after-tax salvage. If \\(\\text{NAL} > 0\\), Lease; if \\(\\text{NAL} < 0\\), Buy.',
      },
      ar: {
        intuition:
          'صافي ميزة الاستئجار (\\(\\text{NAL}\\)) يجيب عن سؤال مباشر: "كم نوفّر بالقيمة الحالية إذا استأجرنا الأصل بدلاً من الاقتراض وشرائه؟". الاستئجار يوفّر ثمن الشراء \\(I_0\\) اليوم، لكنه يحمّلك الإيجار بعد الضريبة \\(L(1 - T)\\) ويحرمك من الوفر الضريبي للإهلاك \\(D \\cdot T\\) وصافي قيمة الخردة بعد الضريبة.',
        whyFormula:
          'لأن عقد الإيجار التزام تعاقدي ثابت يماثل القرض البنكي المضمون، نخصم التدفقات دائماً بمعدل الدين بعد الضريبة \\(r_{\\text{AT}} = r_D(1 - T)\\) وليس بـ WACC أبداً.',
        howItConnects:
          'ابدأ بثمن الأصل الموفّر \\(I_0\\) ثم اطرح القيمة الحالية للإيجار بعد الضريبة والإهلاك المفقود والخردة المفقودة: إذا كان \\(\\text{NAL} > 0\\) استأجر (Lease)، وإذا كان سالباً اشترِ (Buy).',
      },
    },
    workedExample: {
      title: 'MedTech Solutions — $100,000 Scanner NAL with $8,000 Salvage',
      sourceLabel: 'Midterm 2 Revision · Problem 15 of 15',
      scenario:
        'MedTech Solutions evaluates a $100,000 scanner (5-yr straight-line depreciation to $0, $8,000 Year-5 salvage) vs. a $24,000/yr 5-yr lease. Given \\(T\\) = 30% and \\(r_D\\) = 8.0%, compute \\(\\text{NAL}\\) and decide Lease vs. Buy.',
      steps: [
        {
          title: 'Compute After-Tax Rate (5.60%) & Annual Incremental Outflows',
          explanation: 'After-tax lease = $24,000(0.70) = $16,800; lost DTS = $20,000(0.30) = $6,000 → $22,800/yr.',
          formulaLatex:
            'r_{\\text{AT}} = 8\\%(0.70) = 5.60\\%, \\qquad \\text{PV}_{\\text{annual}} = \\$22{,}800(4.25860) = \\$97{,}096.07',
        },
        {
          title: 'Include Lost After-Tax Salvage & Compute NAL',
          explanation: 'Lost after-tax salvage = $8,000(0.70) = $5,600 at Year 5 → PV = $4,264.50.',
          formulaLatex:
            '\\text{NAL} = \\$100{,}000 - \\$97{,}096.07 - \\frac{\\$5{,}600}{(1.056)^5} = -\\$1{,}360.58 < 0 \\implies \\textbf{BUY}',
        },
      ],
      finalAnswer: '\\(\\text{NAL}\\) = -$1,360.58 < 0 → BUY (Lost salvage value flips the decision from Lease to Buy)',
    },
  },
  {
    id: 'formula-wacc',
    topicId: 'wacc_cost_of_capital',
    title: 'Weighted Average Cost of Capital (WACC)',
    subtitle: 'Market-value enterprise hurdle rate combining CAPM equity and after-tax debt',
    equations: [
      {
        label: 'CAPM Cost of Equity',
        latex: 'R_E = R_f + \\beta_E (E[R_M] - R_f)',
      },
      {
        label: 'Weighted Average Cost of Capital',
        latex: '\\text{WACC} = \\frac{E}{V} R_E + \\frac{P}{V} R_P + \\frac{D}{V} R_D (1 - T)',
      },
    ],
    variables: [
      { symbolLatex: 'R_f, \\; \\beta_E', meaning: 'Risk-free rate and levered equity beta' },
      { symbolLatex: 'E, \\; P, \\; D', meaning: 'Market values of common equity, preferred stock, and debt (\\(V = E + P + D\\))' },
      { symbolLatex: 'R_D(1 - T)', meaning: 'After-tax cost of corporate debt incorporating the interest tax shield' },
    ],
    decisionRules: [
      {
        conditionLatex: '\\text{Project Risk} = \\text{Firm Risk}',
        verdict: 'Discount at Firm WACC',
        tone: 'positive',
        detail: 'Firm WACC is valid only when the project shares the same business risk and target leverage.',
      },
      {
        conditionLatex: '\\text{Market vs. Book Weights}',
        verdict: 'Always Use Market Values',
        tone: 'neutral',
        detail: 'Target market-value weights reflect true opportunity cost of capital; ignore historical book weights.',
      },
    ],
    conceptExplanation: {
      en: {
        intuition:
          'WACC is the minimum blended return a new project must earn to satisfy both bondholders and shareholders according to their current market stakes in the company.',
        whyFormula:
          'Equity return \\(R_E\\) is priced via CAPM for systematic risk, while debt cost is reduced by \\((1 - T)\\) because interest expense is tax-deductible.',
        howItConnects:
          'Compute market values \\(E\\) and \\(D\\) first, derive \\(R_E\\) and after-tax \\(R_D(1 - T)\\), then take their weighted average.',
      },
      ar: {
        intuition:
          'متوسط تكلفة رأس المال (\\(\\text{WACC}\\)) هو الحد الأدنى للعائد الذي يجب أن يحققه المشروع الجديد لإرضاء المساهمين والمقرضين حسب حصصهم السوقية الفعلية.',
        whyFormula:
          'نحسب تكلفة حقوق الملكية \\(R_E\\) بنموذج CAPM، ونخفض تكلفة الدين بالضرب في \\((1 - T)\\) لأن الفوائد معفاة ضريبياً وتوفّر ضرائب على الشركة.',
        howItConnects:
          'أوجد الأوزان السوقية \\(E/V\\) و \\(D/V\\) ثم اضرب كل وزن في تكلفته بعد الضريبة واجمع النواتج للحصول على معدل الخصم المؤسسي.',
      },
    },
    workedExample: {
      title: 'Market-Value Enterprise WACC',
      sourceLabel: 'Chapter 13 · Worked Example',
      scenario:
        'Pacific Rail has $400M market equity (\\(\\beta_E = 1.20\\)) and $200M market debt yielding 6.0%. Given \\(R_f\\) = 4.0%, MRP = 6.5%, and \\(T\\) = 25%, compute WACC.',
      steps: [
        {
          title: 'Compute CAPM Cost of Equity & After-Tax Debt Cost',
          explanation: 'Use the 6.5% market risk premium directly without subtracting \\(R_f\\) again.',
          formulaLatex: 'R_E = 4.0\\% + 1.20(6.5\\%) = 11.80\\%, \\qquad R_D(1 - T) = 6.0\\%(0.75) = 4.50\\%',
        },
        {
          title: 'Blend Using Market-Value Weights',
          explanation: 'Total firm value \\(V\\) = $600M, so \\(E/V = 2/3\\) and \\(D/V = 1/3\\).',
          formulaLatex: '\\text{WACC} = \\frac{2}{3}(11.80\\%) + \\frac{1}{3}(4.50\\%) = 9.37\\%',
        },
      ],
      finalAnswer: '\\(R_E\\) = 11.80% · After-Tax \\(R_D\\) = 4.50% · \\(\\text{WACC}\\) = 9.37%',
    },
  },
  {
    id: 'formula-dividend-payout',
    topicId: 'dividend_payout',
    title: 'Dividend Policy & Share Repurchases',
    subtitle: 'Ex-dividend price mechanics and buyback equivalence in perfect capital markets',
    equations: [
      {
        label: 'Ex-Dividend Price Drop (With Personal Taxes)',
        latex: 'P_{\\text{cum}} - P_{\\text{ex}} = D \\cdot \\frac{1 - T_d}{1 - T_{cg}}',
      },
      {
        label: 'Shares Repurchased & Post-Buyback EPS',
        latex:
          'N_{\\text{rep}} = \\frac{\\text{Cash Spent}}{P_0}, \\qquad \\text{EPS}_{\\text{new}} = \\frac{\\text{Net Income}}{N_{\\text{old}} - N_{\\text{rep}}}',
      },
    ],
    variables: [
      { symbolLatex: 'D', meaning: 'Cash dividend paid per share' },
      { symbolLatex: 'T_d, \\; T_{cg}', meaning: 'Personal tax rates on dividends and capital gains' },
      { symbolLatex: 'N_{\\text{rep}}', meaning: 'Number of shares retired at current market price \\(P_0\\)' },
    ],
    decisionRules: [
      {
        conditionLatex: 'T_d = T_{cg} = 0',
        verdict: 'Price Drop Equals \\(D\\)',
        tone: 'neutral',
        detail: 'Without taxes or frictions, share price drops by the exact cash dividend \\(D\\) on the ex-dividend date.',
      },
      {
        conditionLatex: '\\text{Excess-Cash Buyback}',
        verdict: 'Share Price Unchanged',
        tone: 'positive',
        detail: 'Under MM irrelevance, buying back shares at fair value leaves per-share price unchanged even as EPS rises.',
      },
    ],
    conceptExplanation: {
      en: {
        intuition:
          'Paying cash dividends or repurchasing shares at fair value are two ways of returning excess cash to owners. Under perfect capital markets, both leave total shareholder wealth identical.',
        whyFormula:
          'When shares are retired via buyback, total earnings are split across fewer remaining shares \\((N_{\\text{old}} - N_{\\text{rep}})\\), automatically lifting \\(\\text{EPS}\\) while the P/E multiple compresses proportionally.',
        howItConnects:
          'Divide buyback cash by share price \\(P_0\\) to find retired shares, then divide unchanged net income by remaining shares to verify post-buyback \\(\\text{EPS}\\).',
      },
      ar: {
        intuition:
          'توزيع الأرباح النقدية أو إعادة شراء الأسهم بالسعر العادل هما طريقتان لإعادة النقد الفائض للمساهمين؛ وفي سوق كفء تبقى ثروة المساهم متطابقة تماماً في الحالتين.',
        whyFormula:
          'عند إلغاء الأسهم المشتراة ينخفض المقام \\((N_{\\text{old}} - N_{\\text{rep}})\\) مع ثبات صافي الربح، فترتفع ربحية السهم \\(\\text{EPS}\\) تلقائياً بينما ينخفض مكرر الربحية P/E بنفس النسبة.',
        howItConnects:
          'اقسم مبلغ إعادة الشراء على سعر السهم \\(P_0\\) لإيجاد عدد الأسهم الملغاة، ثم اقسم صافي الربح على الأسهم المتبقية للتحقق من \\(\\text{EPS}\\) الجديدة.',
      },
    },
    workedExample: {
      title: 'Share Repurchase EPS Accretion vs. Price Stability',
      sourceLabel: 'Chapter 19 · Worked Example',
      scenario:
        'Summit Software earns $18M net income with 6M shares at $60.00 and spends $36M of excess cash on a buyback. Find \\(N_{\\text{rep}}\\) and new \\(\\text{EPS}\\).',
      steps: [
        {
          title: 'Compute Retired & Remaining Shares',
          explanation: 'Divide $36,000,000 by $60.00/share to retire 600,000 shares.',
          formulaLatex: 'N_{\\text{rep}} = \\frac{\\$36\\text{M}}{\\$60} = 0.6\\text{M} \\implies N_{\\text{new}} = 5.4\\text{M}',
        },
        {
          title: 'Compute Post-Buyback EPS & P/E Multiple',
          explanation: 'Divide unchanged $18M net income across 5.4M remaining shares.',
          formulaLatex: '\\text{EPS}_{\\text{new}} = \\frac{\\$18\\text{M}}{5.4\\text{M}} = \\$3.33, \\qquad P/E: 20.0\\times \\to 18.0\\times',
        },
      ],
      finalAnswer: '600,000 shares retired · New \\(\\text{EPS}\\) = $3.33 · Share Price stays $60.00',
    },
  },
];
