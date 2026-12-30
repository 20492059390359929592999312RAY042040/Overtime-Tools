import { useState } from 'react';
import ToolShell from '../../components/ToolShell';

const dieTypes = [4, 6, 8, 10, 12, 20, 100];

export default function DiceRollerPage() {
  const [sides, setSides] = useState(6);
  const [count, setCount] = useState(2);
  const [rolls, setRolls] = useState<number[]>([3, 5]);
  const [history, setHistory] = useState<string[]>([]);

  function rollDice() {
    const next = Array.from({ length: count }, () => Math.floor(Math.random() * sides) + 1);
    const total = next.reduce((a, b) => a + b, 0);
    setRolls(next);
    setHistory((prev) => [`${count}d${sides}: [${next.join(', ')}] = ${total}`, ...prev].slice(0, 8));
  }

  const total = rolls.reduce((a, b) => a + b, 0);

  return (
    <ToolShell
      title="Dice Roller"
      description="Roll standard or polyhedral dice sets with automatic totals and roll history."
      categoryId="generators-and-randomizers"
      maxWidthClass="max-w-3xl"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-neutral-200 pb-6 dark:border-neutral-800">
        <div>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Die type</span>
          <div className="flex flex-wrap gap-1.5">
            {dieTypes.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setSides(d)}
                className={`cursor-pointer border px-3 py-2 font-mono text-xs font-medium ${
                  sides === d
                    ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
                    : 'border-neutral-300 bg-white text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white'
                }`}
              >
                d{d}
              </button>
            ))}
          </div>
        </div>

        <label className="w-24">
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Count</span>
          <input
            type="number"
            min={1}
            max={12}
            value={count}
            onChange={(e) => setCount(Math.max(1, Math.min(12, parseInt(e.target.value, 10) || 1)))}
            className="h-9 w-full border border-neutral-300 bg-white px-2.5 font-mono text-sm tabular-nums text-black dark:border-neutral-700 dark:bg-black dark:text-white"
          />
        </label>
      </div>

      <div className="py-10 text-center">
        <div className="flex flex-wrap justify-center gap-3">
          {rolls.map((val, i) => (
            <div
              key={`${i}-${val}`}
              className="flex h-16 w-16 items-center justify-center border-2 border-black bg-white font-mono text-2xl font-medium tabular-nums text-black dark:border-white dark:bg-black dark:text-white"
            >
              {val}
            </div>
          ))}
        </div>
        <p className="mt-5 font-mono text-sm tabular-nums text-neutral-600 dark:text-neutral-400">
          Total: <strong className="text-lg text-black dark:text-white">{total}</strong>
        </p>
        <button
          type="button"
          onClick={rollDice}
          className="mt-6 min-w-[160px] cursor-pointer border border-black bg-black px-8 py-3 text-sm font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
        >
          Roll {count}d{sides}
        </button>
      </div>

      {history.length > 0 && (
        <div className="border-t border-neutral-200 pt-6 dark:border-neutral-800">
          <p className="mb-2 text-xs font-medium text-neutral-500 dark:text-neutral-400">Recent rolls</p>
          <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {history.map((entry, idx) => (
              <li key={`${entry}-${idx}`} className="py-2 font-mono text-xs tabular-nums text-neutral-700 dark:text-neutral-300">
                {entry}
              </li>
            ))}
          </ul>
        </div>
      )}
    </ToolShell>
  );
}
