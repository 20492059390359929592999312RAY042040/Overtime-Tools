import { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import ToolShell from '../../components/ToolShell';

const zones = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Toronto',
  'America/Sao_Paulo',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Africa/Johannesburg',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Asia/Seoul',
  'Australia/Sydney',
  'Pacific/Auckland',
];

function getOffsetMs(date: Date, timeZone: string): number {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const parts = dtf.formatToParts(date);
  const map: Record<string, number> = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = parseInt(p.value, 10);
  }
  const asUtc = Date.UTC(map.year, map.month - 1, map.day, map.hour === 24 ? 0 : map.hour, map.minute, map.second);
  return asUtc - date.getTime();
}

export default function TimeZoneConverterPage() {
  const [fromZone, setFromZone] = useState('America/New_York');
  const [toZone, setToZone] = useState('Europe/London');
  const [dateTime, setDateTime] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T12:00`;
  });

  let converted = '—';
  let dayShift = '';
  if (dateTime) {
    const [dPart, tPart] = dateTime.split('T');
    const [y, m, d] = dPart.split('-').map(Number);
    const [hh, mm] = tPart.split(':').map(Number);
    const approxUtc = new Date(Date.UTC(y, m - 1, d, hh, mm, 0));
    const offset = getOffsetMs(approxUtc, fromZone);
    const realInstant = new Date(approxUtc.getTime() - offset);

    converted = new Intl.DateTimeFormat(undefined, {
      timeZone: toZone,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(realInstant);

    const diffHrs = Math.round((getOffsetMs(realInstant, toZone) - offset) / 3600000 * 2) / 2;
    dayShift = `${diffHrs >= 0 ? '+' : ''}${diffHrs} hrs relative to source`;
  }

  const inputClass =
    'h-12 w-full border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Time Zone Converter"
      description="Convert any date and meeting time between global time zones with DST awareness."
      categoryId="time-and-date"
      maxWidthClass="max-w-4xl"
    >
      <div className="space-y-5">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
            Date &amp; time in source zone
          </span>
          <input
            type="datetime-local"
            value={dateTime}
            onChange={(e) => setDateTime(e.target.value)}
            className={`${inputClass} font-mono`}
          />
        </label>

        <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-11">
          <label className="sm:col-span-5">
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">From</span>
            <select value={fromZone} onChange={(e) => setFromZone(e.target.value)} className={inputClass}>
              {zones.map((z) => <option key={z} value={z}>{z}</option>)}
            </select>
          </label>
          <div className="sm:col-span-1">
            <button
              type="button"
              onClick={() => {
                setFromZone(toZone);
                setToZone(fromZone);
              }}
              aria-label="Swap time zones"
              className="flex h-12 w-full cursor-pointer items-center justify-center border border-neutral-300 hover:border-black hover:bg-black hover:text-white dark:border-neutral-700 dark:hover:border-white dark:hover:bg-white dark:hover:text-black"
            >
              <ArrowLeftRight className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
          <label className="sm:col-span-5">
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">To</span>
            <select value={toZone} onChange={(e) => setToZone(e.target.value)} className={inputClass}>
              {zones.map((z) => <option key={z} value={z}>{z}</option>)}
            </select>
          </label>
        </div>
      </div>

      <div className="mt-8 border border-black bg-neutral-50 p-8 dark:border-white dark:bg-neutral-950">
        <p className="text-xs text-neutral-500 dark:text-neutral-400">{toZone}</p>
        <p className="mt-2 font-mono text-3xl font-medium tabular-nums text-black sm:text-4xl dark:text-white">
          {converted}
        </p>
        <p className="mt-2 font-mono text-xs text-neutral-500 dark:text-neutral-400">{dayShift}</p>
      </div>
    </ToolShell>
  );
}
