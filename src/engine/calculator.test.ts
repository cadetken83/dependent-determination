import { describe, it, expect } from 'vitest';
import { computeSupport, computeHousingPeriod, type Payer, type HousingPeriod } from './calculator';

const subject: Payer = {
  id: 'subject',
  name: 'Marcus',
  isSubject: true,
  amounts: {},
};

// ---- computeSupport ----

describe('computeSupport', () => {
  it('splits contributions across multiple payers correctly', () => {
    const payers: Payer[] = [
      { id: 'p1', name: 'Alice', isSubject: false, amounts: { food: 2000, lodging: 3000 } },
      { id: 'p2', name: 'Bob', isSubject: false, amounts: { food: 1000, clothing: 4000 } },
      { ...subject, amounts: { education: 2000 } },
    ];
    const { total, results } = computeSupport(payers);
    expect(total).toBe(12000);
    const alice = results.find((r) => r.id === 'p1')!;
    const bob   = results.find((r) => r.id === 'p2')!;
    const sub   = results.find((r) => r.id === 'subject')!;
    expect(alice.totalContribution).toBe(5000);
    expect(bob.totalContribution).toBe(5000);
    expect(sub.totalContribution).toBe(2000);
    expect(alice.percentage).toBeCloseTo(41.7, 1);
    expect(bob.percentage).toBeCloseTo(41.7, 1);
    expect(sub.percentage).toBeCloseTo(16.7, 1);
  });

  it('single payer covers 100%', () => {
    const payers: Payer[] = [
      { id: 'p1', name: 'Alice', isSubject: false, amounts: { lodging: 10000 } },
    ];
    const { total, results } = computeSupport(payers);
    expect(total).toBe(10000);
    expect(results[0].percentage).toBe(100);
  });

  it('returns zero percentages when total is $0 (no division by zero)', () => {
    const payers: Payer[] = [
      { id: 'p1', name: 'Alice', isSubject: false, amounts: {} },
      { ...subject, amounts: {} },
    ];
    const { total, results } = computeSupport(payers);
    expect(total).toBe(0);
    expect(results.every((r) => r.percentage === 0)).toBe(true);
  });

  it('passes fundSources through to results without affecting percentages', () => {
    const payers: Payer[] = [
      {
        ...subject,
        amounts: { food: 1000 },
        fundSources: { earnedIncome: 800, savingsWithdrawals: 200 },
      },
      { id: 'p1', name: 'Alice', isSubject: false, amounts: { food: 1000 } },
    ];
    const { results } = computeSupport(payers);
    const sub = results.find((r) => r.isSubject)!;
    expect(sub.fundSources).toEqual({ earnedIncome: 800, savingsWithdrawals: 200 });
    expect(sub.percentage).toBe(50);
  });

  it('computes categoryTotals across all payers', () => {
    const payers: Payer[] = [
      { id: 'p1', name: 'Alice', isSubject: false, amounts: { food: 500, lodging: 1000 } },
      { id: 'p2', name: 'Bob',   isSubject: false, amounts: { food: 300 } },
    ];
    const { categoryTotals } = computeSupport(payers);
    expect(categoryTotals.food).toBe(800);
    expect(categoryTotals.lodging).toBe(1000);
    expect(categoryTotals.clothing).toBe(0);
  });

  it('payer with no amounts entered contributes 0', () => {
    const payers: Payer[] = [
      { id: 'p1', name: 'Alice', isSubject: false, amounts: { food: 1000 } },
      { id: 'p2', name: 'Bob',   isSubject: false, amounts: {} },
    ];
    const { results } = computeSupport(payers);
    const bob = results.find((r) => r.id === 'p2')!;
    expect(bob.totalContribution).toBe(0);
    expect(bob.percentage).toBe(0);
  });

  it('includes utilities in total support', () => {
    const payers: Payer[] = [
      { id: 'p1', name: 'Alice', isSubject: false, amounts: { lodging: 4800, utilities: 1560 } },
    ];
    const { total, categoryTotals } = computeSupport(payers);
    expect(total).toBe(6360);
    expect(categoryTotals.utilities).toBe(1560);
  });

  it('new categories repairs and housingOther are included in total and categoryTotals', () => {
    const payers: Payer[] = [
      { id: 'p1', name: 'Alice', isSubject: false, amounts: { lodging: 1000, repairs: 200, housingOther: 100 } },
      { ...subject, amounts: { food: 450 } },
    ];
    const { total, categoryTotals } = computeSupport(payers);
    expect(total).toBe(1750);
    expect(categoryTotals.repairs).toBe(200);
    expect(categoryTotals.housingOther).toBe(100);
    expect(categoryTotals.food).toBe(450);
  });
});

