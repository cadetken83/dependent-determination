import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { PayerResult } from '../engine/calculator';

const COLORS = ['#4e79a7', '#f28e2b', '#e15759', '#76b7b2', '#59a14f', '#edc948', '#b07aa1', '#ff9da7'];

interface Props {
  results: PayerResult[];
  height?: number;
}

export function ResultsBreakdownChart({ results, height = 240 }: Props) {
  const data = results
    .filter((r) => r.totalContribution > 0)
    .map((r) => ({
      name: r.isSubject ? `${r.name} (themselves)` : r.name,
      value: r.totalContribution,
    }));

  if (data.length === 0) return null;

  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={110}
        >
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(value) => (value != null ? `$${Number(value).toLocaleString()}` : '')} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
