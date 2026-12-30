import { useState } from 'react';
import ToolShell from '../../components/ToolShell';

function formatPace(secondsPerUnit: number): string {
  if (!Number.isFinite(secondsPerUnit) || secondsPerUnit <= 0) return '—';
  const mins = Math.floor(secondsPerUnit / 60);
  const secs = Math.round(secondsPerUnit % 60);
  if (secs === 60) return `${mins + 1}:00`;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export default function RunningPaceCalculatorPage() {
  const [distance, setDistance] = useState('5');
  const [unit, setUnit] = useState<'km' | 'mi'>('km');
  const [hours, setHours] = useState('0');
  const [minutes, setMinutes] = useState('25');
  const [seconds, setSeconds] = useState('0');

  const d = Math.max(0.01, parseFloat(distance) || 0);
  const totalSec =
    (Math.max(0, parseInt(hours, 10) || 0) * 3600) +
    (Math.max(0, parseInt(minutes, 10) || 0) * 60) +
    Math.max(0, parseInt(seconds, 10) || 0);

  const km = unit === 'km' ? d : d * 1.609344;
  const mi = unit === 'mi' ? d : d / 1.609344;

  const secPerKm = km > 0 ? totalSec / km : 0;
  const secPerMi = mi > 0 ? totalSec / mi : 0;
  const speedKmh = totalSec > 0 ? (km / (totalSec / 3600)) : 0;
  const speedMph = totalSec > 0 ? (mi / (totalSec / 3600)) : 0;

  const inputClass =
    'h-12 w-full border border-neutral-300 bg-white px-3 font-mono text-sm tabular-nums text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Running Pace Calculator"
      description="Calculate pace per mile and kilometer plus average speed for any race or training distance."
      categoryId="sports-and-recreation"
      maxWidthClass="max-w-4xl"
    >
      <div className="mb-5 flex flex-wrap gap-2">
        {[
          { label: '5K', d: '5', u: 'km' as const },
          { label: '10K', d: '10', u: 'km' as const },
          { label: 'Half marathon', d: '13.1094', u: 'mi' as const },
          { label: 'Marathon', d: '26.2188', u: 'mi' as const },
        ].map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setDistance(p.d);
              setUnit(p.u);
            }}
            className="cursor-pointer border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-12">
        <label className="sm:col-span-3">
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Distance</span>
          <input type="number" min={0.01} step="0.1" value={distance} onChange={(e) => setDistance(e.target.value)} className={inputClass} />
        </label>
        <label className="sm:col-span-2">
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Unit</span>
          <select value={unit} onChange={(e) => setUnit(e.target.value as 'km' | 'mi')} className={inputClass}>
            <option value="km">km</option>
            <option value="mi">mi</option>
          </select>
        </label>
        <div className="grid grid-cols-3 gap-2 sm:col-span-7">
          <label>
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Hours</span>
            <input type="number" min={0} value={hours} onChange={(e) => setHours(e.target.value)} className={inputClass} />
          </label>
          <label>
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Minutes</span>
            <input type="number" min={0} max={59} value={minutes} onChange={(e) => setMinutes(e.target.value)} className={inputClass} />
          </label>
          <label>
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Seconds</span>
            <input type="number" min={0} max={59} value={seconds} onChange={(e) => setSeconds(e.target.value)} className={inputClass} />
          </label>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 border-l border-t border-neutral-200 sm:grid-cols-4 dark:border-neutral-800">
        {[
          { label: 'Pace / km', value: `${formatPace(secPerKm)} /km` },
          { label: 'Pace / mile', value: `${formatPace(secPerMi)} /mi` },
          { label: 'Speed (km/h)', value: `${speedKmh.toFixed(2)}` },
          { label: 'Speed (mph)', value: `${speedMph.toFixed(2)}` },
        ].map((item) => (
          <div key={item.label} className="border-b border-r border-neutral-200 p-5 dark:border-neutral-800">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">{item.label}</p>
            <p className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-black dark:text-white">
              {item.value}
            </p>
          </div>
        ))}
      </div>
    </ToolShell>
  );
}
