import { useState } from 'react';
import ToolShell from '../../components/ToolShell';

export default function CoinFlipperPage() {
  const [result, setResult] = useState<'Heads' | 'Tails' | null>(null);
  const [flipping, setFlipping] = useState(false);
  const [headsCount, setHeadsCount] = useState(0);
  const [tailsCount, setTailsCount] = useState(0);

  function flip() {
    if (flipping) return;
    setFlipping(true);
    window.setTimeout(() => {
      const outcome: 'Heads' | 'Tails' = Math.random() < 0.5 ? 'Heads' : 'Tails';
      setResult(outcome);
      if (outcome === 'Heads') setHeadsCount((c) => c + 1);
      else setTailsCount((c) => c + 1);
      setFlipping(false);
    }, 220);
  }

  function reset() {
    setResult(null);
    setHeadsCount(0);
    setTailsCount(0);
  }

  return (
    <ToolShell
      title="Coin Flipper"
      description="Fair virtual heads-or-tails flip with a running tally."
      categoryId="generators-and-randomizers"
      maxWidthClass="max-w-2xl"
    >
      <div className="flex flex-col items-center py-6">
        <div
          className={`flex h-40 w-40 items-center justify-center rounded-full border-2 border-black font-display text-2xl font-extrabold tracking-tight transition-transform duration-200 dark:border-white ${
            flipping ? 'scale-y-0' : 'scale-y-100'
          } ${
            result === 'Heads'
              ? 'bg-black text-white dark:bg-white dark:text-black'
              : 'bg-white text-black dark:bg-black dark:text-white'
          }`}
        >
          {result ?? 'Flip'}
        </div>

        <div className="mt-8 flex gap-3">
          <button
            type="button"
            onClick={flip}
            disabled={flipping}
            className="min-w-[140px] cursor-pointer border border-black bg-black px-6 py-3 text-sm font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
          >
            {flipping ? 'Flipping...' : 'Flip coin'}
          </button>
          <button
            type="button"
            onClick={reset}
            className="cursor-pointer border border-neutral-300 bg-white px-5 py-3 text-sm font-semibold text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white"
          >
            Reset
          </button>
        </div>

        <div className="mt-10 grid w-full grid-cols-3 border border-neutral-200 text-center dark:border-neutral-800">
          <div className="border-r border-neutral-200 p-4 dark:border-neutral-800">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Heads</p>
            <p className="mt-1 font-mono text-2xl tabular-nums text-black dark:text-white">{headsCount}</p>
          </div>
          <div className="border-r border-neutral-200 p-4 dark:border-neutral-800">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Tails</p>
            <p className="mt-1 font-mono text-2xl tabular-nums text-black dark:text-white">{tailsCount}</p>
          </div>
          <div className="p-4">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Total flips</p>
            <p className="mt-1 font-mono text-2xl tabular-nums text-black dark:text-white">{headsCount + tailsCount}</p>
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
