import { useEffect, useRef, useState } from 'react';
import ToolShell from '../../components/ToolShell';

type Mode = 'focus' | 'short' | 'long';

const durations: Record<Mode, { label: string; seconds: number }> = {
  focus: { label: 'Focus (25m)', seconds: 25 * 60 },
  short: { label: 'Short break (5m)', seconds: 5 * 60 },
  long: { label: 'Long break (15m)', seconds: 15 * 60 },
};

function playDone() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    [440, 660].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.2);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.2 + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.2);
      osc.stop(ctx.currentTime + i * 0.2 + 0.55);
    });
  } catch {
    // Ignore
  }
}

export default function StudyTimerPage() {
  const [mode, setMode] = useState<Mode>('focus');
  const [remaining, setRemaining] = useState(durations.focus.seconds);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(0);
  const endRef = useRef<number | null>(null);

  function switchMode(next: Mode) {
    setMode(next);
    setRunning(false);
    setRemaining(durations[next].seconds);
  }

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
        playDone();
        if (mode === 'focus') setCompleted((c) => c + 1);
      }
    }, 100);

    return () => window.clearInterval(id);
  }, [running, mode]);

  const mins = Math.floor(Math.ceil(remaining) / 60);
  const secs = Math.ceil(remaining) % 60;

  return (
    <ToolShell
      title="Study Timer"
      description="Pomodoro focus and break intervals with a completed session counter."
      categoryId="education-and-learning"
      maxWidthClass="max-w-3xl"
    >
      <div className="mb-8 flex flex-wrap justify-center gap-2">
        {(Object.keys(durations) as Mode[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => switchMode(key)}
            className={`cursor-pointer border px-4 py-2 text-xs font-medium transition-colors ${
              mode === key
                ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
                : 'border-neutral-300 bg-white text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white'
            }`}
          >
            {durations[key].label}
          </button>
        ))}
      </div>

      <div className="border-b border-neutral-200 pb-10 text-center dark:border-neutral-800">
        <div className="font-mono text-6xl font-medium tabular-nums text-black sm:text-8xl dark:text-white">
          {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
        </div>

        <div className="mt-8 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => setRunning((prev) => !prev)}
            className="min-w-[120px] cursor-pointer border border-black bg-black px-7 py-3 text-sm font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
          >
            {running ? 'Pause' : 'Start'}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setRemaining(durations[mode].seconds);
            }}
            className="min-w-[100px] cursor-pointer border border-neutral-300 bg-white px-6 py-3 text-sm font-semibold text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white"
          >
            Reset
          </button>
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-neutral-600 tabular-nums dark:text-neutral-400">
        Completed focus sessions: <strong className="font-mono text-black dark:text-white">{completed}</strong>
      </p>
    </ToolShell>
  );
}
