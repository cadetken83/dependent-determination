export interface QACopySection {
  title: string | ((...args: never[]) => string);
  subtitle?: string;
  hint?: string | string[] | ((...args: never[]) => string);
  notes?: Array<{ label: string; body: string }>;
  terms?: { label?: string; termIds: string[] };
}
