import { WizardShell } from '../../components/WizardShell';
import { SimpleCategorySection } from '../../components/SimpleCategorySection';
import { useSupportCalculator } from '../../context/SupportCalculatorContext';
import {
  SIMPLE_CATEGORIES,
  type SupportCategory,
  type Payer,
} from '../../engine/calculator';
import { copy } from './copy';

const CATEGORY_LABELS: Record<SupportCategory, string> = {
  lodging: 'Lodging',
  utilities: 'Utilities',
  food: 'Food',
  clothing: 'Clothing',
  education: 'Education',
  medical: 'Medical & dental',
  transportation: 'Travel & transportation',
  recreation: 'Recreation',
  repairs: 'Home repairs',
  housingOther: 'Other household expenses',
  other: 'Other',
};

export function SimpleCategoriesScreen() {
  const { state, updatePayer, addPayer, next, back } = useSupportCalculator();
  const { payers, taxYear, isCollegeStudent } = state;

  // For college students, education is captured in EducationScreen; exclude it here.
  // For non-college subjects, education stays as a simple single-line entry.
  const categories = isCollegeStudent
    ? SIMPLE_CATEGORIES.filter((cat) => cat !== 'education')
    : SIMPLE_CATEGORIES;

  function getAmounts(category: SupportCategory): Partial<Record<string, number>> {
    return Object.fromEntries(
      payers.map((p) => [p.id, p.amounts[category] ?? 0]),
    );
  }

  function handleAmountChange(category: SupportCategory, payerId: string, amount: number) {
    const payer = payers.find((p) => p.id === payerId);
    if (!payer) return;
    updatePayer({ ...payer, amounts: { ...payer.amounts, [category]: amount } });
  }

  function handleAddPayer(name: string) {
    const id = crypto.randomUUID();
    const payer: Payer = { id, name, isSubject: false, amounts: {} };
    addPayer(payer);
  }

  const c = copy.simpleCategories;
  type SimpleCatInfoKey = keyof typeof c.sectionInfo;


  return (
    <WizardShell title={copy.title} subtitle={`Tax Year ${taxYear}`}>
      <h3>{c.heading}</h3>
      <p>{c.intro}</p>

      {categories.map((cat) => (
        <SimpleCategorySection
          key={cat}
          category={cat}
          categoryLabel={CATEGORY_LABELS[cat]}
          payers={payers}
          amounts={getAmounts(cat)}
          onChange={(payerId, amount) => handleAmountChange(cat, payerId, amount)}
          onAddPayer={handleAddPayer}
          info={cat in c.sectionInfo ? c.sectionInfo[cat as SimpleCatInfoKey] : undefined}
        />
      ))}

      <div className="nav-buttons">
        <button onClick={back}>{c.back}</button>
        <button onClick={next}>{c.next}</button>
      </div>
    </WizardShell>
  );
}
