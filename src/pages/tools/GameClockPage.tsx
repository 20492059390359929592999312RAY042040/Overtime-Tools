import { useEffect, useRef, useState } from 'react';
import ToolShell from '../../components/ToolShell';

function playBuzzer() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = 180;
    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.85);
  } catch {
    // Ignore
  }
}

export default function GameClockPage() {
  const [periodLengthMin, setPeriodLengthMin] = useState(12);
  const [period, setPeriod] = useState(1);
  const [remaining, setRemaining] = useState(12 * 60);
  const [running, setRunning] = useState(false);
  const endRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) {
      endRef.current = null;
      return;
    }
    endRef.current = Date.now() + remaining * 1000;
    const id = window.setInterval(() => {
      if (endRef.current === null) return;
      const next = Math.max(0, (endRef.current - Date.now()) / 1000);
      setRemaining(next);
      if (next <= 0) {
        setRunning(false);
        playBuzzer();
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [running]);

  function setMinutes(min: number) {
    const safe = Math.max(1, Math.min(90, min));
    setPeriodLengthMin(safe);
    setRunning(false);
    setRemaining(safe * 60);
  }

  const mm = Math.floor(Math.ceil(remaining) / 60);
  const ss = Math.ceil(remaining) % 60;

  return (
    <ToolShell
      title="Game Clock"
      description="High-visibility countdown period clock with an end-of-period buzzer."
      categoryId="sports-and-recreation"
      maxWidthClass="max-w-3xl"
    >
      <div className="border-b border-neutral-200 pb-10 text-center dark:border-neutral-800">
        <p className="font-mono text-xs text-neutral-500 dark:text-neutral-400">
          Period {period}
        </p>
        <div className="mt-2 font-mono text-7xl font-medium tabular-nums text-black sm:text-8xl dark:text-white">
          {String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (remaining <= 0) setRemaining(periodLengthMin * 60);
              setRunning((r) => !r);
            }}
            className="min-w-[140px] cursor-pointer border border-black bg-black px-8 py-3 text-sm font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
          >
            {running ? 'Pause' : 'Start clock'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setRemaining(periodLengthMin * 60);
            }}
            className="cursor-pointer border border-neutral-300 bg-white px-6 py-3 text-sm font-semibold text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setPeriod((p) => p + 1);
              setRemaining(periodLengthMin * 60);
            }}
            className="cursor-pointer border border-neutral-300 bg-white px-6 py-3 text-sm font-semibold text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white"
          >
            Next period
          </button>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {[5, 8, 10, 12, 15, 20, 45].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMinutes(m)}
              className={`cursor-pointer border px-3 py-1.5 font-mono text-xs ${
                periodLengthMin === m
                  ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
                  : 'border-neutral-300 bg-white text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white'
              }`}
            >
              {m}m
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={playBuzzer}
          className="cursor-pointer border border-neutral-300 px-3 py-1.5 text-xs text-black hover:border-black dark:border-neutral-700 dark:text-white dark:hover:border-white"
        >
          Test buzzer
        </button>
      </div>
    </ToolShell>
  );
}