// ---- computeHousingPeriod ----

function period(overrides: Partial<HousingPeriod> = {}): HousingPeriod {
  return {
    id: '1',
    housingType: 'rental',
    months: 8,
    occupants: 2,
    monthlyAmount: 1000,
    contributions: [],
    ...overrides,
  };
}

describe('computeHousingPeriod', () => {
  it('rental — equal split: fair_share = monthlyAmount/occupants × months', () => {
    // $1,000/mo total, 2 occupants → fair_share = $500/mo → lodging = $500 × 8 = $4,000
    const { lodging, utilities, total } = computeHousingPeriod(period());
    expect(lodging).toBe(4000);
    expect(utilities).toBe(0);
    expect(total).toBe(4000);
  });

  it('private-residence — same fair_share formula', () => {
    const { lodging } = computeHousingPeriod(
      period({ housingType: 'private-residence', monthlyAmount: 2000, occupants: 4, months: 4 }),
    );
    expect(lodging).toBe(2000); // 2000/4 × 4
  });

  it('fairShareMonthly override is used when provided', () => {
    // Confirmed non-equal split — larger room
    const { lodging } = computeHousingPeriod(period({ fairShareMonthly: 600 }));
    expect(lodging).toBe(4800); // 600 × 8
  });

  it('fairShareMonthly override — smaller room (below pro-rata)', () => {
    const { lodging } = computeHousingPeriod(period({ fairShareMonthly: 350 }));
    expect(lodging).toBe(2800); // 350 × 8
  });

  it('no utilities object → utilities = 0', () => {
    const { utilities } = computeHousingPeriod(period({ utilities: undefined }));
    expect(utilities).toBe(0);
  });

  it('utilities breakout — equal split: total = lodging + utilities', () => {
    // $1,000/mo rent, 2 occupants → lodging = $4,000
    // $150/mo utils, 2 occupants → utils fair_share = $75/mo → $75 × 8 = $600
    const { lodging, utilities, total } = computeHousingPeriod(
      period({
        utilities:{ monthlyTotal: 150 },
      }),
    );
    expect(lodging).toBe(4000);
    expect(utilities).toBe(600);
    expect(total).toBe(4600);
  });

  it('utilities fairShareMonthly override used when provided', () => {
    const { utilities } = computeHousingPeriod(
      period({
        utilities:{
          monthlyTotal: 150,
          fairShareMonthly: 100,
        },
      }),
    );
    expect(utilities).toBe(800); // 100 × 8
  });

  it('single occupant — fair_share = full monthlyAmount', () => {
    const { lodging } = computeHousingPeriod(
      period({ occupants: 1, monthlyAmount: 800, months: 12 }),
    );
    expect(lodging).toBe(9600); // 800/1 × 12
  });

  it('food — direct cost only: monthlyDirectFood × months', () => {
    const { foodShared } = computeHousingPeriod(
      period({ months: 3, food: { monthlyDirectFood: 150 } }),
    );
    expect(foodShared).toBe(450);
  });

  it('food — HH cost only: monthlyHHFood / occupants × months', () => {
    // $300/mo HH food, 2 occupants, 3 months → $150/mo × 3 = $450
    const { foodShared } = computeHousingPeriod(
      period({ occupants: 2, months: 3, food: { monthlyHHFood: 300 } }),
    );
    expect(foodShared).toBe(450);
  });

  it('food — both sources sum: HH share + direct', () => {
    // HH: $300/mo ÷ 2 occupants = $150/mo; direct: $50/mo; 3 months → ($150+$50)×3 = $600
    const { foodShared } = computeHousingPeriod(
      period({ occupants: 2, months: 3, food: { monthlyHHFood: 300, monthlyDirectFood: 50 } }),
    );
    expect(foodShared).toBe(600);
  });

  it('food — participationPct scales HH share; direct food is unaffected', () => {
    // HH: $300/mo ÷ 2 × 50% = $75/mo; direct: $50/mo; 3 months → ($75+$50)×3 = $375
    const { foodShared } = computeHousingPeriod(
      period({ occupants: 2, months: 3, food: { monthlyHHFood: 300, participationPct: 50, monthlyDirectFood: 50 } }),
    );
    expect(foodShared).toBe(375);
  });

  it('food — participationPct 100 is the same as omitting it', () => {
    const base = period({ occupants: 2, months: 3, food: { monthlyHHFood: 300 } });
    const explicit = period({ occupants: 2, months: 3, food: { monthlyHHFood: 300, participationPct: 100 } });
    expect(computeHousingPeriod(base).foodShared).toBe(computeHousingPeriod(explicit).foodShared);
  });

  it('food — absent food object gives zero food support', () => {
    const { foodShared } = computeHousingPeriod(period());
    expect(foodShared).toBe(0);
  });

  it('repairs — private-residence: annualRepairs/12 × months / occupants', () => {
    // doc example: $2400/yr, 3 months, 3 occupants → $200
    const { repairs } = computeHousingPeriod(
      period({ housingType: 'private-residence', annualRepairs: 2400, months: 3, occupants: 3 }),
    );
    expect(repairs).toBe(200);
  });

  it('repairs — rental: always 0 regardless of annualRepairs', () => {
    const { repairs } = computeHousingPeriod(
      period({ housingType: 'rental', annualRepairs: 2400 }),
    );
    expect(repairs).toBe(0);
  });

  it('repairs — absent annualRepairs gives 0', () => {
    const { repairs } = computeHousingPeriod(period({ housingType: 'private-residence' }));
    expect(repairs).toBe(0);
  });

  it('housingOther — private-residence: same formula as repairs', () => {
    // $1200/yr, 4 months, 2 occupants → $1200/12 × 4 / 2 = $200
    const { housingOther } = computeHousingPeriod(
      period({ housingType: 'private-residence', annualHousingOther: 1200, months: 4, occupants: 2 }),
    );
    expect(housingOther).toBe(200);
  });

  it('housingOther — rental: always 0', () => {
    const { housingOther } = computeHousingPeriod(
      period({ housingType: 'rental', annualHousingOther: 1200 }),
    );
    expect(housingOther).toBe(0);
  });

  it('total includes lodging + utilities + foodShared + repairs + housingOther', () => {
    // private-residence, 3 occupants, 3 months
    // lodging: 900/3 × 3 = 900
    // utilities: 60/3 × 3 = 60
    // food: HH $270/mo ÷ 3 = $90/mo + direct $60/mo = $150/mo × 3 = 450
    // repairs: 2400/12 × 3 / 3 = 200
    // housingOther: 1200/12 × 3 / 3 = 100
    const result = computeHousingPeriod({
      id: '1',
      housingType: 'private-residence',
      months: 3,
      occupants: 3,
      monthlyAmount: 900,
      utilities: { monthlyTotal: 60 },
      food: { monthlyHHFood: 270, monthlyDirectFood: 60 },
      annualRepairs: 2400,
      annualHousingOther: 1200,
      contributions: [],
    });
    expect(result.lodging).toBe(900);
    expect(result.utilities).toBe(60);
    expect(result.foodShared).toBe(450);
    expect(result.repairs).toBe(200);
    expect(result.housingOther).toBe(100);
    expect(result.total).toBe(1710);
  });
});
