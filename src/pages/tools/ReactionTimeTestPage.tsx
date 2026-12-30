import { useEffect, useRef, useState } from 'react';
import ToolShell from '../../components/ToolShell';

type Phase = 'idle' | 'waiting' | 'ready' | 'early' | 'result';

export default function ReactionTimeTestPage() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [lastMs, setLastMs] = useState<number | null>(null);
  const [attempts, setAttempts] = useState<number[]>([]);
  const timerRef = useRef<number | null>(null);
  const startRef = useRef(0);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  function startTest() {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setPhase('waiting');
    const delay = 1400 + Math.random() * 2800;
    timerRef.current = window.setTimeout(() => {
      startRef.current = performance.now();
      setPhase('ready');
    }, delay);
  }

  function handlePadClick() {
    if (phase === 'idle' || phase === 'early' || phase === 'result') {
      startTest();
      return;
    }
    if (phase === 'waiting') {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      setPhase('early');
      return;
    }
    if (phase === 'ready') {
      const ms = Math.round(performance.now() - startRef.current);
      setLastMs(ms);
      setAttempts((prev) => [ms, ...prev].slice(0, 10));
      setPhase('result');
    }
  }

  const avg = attempts.length > 0 ? Math.round(attempts.reduce((a, b) => a + b, 0) / attempts.length) : null;
  const best = attempts.length > 0 ? Math.min(...attempts) : null;

  return (
    <ToolShell
      title="Reaction Time Test"
      description="Wait for the panel to invert, then click as quickly as possible."
      categoryId="the-lab"
      maxWidthClass="max-w-3xl"
    >
      <button
        type="button"
        onClick={handlePadClick}
        className={`flex h-64 w-full cursor-pointer flex-col items-center justify-center border-2 border-black px-6 text-center transition-colors duration-75 dark:border-white ${
          phase === 'ready'
            ? 'bg-black text-white dark:bg-white dark:text-black'
            : 'bg-neutral-50 text-black dark:bg-neutral-950 dark:text-white'
        }`}
      >
        <span className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          {phase === 'idle' && 'Click to start'}
          {phase === 'waiting' && 'Wait for it...'}
          {phase === 'ready' && 'Click now!'}
          {phase === 'early' && 'Too soon — click to retry'}
          {phase === 'result' && `${lastMs} ms`}
        </span>
        <span className="mt-2 text-xs opacity-70">
          {phase === 'result' ? 'Click anywhere to try again' : phase === 'waiting' ? 'Hold steady until the block flips' : ''}
        </span>
      </button>

      <div className="mt-6 grid grid-cols-3 border border-neutral-200 text-center dark:border-neutral-800">
        <div className="border-r border-neutral-200 p-4 dark:border-neutral-800">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Best</p>
          <p className="mt-1 font-mono text-2xl tabular-nums text-black dark:text-white">
            {best !== null ? `${best} ms` : '—'}
          </p>
        </div>
        <div className="border-r border-neutral-200 p-4 dark:border-neutral-800">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Average</p>
          <p className="mt-1 font-mono text-2xl tabular-nums text-black dark:text-white">
            {avg !== null ? `${avg} ms` : '—'}
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Trials</p>
          <p className="mt-1 font-mono text-2xl tabular-nums text-black dark:text-white">{attempts.length}</p>
        </div>
      </div>
    </ToolShell>
  );
}
