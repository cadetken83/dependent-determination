export const definitions: Record<string, { term: string; body: string; children?: string[] }> = {
  'gross-income': {
    term: 'gross income',
    body: 'All income received in the form of money, goods, property, and services that is not exempt from tax, before any deductions or adjustments to income. It includes wages, salaries, tips, taxable interest, dividends, rents, royalties, and business income as well as the portion of scholarship and grant funds used for non-qualified education expenses.',
  },
  'student': {
    term: 'student',
    body: 'A person is a student if, during at least 5 calendar months of the year (months need not be consecutive), the person was a full-time student at a qualifying school, or was taking a full-time, on-farm training course given by a school or a state, county, or local government agency.',
    children: ['full-time-student', 'school'],
  },
  'full-time-student': {
    term: 'full-time student',
    body: "A student who is enrolled for the number of hours or courses the school considers full-time attendance. The school's own standards determine what counts as full-time — there is no fixed federal credit-hour threshold. Students in co-op (alternating work/study) programs may not qualify in years they are primarily on a work term rather than enrolled.",
  },
  'school': {
    term: 'qualifying school',
    body: 'Includes elementary schools, junior and senior high schools, colleges, universities, and technical, trade, and mechanical schools. Does not include on-the-job training courses, correspondence schools, or night schools.',
  },
  'temporary-absence': {
    term: 'temporary absence',
    body: 'A person who is temporarily absent from your home is still considered to be living with you. Qualifying absences include time away due to school, vacation, medical care, military service, or detention in a juvenile facility. The absence must be expected to be temporary — extended or indefinite departures do not qualify.',
  },
  'adopted-child': {
    term: 'adopted child',
    body: 'A legally adopted child, or a child who was lawfully placed with you for legal adoption before the adoption was final, is treated as your own child for all dependency tests.',
  },
  'foster-child': {
    term: 'foster child',
    body: 'A child placed with you by an authorized placement agency, or by judgment, decree, or other order of any court of competent jurisdiction.',
  },
  'principal-place-of-abode': {
    term: 'principal place of abode',
    body: 'The main home where the person regularly lives. Temporary absences — school, vacation, medical care, military service — count as time lived at the home.',
  },
  'member-of-household': {
    term: 'member of household',
    body: 'A person who lived with the taxpayer for the entire tax year as a member of the household. The relationship must not violate local law. Brief, temporary absences — for illness, vacation, education, or military service — count as time lived together, but extended or indefinite absences do not.',
  },
  'total-support': {
    term: 'support',
    body: 'All amounts spent to provide food, lodging, clothing, education, medical and dental care, recreation, transportation, and similar necessities. The support value of an item is generally the cost incurred; for lodging, it is the fair rental value. Non-cash support (e.g., housing provided without charge) is included at its fair market value. Shared household expenses must be allocated proportionally among members.',
  },
  'totally-disabled': {
    term: 'permanently & totally disabled',
    body: 'A person is permanently and totally disabled if both conditions apply: (1) they cannot engage in any substantial gainful activity because of a physical or mental condition, and (2) a physician determines the condition has lasted or can be expected to last continuously for at least one year, or can lead to death. Receiving Social Security disability benefits does not automatically satisfy this test — the IRS applies its own criteria independently.',
  },
  'married': {
    term: 'married',
    body: 'A marriage of two individuals is recognized for federal tax purposes if the marriage is recognized by the state or territory of the United States in which the marriage was entered into, regardless of current legal residence. Two individuals who enter into a relationship denominated as marriage under the laws of a foreign jurisdiction or an American Indian tribe are recognized as married for federal tax purposes if the relationship would be recognized as marriage under the laws of at least one state or territory of the United States, regardless of legal residence.',
    children: ['considered-married'],
  },
  'considered-married': {
    term: 'considered married',
    body: 'You are considered married for the whole year if, on the last day of the tax year, you and your spouse meet any one of the following tests: (1) you are married and living together; (2) you are living together in a common law marriage recognized in the state where you now live or where the common law marriage began; (3) you are married and living apart but not legally separated under a decree of divorce or separate maintenance; or (4) you are separated under an interlocutory (not final) decree of divorce.',
  },
  'adjusted-gross-income': {
    term: 'adjusted gross income (AGI)',
    body: 'Your gross income minus certain above-the-line deductions allowed by the IRS, such as contributions to traditional IRAs, student loan interest, alimony paid (for agreements before 2019), and self-employment taxes. AGI is calculated before itemized or standard deductions and is reported on line 11 of Form 1040.',
  },
  'custodial-parent': {
    term: 'custodial parent',
    body: 'The parent with whom the child lived the greater number of nights during the year. If the child lived with each parent for an equal number of nights, the parent with the higher adjusted gross income (AGI) is treated as the custodial parent. The other parent is the noncustodial parent.',
  },
  'us-national': {
    term: 'U.S. national',
    body: 'A U.S. national is an individual who, although not a U.S. citizen, owes permanent allegiance to the United States. This includes American Samoans and residents of the Commonwealth of the Northern Mariana Islands who chose to become U.S. nationals rather than U.S. citizens.',
  },
  'us-resident-alien': {
    term: 'U.S. resident alien',
    body: 'An individual who is not a U.S. citizen or U.S. national but meets either the green card test or the substantial presence test. Under the green card test, you are a resident alien if you were a lawful permanent resident at any time during the year. Under the substantial presence test, you must be physically present in the U.S. for at least 31 days during the current year and 183 days over the current and two preceding years (applying a weighted-day formula).',
  },
  'canada-mexico-resident': {
    term: 'resident of Canada or Mexico',
    body: 'A dependent who is a resident of Canada or Mexico may qualify under the qualifying child or qualifying relative rules even if they are not a U.S. citizen, national, or resident alien. This exception applies only to residents of Canada or Mexico — not to residents of other countries.',
  },
  'written-declaration': {
    term: 'written declaration',
    body: 'The custodial parent must use either Form 8332 or a similar statement (containing the same information required by the form) to make the written declaration to release a claim to an exemption for a child to the noncustodial parent. The noncustodial parent must attach a copy of the form or statement to their tax return. The release can be for 1 year, for a number of specified years (for example, alternate years), or for all future years, as specified in the declaration. For a divorce decree or separation agreement that went into effect after 1984 and before 2009, the noncustodial parent may be able to attach certain pages from the decree or agreement instead of using Form 8332 or a similar statement (see IRS Publication 501 for details about this exception).',
  },
  'legally-separated': {
    term: 'legally separated',
    body: 'A person is legally separated for federal tax purposes only if a court has issued a final decree of divorce or a decree of separate maintenance. Simply living apart from your spouse — even for an extended period — does not constitute legal separation under federal tax law. Until such a court decree exists, you remain considered married regardless of your living arrangements.',
  },
  'considered-unmarried': {
    term: 'considered unmarried',
    body: 'A married person is treated as "considered unmarried" for Head of Household purposes if all five conditions are met during the tax year: (1) you file a separate return; (2) you paid more than half the cost of keeping up your home; (3) your spouse did not live in your home at any time during the last 6 months of the year; (4) your home was the main home of your child, stepchild, or foster child for more than half the year; and (5) you can claim the child as a dependent (or could have, had you not released that right to the noncustodial parent). All five conditions must be satisfied.',
  },
  'home-costs': {
    term: 'cost of keeping up a home',
    body: 'The costs of keeping up a home include: rent or mortgage payments (both principal and interest), real estate taxes, property insurance, repairs and upkeep, utilities (electricity, gas, water, garbage collection), food eaten in the home, and domestic help costs. They do NOT include clothing, education, medical treatment, vacations, life insurance, or transportation. If you own your home outright (no mortgage), the fair rental value of the home is used in place of rent or mortgage payments.',
  },
  'qualifying-surviving-spouse': {
    term: 'qualifying surviving spouse (QSS)',
    body: 'A filing status available for the two tax years following the year in which your spouse died. It uses the same tax rates and standard deduction as Married Filing Jointly. To qualify: (1) you filed (or could have filed) as Married Filing Jointly in the year your spouse died; (2) you did not remarry before the end of the current tax year; (3) a child, stepchild, or foster child qualifies as your dependent; and (4) you paid more than half the cost of keeping up your home, which was the child\'s main home for the entire year.',
  },
};
