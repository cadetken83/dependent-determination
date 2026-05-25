export const copy = {

  shared: {
    back:      '← Back',
    startOver: 'Start Over',
  },

  eligibility: {
    title:   'A few questions before we begin',
    hint:    undefined as string | undefined,
    terms:   { termIds: ['us-national', 'us-resident-alien', 'canada-mexico-resident'] },
    back:    '← Back',
    q1Text:  'Can you (or your spouse, if filing jointly) be claimed as a dependent by someone else?',
    q1aText: 'Is the person eligible to claim you filing a tax return this year only to have tax withheld or paid refunded?',
    q1aOptions: {
      yes: 'Yes — filing only to recover taxes already withheld or paid',
      no:  'No — they have other reasons to file a return (e.g., owe tax, qualify for a credit)',
    },
    q2Text: 'Which of these best describes the person you seek to claim as a dependent?',
    citizenshipOptions: {
      'us-citizen':           'U.S. citizen',
      'us-national':          'U.S. national',
      'us-resident-alien':    'U.S. resident alien',
      'canada-mexico-resident': 'resident of Canada or Mexico',
      none:                   'None of these',
    },
    citizenshipAdoptedChildNote: {
      label: 'What about a recently adopted child?',
      body:  'If you are a U.S. citizen or U.S. national, your legally adopted child (who is not a U.S. citizen, U.S. resident alien, or U.S. national) can be considered a U.S. citizen if the child lived with you as a member of your household all year following the adoption. This also applies if the child was lawfully placed with you for legal adoption and the child lived with you for the rest of the year after placement.',
    },
    yes: 'Yes',
    no:  'No',
  },

  subjectRelationship: {
    title: 'How is the person you seek to claim as a dependent related to you?',
    hint:  'Both relatives and non-relatives can potentially be a dependent, but they must meet different criteria. If related to you, the exact nature of your relationship is most important. For unrelated potential dependents, knowing whether you shared a residence with them or not is initially most important.',
    terms: { termIds: ['foster-child'] },
    adoptedChildNote: {
      label: 'What about an adopted child?',
      body:  'A legally adopted child, or a child who was lawfully placed with you for legal adoption before the adoption was final, is treated as your own child for all dependency tests.',
    },
    options: {
      child:                'Child, stepchild, or foster child',
      grandchild:           'Grandchild or great-grandchild',
      sibling:              'Sibling, step-sibling, or half-sibling',
      'niece-nephew':       'Niece or nephew',
      parent:               'Parent or stepparent',
      grandparent:          'Grandparent or great-grandparent',
      'aunt-uncle':         'Aunt or uncle',
      'in-law':             'Son/daughter-in-law, brother/sister-in-law, or father/mother-in-law',
      'other-relative':     'Other relative (e.g., cousin)',
      'member-of-household': 'Not related — but they live in my home',
      none:                 'None of these',
    },
  },

  householdEmployee: {
    title:  'Is the person you seek to claim a household employee?',
    hint:   'A household employee is someone you pay to work in your home — such as a nanny, caregiver, housekeeper, or similar domestic worker.',
    yes:    'Yes',
    no:     'No',
  },

  mfjCheck: {
    title:  'A few questions about this person\'s filing status',
    hint:   'Answer recognizing that, for income tax purposes, what matters is whether the person was legally married on December 31st of the year in question. A person who is not divorced but only living separate from their spouse is still considered married.',
    terms:  { termIds: ['married'] },
    marriedQuestion: 'Is the person you seek to claim married?',
    jointQuestion:   'Will they file a joint return with their spouse?',
    refundQuestion:  'Is the joint return being filed only to claim a refund of withheld or paid taxes?',
    yes:             'Yes',
    no:              'No',
    refundOptions: {
      yes: 'Yes — they are filing only to get a refund of withheld or paid taxes',
      no:  'No — they have other reasons to file a return (e.g., owe tax, qualify for a credit)',
    },
  },

  age: {
    title: 'Which of these applies to this person\'s age?',
    hint:  'Answer recognizing that, for income tax purposes, age is as of December 31st of the tax year. For example, if someone turned 21 on December 15th, their tax year age is 21 (not 20).',
    terms: { termIds: ['student', 'totally-disabled'] },
    options: {
      'under-19':         { label: 'Under 19',                         detail: '18 or younger at the end of the tax year' },
      'under-24-student': { label: 'Under 24 and a student',           detail: '23 or younger at the end of the tax year and a student' },
      disabled:           { label: 'Permanently & totally disabled',   detail: 'any age and permanently and totally disabled' },
      none:               { label: 'None of these',                    detail: 'age 19+ and neither a student nor permanently/totally disabled' },
    },
  },

  taxpayerAgeComparison: {
    title: 'Are you, or your spouse if filing jointly, older than this person?',
    hint:  'Answer recognizing that, for income tax purposes, your age is as of December 31st of the tax year. Answer yes if either you or your spouse (if filing jointly) are older.',
    yes:   'Yes',
    no:    'No',
  },

  qcResidency: {
    title: 'Did this person live with you for more than half the year?',
    terms: { termIds: ['custodial-parent'] },
    custodialHint: 'The custodial parent typically claims their child as a dependent. The custodial parent is the parent that the child lived with the most during the year.',
    temporaryAbsenceNote: {
      label: 'What about temporary absences?',
      body:  'A person temporarily absent from your home is still considered to be living with you. Qualifying absences include time away due to school, vacation, medical care, military service, or detention in a juvenile facility. The absence must be expected to be temporary — extended or indefinite departures do not qualify.',
    },
    options: {
      yes:    'Yes — they lived with me for over half the year',
      no:     'No — they did not live with me for over half the year',
      shared: 'I shared custody with the person\'s other parent',
    },
    adoptedFosterNote: {
      label: 'What about recently adopted and fostered children?',
      body:  'A child that was legally adopted by you or lawfully placed with you for adoption or as a foster child during the tax year is considered to have lived with you for more than half of the year if your main home was this child\'s main home for more than half the time since this child was adopted or placed with you.',
    },
    bornDiedNote: {
      label: 'What about a child who was born or died during the year?',
      body:  'A child who was born or died during the year is generally treated as having lived with you more than half the year if your home was the child\'s home more than half the time the child was alive during the year.',
    },
  },

  qcForm8332: {
    title: 'Are you authorized to claim this child as a dependent?',
    hint:  'The custodial parent may elect to release their claim for the dependency of a child to the noncustodial parent, but must do so by a written declaration. This generally must by done via IRS Form 8332 or a similar statement (containing the same information required by the form).',
    options: {
      'court-order': 'Yes — I am authorized per a divorce judgment, divorce agreement, or custody order',
      form8332:      'Yes — I have a written declaration from the custodial parent agreeing to waive their claim for this tax year',
      no:            'No',
    },
    terms: { termIds: ['written-declaration'] },
  },

  qrHousehold: {
    title: 'Did this person live in your home for the entire tax year?',
    hint:  'A person who is not related to you can still qualify as your dependent (as a Qualifying Relative), but only if they lived in your home for the entire tax year — not just most of it.',
    options: {
      yes: 'Yes — the entire year',
      no:  'No — only part of the year or not at all',
    },
  },

  qrGrossIncome: {
    title:               (taxYear: number) => `What was this person's gross income in ${taxYear}?`,
    qcAttemptedAdvisory: 'This person does not meet the test to be your dependent as a Qualifying Child but they may still be able to be claimed as your dependent as a Qualifying Relative. However, they can only be your Qualifying Relative if they are not the Qualifying Child of another taxpayer (e.g., other parent, another relative, or a caregiver). Keep this in mind as you proceed — the person\'s ability to be your Qualifying Relative will be assessed, but their ability to be claimed as a Qualifying Child by another person will not.',
    hint:                (taxYear: number, limit: number) =>
      `Gross income is all income in the form of money, property, and services that is not exempt from tax. For ${taxYear}, the limit is $${limit.toLocaleString()}. Enter $0 if they had no taxable income.`,
    notes: [
      {
        label: 'What about scholarships and fellowships?',
        body:  'The inclusion of scholarships, fellowship grants, or needs-based education grants (e.g., Pell grants) in gross income is dependent on how the funds were used. To the extent scholarship or grant funds are used for qualified education expenses such as tuition, fees, and required course materials, they are generally excluded from gross income. But scholarship and grant funds are included in gross income to the extent they are used for non-qualified education expense such as room and board, travel, and equipment (e.g., personal computer, car) and other expenses that aren\’t required of all students for enrollment in or attendance at an eligible educational institution.',
      },
    ],
    terms:      { termIds: ['gross-income'] },
    inputLabel: 'Gross income ($)',
    continue:   'Continue',
  },

  support: {
    qcQuestion: 'Who provided this person\'s support this year?',
    qrQuestion: 'Who provided this person\'s support this year?',
    hint:       'Answer reflecting the degree to which you provided the person\'s support in the tax year. Recognize that income is not the same as support and this is not simply a question of how much money was earned. What matters is how much was actually spent on living expenses. Keep in mind that things provided for free (e.g., food, room, use of a car) have value and that value should be included as support. Money borrowed or taken from savings and spent on expenses should also be included in support.',
    terms:      { termIds: ['total-support'] },
    qcOptions: {
      all:          'Me/others provided all their support — they didn\'t contribute',
      most:         'Me/others provided most of their support — they contributed less than half',
      unclear:      'They contributed along with me/others — it is unclear who provided more than half',
      'self-partial': 'They contributed significantly to their support — they provided more than half',
      self:         'They fully supported themselves — me/others did not contribute significantly to their support',
    },
    qrOptions: {
      all:  'I provided all of their support',
      most: 'I provided most of their support — clearly more than half',
      a3:   'Multiple people contributed — me/others provided more than half',
      a4:   'They contributed significantly to their support — they provided more than half',
      self: 'They fully supported themselves — their income or resources covered most, if not all, of their needs',
    },
    pctEntry: {
      intro:          'Enter the percentage of this person\'s support each party provided this year. The three values must add up to 100%.',
      detail:         '',
      taxpayerLabel:  'Your share (%)',
      subjectLabel:   'Their share (%)',
      othersLabel:    'Others\' share (%)',
      validationError: (total: number) => `Total is ${total.toFixed(0)}% — values must add up to 100%.`,
      highTaxpayer:   (pct: number) => `You've entered ${pct.toFixed(0)}% for "Your share" — at ≥50%, consider selecting a simpler option above instead.`,
      highSubject:    (pct: number) => `You've entered ${pct.toFixed(0)}% for "Their share" — at ≥50%, this person provides the majority of their own support.`,
      confirm:        'I confirm these values are correct',
      continue:       'Continue',
    },
    fosterCareNote: {
      label: 'What about foster care payments for expenses?',
      body:  'Payments you receive for the support of a foster child from a child placement agency or from a state or county are considered support provided by these entities. They should be treated as support provided by others and not support coming from you or the foster child.',
    },
    scholarshipNote: {
      label: 'What about a scholarship?',
      body:  'A scholarship received by a person who is a student isn\'t taken into account in determining whether the person provided more than half of their own support. This means that the educational expense offset by the scholarship should not be counted towards the student\'s total support nor the student\'s contribution to their support. Only educational expenses paid out-of-pocket should be included in the person\'s total support.',
    },
  },

  parentRelationship: {
    title: "Please describe your relationship with the child's other parent.",
    hint:  "Your relationship with the child's other parent determines which rules apply for claiming a child as a dependent. For married parents, the key factor is whether you lived together or apart during the last 6 months of the tax year — not whether you elect to file jointly or separately.",
    terms: { termIds: ['married'] },
    options: {
      'married-joint':      'Married — lived together with my spouse for most, if not all, the year',
      'married-separate':   'Married — but lived apart from my spouse for the last 6 months of the tax year',
      divorced:             'Divorced',
      'legally-separated':  'Legally separated',
      'never-married':      'Never married',
      deceased:             "The child's other parent is deceased",
    },
    deceasedSpouseNote: {
      label: 'What if my spouse passed away this year?',
      body:  'If your spouse died during the year, you are considered married for the whole year for filing status purposes. As long as you did not remarry before the end of the tax year, you can file a joint return for yourself and your deceased spouse. If you remarried before the end of the tax year, you can file a joint return with your new spouse and your deceased spouse\'s filing status is married filing separately for that year.',
    },
  },

  parentCustody: {
    title: "Please describe your custody of the child for the tax year.",
    hint:  "When parents file separate tax returns, the child can be claimed as a dependent by only one parent. Typically, this is the parent with whom the child lived for the greatest number of nights during the year, or the 'custodial parent'. In the case of divorced or legally separated parents, or parents that were never married and lived apart for at least the last 6 months of the year, the non-custodial parent can claim the child as a dependent if they meet certain criteria. Parents that were never married and who live together with the child should typically indicate that they share custody.",
    options: {
      custodial:      'I was the custodial parent — the child resided over half the year with me',
      'non-custodial': 'I was not the custodial parent — the child did not spend over half the year residing with me',
      shared:         "I shared joint custody with the child's other parent — the child lived an equal number of nights with each parent",
    },
    temporaryAbsenceNote: {
      label: 'What about temporary absences?',
      body:  'A child temporarily absent from a parent\'s home is still counted as living with that parent for those nights. Qualifying absences include time away due to school, vacation, medical care, military service, or detention in a juvenile facility. The absence must be expected to be temporary — extended or indefinite departures do not qualify.',
    },
    divorceDuringYearNote: {
      label: 'What about parents who divorced or legally separated this year?',
      body:  'If the parents divorced or separated during the year and the child lived with both parents before the separation, the custodial parent is the one with whom the child lived for the greater number of nights during the rest of the year.',
    },
    absencesNote: {
      label: 'What about times the child did not stay with a parent?',
      body:  'If a child wasn\'t with either parent on a particular night (because, for example, the child was staying at a friend\'s house), the child is treated as living with the parent with whom the child normally would have lived for that night, except for the absence. If it can’t be determined with which parent the child normally would have lived or if the child would not have lived with either parent that night, the child is treated as not living with either parent that night.',
    },
  },

  nonCustodialJointSupport: {
    title:  'Non-custodial parent eligibility criteria',
    hint:   'Non-custodial parents can sometimes claim their child as a dependent. They can do so if all qualifying criteria are met.',
    q1Text: "Together, did you and the child's other parent provide over half the child's total support?",
    q2Text: "Was the child in the custody of one or both parents for more than half the year?",
    q3Text: 'Are you authorized to claim this child as a dependent?',
    q3Options: {
      'court-order': 'Yes — I am authorized per a divorce judgment, divorce agreement, or custody order',
      form8332:      'Yes — I have a written declaration from the custodial parent agreeing to waive their claim for this tax year',
      no:            'No',
    },
    yes:   'Yes',
    no:    'No',
    terms: { termIds: ['total-support', 'written-declaration'] },
  },

  equalCustodyAgi: {
    title: "Which parent will report the highest adjusted gross income on this year's tax return?",
    hint:  'In the case where the child lives equally with both parents, the custodial parent is deemed to be the parent with the highest adjusted gross income (AGI). However, this does not necessarily restrict the non-custodial parent from claiming the child as a dependent.',
    terms: { termIds: ['adjusted-gross-income'] },
    options: {
      'i-will':    'I will — I will have the higher AGI',
      'they-will': 'They will — they will have the higher AGI',
    },
  },

  results: {
    title:    'Determination Result',
    subtitle: (taxYear: number) => `Tax Year ${taxYear}`,
    back:     '← Back',
    startOver: 'Start Over',
    tryAgain: 'Check New Dependent',

    competingClaimerCallout: 'This person may also qualify as a Qualifying Child on another person\'s return. This would negate your ability to claim the person as a dependent. If you believe this may be the case, discuss with the other potential claimer or consult a tax professional.',

    nonCustodialResultCallout: {
      heading:      'Limited Benefits for Non-Custodial Parents',
      allows:       [
        'The child tax credit',
        'The credit for other dependents',
        'The additional child tax credit, if applicable',
      ],
      doesNotAllow: [
        'Head of household filing status',
        'The credit for child and dependent care expenses',
        'The exclusion for dependent care benefits',
        'The earned income credit (EIC)',
      ],
    },

    detailsToggle: {
      show: 'Show determination details',
      hide: 'Hide determination details',
    },

    detailsIntro: 'To claim a person as a dependent, all relevant eligibility checks and checks for either Qualifying Child or Qualifying Relative must be passed. Qualifying Relative checks are evaluated only if checks for Qualifying Child are not met.',

    sectionHeadings: {
      eligibility:     'Eligibility Checks',
      qualifyingChild: 'Qualifying Child Checks',
      qualifyingRel:   'Qualifying Relative Checks',
    },

    resultSummaryConfigs: {
      qc:           'Yes — Can Be Claimed as a Dependent',
      qr:           'Yes — Can Be Claimed as a Dependent',
      neither:      'No — Does Not Qualify',
      'neither-2a': 'No — Cannot Be Claimed by Anyone',
      'neither-2b': 'No — Cannot Be Claimed by You',
      'outcome-3':  'No — You Cannot Claim a Dependent',
      msa:          'Possible — Multiple Support Agreement',
    },

    primaryReasons: {
      qc:  'This person meets all IRS requirements to be claimed as your Qualifying Child.',
      qr:  'This person meets all IRS tests to be claimed as your Qualifying Relative.',
      msa: 'No single contributor provides more than half of this person\'s support, so the Qualifying Relative support test cannot be met outright.',
      msaAmbiguous: 'The combined support from all contributors appears to exceed half of this person\'s total. It is unclear whether any single contributor provides more than half on their own.',
      'outcome-3':  'You (or your spouse) can be claimed as a dependent and the person eligible to claim you is not filing solely to recover withheld taxes, so you are not eligible to claim a dependent on this return.',
      'neither-2a': {
        citizenshipFailed: 'To qualify as a dependent, the person must be a U.S. citizen, U.S. national, resident alien, or a resident of Canada or Mexico. You have indicated this is not the case.',
        jointReturnFailed: 'A person who is filing jointly with their spouse — and not doing so solely to gain a return of tax withheld or estimated payments — cannot be claimed as a dependent. You have indicated the person is filing jointly for reasons beyond solely seeking a return of withheld or estimated tax.',
        supportSubject:    'This person provides more than half of their own support and cannot be claimed as a dependent by anyone.',
        grossIncome:       'This person\'s gross income exceeds the IRS threshold for Qualifying Relative status and cannot be claimed as a dependent by anyone.',
        default:           'This person does not meet the eligibility requirements to be claimed as a dependent by anyone.',
      },
      'neither-2b': {
        hhEmployee:      'A household employee such as a maid, housekeeper, or servant cannot be claimed as a dependent.',
        supportTaxpayer: 'Your contribution toward this person\'s support (10% or less) is too low to claim them or to participate in a Multiple Support Agreement.',
        household:       'This person did not live in your home for the entire tax year, which is required for this type of dependent relationship.',
        relationship:    'To qualify as a dependent, the person must be related to you in a qualifying way or be a member of your household for the full year. You have indicated this is not the case.',
        default:         'This person does not meet the requirements for you to claim them as a dependent.',
      },
      default: 'Based on your answers, this person does not qualify as your dependent under either the Qualifying Child or Qualifying Relative tests.',
    },

    msaAdvisory: {
      heading: 'Multiple Support Agreement (Form 2120)',
      body:    'You contribute more than 10% of this person\'s support but not more than half. If multiple contributors together provide more than half, one person in the group may be designated to claim the dependent using IRS Form 2120 (Multiple Support Declaration), provided each qualifying contributor provided more than 10% of support and all others who contributed more than 10% sign a written consent.',
    },

    msaAmbiguousAdvisory: {
      heading: 'Support Arrangement Needs Clarification',
      body:    'You contribute more than 10% of this person\'s support. The combined contributions from all sources appear to exceed half their total support. However, if any single contributor among the others provides more than half on their own, they qualify to claim this person as a Qualifying Relative directly — and a Multiple Support Agreement (Form 2120) would not be available to you. Confirm each contributor\'s individual share before pursuing Form 2120.',
    },

    testRows: {
      dependentTaxpayer: {
        label:    'Dependent Taxpayer Check',
        passText: 'the taxpayer (and spouse if relevant) is not being claimed as a dependent themself.',
        failText: 'the taxpayer (and spouse if relevant) is being claimed as a dependent themself.',
      },
      citizenship: {
        label:    'Citizen/Resident Check',
        passText: 'the person in question has an eligible citizenship or resident status.',
        failText: 'the person in question does not have an eligible citizenship or resident status.',
      },
      householdEmployee: {
        label:    'Household Employee Check',
        passText: 'the person in question is not a household employee.',
        failText: 'the person in question is a household employee.',
      },
      jointReturn: {
        label:    'Joint Return Check',
        passText: 'the person in question is either not filing jointly or filing a qualifying joint return.',
        failText: 'the person in question is filing jointly and not filing a qualifying joint return.',
      },
      qcRelationship: {
        label:    'Relationship Check',
        passText: 'the person in question is related to the taxpayer in a qualifying way.',
        failText: 'the person in question is not related to the taxpayer in a qualifying way.',
      },
      qcAge: {
        label:    'Age Check',
        passText: 'the person in question is younger than the taxpayer (or spouse if relevant).',
        failText: 'the person in question is older than the taxpayer (and spouse if relevant).',
      },
      qcResidency: {
        label:             'Residency Check',
        passText:          'the person in question lived with the taxpayer for more than half the year, inclusive of temporary absences.',
        passTextException: 'the taxpayer holds written authorization from the custodial parent (Form 8332 or court order), meeting the residency requirement through the non-custodial parent exception.',
        failText:          'the person in question did not live with the taxpayer for more than half the year, inclusive of temporary absences.',
      },
      qcSupport: {
        label:    'Support Check',
        passText: 'the person in question did not provide more than half their support for the year.',
        failText: 'the person in question provided more than half their support for the year.',
      },
      qrRelHH: {
        label:          'Relationship/HH Member Check',
        passText:       'the person in question is related to the taxpayer in a qualifying way or resided with the taxpayer for the entire year.',
        failTextRel:    'the person in question is not related to the taxpayer in a qualifying way and did not reside with the taxpayer for the entire year.',
        failTextHH:     'the person in question did not reside with the taxpayer for the entire year, which is required for this type of dependent relationship.',
      },
      qrGrossIncome: {
        label:    'Gross Income Check',
        passText: 'the person in question\'s gross income for the year is less than the threshold value for the year.',
        failText: 'the person in question\'s gross income for the year meets or exceeds the threshold value for the year.',
      },
      qrSupport: {
        label:    'Support Check',
        passText: 'the taxpayer provided more than half the annual support for the person in question.',
        failText: 'the taxpayer did not provide more than half the annual support for the person in question.',
      },
    },
  },

};
