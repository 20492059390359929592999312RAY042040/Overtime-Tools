import { useEffect, useRef, useState } from 'react';
import ToolShell from '../../components/ToolShell';

function playChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.16 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.16);
      osc.stop(ctx.currentTime + i * 0.16 + 0.5);
    });
  } catch {
    // Ignore audio errors if blocked
  }
}

function formatTime(totalSec: number): string {
  const safe = Math.max(0, Math.ceil(totalSec));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function TimerPage() {
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(5);
  const [seconds, setSeconds] = useState(0);
  const [remaining, setRemaining] = useState(300);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const endAtRef = useRef<number | null>(null);

  function setPreset(totalSeconds: number) {
    setRunning(false);
    setFinished(false);
    setHours(Math.floor(totalSeconds / 3600));
    setMinutes(Math.floor((totalSeconds % 3600) / 60));
    setSeconds(totalSeconds % 60);
    setRemaining(totalSeconds);
  }

  function applyInputs(h: number, m: number, s: number) {
    const clampedH = Math.max(0, Math.min(99, h || 0));
    const clampedM = Math.max(0, Math.min(59, m || 0));
    const clampedS = Math.max(0, Math.min(59, s || 0));
    setHours(clampedH);
    setMinutes(clampedM);
    setSeconds(clampedS);
    if (!running) {
      setFinished(false);
      setRemaining(clampedH * 3600 + clampedM * 60 + clampedS);
    }
  }

  useEffect(() => {
    if (!running) {
      endAtRef.current = null;
      return;
    }

    endAtRef.current = Date.now() + remaining * 1000;

    const id = window.setInterval(() => {
      if (endAtRef.current === null) return;
      const next = Math.max(0, (endAtRef.current - Date.now()) / 1000);
      setRemaining(next);
      if (next <= 0) {
        setRunning(false);
        setFinished(true);
        playChime();
      }
    }, 100);

    return () => window.clearInterval(id);
  }, [running]);

  function handleStartPause() {
    if (running) {
      setRunning(false);
    } else {
      const target = remaining > 0 ? remaining : hours * 3600 + minutes * 60 + seconds;
      if (target <= 0) return;
      setRemaining(target);
      setFinished(false);
      setRunning(true);
    }
  }

  function handleReset() {
    setRunning(false);
    setFinished(false);
    setRemaining(hours * 3600 + minutes * 60 + seconds);
  }

  const inputClass =
    'h-12 w-full border border-neutral-300 bg-white px-3 text-center font-mono text-lg tabular-nums text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Timer"
      description="Simple countdown timer with quick presets and a completion chime."
      categoryId="time-and-date"
      maxWidthClass="max-w-3xl"
    >
      <div className="border-b border-neutral-200 pb-10 text-center dark:border-neutral-800">
        <div
          aria-live="polite"
          className="font-mono text-5xl font-medium tracking-tight tabular-nums text-black sm:text-7xl dark:text-white"
        >
          {formatTime(remaining)}
        </div>
        {finished && (
          <p className="mt-3 font-display text-sm font-bold text-black dark:text-white">
            Time is up.
          </p>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={handleStartPause}
            className="min-w-[120px] cursor-pointer border border-black bg-black px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
          >
            {running ? 'Pause' : 'Start'}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="min-w-[100px] cursor-pointer border border-neutral-300 bg-white px-6 py-3 text-sm font-semibold text-black transition-colors hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-4">
        <label>
          <span className="mb-1.5 block text-xs text-neutral-600 dark:text-neutral-400">Hours</span>
          <input
            type="number"
            min={0}
            max={99}
            disabled={running}
            value={hours}
            onChange={(e) => applyInputs(parseInt(e.target.value, 10), minutes, seconds)}
            className={inputClass}
          />
        </label>
        <label>
          <span className="mb-1.5 block text-xs text-neutral-600 dark:text-neutral-400">Minutes</span>
          <input
            type="number"
            min={0}
            max={59}
            disabled={running}
            value={minutes}
            onChange={(e) => applyInputs(hours, parseInt(e.target.value, 10), seconds)}
            className={inputClass}
          />
        </label>
        <label>
          <span className="mb-1.5 block text-xs text-neutral-600 dark:text-neutral-400">Seconds</span>
          <input
            type="number"
            min={0}
            max={59}
            disabled={running}
            value={seconds}
            onChange={(e) => applyInputs(hours, minutes, parseInt(e.target.value, 10))}
            className={inputClass}
          />
        </label>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs text-neutral-500 dark:text-neutral-400">Presets:</span>
        {[
          { label: '1 min', s: 60 },
          { label: '5 min', s: 300 },
          { label: '10 min', s: 600 },
          { label: '15 min', s: 900 },
          { label: '30 min', s: 1800 },
          { label: '1 hr', s: 3600 },
        ].map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => setPreset(preset.s)}
            className="cursor-pointer border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-black transition-colors hover:border-black hover:bg-black hover:text-white dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white dark:hover:bg-white dark:hover:text-black"
          >
            {preset.label}
          </button>
        ))}
      </div>
    </ToolShell>
  );
}
