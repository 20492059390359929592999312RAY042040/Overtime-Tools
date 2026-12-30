import { useEffect, useState } from 'react';
import ToolShell from '../../components/ToolShell';

export default function BpmTapperPage() {
  const [taps, setTaps] = useState<number[]>([]);

  function recordTap() {
    const now = performance.now();
    setTaps((prev) => {
      if (prev.length > 0 && now - prev[prev.length - 1] > 2500) {
        return [now];
      }
      return [...prev.slice(-15), now];
    });
  }

  function reset() {
    setTaps([]);
  }

  let bpm: number | null = null;
  if (taps.length >= 2) {
    const totalDiff = taps[taps.length - 1] - taps[0];
    const avgInterval = totalDiff / (taps.length - 1);
    bpm = Math.round(60000 / avgInterval);
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        recordTap();
      } else if (e.key === 'r' || e.key === 'R') {
        reset();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <ToolShell
      title="BPM Tapper"
      description="Tap along to any beat using the button or your spacebar to measure tempo."
      categoryId="audio-and-music"
      maxWidthClass="max-w-2xl"
    >
      <div className="text-center">
        <div className="font-mono text-7xl font-medium tabular-nums text-black sm:text-8xl dark:text-white">
          {bpm ?? '—'}
        </div>
        <p className="mt-2 text-xs text-neutral-500 tabular-nums dark:text-neutral-400">
          BPM · {taps.length} {taps.length === 1 ? 'tap' : 'taps'}
        </p>

        <button
          type="button"
          onClick={recordTap}
          className="mt-10 flex h-44 w-full cursor-pointer items-center justify-center border-2 border-black bg-white font-display text-2xl font-extrabold tracking-tight text-black transition-colors duration-75 active:bg-black active:text-white dark:border-white dark:bg-black dark:text-white dark:active:bg-white dark:active:text-black"
        >
          Tap here
        </button>

        <div className="mt-4 flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
          <span>Spacebar to tap · R to reset · auto-resets after 2.5s pause</span>
          <button
            type="button"
            onClick={reset}
            disabled={taps.length === 0}
            className="cursor-pointer underline underline-offset-4 hover:text-black disabled:opacity-40 dark:hover:text-white"
          >
            Reset
          </button>
        </div>
      </div>
    </ToolShell>
  );
}
