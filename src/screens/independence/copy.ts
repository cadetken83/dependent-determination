export const copy = {

  preCheck: {
    title:               'A few questions before we begin',
    backToStart:         '← Back to Start',
    citizenshipQuestion: 'Which of these best describes your U.S. citizenship or residency status?',
    terms:               { termIds: ['us-national', 'us-resident-alien', 'canada-mexico-resident', 'married'] },
    citizenshipOptions: {
      usCitizen:             'U.S. citizen',
      usNational:            'U.S. national',
      usResidentAlien:       'U.S. resident alien',
      canadaMexicoResident:  'resident of Canada or Mexico',
      none:                  'None of these',
    },
    marriedQuestion: 'Were you legally married at the end of the tax year?',
    marriedOptions: {
      yes: 'Yes',
      no:  'No',
    },
    jointQuestion:  (taxYear: number) => `Will you be filing jointly with your spouse for ${taxYear}?`,
    jointOptions: {
      yes: 'Yes — I plan to file a joint return with my spouse',
      no:  'No — I plan to file separately',
    },
    refundQuestion: 'Is the joint return filed only to claim a refund of withheld taxes or estimated payments?',
    refundOptions: {
      yes: 'Yes — filed only to recover taxes already withheld or paid',
      no:  'No — we have additional reasons to file a tax return this year (e.g., owe tax, qualify for a credit)',
    },
    citizenshipAdoptedChildNote: {
      label: 'What about an adopted child?',
      body:  "If you are a U.S. citizen or U.S. national, your legally adopted child (who is not a U.S. citizen, U.S. resident alien, or U.S. national) can be considered a U.S. citizen if the child lived with you as a member of your household all year following the adoption. This also applies if the child was lawfully placed with you for legal adoption and the child lived with you for the rest of the year after placement.",
    },
  },

  shared: {
    back:         '← Back',
    continue:     'Continue',
    startOver:    'Start Over',
    tryAgain:     'Check New Claimer',
    notEvaluated: 'not evaluated',
  },

  claimerRelationship: {
    title: 'How are you related to the person who might be able to claim you? They are:',
    hint:  'Both relatives and non-relatives can potentially claim you as a dependent, but the rules differ for each. If you are related to this person, the exact nature of your relationship matters most. If you are not related, whether you lived in their home or not is important.',
    options: {
      child:               'a Parent, Step-parent, or Foster-parent',
      grandchild:          'a Grandparent or Great-grandparent',
      sibling:             'a Sibling, Step-sibling, or Half-sibling',
      'niece-nephew':      'an Aunt or Uncle',
      parent:              'a Son or Daughter',
      grandparent:         'a Grandchild or Great-grandchild',
      'aunt-uncle':        'a Niece or Nephew',
      'in-law':            'a Son/Daughter-in-law, Brother/Sister-in-law, or Father/Mother-in-law',
      'other-relative':    'a Cousin or Other Relative',
      'member-of-household': 'Not Related — but I lived in their home',
      none:                'None of these',
    },
  },

  claimerHouseholdEmployee: {
    title: 'Are you employed by this person as a household worker?',
    hint:  "A household worker is someone employed to perform household services in the employer's home — such as a maid, housekeeper, cook, or caretaker. If this person employs you in that capacity, they cannot claim you as a dependent.",
    options: {
      yes: 'Yes — I work for them as a household employee',
      no:  'No — I am not employed by them in that way',
    },
  },

  claimerAgeComparison: {
    title: 'Is this person, or their spouse if filing jointly, older than you?',
    hint:  'Your age relative to the person claiming you is sometimes relevant to being able to be claimed as a dependent. To be someone\'s qualifying child, you must be younger than the person claiming you. If they are filing jointly with a spouse, either spouse being older satisfies this requirement. Compare ages as of December 31st of the tax year.',
    options: {
      yes: 'Yes — one or both are older than me',
      no:  'No — I am older than them or we are the same age',
    },
  },

  userAge: {
    title: 'Which of these applies to you?',
    hint:  'Answer recognizing that, for income tax purposes, your age is as of December 31st of the tax year. For example, if you turned 21 on December 15th, your tax year age is 21 (not 20).',
    terms: { termIds: ['student', 'totally-disabled'] },
    options: {
      'under-19':          { label: 'Under 19',                         detail: '18 or under at the end of the tax year' },
      'under-24-student':  { label: 'Under 24 and a student',           detail: '23 or under at the end of the tax year and a student' },
      disabled:            { label: 'Permanently & totally disabled', detail: 'any age and permanently and totally disabled' },
      none:                { label: 'None of these',                    detail: 'age 19+ and neither a student nor permanently/totally disabled' },
    },
  },

  icResidency: {
    title: 'Did you live with this person for more than half the year?',
    terms: { termIds: ['custodial-parent'] },
    custodialHint: 'The custodial parent typically claims their child as a dependent. The custodial parent is the parent that the child lived with the most during the year.',
    adoptedFosterNote: {
      label: 'What about recently adopted and fostered children?',
      body:  'If you were legally adopted by or lawfully placed with this parent as a foster child during the tax year, you are considered to have lived with them for more than half the year if their home was your main home for more than half the time since the adoption or placement.',
    },
    temporaryAbsenceNote: {
      label: 'What about temporary absences?',
      body:  'Time you were temporarily away from this person\'s home still counts as time lived together. Qualifying absences include time away due to school, vacation, medical care, military service, or detention in a juvenile facility. The absence must be expected to be temporary — extended or indefinite departures do not qualify.',
    },
    options: {
      yes: 'Yes — I lived with them for more than half the year',
      no:  'No — I did not live with them for more than half the year',
    },
  },

  icForm8332: {
    title: 'Is this parent authorized, via court decree or other written declaration, to claim you as a dependent?',
    hint:           'Even when living together less than half the time, a non-custodial parent can be authorized to claim a child via a written declaration.',
    terms:          { termIds: ['written-declaration'] },
    options: {
      'court-order': 'Yes — a divorce decree or court order grants this parent the right to claim me',
      form8332:      'Yes — this parent has written declaration from my other parent agreeing to waive their claim for this tax year',
      no:            'No/Unsure — I am not aware of any such authorization',
    },
  },

  icNonCustodialEligibility: {
    title: 'Non-custodial parent eligibility criteria',
    hint:  'A non-custodial parent may still be able to claim you as a dependent if specific conditions are met.',
    terms: { termIds: ['total-support', 'written-declaration'] },
    q1Text: 'Together, did your parents provide over half of your total support this year?',
    q2Text: 'Were you in the custody of one or both parents for more than half of the year?',
    q3Text: 'Is this parent authorized to claim you as a dependent?',
    q3Options: {
      'court-order': 'Yes — a divorce decree or court order grants this parent the right to claim me',
      form8332:      'Yes — this parent has a written declaration from my other parent agreeing to waive their claim for this tax year',
      no:            'No/Unsure — I am not aware of any such authorization',
    },
    yes: 'Yes',
    no:  'No',
  },

  icHousehold: {
    title: "Did you live in this person's home for the entire tax year?",
    terms: { termIds: ['member-of-household'] },
    hint:     'For this type of relative and any non-relative, living together for the full tax year is required.',
    options: {
      yes: 'Yes — I lived in their home for the entire year',
      no:  'No — I did not live in their home for the full year',
    },
  },

  p1Support: {
    title: (taxYear: number) => `In ${taxYear}, did you provide more than half of your own total support?`,
    hint:  'Answer reflecting the degree to which you provided for your own support in the tax year. Recognize that income is not the same as support and this is not simply a question of how much money was earned. What matters is how much was actually spent on living expenses. Keep in mind that things provided for free (e.g., food, room, use of a car) have value and that this value should be included as support. Money borrowed or taken from savings and spent on expenses should also be included in support.',
    terms: { termIds: ['total-support'] },
    options: {
      moreThanHalf: 'Yes — I paid for more than half of my own living expenses',
      halfOrLess:   'No — one or more other people paid for more than half of my living expenses',
      unsure:       "Not sure — help me answer this",
    },
    pctEntry: {
      intro:            'Enter what percentage of your total support each party provided. The three values must add up to 100%.',
      claimerLabel:     'Share provided by claimer (%)',
      selfLabel:        'Share provided by you (%)',
      othersLabel:      "Share provided by others (%)",
      validationError:  (total: number) => `Total is ${total.toFixed(0)}% — values must add up to 100%.`,
      highValueClaimer: (pct: number) => `You've entered ${pct.toFixed(0)}% for their share — at ≥50%, consider selecting a simpler option above instead.`,
      highValueSelf:    (pct: number) => `You've entered ${pct.toFixed(0)}% for your own share — at more than 50%, consider selecting "Yes" above instead.`,
      confirmCheckbox:  'I confirm these values are correct',
    },
  },

  p1Mfj: {
    title:         'A question about your filing status',
    subtitle:      '',
    jointQuestion: (taxYear: number) => `Will you file a joint return with your spouse for ${taxYear}?`,
    options: {
      filedJointly: 'Yes — I plan to file jointly with my spouse',
      notFiled:     'No — I plan to file separately, as head of household, or I am not married',
    },
    refundQuestion: 'Will the joint return be filed only to claim a refund of withheld taxes or estimated payments?',
    refundOptions: {
      yes: 'Yes — filed only to recover taxes already withheld or paid',
      no:  'No — we have additional reasons to file a tax return this year',
    },
  },

  icGrossIncome: {
    title: (taxYear: number) => `What was your gross income in ${taxYear}?`,
    hint:  (taxYear: number, limit: number) =>
      `Gross income is all income in the form of money, property, and services that is not exempt from tax. For ${taxYear}, the limit is $${limit.toLocaleString()}. Enter $0 if you had no taxable income.`,
    notes: [
      {
        label: 'What about scholarships and fellowships?',
        body:  'The inclusion of scholarships, fellowship grants, or needs-based education grants (e.g., Pell grants) in gross income is dependent on how the funds were used. To the extent scholarship or grant funds are used for qualified education expenses such as tuition, fees, and required course materials, they are generally excluded from gross income. But scholarship and grant funds are included in gross income to the extent they are used for non-qualified education expense such as room and board, travel, and equipment (e.g., personal computer, car) and other expenses that aren\’t required of all students for enrollment in or attendance at an eligible educational institution.',
      },
    ],
    terms:      { termIds: ['gross-income'] },
    inputLabel: 'Gross income ($)',
  },

  icSupport: {
    title: 'What portion of your total support did this person provide?',
    terms: { termIds: ['total-support'] },
    hint:  'You previously indicated that you did not provide more than half of your total support and, while you may have been supported by more than one person, answer reflecting only how much the person in question provided towards your support.',
    fosterCareNote: {
      label: 'What about foster care payments for expenses?',
      body:  'Payments a parent receives for your support from a child placement agency or from a state or county are considered support provided by those entities — not support provided by you or the foster parent.',
    },
    scholarshipNote: {
      label: 'What about a scholarship?',
      body:  'A scholarship received by a person who is a student isn\'t taken into account in determining whether the person provided more than half of their own support. This means that the educational expense offset by the scholarship should not be counted towards the student\'s total support nor the student\'s contribution to their support. Only educational expenses paid out-of-pocket should be included in the person\'s total support.',
    },
    options: {
      all:  'They provided all of my support',
      most: 'They provided more than half of my support',
      a3:   'They provided some of the support I needed. (10-50%)',
      a4:   'They provided very little of my support for the year. (under 10%)',
    },
    pctEntry: {
      intro:             'Enter what percentage of your total support each party provided. The three values must add up to 100%.',
      claimerLabel:      'Their share (%)',
      userLabel:         'Your share (%)',
      othersLabel:       "Others' share (%)",
      validationError:   (total: number) => `Total is ${total.toFixed(0)}% — values must add up to 100%.`,
      highValueClaimer:  (pct: number) => `You've entered ${pct.toFixed(0)}% for their share — at ≥50%, consider selecting a simpler option above instead.`,
      highValueUser:     (pct: number) => `You've entered ${pct.toFixed(0)}% for your own share — this seems to conflict with your earlier answer about self-support.`,
      confirmCheckbox:   'I confirm these values are correct',
    },
  },

  icParentRelationship: {
    title: 'Please describe the relationship between your parents.',
    hint:  'Your parents\' relationship to each other determines which rules apply when a parent claims you as a dependent. For married parents, the key factor is whether they lived together or apart during the last 6 months of the tax year — not whether they elect to file jointly or separately.',
    terms: { termIds: ['married'] },
    options: {
      'married-joint':     'My parents are married and lived together for most, if not all, of the year',
      'married-separate':  'My parents are married but lived apart from each other for the last 6 months of the year',
      divorced:            'My parents are divorced',
      'legally-separated': 'My parents are legally separated',
      'never-married':     'My parents were never married to each other',
      deceased:            'My other parent is deceased',
    },
  },

  icParentCustody: {
    title: 'Which parent did you primarily live with during the tax year?',
    hint:  "When parents file separate returns, only one parent can claim a child as a dependent. Typically this is the parent the child lived with for the greatest number of nights during the year — the 'custodial parent'. In some cases, the other parent (the non-custodial parent) can also claim the child if certain criteria are met.",
    options: {
      custodial:       'I lived with the claiming parent for more than half the year',
      'non-custodial': 'I lived with my other parent for more than half the year',
      shared:          'I split time equally — the same number of nights with each parent',
    },
    divorceDuringYearNote: {
      label: 'What if my parents divorced or separated this year?',
      body:  'If your parents divorced or separated during the year and you lived with both parents before the separation, the custodial parent is the one you lived with for the greater number of nights during the rest of the year.',
    },
    absencesNote: {
      label: 'What about temporary absences?',
      body:  "Time you were temporarily away from a parent's home still counts as time living with that parent. Qualifying absences include time away due to school, vacation, medical care, military service, or detention in a juvenile facility. The absence must be expected to be temporary — extended or indefinite departures do not qualify.",
    },
  },

  icParentAGI: {
    title: 'Which of your parents has the higher adjusted gross income (AGI) for this tax year?',
    hint:  'When a child lives equally with both parents, the IRS tiebreaker rule treats the parent with the higher AGI as the custodial parent. However, this does not necessarily prevent the other parent from claiming the child if they hold a Form 8332 or court order.',
    terms: { termIds: ['adjusted-gross-income'] },
    options: {
      'claimer-higher': 'The parent claiming me has the higher AGI',
      'other-higher':   'My other parent has the higher AGI',
    },
  },

  icResults: {
    screenTitle: 'Independence Check Result',
    subtitle:    (taxYear: number) => `Tax Year ${taxYear}`,

    earlyExits: {
      nonQualifyingAlien: {
        heading: 'No — You Cannot Be Claimed as a Dependent',
        body:    'To be claimed as a dependent on a US tax return, you must be a US citizen, US national, US resident alien, or a resident of Canada or Mexico. Because none of these apply to you, you cannot be claimed as a dependent.',
      },
      p1Support: {
        heading: 'No — You Cannot Be Claimed by Anyone',
        body:    (taxYear: number) =>
          `You provided more than half of your own support for ${taxYear}. A person who provides more than half their own support cannot be claimed as a dependent by anyone — neither as a Qualifying Child nor as a Qualifying Relative.`,
      },
      p1Mfj: {
        heading:         'Neither of You Can Be Claimed as a Dependent',
        body:            (taxYear: number) =>
          `You filed a joint return for ${taxYear} with actual tax liability. Under IRS rules, filing a joint return — other than solely to claim a refund — disqualifies a person from being claimed as a dependent. Because this rule applies to the return itself, it resolves the question for both you and your spouse. Neither of you needs to run a separate check.`,
        advisoryHeading: 'Married Filing Jointly Advisory',
        advisoryBody:    'If your spouse also wants to check whether they can be claimed as a dependent by someone, they should run this tool separately.',
      },
      householdEmployee: {
        heading:     'No — You Cannot Be Claimed by This Person',
        body:        'A household employee cannot be claimed as a dependent by their employer, regardless of any other relationship or living arrangement.',
        noteHeading: 'Evaluation Applies to One Person',
        noteBody:    'This only applies to the person you evaluated. You may be claimable by others — restart the tool to check.',
      },
      noRelationship: {
        heading: 'No — You Cannot Be Claimed by This Person',
        body:    'To be claimed as a dependent, the person must be related to you in a qualifying way or you must live in their home. You indicated no qualifying relationship exists and that you did not live with this person.',
      },
    },

    competingClaimerNote: "You may also be a Qualifying Child on another person's return. If multiple people can claim you, the IRS tiebreaker rules apply — consult a tax professional if this situation arises.",

    detailsToggle: {
      show: 'Show determination test details',
      hide: 'Hide determination test details',
    },

    detailsIntro: 'To be claimed as a dependent, you must pass all relevant eligibility checks and all tests for either Qualifying Child or Qualifying Relative.',

    sections: {
      eligibility:     'Eligibility Checks',
      qualifyingChild: 'Qualifying Child Checks',
      qualifyingRel:   'Qualifying Relative Checks',
    },

    testRows: {
      citizenship: {
        label:    'Citizenship / Residency Check',
        passText: 'You are a US citizen, national, resident alien, or a resident of Canada or Mexico.',
        failText: 'You do not meet the citizenship or residency requirements to be claimed as a dependent on a US return.',
      },
      jointReturn: {
        label:    'Joint Return Check',
        passText: 'You are not filing jointly with a spouse, or your joint return is being filed only to claim a refund.',
        failText: 'You are filing jointly with your spouse for reasons other than just recovering withheld or paid taxes.',
      },
      householdEmployee: {
        label:    'Household Employee Check',
        passText: 'You are not employed by this person as a household worker.',
        failText: 'You are employed by this person as a household worker.',
      },
      qcRelationship: {
        label:    'Relationship Check',
        passText: 'You are related to this person in a qualifying way for Qualifying Child status.',
        failText: 'You are not related to this person in a qualifying way for Qualifying Child status.',
      },
      qcAge: {
        label:    'Age Check',
        passText: "You meet the age or disability requirements to be this person's Qualifying Child.",
        failText: "You do not meet the age or disability requirements to be this person's Qualifying Child.",
      },
      qcResidency: {
        label:             'Residency Check',
        passText:          'You lived with this person for more than half the year, inclusive of temporary absences.',
        passTextException: 'Your parent meets the criteria for the non-custodial parent exception for the residency requirement.',
        failText:          'You did not live with this person for more than half the year, inclusive of temporary absences.',
      },
      qcSupport: {
        label:    'Support Check',
        passText: 'You did not provide more than half of your own support for the year.',
        failText: 'You provided more than half of your own support for the year.',
      },
      qrRelHH: {
        label:       'Relationship/HH Member Check',
        passText:    'You are related to this person in a qualifying way or resided in their home for the entire year.',
        failTextRel: 'You are not related to this person in a qualifying way and did not reside in their home for the entire year.',
        failTextHH:  "You did not reside in this person's home for the entire year, which is required when your relationship to the person in question is as you indicated.",
      },
      qrGrossIncome: {
        label:    'Gross Income Check',
        passText: 'Your gross income for the year is less than the threshold value for the year.',
        failText: 'Your gross income for the year meets or exceeds the threshold value for the year.',
      },
      qrSupport: {
        label:        'Support Check',
        passText:     'This person provided more than half of your annual support.',
        possibleText: 'This person provided more than 10% but not more than half of your annual support — a Multiple Support Agreement (Form 2120) may allow one person in the contributing group to claim you as a dependent.',
        failText:     'This person did not provide more than half of your annual support and does not qualify for pursuing your dependent status via a Multiple Support Agreement.',
      },
    },

    msaAdvisory: {
      heading: 'Multiple Support Agreement (Form 2120)',
      body:    'This person contributes more than 10% of your support but not more than half. If multiple contributors together provide more than half, one person in the group may be designated to claim you as a dependent using IRS Form 2120 (Multiple Support Declaration), provided each qualifying contributor provided more than 10% of support and all others who contributed more than 10% sign a written consent.',
    },

    msaAmbiguousAdvisory: {
      heading: 'Support Arrangement Needs Clarification',
      body:    'This person contributes more than 10% of your support. The combined contributions from all sources appear to exceed half your total support. However, if any single contributor among the others provides more than half on their own, they qualify to claim you as a Qualifying Relative directly — and a Multiple Support Agreement (Form 2120) would not be available to this person. Confirm each contributor\'s individual share before pursuing Form 2120.',
    },

    oneClaimerAdvisory: {
      heading:     'One Claimer Per Evaluation',
      bodyPre:     'This check evaluated the one potential claimer you identified. If you want to assess the ability of another person to claim you as a dependent, ',
      restartLink: 'restart the tool',
      bodyPost:    ' and evaluate each one separately.',
    },

    resultSummaryHeadings: {
      qc:           'Yes — You Can Be Claimed as Dependent',
      qr:           'Yes — You Can Be Claimed as a Dependent',
      neither:      'No — You Do Not Qualify as a Dependent',
      'neither-2a': 'No — You Cannot Be Claimed as a Dependent by Anyone',
      'neither-2b': 'No — You Cannot Be Claimed as a Dependent by This Person',
      msa:          'Possible — You May Be Claimed as a Dependent via a Multiple Support Agreement',
    },

    primaryReasons: {
      qc:  'You meet all IRS requirements to be claimed as a Qualifying Child by the person evaluated.',
      qr:  'You meet all IRS tests to be claimed as a Qualifying Relative by the person evaluated.',
      msa:         'No single contributor provides more than half of your support, so the Qualifying Relative support test cannot be met outright.',
      msaAmbiguous: 'The combined contributions from all sources appear to exceed half your total support. It is unclear whether any single contributor provides more than half on their own.',
      'neither-2a': {
        jointReturn:    'You are filing jointly with your spouse and not solely to recover withheld taxes. A person who files jointly under these circumstances cannot be claimed as a dependent by anyone.',
        supportSubject: 'You provide more than half of your own support. A person who provides more than half their own support cannot be claimed as a dependent by anyone.',
        grossIncome:    'Your gross income exceeds the IRS threshold for Qualifying Relative status, so you cannot be claimed as a Qualifying Relative by anyone.',
        default:        'You do not meet the eligibility requirements to be claimed as a dependent by anyone.',
      },
      'neither-2b': {
        householdEmployee: 'A household employee cannot be claimed as a dependent by their employer.',
        supportTaxpayer:   "This person's contribution toward your support (10% or less) is too low to claim you outright and to claim you via a Multiple Support Agreement.",
        household:         "You did not live in this person's home for the entire tax year, which is required for this type of relationship.",
        relationship:      'To be claimed as a dependent, you must be related to the claimer in a qualifying way or live in their home for the full year. You have indicated this is not the case.',
        default:           'You do not meet the requirements for this person to claim you as a dependent.',
      },
      default: 'Based on your answers, you do not qualify as a dependent under either the Qualifying Child or Qualifying Relative tests.',
    },
  },

};
