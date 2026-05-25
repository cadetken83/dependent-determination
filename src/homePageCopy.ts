export const copy = {
  title: 'Dependent Determination',

  intro:
    "This interactive tool helps you work through IRS rules regarding the claiming of a dependent, " +
    'both from the perspective of whether you can claim someone and whether someone can claim you.' +
    '',

  considerations: [
    'Only one person can be evaluated per determination. Run the tool again for each additional individual in question.',
    'Knowing who provided a person\'s support and to what degree is critical to most determinations but this can be less obvious at times. ' +
    'If your situation involves shared or unclear support contributions, results will need additional review.',
    'Be sure to select the right tax year to get started as some rules rely on values that can change over time.',
  ],

  disclaimer:
    'This tool is for educational purposes only — it is not tax or legal advice. Content is based on ' +
    'IRS Publication 501 - Dependents, Standard Deduction, and Filing Information. ' +
    'Always verify your results against this publication or consult a qualified tax professional.',

  taxYearLabel: 'Tax Year',

  flows: {
    dependent:   'Can I claim someone?',
    independence: 'Can someone claim me?',
    support:     'Who provided support? (future)',
  },
};
