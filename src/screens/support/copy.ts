export const copy = {
  title: 'Support Calculator',

  parties: {
    subjectQuestion: 'Who is the subject of this support determination?',
    subjectIntro: 'Identify the person whose support is being evaluated for the tax year and inidicate if they are a student.',
    subjectBadge: 'Subject',
    subjectLabel: 'Subject',
    subjectPlaceholder: 'e.g. Son, Mary',
    collegeStudentLabel: 'Subject is a student (will generate a dedicated Education expense screen)',
    payersQuestion: 'Who are the payers of the subject\'s support?',
    payersIntro: (subjectName: string) =>
      `These are the people who provided support to ${subjectName || 'the subject'} during the year. Indicate primary support providers, if any, to help in allocating support on future screens. Government agencies may also be payers — common examples are a foster care placing agency and the US government for Medicaid, SSI or Social Security paid on the subject\'s behalf. More payers can be added as you progress through the determination.`,
    payerNameHeader: 'Name',
    primaryHeader: 'Primary',
    primaryHeaderTooltip: 'Primary provider(s) are used to pre-fill contribution defaults',
    addPayerPlaceholder: "Add a payer's name",
    errorPayerDuplicate: 'This name is already in use.',
    primaryNoteSingular: 'Some support will be allocated to the primary provider by default.',
    primaryNotePlural: (n: number) =>
      `Some support will be allocated across the ${n} primary providers by default.`,
    privateResidenceNote:
      '',
    back: '← Back',
    next: 'Continue',
  },

  livingArrangements: {
    heading: (subjectName: string) => `Living Arrangements — ${subjectName || 'subject'}`,
    intro: (subjectName: string) =>
      `Describe where and how ${subjectName || 'the subject'} lived during the tax year. Identify the residence's property type as Rental if the property owner is a landlord other than a listed payer. Identify the property as a private residence if the property was owned by someone who can be considered as a payer, including the subject themself. This identification should be done without consideration of whether the subject paid any rent. Recognize a change in living arrangement during the year by adjusting the duration of the initial period and adding an additional period. Name periods as desired. All 12 months must be accounted for before continuing.`,
    ownerSelectDefault: '— select owner —',
    addPeriod: '+ Add another period',
    back: '← Back',
    next: 'Continue',
  },

  housing: {
    heading: (subjectName: string) => `Housing — ${subjectName || 'subject'}`,
    intro: 'For each period, enter the housing related costs including any utility cost not already accounted for in the rent or rental value for the property. Do not include mortgage interest, property taxes, HOA fees, or homeowner\'s insurance cost in your entries as these are excluded from one\'s support. Enter total amounts and not per-occupant values. Be sure to reflect the fair monthly rent value and not what was paid (if rent was subsidized). Then record who contributed to paying these expenses.',
    allocationError: 'Each period must have 100% of support allocated before continuing.',
    addPeriod: '+ Add another period',
    back: '← Back',
    next: 'Continue',
    sectionInfo: {
      housing: {
        title: 'Housing',
        text: 'Enter the fair market rental value for the property — what the dwelling would rent for on the open market, not what was actually paid. For a rental property, this can be seen as the overall rent charged the subject and any other occupants. For private residences, estimate the monthly rent attainable on the market for an unrelated tenant. Recognize and include the value of any furnishings and appliances. If the subject is residing in only a portion of the residence (e.g., a garage apartment) without access to other areas, estimate the rental value of this space only.',
      },
      utilities: {
        title: 'Utilities',
        text: 'Common categories are electric, gas, water/sewage/trash, cable/internet. Importantly, do not include costs already reflected in the monthly rent amount.',
      },
      repairs: {
        title: 'Repairs',
        text: "Annual cost to maintain or repair the home (e.g., roof, plumbing, HVAC) and from which the subject benefitted. The subject's share will be prorated by the number of occupants and for period length. Do not include improvements that add to the property's value.",
      },
      other: {
        title: 'Other Housing Expenses',
        text: "Other household costs not captured above. Don\’t include financial costs of maintaining the home such as mortgage interest, real estate taxes, and insurance. The subject's share will be prorated by the number of occupants and for period length.",
      },
    },
  },

  food: {
    heading: (subjectName: string) => `Food — ${subjectName || 'subject'}`,
    intro: (_subjectName: string) =>
      `Provide the subject\'s food expense for each living arrangement period. For periods where the subject lived by themself, simply enter a monthly amount spent on food and meals. For periods where the subject resided with others, provide a monthly shared food expense for the household and enter the cost for food/meals bought exclusively for the subject. The subject\'s fair share of the household expense will be attributed to their support. Modify the participation rate as needed if the subject did not always participate in group meals or consume household food fully. If the subject did not consume household food, enter 0% (versus leaving the rate blank). When done, allocate the food expense across relevant payers and repeat this process for each period.`,
    allocationError: 'Each period must have 100% of food support allocated before continuing.',
    back: '← Back',
    next: 'Continue',
    sectionInfo: {
      title: 'Food',
      text: 'Household food covers shared meals and groceries split equally among all occupants. Enter the full household food budget and adjust the participation percentage if the subject did not eat all household meals. Direct food costs cover individual expenses not shared with other occupants — for example, a packed lunch, restaurant meals, or special dietary items purchased separately.',
    },
  },

  education: {
    heading: (subjectName: string) => `Education — ${subjectName || 'subject'}`,
    intro: (_subjectName: string) =>
      `Enter the subject\'s education related expenses for the year. Provide an annual amount and utilize the expense breakdown to enter expenses for things such as tuition, books, and fees. Importantly, only enter expenses paid out-of-pocket and not by scholarship, grant, or distribution from qualified tuition programs such as a 529. Record only expenses paid during the tax year. Tuition paid this year for school attendance in the following year should be included, but tuition paid the previous year for school attendance this year should not. When ready, allocate the subject\'s total expense across relevant payers.`,
    allocationError: 'Education support must be 100% allocated before continuing.',
    back: '← Back',
    next: 'Continue',
    sectionInfo: {
      title: 'Education Expenses',
      text: "Include all expenses paid directly for the subject\'s education: tuition, required fees, books, equipment, supplies, uniforms, and other costs. Importantly, do not include room and board if already captured under Housing & Food. Expenses paid for by scholarships, grants, and distributions from qualified programs such as 529s are generally not considered as included in support — include only out-of-pocket expenses paid during the tax year.",
    },
  },

  subjectFunds: {
    heading: (name: string) => `Self-Provided Funds — ${name || 'subject'}`,
    intro:
      'Identify the funds the subject used for their own support. Be sure to only include funds that were actually spent on living expenses, not what may have been earned or otherwise available. Importantly, this means that only after-tax values should be entered when applicable. Enter annual amounts and leave a fund source blank if not applicable. If needed, breakdown a fund source and enter values for its components where possible.',
    totalLabel: 'Total',
    categoryInfo: {
      earnedIncome:
        'Wages, self-employment profit, and tips spent on expenses. Do not enter gross pay or a salary figure as taxes taken from pay are not included in support. Take-home pay is a better approximation if used completely for living expenses and not invested or saved. Do not include earnings that remained in checking or savings accounts at the end of the tax year. Self-employment income should reflect profit only and should be reduced by self-employment tax (approximately 14–15% effective rate).',
      investmentIncome:
        'Investment returns including capital gains, dividends, and interest spent on expenses. Do not include unrealized gains nor any amount used to pay income tax as these are not included in support.',
      savingsWithdrawals:
        'Amounts withdrawn from personal savings and used for living expenses. Do not include amounts left in savings or that were deposited back. Take-home pay or other earnings deposited into savings accounts and present at the end of the tax year should not be included.',
      giftsFromOthers:
        "Cash or in-kind gifts received and used for the subject\'s support, including those from a listed payer.",
      educationFunding:
        'Scholarships and grants: include only the amount used for non-qualified purposes (e.g., room & board) — not amounts used for tuition, books, or required fees, as those are excluded from the subject\'s total support entirely. 529 distributions not spent on eligible education expenses should also be included. Student loans in the subject\'s name: include the full amount actually spent on any support expense (tuition, books, or living costs), as borrowed funds count as self-provided support regardless of purpose. Do not include Parent PLUS loans or other loans taken in a parent\'s name — those belong under the parent\'s support contributions.',
      governmentFunds:
        "Social Security, disability, and other government benefits paid directly to the subject and spent on their own support. Do not include amounts received by or paid through a government agency on the subject's behalf — those are the agency's support contribution, not the subject's, and should be recorded under that agency's payer contributions.",
      other:
        'Any other funds the subject used for their own support not captured above (e.g., life insurance proceeds, lawsuit settlements).',
    },
    notesHeading: 'Per Entered Amounts:',
    notesOthersMustContribute: (amount: string, possessive: string) =>
      `A payer must contribute more than $${amount} to provide over half of ${possessive} total support.`,
    notesSelfSupporting: (name: string, threshold: string) =>
      `${name} is self-supporting (i.e., cannot be claimed as a dependent) if the total support determined is less than $${threshold} — i.e., if ${name}'s funds are more than half of all support.`,
    back: '← Back',
    next: 'Continue',
  },

  simpleCategories: {
    heading: 'Other Support Categories',
    intro:
      "Enter each payer\'s contribution for the categories below. For each category, the payer contributions should total the subject's full expense for the year. These are optional — leave blank if not applicable.",
    back: '← Back',
    next: 'See results',
    sectionInfo: {
      clothing: {
        title: 'Clothing',
        text: "Clothing and apparel purchased for the subject during the tax year, including everyday wear, seasonal items, and uniforms not already captured under Education. Exclude items purchased exclusively for work that qualify as a business expense.",
      },
      education: {
        title: 'Education Expenses',
        text: "Tuition, books, fees, equipment, and other direct education costs paid out-of-pocket during the tax year. Do not include amounts covered by scholarships, grants, or qualified tuition program distributions (e.g., 529 plans). Do not include room and board if already captured under Housing or Food.",
      },
      medical: {
        title: 'Medical & Dental',
        text: "Out-of-pocket medical and dental expenses paid during the tax year, including insurance premiums not covered by an employer, copays, prescriptions, vision care, therapy, dental work, and medical equipment. Do not include amounts reimbursed by insurance or paid through an employer-funded health savings account.",
      },
      transportation: {
        title: 'Travel & Transportation',
        text: "Costs of transportation used for the subject\'s daily needs — vehicle expenses (gas, insurance, maintenance, registration), public transit fares, rideshare costs, and parking. Include only costs reasonably attributable to the subject\'s support; exclude business travel.",
      },
      recreation: {
        title: 'Recreation',
        text: "Costs of leisure, entertainment, hobbies, and sports activities for the subject, such as gym memberships, club dues, sports equipment, event tickets, and similar discretionary expenses.",
      },
      other: {
        title: 'Other Support',
        text: "Any support costs not captured in the other categories. Common examples include personal care products, haircuts and grooming, phone service, and similar everyday expenses. If the amount is material, consider whether a more specific category applies.",
      },
    },
  },

  results: {
    heading: 'Support breakdown',
    tableHeaderPayer: 'Payer',
    tableHeaderAmount: 'Total ($)',
    tableHeaderPct: 'Share (%)',
    categoryBreakdownHeading: 'Living expenses by category',
    detailedBreakdownHeading: 'Breakdown by payer and category',
    fundSourcesHeading: (name: string) => `Sources of ${name}'s Funds`,
    noAmountsMessage: 'No support amounts were entered. Go back and add contribution amounts.',
    alertSubjectMajority: (pct: string) =>
      `Subject provided ${pct}% of their own support — more than half.`,
    alertNonSubjectMajority: (name: string, pct: string) =>
      `${name} provided ${pct}% of total support — more than half.`,
    alertMSA:
      'No single payer provided more than half of total support, but multiple payers each contributed more than 10% and together they provided more than half of the subject\'s total support. A Multiple Support Agreement (Form 2120) may apply.',
    alertFundsMismatch: (contribution: string, funds: string) =>
      `Subject's recorded contributions ($${contribution}) do not match the self-provided funds entered ($${funds}). Review the Funds screen or payer contribution entries.`,
    alertZeroContribution: (name: string) =>
      `${name} was listed as a payer but has no recorded support contributions.`,
    startOver: 'Start Over',
    back: '← Back',
    downloadResults: 'Download results',
  },
};
