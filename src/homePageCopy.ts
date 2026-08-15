export const copy = {
  title: 'Federal Income Tax Return Filing Tools',

  disclaimer:
    'This tool is for educational purposes only — it is not tax or legal advice. Logic is derived from ' +
    'the Internal Revenue Code. IRS Publication 501 (Dependents, Standard Deduction, and Filing Information) ' +
    'provides a plain-language explanation of many of the underlying rules. ' +
    'Always verify your results with a qualified tax professional.',

  start: {
    welcome:
      'Get answers to key questions about your individual federal income tax return, ' +
      'presented in everyday language.',
    setupLabel: 'To get started',
    taxYearLabel: 'Tax Year',
    residencyCheckbox: 'I am a U.S. citizen, U.S. national, or full-year resident alien for this tax year',
    confirmPrompt:
      'Select the relevant tax year and confirm your eligibility above to access the tools. ' +
      'These tools apply to U.S. citizens, nationals, and full-year resident aliens. ' +
      'Non-resident aliens and dual-status filers are subject to different rules — see IRS Publication 519.',
  },

  selector: {
    tools: [
      {
        heading: 'Filing Requirement',
        description: 'Determine whether you are required to file, or should file, a federal income tax return.',
        flows: [
          { value: 'filing-requirement' as const, label: 'Do I need to file?' },
        ],
      },
      {
        heading: 'Filing Status',
        description: 'Identify the filing statuses available to you and determine the most advantageous one.',
        flows: [
          { value: 'filing-status' as const, label: "What's my filing status?" },
        ],
      },
      {
        heading: 'Dependent Determination',
        description: 'Determine whether you can claim someone as a dependent, or whether someone can claim you.',
        flows: [
          { value: 'dependent' as const, label: 'Can I claim someone?' },
          { value: 'independence' as const, label: 'Can someone claim me?' },
        ],
      },
      {
        heading: 'Support Determination',
        description: "Calculate each contributor's share of a person's total support.",
        flows: [
          { value: 'support' as const, label: 'Who provided support?' },
        ],
      },
    ],
  },

  toolIntro: {
    dependent: {
      heading: 'Can I claim someone?',
      intro: 'Work through the IRS rules to determine whether you can claim someone as a dependent.',
      scope: [
        "Covers situations where the person's parents are divorced or separated, including shared custody",
        'Flags it when support was split among several people so no one clearly provided over half — a special option may still let one of them claim the dependent',
        'Only evaluates one person at a time — run it again for each person you\'re checking',
        "Won't settle it if someone else could also claim the same person — that needs a conversation with them or a tax professional",
      ],
      prerequisites: [
        "Roughly who paid for the person's support and how much — use the Support Determination tool first if that's unclear",
        "The person's gross income for the year, and whether they filed a joint tax return with a spouse",
      ],
      caveats: [],
    },
    independence: {
      heading: 'Can someone claim me?',
      intro: 'Work through the IRS rules to determine whether someone else could claim you as a dependent.',
      scope: [
        "Checks first whether you're clearly independent (support, income, living situation) before asking about any specific person",
        'Covers situations where your parents are divorced or separated',
        "Only checks one potential claimer at a time — run it again for each person you're wondering about",
        'If you\'re married and filing jointly, run it once for you and once for your spouse',
      ],
      prerequisites: [
        'How much of your own support you covered, and your gross income for the year',
      ],
      caveats: [],
    },
    support: {
      heading: 'Who provided support?',
      intro:
        "Calculates each payer's share of a person's total support. Use it on its own, or before running " +
        "the Dependent Determination tool when the providing of support isn't obvious.",
      scope: [
        'Breaks support down by category — housing, food, medical, education, and more',
        'Handles multiple payers, including the person supporting themselves',
        'You\'ll need to estimate the value of anything provided in-kind, like free housing — it won\'t calculate that for you',
      ],
      prerequisites: [
        'Everyone who contributed toward the person\'s support, and roughly how much each paid',
      ],
      caveats: [],
    },
    'filing-status': {
      heading: "What's my filing status?",
      intro:
        'Works through the IRS rules to identify the filing statuses you\'re eligible for and ' +
        'which one is most advantageous.',
      scope: [
        'Applies the extra tests for the more advantageous Head of Household and Qualifying Surviving Spouse statuses when they might apply',
        'You\'ll need to work out how much you paid toward keeping up your home — it won\'t calculate that for you',
      ],
      prerequisites: [
        'Your marital status as of December 31 (there\'s a special rule if your spouse passed away during the year)',
        'Whether a relative or other dependent lived with you, and for how long',
        'Roughly how much you paid to keep up your home for the year',
      ],
      caveats: [
        {
          label: 'Why does filing status matter?',
          body: 'Your filing status determines your standard deduction, tax bracket, and eligibility for many credits and deductions. Using the wrong status is a common and consequential error.',
        },
      ],
    },
    'filing-requirement': {
      heading: 'Do I need to file?',
      intro:
        "Determines whether you're required to file a federal tax return for the year — and flags cases " +
        "where filing isn't required but is still worth doing.",
      scope: [
        'Flags special filing needs triggered by self-employment income, ACA Marketplace payments involving advance premium tax credits (APTC), or withdrawals from an HSA, Archer MSA, or Medicare Advantage MSA',
        "Asks about age and blindness, since both increase how much you can earn before being required to file",
        'Doesn\'t cover a handful of uncommon situations — like owing special taxes such as household employment tax — a tax professional can help if one applies to you',
        "Isn\'t accurate for people who live in Puerto Rico or another U.S. territory, which have their own rules",
      ],
      prerequisites: [
        'Your gross income by source, including Social Security benefits if you received any',
        'Whether you had ACA Marketplace health insurance and received advance premium tax credit payments',
        'Whether you received any withdrawals from an HSA, Archer MSA, or Medicare Advantage MSA',
        'Whether someone else can claim you as a dependent',
      ],
      caveats: [
        {
          label: 'What if I am filing on behalf of someone who passed away?',
          body: "This tool is written in the first person (\"you\"), but it can still be used for a decedent. Answer each question using the deceased person's information — their filing status, age, income, and any special triggers. For a joint return filed for the year of death, use the deceased person's data for the primary filer questions and the surviving spouse's data for the spouse questions.",
        },
        {
          label: 'What if I lived and earned income abroad?',
          body: "To determine whether you must file a return, include in your gross income any income you earned or received abroad, including any income you can exclude under the foreign earned income exclusion. For more information on special tax rules that may apply to you, see Pub. 54.",
        },
      ],
    },
  },
};
