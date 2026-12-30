import { useState } from 'react';
import ToolShell from '../../components/ToolShell';

const defaultDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => ({
  day,
  start: day === 'Saturday' || day === 'Sunday' ? '' : '09:00',
  end: day === 'Saturday' || day === 'Sunday' ? '' : '17:30',
  breakMin: day === 'Saturday' || day === 'Sunday' ? '0' : '30',
}));

function calcHours(start: string, end: string, breakMin: string): number {
  if (!start || !end) return 0;
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  let mins = eh * 60 + em - (sh * 60 + sm);
  if (mins < 0) mins += 24 * 60;
  mins -= Math.max(0, parseInt(breakMin, 10) || 0);
  return Math.max(0, mins / 60);
}

export default function TimecardCalculatorPage() {
  const [rows, setRows] = useState(defaultDays);
  const [rate, setRate] = useState('24');

  const dayHours = rows.map((r) => calcHours(r.start, r.end, r.breakMin));
  const totalHours = dayHours.reduce((a, b) => a + b, 0);
  const estPay = totalHours * (parseFloat(rate) || 0);

  const inputClass =
    'h-9 w-full border border-neutral-300 bg-white px-2 font-mono text-xs tabular-nums text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Timecard Calculator"
      description="Total daily clock-in and clock-out shifts minus unpaid breaks for the week."
      categoryId="work-and-payroll"
      maxWidthClass="max-w-4xl"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-black pb-5 dark:border-white">
        <div className="flex gap-8">
          <div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Total hours</p>
            <p className="font-mono text-4xl font-medium tabular-nums text-black dark:text-white">
              {totalHours.toFixed(2)}
            </p>
          </div>
          <div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Gross estimate</p>
            <p className="font-mono text-4xl font-medium tabular-nums text-black dark:text-white">
              ${estPay.toFixed(2)}
            </p>
          </div>
        </div>

        <label className="w-32">
          <span className="mb-1 block text-xs text-neutral-500 dark:text-neutral-400">Hourly rate ($)</span>
          <input type="number" min={0} step="0.5" value={rate} onChange={(e) => setRate(e.target.value)} className={inputClass} />
        </label>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[540px] divide-y divide-neutral-200 dark:divide-neutral-800">
          <div className="grid grid-cols-12 gap-2 pb-2 text-xs font-medium text-neutral-500 dark:text-neutral-400">
            <span className="col-span-3">Day</span>
            <span className="col-span-3">Clock in</span>
            <span className="col-span-3">Clock out</span>
            <span className="col-span-2">Break (min)</span>
            <span className="col-span-1 text-right">Hrs</span>
          </div>
          {rows.map((r, i) => (
            <div key={r.day} className="grid grid-cols-12 items-center gap-2 py-2.5">
              <span className="col-span-3 text-sm font-medium text-black dark:text-white">{r.day}</span>
              <input
                type="time"
                value={r.start}
                onChange={(e) => setRows((prev) => prev.map((x, idx) => (idx === i ? { ...x, start: e.target.value } : x)))}
                className={`${inputClass} col-span-3`}
              />
              <input
                type="time"
                value={r.end}
                onChange={(e) => setRows((prev) => prev.map((x, idx) => (idx === i ? { ...x, end: e.target.value } : x)))}
                className={`${inputClass} col-span-3`}
              />
              <input
                type="number"
                min={0}
                value={r.breakMin}
                onChange={(e) => setRows((prev) => prev.map((x, idx) => (idx === i ? { ...x, breakMin: e.target.value } : x)))}
                className={`${inputClass} col-span-2`}
              />
              <span className="col-span-1 text-right font-mono text-sm tabular-nums text-black dark:text-white">
                {dayHours[i].toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </ToolShell>
  );
}
