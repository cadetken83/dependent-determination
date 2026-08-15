import type { ShouldFileReason, ShouldFileMention } from '../../engine/filingRequirement';

export const copy = {
  title: 'Filing Requirement',
  back: '← Back to start',

  filingStatus: {
    title: (taxYear: number) => `What is your filing status for ${taxYear}?`,
    hint: 'Select the filing status that applies. If you already used the Filing Status tool and received multiple eligible statuses, evaluate each one separately here to compare results.',
    options: {
      single: 'Single',
      mfj:    'Married Filing Jointly',
      mfs:    'Married Filing Separately',
      hoh:    'Head of Household',
      qss:    'Qualifying Surviving Spouse',
    },
    notes: [
      {
        label: 'What if I don\'t know my filing status?',
        body: 'The Filing Status Determination tool (available from the home page) walks you through the relevant criteria and identifies your eligible statuses. If you have already used it, you can select your result here.',
      },
    ],
  },

  dependentStatus: {
    title: (taxYear: number, isMfj: boolean) =>
      isMfj
        ? `Are you or your spouse claimed as a dependent on someone else's tax return for ${taxYear}?`
        : `Are you claimed as a dependent on someone else's tax return for ${taxYear}?`,
    hint: 'Being claimed as a dependent changes the filing thresholds significantly. If you used the Dependent Determination tool and it confirmed your status, you can carry that result here.',
    yes: 'Yes — claimed as a dependent on another\'s return',
    no:  'No — not claimed as a dependent',
    notes: [
      {
        label: 'What if I am unsure?',
        body: 'Use the Dependent Determination tool (available from the home page) to evaluate your dependent status before returning to this tool.',
      },
    ],
  },

  ageBlindness: {
    ageLabel: (taxYear: number) => `Were you 65 or older as of December 31, ${taxYear}?`,
    blindLabel: 'Are you legally blind or did you become so this year?',
    ageHint: 'Being 65 or older as of December 31 raises the filing threshold.',
    yes: 'Yes',
    no:  'No',
    continueLabel: 'Continue',
    notes: [
      {
        label: 'What counts as legally blind?',
        body: 'You are legally blind for tax purposes if your corrected visual acuity in your better eye is 20/200 or less, or if your field of vision is 20 degrees or less. A certified statement from an eye doctor is required.',
      },
    ],
  },

  spouseAgeBlindness: {
    ageLabel: (taxYear: number) =>
      `Was your spouse 65 or older as of December 31, ${taxYear}?`,
    blindLabel: 'Is your spouse legally blind or did they become so during the year?',
    yes: 'Yes',
    no:  'No',
    continueLabel: 'Continue',
    notes: [
      {
        label: 'What if my spouse passed away this year?',
        body: 'If your spouse passed away during the tax year, answer based on their age and sight status at the date of death.',
      },
      {
        label: 'What counts as legally blind?',
        body: 'You are legally blind for tax purposes if your corrected visual acuity in your better eye is 20/200 or less, or if your field of vision is 20 degrees or less. A certified statement from an eye doctor is required.',
      },
    ],
  },

  spouseItemizes: {
    title: (taxYear: number) => `Did your spouse itemize deductions on their separate return for ${taxYear}?`,
    hint: 'Because your gross income was under $5, Married Filing Separately filers in your situation are required to file only if their spouse itemized deductions on a separate return. When in doubt, answer No.',
    yes: 'Yes — my spouse itemized deductions',
    no:  'No — my spouse took the standard deduction or did not file',
  },

  ssBenefits: {
    title: (taxYear: number, isMfj: boolean) =>
      isMfj
        ? `Did you or your spouse receive Social Security or Social Security Equivalent Railroad Retirement Benefits in ${taxYear}?`
        : `Did you receive Social Security or Social Security Equivalent Railroad Retirement Benefits in ${taxYear}?`,
    hint: 'This includes Social Security retirement, survivor, and disability benefits (SSA-1099) and Social Security Equivalent Benefits from Railroad Retirement (RRB-1099). Do not include Supplemental Security Income (SSI).',
    yes: 'Yes',
    no:  'No',
    notes: [
      {
        label: 'Why does Social Security matter for filing?',
        body: 'Social Security benefits may be partially taxable depending on your "combined income" (adjusted gross income + nontaxable interest + 50% of SS benefits). This tool will compute how much of your SS benefits must be included in gross income to determine whether you meet the filing threshold.',
      },
    ],
  },

  ssIncomeDetail: {
    title: (taxYear: number, isMfj: boolean) =>
      isMfj
        ? `Tell us about your combined Social Security and other income for ${taxYear}`
        : `Tell us about your Social Security and other income for ${taxYear}`,
    hint: 'This information is used to compute the taxable portion of Social Security benefits under IRC §86.',
    ssBenefitsLabel: (isMfj: boolean) =>
      isMfj
        ? 'Total Social Security / Railroad Retirement benefits received by both spouses (Box 5 of SSA-1099 or RRB-1099)'
        : 'Total Social Security / Railroad Retirement benefits you received (Box 5 of SSA-1099 or RRB-1099)',
    otherIncomeLabel: (isMfj: boolean) =>
      isMfj
        ? 'All other gross income combined (both spouses — wages, self-employment, interest, dividends, pensions, etc. — excluding Social Security)'
        : 'All other gross income (wages, self-employment, interest, dividends, pensions, etc. — excluding Social Security)',
    taxExemptInterestLabel: 'Tax-exempt interest income (e.g., from municipal bonds — Box 8 of Form 1099-INT)',
    continueLabel: 'Continue',
    notes: [
      {
        label: 'What is combined income?',
        body: 'The IRS uses "combined income" — adjusted gross income + nontaxable interest + 50% of Social Security benefits — to determine how much of your SS benefits are taxable. This tool computes this formula and includes only the taxable portion in the gross income comparison.',
      },
    ],
  },

  grossIncome: {
    title: (taxYear: number, isMfj: boolean) =>
      isMfj
        ? `What was your combined gross income for ${taxYear}?`
        : `What was your total gross income for ${taxYear}?`,
    hint: 'Gross income is all income received as money, goods, property, or services that is not tax-exempt. Include wages, self-employment income, interest, dividends, pensions, rents, and gains from asset sales. Do not include tax-exempt income or Social Security benefits (those were captured separately).',
    label: 'Total gross income ($)',
    continueLabel: 'Continue',
    notes: [
      {
        label: 'What if I have foreign earned income that maybe able to be excluded via the FEIE?',
        body: 'For the purpose of determing whether you need to file or not, iclude in your gross income any income you earned or received abroad, including any income you can exclude under the foreign earned income exclusion (FEIE). For more information on special tax rules that may apply to you, see Pub. 54.',
      },
      {
        label: 'What about Social Security benefits?',
        body: 'If you received Social Security benefits, go back and answer "Yes" to the Social Security question. This tool will compute how much of those benefits count toward gross income.',
      },
    ],
  },

  earnedIncome: {
    title: (taxYear: number) => `What was your total earned income for ${taxYear}?`,
    hint: 'Earned income includes wages, salaries, tips, and net self-employment income. Do not include investment income, Social Security, pensions, or other unearned income.',
    label: 'Total earned income ($)',
    continueLabel: 'Continue',
  },

  unearnedIncome: {
    title: (taxYear: number) => `What was your total unearned income for ${taxYear}?`,
    hint: 'Unearned income includes taxable interest, dividends, capital gains, and other investment income. Include the taxable portion of Social Security if applicable. Do not include earned income.',
    label: 'Total unearned income ($)',
    continueLabel: 'Continue',
  },

  selfEmploymentStatus: {
    title: (taxYear: number, isMfj: boolean) =>
      isMfj
        ? `Were you or your spouse self-employed in ${taxYear}?`
        : `Were you self-employed in ${taxYear}?`,
    hint: 'This includes receiving a Form 1099-NEC or 1099-K for work performed, or otherwise operating a business, freelance work, or farm that you report on Schedule C or Schedule F.',
    yes: (isMfj: boolean) =>
      isMfj ? 'Yes — one or both of us were self-employed' : 'Yes — I was self-employed',
    no: (isMfj: boolean) =>
      isMfj ? 'No — neither of us was self-employed' : 'No — I was not self-employed',
    notes: [
      {
        label: 'What counts as self-employment income?',
        body: 'Self-employment income includes net earnings from sole proprietorships, freelance work, gig economy platforms (reported on Form 1099-NEC or 1099-K), and farming if operated as a business. It does not include W-2 wages.',
      },
    ],
  },

  seIncome: {
    title: (taxYear: number, isMfj: boolean) =>
      isMfj
        ? `Did either you or your spouse have net self-employment earnings of $400 or more in ${taxYear}?`
        : `Did you have net self-employment earnings of $400 or more in ${taxYear}?`,
    hint: (isMfj: boolean) =>
      isMfj
        ? 'Net self-employment earnings are gross SE income minus deductible business expenses. This triggers a filing obligation because self-employment tax (Schedule SE) is owed. The $400 threshold applies to each spouse separately — answer Yes if either of you meets it.'
        : 'Net self-employment earnings are gross SE income minus deductible business expenses. This triggers a filing obligation regardless of total gross income because self-employment tax (Schedule SE) is owed.',
    yes: (isMfj: boolean) =>
      isMfj ? 'Yes — one or both of us had net SE earnings of $400 or more' : 'Yes — my net SE earnings were $400 or more',
    no: (isMfj: boolean) =>
      isMfj ? 'No — neither of us had net SE earnings of $400 or more' : 'No — my SE earnings were less than $400, or I had none',
  },

  marketplaceCoverage: {
    title: (taxYear: number, isMfj: boolean) =>
      isMfj
        ? `Did you, your spouse, or a dependent have health insurance through the ACA Health Insurance Marketplace in ${taxYear}?`
        : `Did you or a dependent have health insurance through the ACA Health Insurance Marketplace in ${taxYear}?`,
    hint: 'This means a plan purchased through Healthcare.gov or a state exchange — not employer-provided coverage, Medicare, or Medicaid.',
    yes: (isMfj: boolean) =>
      isMfj ? 'Yes — one or more of us had Marketplace coverage' : 'Yes — I or a dependent had Marketplace coverage',
    no: (isMfj: boolean) =>
      isMfj ? 'No — none of us had Marketplace coverage' : 'No — neither I nor a dependent had Marketplace coverage',
  },

  aptc: {
    title: (taxYear: number, isMfj: boolean) =>
      isMfj
        ? `Did you, your spouse, or a dependent covered under that Marketplace health plan receive advance payments of the Premium Tax Credit (APTC) for ${taxYear}?`
        : `Did you or a dependent covered under that Marketplace health plan receive advance payments of the Premium Tax Credit (APTC) for ${taxYear}?`,
    hint: 'Advance Premium Tax Credits are payments made directly to the insurer through the Marketplace to reduce monthly premiums, rather than claimed later as a credit. These are shown on Form 1095-A.',
    yes: 'Yes — advance premium tax credit payments were received',
    no:  'No — advance premium tax credit payments were not received',
    notes: [
      {
        label: 'Why does receiving APTC require filing?',
        body: 'If advance PTC payments were made on your behalf, you must file Form 8962 to reconcile the advance payments against your actual credit. Failing to file when APTC was received may affect future eligibility for marketplace coverage.',
      },
    ],
  },

  msaHsaDistribution: {
    title: (taxYear: number, isMfj: boolean) =>
      isMfj
        ? `Did you or your spouse receive any distributions from an Archer Medical Savings Account (MSA), Medicare Advantage MSA, or Health Savings Account (HSA) in ${taxYear}?`
        : `Did you receive any distributions from an Archer Medical Savings Account (MSA), Medicare Advantage MSA, or Health Savings Account (HSA) in ${taxYear}?`,
    hint: 'This includes any withdrawal from one of these accounts, even if it was used entirely for qualified medical expenses — receiving a distribution at all requires filing Form 8889 (HSA) or Form 8853 (Archer MSA / Medicare Advantage MSA).',
    yes: (isMfj: boolean) =>
      isMfj ? 'Yes — one or both of us received a distribution from one of these accounts' : 'Yes — I received a distribution from one of these accounts',
    no: (isMfj: boolean) =>
      isMfj ? 'No — neither of us received a distribution from one of these accounts' : 'No — I did not receive a distribution from one of these accounts',
    notes: [
      {
        label: 'Why does this require filing?',
        body: 'Form 8889 (HSA) or Form 8853 (Archer MSA / Medicare Advantage MSA) must be attached to your return to report any distribution from these accounts, whether or not it was used for qualified medical expenses. Attaching a form to Form 1040 means a return must be filed.',
      },
    ],
  },

  withholding: {
    title: (taxYear: number, isMfj: boolean) =>
      isMfj
        ? `Was any federal income tax withheld from your or your spouse's income in ${taxYear}?`
        : `Was any federal income tax withheld from your income in ${taxYear}?`,
    hint: 'Federal withholding is shown in Box 2 of a W-2 or Box 4 of a 1099. If withholding was deducted, filing a return is the only way to recover it.',
    yes: (isMfj: boolean) =>
      isMfj ? 'Yes — federal income tax was withheld from our income' : 'Yes — federal income tax was withheld from my income',
    no: (isMfj: boolean) =>
      isMfj ? 'No — no federal tax was withheld from our income' : 'No — no federal tax was withheld from my income',
  },

  estimatedTax: {
    title: (taxYear: number, isMfj: boolean) =>
      isMfj
        ? `Did you or your spouse make federal estimated tax payments for ${taxYear}?`
        : `Did you make federal estimated tax payments for ${taxYear}?`,
    hint: 'Estimated tax payments (Form 1040-ES) are made quarterly by self-employed individuals or others who expect to owe tax. If payments were made and a return is not filed, any overpayment cannot be refunded.',
    yes: (isMfj: boolean) =>
      isMfj ? 'Yes — we made estimated tax payments' : 'Yes — I made estimated tax payments',
    no: (isMfj: boolean) =>
      isMfj ? 'No — we did not make estimated tax payments' : 'No — I did not make estimated tax payments',
  },

  result: {
    title: 'Filing Requirement Result',
    subtitle: (taxYear: number) => `Tax Year ${taxYear}`,
    mustFileHeading: 'Yes — a federal income tax return is required',
    notRequiredHeading: 'No filing requirement found',

    triggerLabels: {
      'gross-income-threshold': (threshold: number, income: number, statusLabel: string) =>
        `Your gross income of $${income.toLocaleString()} meets or exceeds the $${threshold.toLocaleString()} filing threshold for ${statusLabel} (Pub 501, Table 1; IRC §6012).`,
      'mfs-income': (_threshold: number, income: number) =>
        `Your filing status is Married Filing Separately. Gross income of $${income.toLocaleString()} meets or exceeds the $5 filing threshold that applies to all MFS filers (Pub 501, Table 1; IRC §6012).`,
      'mfs-spouse-itemizes': () =>
        'Your filing status is Married Filing Separately and your spouse itemizes deductions. A return must be filed even with minimal income in this situation (Pub 501, Table 1; IRC §6012).',
      'se-income': () =>
        'Your net self-employment earnings of $400 or more require filing to report and pay self-employment tax (Schedule SE; IRC §6012(a)(1)).',
      'aptc': () =>
        'You received advance payments of the Premium Tax Credit. Form 8962 must be filed to reconcile those payments regardless of income level (IRC §36B(f)(2)).',
      'msa-hsa-distribution': () =>
        'You received a distribution from an Archer MSA, Medicare Advantage MSA, or Health Savings Account. Form 8889 or Form 8853 must be filed to report it regardless of income level (Pub 501; IRC §6012).',
      'dependent-unearned': (threshold: number, income: number) =>
        `Your unearned income of $${income.toLocaleString()} exceeds the $${threshold.toLocaleString()} threshold that applies to dependents (Pub 501, Table 2; IRC §6012).`,
      'dependent-earned': (threshold: number, income: number) =>
        `Your earned income of $${income.toLocaleString()} exceeds the $${threshold.toLocaleString()} threshold that applies to dependents (Pub 501, Table 2; IRC §6012).`,
      'dependent-gross': (threshold: number, income: number) =>
        `Your total gross income of $${income.toLocaleString()} exceeds the $${threshold.toLocaleString()} gross income threshold that applies to dependents (Pub 501, Table 2; IRC §6012).`,
    },

    notRequiredDetail: 'Based on the information you entered, no filing obligation was found under IRC §6012 for the selected tax year and filing status.',

    shouldFileHeading: 'Filing is strongly recommended',
    shouldFilePreamble: 'No filing requirement was found, but the following situations involve money already paid to the IRS. Not filing means that money cannot be recovered.',
    shouldFileReasons: {
      withholding: 'Federal income tax was withheld from your income. Filing is the only way to claim a refund.',
      'estimated-tax': 'You made federal estimated tax payments. Filing is the only way to recover any overpayment.',
    } as Record<ShouldFileReason, string>,

    shouldFileMentionsHeading: 'Optional: filing may also be worthwhile',
    shouldFileMentions: {
      eitc: 'Earned Income Tax Credit (EITC) — a refundable credit for low- to moderate-income workers.',
      ctc: 'Child Tax Credit / Additional Child Tax Credit — a credit for qualifying children that may be partially refundable.',
      aotc: 'American Opportunity Tax Credit (AOTC) — a credit for qualified education expenses in the first four years of higher education.',
    } as Record<ShouldFileMention, string>,
    shouldFileMentionsNote: 'Eligibility for these credits has not been evaluated by this tool. Consult IRS Publication 596 (EITC), 972 (CTC), or 970 (AOTC) or a qualified tax professional.',

    skippedTriggersNote: 'Additional filing triggers — net self-employment earnings ≥ $400, advance premium tax credits (Form 8962), and Archer MSA / Medicare Advantage MSA / HSA distributions (Form 8889 or 8853) — were not evaluated because your income alone requires filing. If any apply, the outcome does not change.',

    statusLabels: {
      single: 'Single filers',
      mfj:    'Married Filing Jointly filers',
      mfs:    'Married Filing Separately filers',
      hoh:    'Head of Household filers',
      qss:    'Qualifying Surviving Spouse filers',
    },

    backLabel: '← Back',
    startOver:  'Start over',
    disclaimer: 'This result is for informational purposes only. Verify with a qualified tax professional.',
  },
};
