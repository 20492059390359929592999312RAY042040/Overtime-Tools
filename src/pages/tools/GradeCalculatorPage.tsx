import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import ToolShell from '../../components/ToolShell';

interface Row {
  id: number;
  label: string;
  score: string;
  weight: string;
}

function letterGrade(pct: number): string {
  if (pct >= 93) return 'A';
  if (pct >= 90) return 'A−';
  if (pct >= 87) return 'B+';
  if (pct >= 83) return 'B';
  if (pct >= 80) return 'B−';
  if (pct >= 77) return 'C+';
  if (pct >= 73) return 'C';
  if (pct >= 70) return 'C−';
  if (pct >= 67) return 'D+';
  if (pct >= 63) return 'D';
  if (pct >= 60) return 'D−';
  return 'F';
}

export default function GradeCalculatorPage() {
  const [rows, setRows] = useState<Row[]>([
    { id: 1, label: 'Homework', score: '94', weight: '20' },
    { id: 2, label: 'Quizzes', score: '88', weight: '20' },
    { id: 3, label: 'Midterm', score: '82', weight: '25' },
    { id: 4, label: 'Project', score: '91', weight: '35' },
  ]);

  const totalWeight = rows.reduce((sum, r) => sum + (parseFloat(r.weight) || 0), 0);
  const weightedSum = rows.reduce(
    (sum, r) => sum + (parseFloat(r.score) || 0) * (parseFloat(r.weight) || 0),
    0
  );
  const average = totalWeight > 0 ? weightedSum / totalWeight : 0;

  const inputClass =
    'h-10 w-full border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Grade Calculator"
      description="Track weighted course assignments, exams, and your running letter grade."
      categoryId="education-and-learning"
      maxWidthClass="max-w-4xl"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-6 border-b border-black pb-6 dark:border-white">
        <div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Weighted grade</p>
          <p className="mt-1 font-mono text-5xl font-medium tabular-nums text-black dark:text-white">
            {average.toFixed(1)}% <span className="font-display text-3xl font-bold">({letterGrade(average)})</span>
          </p>
        </div>
        <span className="font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
          Total weight: {totalWeight}%
        </span>
      </div>

      <div className="space-y-2.5">
        {rows.map((row) => (
          <div key={row.id} className="grid grid-cols-12 items-center gap-2">
            <input
              type="text"
              placeholder="Assignment / category"
              value={row.label}
              onChange={(e) => setRows((prev) => prev.map((x) => (x.id === row.id ? { ...x, label: e.target.value } : x)))}
              className={`${inputClass} col-span-6`}
            />
            <input
              type="number"
              placeholder="Score %"
              value={row.score}
              onChange={(e) => setRows((prev) => prev.map((x) => (x.id === row.id ? { ...x, score: e.target.value } : x)))}
              className={`${inputClass} col-span-3 font-mono tabular-nums`}
            />
            <input
              type="number"
              placeholder="Weight %"
              value={row.weight}
              onChange={(e) => setRows((prev) => prev.map((x) => (x.id === row.id ? { ...x, weight: e.target.value } : x)))}
              className={`${inputClass} col-span-2 font-mono tabular-nums`}
            />
            <button
              type="button"
              onClick={() => setRows((prev) => prev.filter((x) => x.id !== row.id))}
              aria-label="Remove row"
              className="col-span-1 flex h-10 cursor-pointer items-center justify-center border border-neutral-300 text-neutral-500 hover:border-black hover:text-black dark:border-neutral-700 dark:hover:border-white dark:hover:text-white"
            >
              <Trash2 className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setRows((prev) => [...prev, { id: Date.now(), label: '', score: '', weight: '10' }])}
        className="mt-5 cursor-pointer border border-black bg-black px-5 py-2.5 text-xs font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
      >
        + Add category
      </button>
    </ToolShell>
  );
}
