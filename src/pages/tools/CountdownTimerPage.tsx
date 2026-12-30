import { useEffect, useState } from 'react';
import ToolShell from '../../components/ToolShell';

function defaultTarget(): string {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T00:00`;
}

export default function CountdownTimerPage() {
  const [label, setLabel] = useState('Upcoming deadline');
  const [target, setTarget] = useState(defaultTarget);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const targetMs = new Date(target).getTime();
  const diff = Number.isFinite(targetMs) ? targetMs - now : 0;
  const past = diff < 0;
  const absSec = Math.floor(Math.abs(diff) / 1000);
  const days = Math.floor(absSec / 86400);
  const hours = Math.floor((absSec % 86400) / 3600);
  const minutes = Math.floor((absSec % 3600) / 60);
  const seconds = absSec % 60;

  const inputClass =
    'h-12 w-full border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Countdown Timer"
      description="Count down live days, hours, minutes, and seconds to any target date."
      categoryId="time-and-date"
      maxWidthClass="max-w-4xl"
    >
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Event name</span>
          <input type="text" value={label} onChange={(e) => setLabel(e.target.value)} className={inputClass} />
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Target date &amp; time</span>
          <input type="datetime-local" value={target} onChange={(e) => setTarget(e.target.value)} className={`${inputClass} font-mono`} />
        </label>
      </div>

      <div className="border border-black bg-neutral-50 p-8 text-center dark:border-white dark:bg-neutral-950">
        <p className="font-display text-sm font-bold text-neutral-600 dark:text-neutral-400">
          {label || 'Countdown'} {past ? '(elapsed)' : ''}
        </p>

        <div className="mt-6 grid grid-cols-4 gap-3 sm:gap-6">
          {[
            { label: 'Days', val: days },
            { label: 'Hours', val: hours },
            { label: 'Minutes', val: minutes },
            { label: 'Seconds', val: seconds },
          ].map((u) => (
            <div key={u.label}>
              <p className="font-mono text-3xl font-medium tabular-nums text-black sm:text-6xl dark:text-white">
                {String(u.val).padStart(2, '0')}
              </p>
              <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">{u.label}</p>
            </div>
          ))}
        </div>
      </div>
    </ToolShell>
  );
}
