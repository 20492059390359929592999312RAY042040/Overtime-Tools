import { useEffect, useRef, useState } from 'react';
import ToolShell from '../../components/ToolShell';

const samples = [
  'The best utilities stay out of your way and let you finish the task in seconds without distracting banners or popups.',
  'Good typography relies on proportion, spacing, and restraint so every line reads comfortably across desktop and mobile displays.',
  'Consistent rhythm and deliberate practice build typing speed faster than rushing through passages filled with unnecessary errors.',
];

export default function TypingSpeedTestPage() {
  const [sampleIdx, setSampleIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const target = samples[sampleIdx];
  const finished = endTime !== null;

  useEffect(() => {
    if (startTime === null || finished) return;
    const id = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(id);
  }, [startTime, finished]);

  function handleChange(val: string) {
    if (finished) return;
    if (startTime === null && val.length > 0) {
      setStartTime(Date.now());
      setNow(Date.now());
    }
    setTyped(val);
    if (val.length >= target.length) {
      setEndTime(Date.now());
    }
  }

  function reset(nextIdx = sampleIdx) {
    setSampleIdx(nextIdx);
    setTyped('');
    setStartTime(null);
    setEndTime(null);
    window.setTimeout(() => inputRef.current?.focus(), 40);
  }

  let correct = 0;
  for (let i = 0; i < typed.length; i += 1) {
    if (typed[i] === target[i]) correct += 1;
  }

  const accuracy = typed.length > 0 ? Math.round((correct / typed.length) * 100) : 100;
  const elapsedMin = startTime !== null ? Math.max(1 / 60, ((endTime ?? now) - startTime) / 60000) : 0;
  const wpm = elapsedMin > 0 ? Math.round((correct / 5) / elapsedMin) : 0;

  return (
    <ToolShell
      title="Typing Speed Test"
      description="Measure your typing speed in words per minute and character accuracy."
      categoryId="education-and-learning"
      maxWidthClass="max-w-4xl"
    >
      <div className="mb-6 grid grid-cols-3 border border-neutral-200 dark:border-neutral-800">
        <div className="border-r border-neutral-200 p-4 dark:border-neutral-800">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Speed</p>
          <p className="font-mono text-3xl font-medium tabular-nums text-black dark:text-white">{wpm} WPM</p>
        </div>
        <div className="border-r border-neutral-200 p-4 dark:border-neutral-800">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Accuracy</p>
          <p className="font-mono text-3xl font-medium tabular-nums text-black dark:text-white">{accuracy}%</p>
        </div>
        <div className="p-4">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Progress</p>
          <p className="font-mono text-3xl font-medium tabular-nums text-black dark:text-white">
            {typed.length}/{target.length}
          </p>
        </div>
      </div>

      <div className="mb-4 select-none border border-neutral-200 bg-neutral-50 p-5 font-mono text-base leading-relaxed dark:border-neutral-800 dark:bg-neutral-950">
        {target.split('').map((ch, i) => {
          let cls = 'text-neutral-400 dark:text-neutral-600';
          if (i < typed.length) {
            cls =
              typed[i] === ch
                ? 'text-black dark:text-white'
                : 'bg-black text-white dark:bg-white dark:text-black';
          } else if (i === typed.length) {
            cls = 'border-b-2 border-black text-neutral-700 dark:border-white dark:text-neutral-300';
          }
          return (
            <span key={i} className={cls}>
              {ch}
            </span>
          );
        })}
      </div>

      <textarea
        ref={inputRef}
        rows={4}
        value={typed}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Start typing the passage above..."
        spellCheck={false}
        className="w-full border border-neutral-300 bg-white p-4 font-mono text-base text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white"
      />

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => reset()}
          className="cursor-pointer border border-black bg-black px-5 py-2 text-xs font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
        >
          Restart
        </button>
        <button
          type="button"
          onClick={() => reset((sampleIdx + 1) % samples.length)}
          className="cursor-pointer border border-neutral-300 bg-white px-5 py-2 text-xs font-medium text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white"
        >
          New passage
        </button>
      </div>
    </ToolShell>
  );
}
