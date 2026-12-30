import { useEffect, useState } from 'react';
import ToolShell from '../../components/ToolShell';

const cities = [
  { name: 'UTC', zone: 'UTC' },
  { name: 'New York', zone: 'America/New_York' },
  { name: 'Chicago', zone: 'America/Chicago' },
  { name: 'Denver', zone: 'America/Denver' },
  { name: 'Los Angeles', zone: 'America/Los_Angeles' },
  { name: 'London', zone: 'Europe/London' },
  { name: 'Paris', zone: 'Europe/Paris' },
  { name: 'Berlin', zone: 'Europe/Berlin' },
  { name: 'Dubai', zone: 'Asia/Dubai' },
  { name: 'Mumbai', zone: 'Asia/Kolkata' },
  { name: 'Tokyo', zone: 'Asia/Tokyo' },
  { name: 'Sydney', zone: 'Australia/Sydney' },
];

export default function WorldClockPage() {
  const [now, setNow] = useState(() => new Date());
  const [use24, setUse24] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <ToolShell
      title="World Clock"
      description="Live local times across major global cities and UTC."
      categoryId="time-and-date"
      maxWidthClass="max-w-5xl"
    >
      <div className="mb-6 flex justify-end">
        <div className="inline-flex border border-neutral-300 dark:border-neutral-700">
          {[false, true].map((val) => (
            <button
              key={String(val)}
              type="button"
              onClick={() => setUse24(val)}
              className={`cursor-pointer px-3 py-1.5 font-mono text-xs font-medium ${
                use24 === val
                  ? 'bg-black text-white dark:bg-white dark:text-black'
                  : 'bg-white text-black dark:bg-black dark:text-white'
              }`}
            >
              {val ? '24-hour' : '12-hour'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 border-l border-t border-neutral-200 sm:grid-cols-2 lg:grid-cols-3 dark:border-neutral-800">
        {cities.map((city) => {
          const timeStr = new Intl.DateTimeFormat(undefined, {
            timeZone: city.zone,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: !use24,
          }).format(now);
          const dateStr = new Intl.DateTimeFormat(undefined, {
            timeZone: city.zone,
            weekday: 'short',
            month: 'short',
            day: 'numeric',
          }).format(now);

          return (
            <div key={city.zone} className="border-b border-r border-neutral-200 p-5 dark:border-neutral-800">
              <p className="font-display text-sm font-bold text-black dark:text-white">{city.name}</p>
              <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-black dark:text-white">
                {timeStr}
              </p>
              <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
                {dateStr} · {city.zone}
              </p>
            </div>
          );
        })}
      </div>
    </ToolShell>
  );
}
