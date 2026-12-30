import { useState } from 'react';
import ToolShell from '../../components/ToolShell';

export default function FinalGradeCalculatorPage() {
  const [currentGrade, setCurrentGrade] = useState('86');
  const [targetGrade, setTargetGrade] = useState('90');
  const [finalWeight, setFinalWeight] = useState('25');

  const cur = parseFloat(currentGrade);
  const tgt = parseFloat(targetGrade);
  const w = parseFloat(finalWeight) / 100;

  const valid = Number.isFinite(cur) && Number.isFinite(tgt) && Number.isFinite(w) && w > 0 && w <= 1;
  const needed = valid ? (tgt - cur * (1 - w)) / w : null;

  const inputClass =
    'h-12 w-full border border-neutral-300 bg-white px-3 font-mono text-sm tabular-nums text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Final Grade Calculator"
      description="Find the exact score needed on your final exam to reach your target course grade."
      categoryId="education-and-learning"
      maxWidthClass="max-w-3xl"
    >
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <label>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
            Current grade (%)
          </span>
          <input type="number" step="0.1" value={currentGrade} onChange={(e) => setCurrentGrade(e.target.value)} className={inputClass} />
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
            Desired course grade (%)
          </span>
          <input type="number" step="0.1" value={targetGrade} onChange={(e) => setTargetGrade(e.target.value)} className={inputClass} />
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
            Final exam weight (%)
          </span>
          <input type="number" min={1} max={100} step="1" value={finalWeight} onChange={(e) => setFinalWeight(e.target.value)} className={inputClass} />
        </label>
      </div>

      <div className="mt-8 border border-black bg-neutral-50 p-8 text-center dark:border-white dark:bg-neutral-950">
        <p className="text-xs text-neutral-500 dark:text-neutral-400">Score needed on the final</p>
        <p className="mt-2 font-mono text-5xl font-medium tabular-nums text-black sm:text-6xl dark:text-white">
          {needed === null ? '—' : `${needed.toFixed(1)}%`}
        </p>
        {needed !== null && (
          <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400">
            {needed > 100
              ? 'Above 100% — you may need extra credit to hit this target.'
              : needed <= 0
              ? 'You have already secured this target grade regardless of the final.'
              : `Scoring ${needed.toFixed(1)}% or higher secures a ${tgt}% overall grade.`}
          </p>
        )}
      </div>
    </ToolShell>
  );
}
