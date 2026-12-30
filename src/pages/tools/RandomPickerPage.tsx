import { useState } from 'react';
import ToolShell from '../../components/ToolShell';

export default function RandomPickerPage() {
  const [text, setText] = useState('Pizza\nTacos\nRamen\nBurgers\nSushi');
  const [removeAfter, setRemoveAfter] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);

  const items = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  function pickOne() {
    if (items.length === 0) return;
    const idx = Math.floor(Math.random() * items.length);
    const chosen = items[idx];
    setWinner(chosen);
    setHistory((prev) => [chosen, ...prev].slice(0, 10));
    if (removeAfter) {
      const next = [...items];
      next.splice(idx, 1);
      setText(next.join('\n'));
    }
  }

  return (
    <ToolShell
      title="Random Picker"
      description="Pick an unbiased winner from any custom list of options."
      categoryId="generators-and-randomizers"
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="md:col-span-6">
          <div className="mb-1.5 flex items-center justify-between text-xs text-neutral-600 dark:text-neutral-400">
            <span>Options (one per line)</span>
            <span className="font-mono tabular-nums">{items.length} items</span>
          </div>
          <textarea
            rows={10}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter one choice per line..."
            className="w-full border border-neutral-300 bg-white p-4 text-sm text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white"
          />
          <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs text-neutral-700 dark:text-neutral-300">
            <input
              type="checkbox"
              checked={removeAfter}
              onChange={(e) => setRemoveAfter(e.target.checked)}
              className="h-3.5 w-3.5 accent-black dark:accent-white"
            />
            <span>Remove picked item from list</span>
          </label>
        </div>

        <div className="flex flex-col md:col-span-6">
          <div className="flex min-h-[200px] flex-col items-center justify-center border border-black bg-neutral-50 p-8 text-center dark:border-white dark:bg-neutral-950">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Selected</p>
            <p className="mt-2 font-display text-3xl font-extrabold tracking-tight text-black sm:text-4xl dark:text-white">
              {winner ?? '—'}
            </p>
            <button
              type="button"
              onClick={pickOne}
              disabled={items.length === 0}
              className="mt-6 cursor-pointer border border-black bg-black px-8 py-3 text-sm font-semibold text-white hover:bg-neutral-800 disabled:opacity-40 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
            >
              Pick random
            </button>
          </div>

          {history.length > 0 && (
            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
                <span>History</span>
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="cursor-pointer underline underline-offset-4 hover:text-black dark:hover:text-white"
                >
                  Clear
                </button>
              </div>
              <p className="text-sm text-neutral-700 dark:text-neutral-300">{history.join(' · ')}</p>
            </div>
          )}
        </div>
      </div>
    </ToolShell>
  );
}
