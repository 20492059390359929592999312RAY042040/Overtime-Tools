import { useState } from 'react';
import ToolShell from '../../components/ToolShell';

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export default function FractionCalculatorPage() {
  const [n1, setN1] = useState('1');
  const [d1, setD1] = useState('2');
  const [op, setOp] = useState<'+' | '-' | '×' | '÷'>('+');
  const [n2, setN2] = useState('1');
  const [d2, setD2] = useState('3');

  const a = parseInt(n1, 10) || 0;
  const b = parseInt(d1, 10) || 1;
  const c = parseInt(n2, 10) || 0;
  const d = parseInt(d2, 10) || 1;

  let error = '';
  let rn = 0;
  let rd = 1;

  if (b === 0 || d === 0) {
    error = 'Denominator cannot be zero.';
  } else if (op === '÷' && c === 0) {
    error = 'Cannot divide by zero.';
  } else {
    if (op === '+') {
      rn = a * d + c * b;
      rd = b * d;
    } else if (op === '-') {
      rn = a * d - c * b;
      rd = b * d;
    } else if (op === '×') {
      rn = a * c;
      rd = b * d;
    } else {
      rn = a * d;
      rd = b * c;
    }
    if (rd < 0) {
      rn = -rn;
      rd = -rd;
    }
    const g = gcd(rn, rd);
    rn /= g;
    rd /= g;
  }

  const decimal = !error ? rn / rd : NaN;
  const whole = !error && Math.abs(rn) >= rd ? Math.trunc(rn / rd) : 0;
  const rem = !error ? Math.abs(rn % rd) : 0;

  const inputClass =
    'h-12 w-full border border-neutral-300 bg-white px-2 text-center font-mono text-lg tabular-nums text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Fraction Calculator"
      description="Add, subtract, multiply, divide, and automatically simplify fractions."
      categoryId="calculators"
      maxWidthClass="max-w-3xl"
    >
      <div className="flex flex-wrap items-center justify-center gap-5 py-4">
        <div className="flex w-24 flex-col gap-2">
          <input type="number" value={n1} onChange={(e) => setN1(e.target.value)} aria-label="Numerator 1" className={inputClass} />
          <div className="h-0.5 w-full bg-black dark:bg-white" />
          <input type="number" value={d1} onChange={(e) => setD1(e.target.value)} aria-label="Denominator 1" className={inputClass} />
        </div>

        <select
          value={op}
          onChange={(e) => setOp(e.target.value as typeof op)}
          aria-label="Operation"
          className="h-12 w-16 cursor-pointer border border-black bg-white text-center font-mono text-xl text-black dark:border-white dark:bg-black dark:text-white"
        >
          <option value="+">+</option>
          <option value="-">−</option>
          <option value="×">×</option>
          <option value="÷">÷</option>
        </select>

        <div className="flex w-24 flex-col gap-2">
          <input type="number" value={n2} onChange={(e) => setN2(e.target.value)} aria-label="Numerator 2" className={inputClass} />
          <div className="h-0.5 w-full bg-black dark:bg-white" />
          <input type="number" value={d2} onChange={(e) => setD2(e.target.value)} aria-label="Denominator 2" className={inputClass} />
        </div>
      </div>

      <div className="mt-8 border border-black bg-neutral-50 p-8 text-center dark:border-white dark:bg-neutral-950">
        {error ? (
          <p className="font-mono text-sm text-black dark:text-white">{error}</p>
        ) : (
          <>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Simplified result</p>
            <p className="mt-2 font-mono text-5xl font-medium tabular-nums text-black dark:text-white">
              {rd === 1 ? rn : `${rn} / ${rd}`}
            </p>
            <div className="mt-4 flex justify-center gap-6 font-mono text-xs tabular-nums text-neutral-600 dark:text-neutral-400">
              <span>Decimal: {decimal.toFixed(6).replace(/\.?0+$/, '')}</span>
              {whole !== 0 && rem !== 0 && (
                <span>Mixed: {whole} {rem}/{rd}</span>
              )}
            </div>
          </>
        )}
      </div>
    </ToolShell>
  );
}
