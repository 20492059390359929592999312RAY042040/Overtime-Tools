import { useEffect, useRef, useState } from 'react';
import ToolShell from '../../components/ToolShell';

function formatElapsed(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const centiseconds = Math.floor((ms % 1000) / 10);

  const hh = hours > 0 ? `${String(hours).padStart(2, '0')}:` : '';
  return `${hh}${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(centiseconds).padStart(2, '0')}`;
}

export default function StopwatchPage() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<{ lap: number; total: number; split: number }[]>([]);

  const startTimeRef = useRef(0);
  const accumulatedRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      return;
    }

    startTimeRef.current = performance.now();

    function tick() {
      setElapsed(accumulatedRef.current + (performance.now() - startTimeRef.current));
      rafRef.current = requestAnimationFrame(tick);
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [running]);

  function toggleRun() {
    if (running) {
      accumulatedRef.current += performance.now() - startTimeRef.current;
      setRunning(false);
    } else {
      setRunning(true);
    }
  }

  function handleLap() {
    if (!running && elapsed === 0) return;
    const prevTotal = laps.length > 0 ? laps[0].total : 0;
    setLaps((prev) => [{ lap: prev.length + 1, total: elapsed, split: elapsed - prevTotal }, ...prev]);
  }

  function handleReset() {
    setRunning(false);
    accumulatedRef.current = 0;
    setElapsed(0);
    setLaps([]);
  }

  return (
    <ToolShell
      title="Stopwatch"
      description="High-precision elapsed timer with lap split recording."
      categoryId="time-and-date"
      maxWidthClass="max-w-3xl"
    >
      <div className="border-b border-neutral-200 pb-10 text-center dark:border-neutral-800">
        <div
          aria-live="off"
          className="font-mono text-5xl font-medium tracking-tight tabular-nums text-black sm:text-7xl dark:text-white"
        >
          {formatElapsed(elapsed)}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={toggleRun}
            className="min-w-[120px] cursor-pointer border border-black bg-black px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
          >
            {running ? 'Pause' : elapsed > 0 ? 'Resume' : 'Start'}
          </button>

          <button
            type="button"
            onClick={handleLap}
            disabled={!running}
            className="min-w-[100px] cursor-pointer border border-neutral-300 bg-white px-6 py-3 text-sm font-semibold text-black transition-colors hover:border-black disabled:cursor-not-allowed disabled:opacity-40 dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white"
          >
            Lap
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={elapsed === 0 && laps.length === 0}
            className="min-w-[100px] cursor-pointer border border-neutral-300 bg-white px-6 py-3 text-sm font-semibold text-black transition-colors hover:border-black disabled:cursor-not-allowed disabled:opacity-40 dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white"
          >
            Reset
          </button>
        </div>
      </div>

      {laps.length > 0 && (
        <div className="mt-8">
          <div className="grid grid-cols-3 border-b border-black pb-2 text-xs font-medium text-neutral-500 dark:border-white dark:text-neutral-400">
            <span>Lap</span>
            <span className="text-right">Split</span>
            <span className="text-right">Total</span>
          </div>
          <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {laps.map((entry) => (
              <li
                key={entry.lap}
                className="grid grid-cols-3 py-3 font-mono text-sm tabular-nums text-black dark:text-white"
              >
                <span className="text-neutral-500 dark:text-neutral-400">
                  #{String(entry.lap).padStart(2, '0')}
                </span>
                <span className="text-right">{formatElapsed(entry.split)}</span>
                <span className="text-right font-medium">{formatElapsed(entry.total)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </ToolShell>
  );
}
