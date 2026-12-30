import { useState } from 'react';
import ToolShell from '../../components/ToolShell';

export default function OhmsLawCalculatorPage() {
  const [vStr, setVStr] = useState('12');
  const [iStr, setIStr] = useState('');
  const [rStr, setRStr] = useState('4');
  const [pStr, setPStr] = useState('');

  const V = vStr.trim() === '' ? null : parseFloat(vStr);
  const I = iStr.trim() === '' ? null : parseFloat(iStr);
  const R = rStr.trim() === '' ? null : parseFloat(rStr);
  const P = pStr.trim() === '' ? null : parseFloat(pStr);

  let solved = { v: NaN, i: NaN, r: NaN, p: NaN };
  let msg = '';

  const provided = [V !== null, I !== null, R !== null, P !== null].filter(Boolean).length;
  if (provided === 2) {
    if (V !== null && I !== null && I !== 0) {
      solved = { v: V, i: I, r: V / I, p: V * I };
    } else if (V !== null && R !== null && R !== 0) {
      solved = { v: V, i: V / R, r: R, p: (V * V) / R };
    } else if (I !== null && R !== null) {
      solved = { v: I * R, i: I, r: R, p: I * I * R };
    } else if (P !== null && V !== null && V !== 0) {
      solved = { v: V, i: P / V, r: (V * V) / P, p: P };
    } else if (P !== null && I !== null && I !== 0) {
      solved = { v: P / I, i: I, r: P / (I * I), p: P };
    } else if (P !== null && R !== null && R >= 0 && P >= 0) {
      solved = { v: Math.sqrt(P * R), i: Math.sqrt(P / R), r: R, p: P };
    } else {
      msg = 'Check your inputs (avoid zero divisors or negative power/resistance).';
    }
  } else {
    msg = 'Enter exactly two values and leave the other two blank.';
  }

  const fmt = (n: number) => (Number.isFinite(n) ? (Math.round(n * 10000) / 10000).toString() : '—');
  const inputClass =
    'h-12 w-full border border-neutral-300 bg-white px-3 font-mono text-sm tabular-nums text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Ohm's Law Calculator"
      description="Enter any two values (voltage, current, resistance, or power) to solve for the other two."
      categoryId="math-and-science"
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <label>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Voltage V (volts)</span>
          <input type="number" step="any" value={vStr} onChange={(e) => setVStr(e.target.value)} placeholder="—" className={inputClass} />
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Current I (amps)</span>
          <input type="number" step="any" value={iStr} onChange={(e) => setIStr(e.target.value)} placeholder="—" className={inputClass} />
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Resistance R (Ω)</span>
          <input type="number" step="any" value={rStr} onChange={(e) => setRStr(e.target.value)} placeholder="—" className={inputClass} />
        </label>
        <label>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Power P (watts)</span>
          <input type="number" step="any" value={pStr} onChange={(e) => setPStr(e.target.value)} placeholder="—" className={inputClass} />
        </label>
      </div>

      <button
        type="button"
        onClick={() => {
          setVStr('');
          setIStr('');
          setRStr('');
          setPStr('');
        }}
        className="mt-3 cursor-pointer text-xs text-neutral-500 underline underline-offset-4 hover:text-black dark:text-neutral-400 dark:hover:text-white"
      >
        Clear all fields
      </button>

      {msg ? (
        <div className="mt-6 border border-neutral-200 bg-neutral-50 p-6 text-sm text-neutral-600 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400">
          {msg}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 border-l border-t border-black sm:grid-cols-4 dark:border-white">
          {[
            { label: 'Voltage (V)', val: `${fmt(solved.v)} V` },
            { label: 'Current (I)', val: `${fmt(solved.i)} A` },
            { label: 'Resistance (R)', val: `${fmt(solved.r)} Ω` },
            { label: 'Power (P)', val: `${fmt(solved.p)} W` },
          ].map((item) => (
            <div key={item.label} className="border-b border-r border-black p-5 dark:border-white">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">{item.label}</p>
              <p className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-black dark:text-white">
                {item.val}
              </p>
            </div>
          ))}
        </div>
      )}
    </ToolShell>
  );
}
