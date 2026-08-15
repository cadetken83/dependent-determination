import { Disclaimer } from '../components/Disclaimer';
import { QuestionShell } from '../components/QuestionShell';
import { copy } from '../homePageCopy';
import type { Flow } from '../types';

interface ToolIntroScreenProps {
  flow: Flow;
  taxYear: number;
  onBegin: () => void;
  onBack: () => void;
}

export function ToolIntroScreen({ flow, taxYear, onBegin, onBack }: ToolIntroScreenProps) {
  const intro = copy.toolIntro[flow];

  return (
    <QuestionShell
      title={intro.heading}
      badge={`Tax Year ${taxYear}`}
      notes={intro.caveats}
      onBack={onBack}
    >
      <p>{intro.intro}</p>

      <h3>Good to know</h3>
      <ul>
        {intro.scope.map((item) => <li key={item}>{item}</li>)}
      </ul>

      <h3>What you'll need</h3>
      <ul>
        {intro.prerequisites.map((item) => <li key={item}>{item}</li>)}
      </ul>

      <Disclaimer />

      <div className="flow-options">
        <button onClick={onBegin}>Begin</button>
      </div>
    </QuestionShell>
  );
}
