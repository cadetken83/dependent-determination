export const copy = {
  title: 'Filing Status',
  back: '← Back to start',

  maritalStatus: {
    title: 'What was your marital status as of the last day of the tax year?',
    hint: 'Answer based on your status as of December 31 of the relevant tax year. State law generally governs whether you are married, divorced, or legally separated.',
    options: {
      'married':           'Married',
      'widowed':           'Widowed',
      'divorced':          'Divorced',
      'legally-separated': 'Legally separated',
      'never-married':     'Never married',
    },
    optionCategories: {
      'married':           null,
      'widowed':           null,
      'divorced':          null,
      'legally-separated': null,
      'never-married':     null,
    },
    notes: [
      {
        label: 'What if my divorce is not yet final?',
        body: 'If your divorce is in progress but not finalized by December 31 of the tax year, you are still considered married for that year. An interlocutory (not final) divorce decree does not end the marriage for federal tax purposes — only a final decree does.',
      },
      {
        label: 'What about common-law marriages?',
        body: 'A common-law marriage is recognized for federal tax purposes if it is recognized by the state where you now live or where the common-law marriage was entered into. If you are in a valid common-law marriage, you are treated as married for all federal tax purposes.',
      },
      {
        label: 'What if my marriage was entered into outside the United States?',
        body: 'Two individuals who enter into a relationship denominated as marriage under the laws of a foreign jurisdiction or an American Indian tribe are recognized as married for federal tax purposes if the relationship would be recognized as marriage under the laws of at least one state or territory of the United States, regardless of current legal residence.',
      },
      {
        label: 'What about partnerships not recognized as marriage?',
        body: 'If you are a member of a registered domestic partnership, civil union, or other similar relationship that is not denominated as a marriage under the law of the state or territory where the relationship was entered, you are not treated as married for federal tax purposes regardless of legal residence now.',
      },
      {
        label: 'What if my marriage was annulled?',
        body: 'If during the tax year a court entered a decree of annulment holding that no valid marriage ever existed, you are considered to have never been married. Select "Legally separated" here — the tax result (Single or Head of Household) is the same.',
      },
    ],
    terms: { termIds: ['married', 'legally-separated'] },
  },

  widowedYear: {
    title: 'When did your spouse die?',
    hint: 'The year of death determines which filing status rules apply.',
    options: (taxYear: number) => ({
      'this-year':         `During ${taxYear}`,
      'in-qss-window':     `In ${taxYear - 1} or ${taxYear - 2}`,
      'outside-qss-window': `In ${taxYear - 3} or earlier`,
    }),
    notes: [
      {
        label: 'What if my spouse died early in the year?',
        body: 'Even if your spouse died on January 1, you are still considered married for the entire tax year and may file as Married Filing Jointly for that year.',
      },
      {
        label: `Why do the two prior years matter?`,
        body: 'If your spouse died in the two years immediately before this tax year, you may qualify for Qualifying Surviving Spouse status, which uses the same tax rates and standard deduction as Married Filing Jointly. This benefit is only available for the two years following the year of death.',
      },
    ],
  },

  marriageLivingSituation: {
    title: 'How long did you and your spouse live together during the tax year?',
    hint: 'Whether your spouse was in your home during the last 6 months of the year (July through December) determines whether you may qualify as "considered unmarried" and potentially file as Head of Household.',
    hintNRA: 'Because your spouse is a non-resident alien, Married Filing Jointly is not available by default. Whether your spouse was in your home during July through December still determines whether you may qualify as "considered unmarried" and file as Head of Household.',
    options: {
      'together-all-year':                       'We lived together for the entire year',
      'lived-apart-less-than-half':              'We lived apart for less than half the year',
      'lived-apart-more-than-half-some-jul-dec': 'We lived apart for more than half the year, but my spouse was in my home at some point between July and December',
      'lived-apart-all-jul-dec':                 'My spouse was not in my home at any point between July 1 and December 31',
    },
    notes: [
      {
        label: 'Why does July through December matter?',
        body: 'The IRS "considered unmarried" test (§7703(b)) requires that your spouse was not a member of your household at any time during the last 6 months of the tax year (July 1 – December 31). Meeting this test — along with paying more than half your home costs and having a qualifying person — allows a married person to file as Head of Household.',
      },
      {
        label: 'What if my spouse was in my home only briefly during that period?',
        body: 'If your spouse lived in your home at any point between July 1 and December 31 — even briefly — you do not meet the test. Temporary absences by your spouse (vacation, travel, work) that were expected to be temporary do not count as "not a member of the household."',
      },
    ],
    terms: { termIds: ['temporary-absence'] },
  },

  qssMFJYear: {
    title: 'Did you file (or could you have filed) as Married Filing Jointly in the year your spouse died?',
    hint: 'If your spouse died in 2024, this asks about your 2024 tax return.',
    yes: 'Yes',
    no: 'No',
    notes: [
      {
        label: 'What if my spouse died early in the year?',
        body: 'Even if your spouse died on January 1, you are still considered married for the entire tax year and are eligible to file as Married Filing Jointly for that year — provided you did not remarry before December 31. The QSS test requires only that you filed (or could have filed) MFJ in the year of death.',
      },
      {
        label: 'What if I remarried before the end of the year my spouse died?',
        body: 'If you remarried before December 31 of the year your first spouse died, you may file MFJ with your new spouse for that year. Your deceased spouse\'s status for that year would be Married Filing Separately. Remarrying in the year of death does not disqualify you from QSS in later years.',
      },
    ],
  },

  qssChild: {
    title: 'Did your child or stepchild live in your home for all of this tax year?',
    hint: 'The child must have lived with you for the entire year. Temporary absences (school, vacation, medical care) generally count as time lived with you.',
    yes: 'Yes — for the entire year',
    no: 'No',
    notes: [
      {
        label: 'What about a child who was born or died during the year?',
        body: 'A child who was born or died during the tax year is considered to have lived with you for the entire year if your home was the child\'s home for the entire time the child was alive during the year.',
      },
      {
        label: 'What about a foster child?',
        body: 'A foster child does not count as a qualifying child for Qualifying Surviving Spouse — only your biological child or stepchild qualifies. If the only child who lived with you all year is a foster child, answer No here. You will then be asked about qualifying persons for Head of Household, where a foster child can count.',
      },
    ],
    terms: { termIds: ['temporary-absence'] },
  },

  homeCosts: {
    title: 'Who paid the cost of keeping up your home?',
    hint: 'Home costs include rent or mortgage interest, property taxes, utilities, food eaten at home, repairs, and property insurance. They do not include clothing, education, or vacation expenses.',
    options: {
      all:        'I paid all of it',
      most:       'I paid more than half',
      split:      'Costs were shared — I paid roughly half or less',
      'they-paid': 'Another person paid most or all of it',
    },
    notes: [
      {
        label: 'Do mortgage principal payments count?',
        body: 'Yes. Both the interest and principal portions of your mortgage payment count as home costs for this test. If you own your home free and clear with no mortgage, the fair rental value of the home is used in place of mortgage payments.',
      },
      {
        label: 'What about a home I own that is also used by others?',
        body: 'If other people (such as a qualifying person or other household members) contributed to home costs — through rent, shared utilities, or groceries — those amounts count as their contribution, not yours. Only amounts you personally paid count toward your share.',
      },
    ],
    terms: { termIds: ['home-costs'] },
  },

  qpDDDeclaration: {
    title: 'Have you already confirmed this person\'s dependency status using this tool?',
    hint: 'If you ran the Dependent Determination tool and received a confirmed result for this person, you can carry that result forward and skip the questions here.',
    qc: 'Yes — confirmed as my Qualifying Child (QC)',
    qr: 'Yes — confirmed as my Qualifying Relative (QR)',
    none: 'No — I have not run the tool, or I am not sure',
    notes: [
      {
        label: 'What is the difference between a Qualifying Child and a Qualifying Relative?',
        body: 'A Qualifying Child (QC) must meet relationship, age, residency, and support tests — typically a child under 19, or under 24 if a full-time student. A Qualifying Relative (QR) is a broader category covering other relatives (and some non-relatives) who do not meet the QC age test but whom you supported financially. The Dependent Determination tool confirms which category, if any, applies.',
      },
    ],
  },

  qpCheck: {
    title: 'Did someone live with you for more than half the year?',
    hint: 'Include children, relatives, or anyone else who lived in your home for more than 6 months. Do not include your spouse.',
    yes: 'Yes',
    no: 'No',
    notes: [
      {
        label: 'What if a person moved in or out partway through the year?',
        body: 'Count the number of nights the person slept in your home. If it exceeds half the nights in the year (more than 182 nights for a full year), answer Yes. Brief, temporary absences — school, vacation, medical care, military service — count as time lived with you.',
      },
      {
        label: 'What if I support a parent who does not live with me?',
        body: 'A parent who lives in their own home, a nursing home, or assisted living does not count as someone who "lived with you." Answer No here — you will be asked about a supported parent on the next screen.',
      },
      {
        label: 'Does it matter whether this person is related to me?',
        body: 'Not for this question — answer Yes if anyone lived with you more than half the year, related or not. But the next screen asks for the exact relationship, because only certain relatives (or your qualifying child) can serve as your "qualifying person" for Head of Household. An unrelated housemate, for example, will not make you eligible for this filing status, even though you might still be able to claim them as a dependent.',
      },
    ],
  },

  qpParentCheck: {
    title: 'Do you support a parent who lives in their own home?',
    hint: 'Answer Yes if your mother or father — or stepparent — lives in a home separate from yours, and you believe you can claim them as a dependent. This includes nursing homes and assisted living facilities.',
    yes: 'Yes',
    no: 'No',
    notes: [
      {
        label: 'Does my parent have to live in their own house?',
        body: 'No. Your parent\'s "home" can be a house, apartment, nursing home, assisted living facility, or any other place they lived as their main residence. The key is that the home is separate from yours.',
      },
    ],
    terms: { termIds: ['home-costs'] },
  },

  qpParentHomeCosts: {
    title: 'Did you pay more than half the cost of keeping up your parent\'s home?',
    hint: 'This is the home where your parent lives — not your own home.',
    yes: 'Yes — I paid more than half the cost',
    no: 'No',
    notes: [
      {
        label: 'What costs count towards the upkeep of the home?',
        body: 'Include rent or mortgage payments (principal and interest), real estate taxes, property insurance, repairs and upkeep, utilities, food eaten in the home, and domestic help. If your parent owns their home outright, use the fair rental value instead of mortgage payments.',
      },
      {
        label: 'What about a nursing home or assisted living facility?',
        body: 'If your parent lives in a nursing home or assisted living facility, the cost of keeping up that home includes the amounts paid to the facility for housing, meals, and related services. Medical care costs paid to the facility do not count toward the home upkeep test.',
      },
      {
        label: 'What if I share costs with siblings or others?',
        body: 'Head of Household requires that YOU specifically paid more than half the cost of keeping up the parent\'s home. If you and others together cover those costs but no single person pays more than half, you do not meet this test — even if you could claim your parent as a dependent under a Multiple Support Agreement (Form 2120).',
      },
    ],
    terms: { termIds: ['home-costs'] },
  },

  qpRelationship: {
    title: 'How is this person related to you?',
    hint: 'Choose the relationship that best describes your connection to the person you have in mind.',
    options: {
      child:                  'Child, stepchild, or foster child',
      grandchild:             'Grandchild or great-grandchild',
      sibling:                'Sibling, step-sibling, or half-sibling',
      'niece-nephew':         'Niece or nephew',
      parent:                 'Parent or stepparent',
      grandparent:            'Grandparent or great-grandparent',
      'aunt-uncle':           'Aunt or uncle',
      'in-law':               'Son/daughter-in-law, brother/sister-in-law, or father/mother-in-law',
      'other-relative':       'Other relative (e.g., cousin)',
      'member-of-household':  'Not related — but they live in my home',
      none:                   'None of these',
    },
    notes: [
      {
        label: 'Are step-relationships and half-relationships included?',
        body: 'Yes. Stepchildren and foster children are grouped with biological children; step-siblings and half-siblings are grouped with biological siblings; stepparents are grouped with biological and adoptive parents.',
      },
      {
        label: 'What if there are multiple people who could qualify?',
        body: 'If more than one person could be your qualifying person for Head of Household, you generally only need one to qualify. Choose the person most likely to meet all the tests — typically a dependent child who lived with you for most of the year.',
      },
      {
        label: 'What if I pick "Other relative" or "Not related"?',
        body: 'Only specific relatives — or your qualifying child — can serve as your qualifying person for Head of Household. A cousin or an unrelated housemate does not count for this purpose, even if that person otherwise lived with you and you supported them. You may still be able to claim them as a dependent, just not use them to qualify for Head of Household.',
      },
    ],
    terms: { termIds: ['foster-child'] },
  },

  qpResidency: {
    title: 'Did this person live with you for more than half of the tax year?',
    hint: 'Count temporary absences (school, vacation, medical care, military service) as time lived with you.',
    yes: 'Yes — for more than half the year',
    no: 'No',
    notes: [
      {
        label: 'What about a child who was born or died during the year?',
        body: 'A child born or who died during the tax year is treated as having lived with you for more than half the year if your home was the child\'s home for more than half the time the child was alive during the year.',
      },
    ],
    terms: { termIds: ['temporary-absence', 'principal-place-of-abode'] },
  },

  qpAge: {
    title: 'Which best describes this person\'s age or situation?',
    options: {
      'under-19':          'Under age 19 at year-end',
      'under-24-student':  'Under age 24 at year-end AND a full-time student for at least 5 months of the year',
      'disabled':          'Any age — permanently and totally disabled',
      'none':              'None of these apply',
    },
    notes: [
      {
        label: 'How is age determined — what if they turn 19 or 24 during the year?',
        body: 'Age is determined as of December 31 of the tax year. A person who turns 19 (or 24) at any point during the year — even December 31 — is considered 19 (or 24) for the full tax year and no longer qualifies under that age bracket.',
      },
    ],
    terms: { termIds: ['student', 'totally-disabled'] },
  },

  qpSupport: {
    title: 'Did this person provide more than half of their own financial support during the year?',
    hint: 'Consider all sources: wages, scholarships, savings, gifts. If they provided more than 50% of what was spent on their own support, answer Yes.',
    yes: 'Yes — they provided more than half of their own support',
    no: 'No — I (or others) provided most of their support',
    notes: [
      {
        label: 'What about scholarships?',
        body: 'A scholarship received by a student is not counted as the student\'s own support for this test. Scholarship funds used for tuition, fees, and required course materials are excluded from the support calculation entirely — neither as the student\'s contribution nor as part of total support.',
      },
      {
        label: 'What about Social Security or SSI income?',
        body: 'Social Security and Supplemental Security Income (SSI) benefits received by this person count as their own support if they actually spend those funds on their living expenses.',
      },
    ],
    terms: { termIds: ['total-support'] },
  },

  qpMarried: {
    title: 'Is this person married?',
    hint: 'Answer based on their marital status as of December 31 of the tax year.',
    yes: 'Yes — they are married',
    no: 'No — they are not married',
    notes: [
      {
        label: 'Why does marriage matter here?',
        body: 'An unmarried qualifying child qualifies as your "qualifying person" for Head of Household simply by meeting the standard tests. A married qualifying child can only qualify if they are also your dependent — which requires that they did not file a joint tax return with their spouse (with a limited exception for returns filed only to claim a refund).',
      },
    ],
  },

  qpJointReturn: {
    title: 'Did this person and their spouse file a joint tax return — other than a return filed only to claim a refund of withheld taxes?',
    hint: 'A return filed only to get back taxes that were withheld from wages, with no other tax liability to report or pay, does not count as a joint return for this test.',
    yes: 'Yes — they filed a joint return (not just to claim a refund)',
    no: 'No — they did not file jointly, or filed only to claim a refund',
    notes: [
      {
        label: 'What is the refund-only exception?',
        body: 'If this person and their spouse had no actual tax liability and filed a joint return only to recover tax that was withheld from their pay, that return is treated as if no joint return was filed. In that case, the person can still qualify as your dependent — answer No.',
      },
      {
        label: 'What if they have not filed yet?',
        body: 'If they will file a joint return (beyond just claiming a refund), answer Yes. If they will not file jointly, or will file only to claim a refund, answer No.',
      },
    ],
  },

  qpGrossIncome: {
    title: (limit: number, taxYear: number) =>
      `Did this person\'s gross income exceed $${limit.toLocaleString()} in ${taxYear}?`,
    hint: 'Gross income includes wages, salaries, tips, taxable interest, dividends, and other taxable income. It generally does not include tax-exempt income or Social Security benefits.',
    yes: 'Yes — their gross income exceeded the limit',
    no: 'No — their gross income was below the limit',
    notes: [
      {
        label: 'Do Social Security benefits count toward gross income?',
        body: 'Generally no. Social Security benefits are excluded from gross income for this test unless the person has other income that causes a portion of their benefits to become taxable. Only the taxable portion, if any, counts toward the gross income limit.',
      },
      {
        label: 'What about other tax-exempt income?',
        body: 'Tax-exempt income — such as municipal bond interest, certain veterans\' benefits, and workers\' compensation — is not included in gross income for this test. Only taxable income counts toward the limit.',
      },
    ],
    terms: { termIds: ['gross-income'] },
  },

  qpProvider: {
    title: 'Did you provide more than half of this person\'s total financial support during the year?',
    hint: 'Consider all money spent on their food, housing, clothing, education, medical care, and other necessities.',
    yes: 'Yes — I provided more than half',
    no: 'No',
    notes: [
      {
        label: 'What counts as support I provided?',
        body: 'Your support includes what you spent on the person\'s food, housing (or the fair rental value of a room in your home), clothing, education, medical and dental care, recreation, transportation, and similar necessities. Contributions toward shared rent, utilities, or groceries also count. Money you provided that the person saved rather than spent does not count as support.',
      },
    ],
    terms: { termIds: ['total-support'] },
  },

  qpHousehold: {
    title: 'Did this person live in your home for the entire tax year?',
    hint: 'For an unrelated person to qualify as a dependent, they must have lived with you for the entire year. Temporary absences still count.',
    yes: 'Yes — for the entire year',
    no: 'No',
    notes: [
      {
        label: 'Do temporary absences count as time lived in my home?',
        body: 'Yes. Brief absences due to illness, vacation, education, or military service count as time the person lived in your home. The absence must be expected to be temporary — an extended or indefinite departure does not count and would break the full-year requirement.',
      },
    ],
    terms: { termIds: ['member-of-household', 'temporary-absence'] },
  },

  spouseResidency: {
    title: 'Is your spouse a U.S. citizen, U.S. national, or resident alien?',
    hint: 'This determines whether you can file Married Filing Jointly or must file Married Filing Separately.',
    yes: 'Yes — U.S. citizen, national, or resident alien',
    no: 'No — my spouse is a non-resident alien',
    terms: { termIds: ['us-national', 'us-resident-alien'] },
    notes: [
      {
        label: 'What is a non-resident alien?',
        body: 'A non-resident alien is a person who is not a U.S. citizen or national and does not meet either the green card test or the substantial presence test for the tax year. If your spouse had a green card or was present in the U.S. for a sufficient number of days, they may be a resident alien.',
      },
      {
        label: "What if I am not sure of my spouse's status?",
        body: "If you are uncertain, IRS Publication 519 (U.S. Tax Guide for Aliens) explains how to determine resident vs. non-resident alien status. Your spouse's immigration status is a useful starting point but does not always control the tax determination.",
      },
    ],
  },

  results: {
    title: 'Your Eligible Filing Statuses',
    subtitle: (taxYear: number) => `Tax Year ${taxYear}`,

    statuses: {
      qss:    'Qualifying Surviving Spouse',
      mfj:    'Married Filing Jointly',
      hoh:    'Head of Household',
      single: 'Single',
      mfs:    'Married Filing Separately',
    },

    sectionEligible:   'You qualify for:',
    sectionIneligible: 'You do not qualify for:',

    mfjAvailableWithSpouse: 'Married Filing Jointly is also available if your spouse agrees to file jointly.',

    hohFailureReasons: {
      'married-not-considered-unmarried': 'You are treated as married for this tax year. Head of Household requires that you either be unmarried or be "considered unmarried" — meaning you lived apart from your spouse for all of July through December.',
      'home-costs':           'You did not pay more than half the cost of maintaining your home. Head of Household requires that you pay more than half of those costs.',
      'no-qualifying-person': 'You did not identify a qualifying person. Head of Household requires either a qualifying person who lived with you for more than half the year, or a parent you financially support who lives in a separate home you maintain.',
      'qp-relationship':      'The person you identified does not have a relationship that qualifies for Head of Household. Only certain relatives — or your qualifying child — can serve as your qualifying person.',
      'qp-residency':         'The person did not live with you for more than half the tax year, which is required for Head of Household.',
      'qp-age':               'The person did not meet any of the age tests (under 19, under 24 and a full-time student, or permanently and totally disabled).',
      'qp-self-support':      'The person provided more than half of their own financial support, which disqualifies them as your qualifying child for Head of Household.',
      'qp-joint-return':      'This person is married and filed a joint tax return (not solely to claim a refund), which means they are not your dependent and cannot serve as your qualifying person for Head of Household.',
      'qp-gross-income':      'The person\'s gross income exceeded the limit for the year, which prevents them from qualifying as your dependent.',
      'qp-not-provider':      'You did not provide more than half of the person\'s financial support, which is required to claim them as a dependent.',
      'parent-home-costs':    'You did not pay more than half the cost of keeping up your parent\'s home. Head of Household via the parent exception requires that you pay more than half of those costs.',
      'parent-gross-income':  'Your parent\'s gross income exceeded the limit for the year, which prevents them from qualifying as your dependent.',
      'parent-not-provider':  'You did not provide more than half of your parent\'s financial support, which is required to claim them as a dependent.',
    } satisfies Record<import('../../engine/filingStatus').HOHFailureReason, string>,

    qssFailureReasons: {
      'outside-window':       'Your spouse did not die in the two years immediately before this tax year, so Qualifying Surviving Spouse status is not available.',
      'no-mfj-year-of-death': 'You did not file (or could not have filed) as Married Filing Jointly in the year your spouse died, which is required for Qualifying Surviving Spouse.',
      'no-qualifying-child':  'Qualifying Surviving Spouse requires a child or stepchild (not a foster child) who lived in your home for the entire year and qualifies as your dependent — under 19, under 24 and a full-time student, or permanently and totally disabled, and not providing more than half their own support.',
      'home-costs':           'You did not pay more than half the cost of maintaining your home, which is required for Qualifying Surviving Spouse.',
    } satisfies Record<import('../../engine/filingStatus').QSSFailureReason, string>,
    summaryLines: {
      qss:    'You meet the requirements for the Qualifying Surviving Spouse filing status, which uses the same tax rates and standard deduction as Married Filing Jointly.',
      mfj:    'You are eligible to file as Married Filing Jointly. Filing jointly is not required — you may also file as Married Filing Separately. Most married couples pay less filing jointly, but the right choice depends on your situation.',
      hoh:    'You qualify for the Head of Household filing status, which provides a higher standard deduction and lower tax rates than Single or Married Filing Separately.',
      single: 'You qualify for the Single filing status as you have not indicated a) you can be considered married nor b) that other more special statuses apply.',
      mfs:    'You qualify for the Married Filing Separately filing status. However, if your non-resident spouse agrees to file as a resident alien, you may also be eligible to file using the Married Filing Jointly status. See IRS Publication 519 for details about this election.',
    },
    hohMarriedIntro: 'You are still legally married, so all three married filing statuses are available. Here they are in order of how favorable they typically are:',
    hohMarriedRanked: [
      { key: 'mfj' as const, tag: 'Best overall — requires your spouse to file jointly with you' },
      { key: 'hoh' as const, tag: 'Next best — you qualify; does not require your spouse' },
      { key: 'mfs' as const, tag: 'Also available — generally the least favorable of the three' },
    ],
    mfsMarriedIntro: 'You are still legally married, so both married filing statuses are available. Here they are in order of how favorable they typically are:',
    mfsMarriedRanked: [
      { key: 'mfj' as const, tag: 'Best overall — requires your spouse to file jointly with you' },
      { key: 'mfs' as const, tag: 'Also available — does not require your spouse\'s cooperation' },
    ],
    hohMarriedNotes: [
      {
        label: 'Why is Married Filing Jointly usually the best option?',
        body: 'A joint return combines your income, deductions, and credits on one return signed by both spouses. It provides the highest standard deduction, the lowest tax rates available to married filers, and access to most credits — including the Earned Income Credit and the American Opportunity Credit — that are reduced or unavailable under Married Filing Separately. Both spouses are jointly and individually responsible for any tax, interest, and penalties owed.',
      },
      {
        label: 'Why is Head of Household better than Married Filing Separately?',
        body: 'If filing jointly is not an option, Head of Household provides more favorable tax rates and a higher standard deduction than Married Filing Separately, without requiring your spouse\'s participation. It applies because you lived apart from your spouse for the last half of the year and maintained a home for a qualifying person — the IRS treats you as "considered unmarried" solely for this purpose, even though the marriage has not ended.',
      },
      {
        label: 'When would Married Filing Separately ever be chosen?',
        body: 'Married Filing Separately is generally the least favorable of the three options — it disqualifies you from the Earned Income Credit, the American Opportunity Credit, and many other deductions. It may still make sense if your spouse has significant deductions tied to income thresholds (such as medical expenses), if you want to limit your exposure to your spouse\'s tax obligations, or if you and your spouse cannot agree on a joint return.',
      },
    ],
    mfjNotes: [
      {
        label: 'What does filing jointly mean?',
        body: 'When you file a joint return, you and your spouse combine your income, deductions, and credits on a single return. Both spouses must sign the return. You are each jointly and individually responsible for any tax, interest, or penalties owed — even if one spouse earned all the income or prepared the return. Filing jointly generally provides the most favorable tax treatment: you receive the highest standard deduction, access to the Earned Income Credit, the American Opportunity Credit, and most other education and child-related credits and deductions that are unavailable or reduced under Married Filing Separately.',
      },
      {
        label: 'When might Married Filing Separately be better?',
        body: 'MFS may reduce your tax if your spouse has significant deductions subject to income thresholds (such as medical expenses or student loan interest), if you want to limit your exposure to your spouse\'s tax liability, or if you and your spouse cannot agree on a joint return. Note that MFS disqualifies you from several credits and deductions, including the Earned Income Credit, the American Opportunity Credit, and most education deductions.',
      },
      {
        label: 'What if we file one way and then change our minds?',
        body: 'You can change your filing status from Married Filing Separately to Married Filing Jointly by filing an amended return using Form 1040-X and you can generally do this any time within three years from the due date of the initial separate return. However, once you file a joint return you generally cannot choose to file seprate returns for the year in question after the due date of the return.',
      },
    ],
    nraMFS: {
      label: 'Can we still file jointly?',
      body: "Yes, but only by making an election under IRC §6013(g) to treat your non-resident alien spouse as a U.S. resident for the full tax year. This election subjects your spouse's worldwide income to U.S. taxation and is binding until revoked. Both spouses must consent and must have a valid Taxpayer Identification Number (SSN or ITIN). If you want to explore this option, consult IRS Publication 519 and, if necessary, a tax professional before filing.",
    },
    ddLink: 'Not sure if someone qualifies as your dependent or qualifying child? Use the Dependent Determination tool to find out.',
    backLabel: '← Revise answers',
    startOver: 'Start over',
  },
};
