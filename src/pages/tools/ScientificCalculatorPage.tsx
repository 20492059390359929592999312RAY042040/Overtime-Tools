import { useState } from 'react';
import ToolShell from '../../components/ToolShell';
import { evaluateMath } from '../../utils/mathParser';

const buttons = [
  '(', ')', 'sin(', 'cos(', 'tan(',
  'sqrt(', 'log(', 'ln(', 'abs(', '^',
  '7', '8', '9', '÷', 'pi',
  '4', '5', '6', '×', 'e',
  '1', '2', '3', '−', '%',
  '0', '.', 'C', '+', '=',
];

export default function ScientificCalculatorPage() {
  const [expr, setExpr] = useState('sin(30) + sqrt(16)');
  const [degMode, setDegMode] = useState(true);
  const [result, setResult] = useState<string>('4.5');
  const [error, setError] = useState('');
  const [history, setHistory] = useState<string[]>([]);

  function calculate(source = expr) {
    setError('');
    try {
      const val = evaluateMath(source, {}, degMode);
      if (!Number.isFinite(val)) {
        setError('Undefined result');
        setResult('');
        return;
      }
      const rounded = String(Math.round(val * 1e10) / 1e10);
      setResult(rounded);
      setHistory((prev) => [`${source} = ${rounded}`, ...prev].slice(0, 8));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid expression');
      setResult('');
    }
  }

  function handleKey(key: string) {
    if (key === 'C') {
      setExpr('');
      setResult('');
      setError('');
      return;
    }
    if (key === '=') {
      calculate();
      return;
    }
    setExpr((prev) => prev + key);
  }

  return (
    <ToolShell
      title="Scientific Calculator"
      description="Trigonometry, logarithms, exponents, roots, and constants using a safe expression parser."
      categoryId="calculators"
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="md:col-span-8">
          <div className="mb-3 flex items-center justify-between">
            <div className="inline-flex border border-neutral-300 dark:border-neutral-700">
              {([true, false] as const).map((deg) => (
                <button
                  key={String(deg)}
                  type="button"
                  onClick={() => setDegMode(deg)}
                  className={`cursor-pointer px-3 py-1 font-mono text-xs font-medium ${
                    degMode === deg
                      ? 'bg-black text-white dark:bg-white dark:text-black'
                      : 'bg-white text-black dark:bg-black dark:text-white'
                  }`}
                >
                  {deg ? 'DEG' : 'RAD'}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setExpr((prev) => prev.slice(0, -1))}
              className="cursor-pointer text-xs text-neutral-600 underline underline-offset-4 hover:text-black dark:text-neutral-400 dark:hover:text-white"
            >
              Backspace
            </button>
          </div>

          <div className="border border-black bg-white dark:border-white dark:bg-black">
            <div className="border-b border-neutral-200 p-4 dark:border-neutral-800">
              <input
                type="text"
                value={expr}
                onChange={(e) => setExpr(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    calculate();
                  }
                }}
                placeholder="Type an expression like 2^8 + sqrt(25)"
                className="w-full bg-transparent text-right font-mono text-xl text-black focus:outline-none dark:text-white"
              />
              <div className="mt-2 min-h-[2rem] text-right font-mono text-3xl font-medium tabular-nums text-black dark:text-white">
                {error ? <span className="text-sm text-neutral-500">{error}</span> : result || '0'}
              </div>
            </div>

            <div className="grid grid-cols-5 [&>*:nth-child(5n)]:border-r-0 [&>*:nth-last-child(-n+5)]:border-b-0">
              {buttons.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleKey(key)}
                  className={`flex h-12 cursor-pointer items-center justify-center border-b border-r border-neutral-200 font-mono text-sm font-medium transition-colors dark:border-neutral-800 ${
                    key === '='
                      ? 'bg-black text-white hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200'
                      : 'bg-white text-black hover:bg-neutral-100 dark:bg-black dark:text-white dark:hover:bg-neutral-900'
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="md:col-span-4">
          <div className="flex items-baseline justify-between border-b border-black pb-2 dark:border-white">
            <h2 className="font-display text-sm font-bold">History</h2>
            {history.length > 0 && (
              <button
                type="button"
                onClick={() => setHistory([])}
                className="cursor-pointer text-xs text-neutral-500 underline underline-offset-4 hover:text-black dark:hover:text-white"
              >
                Clear
              </button>
            )}
          </div>
          {history.length === 0 ? (
            <p className="py-5 text-xs text-neutral-500 dark:text-neutral-400">
              Press = or Enter to record calculations.
            </p>
          ) : (
            <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {history.map((item, idx) => (
                <li key={`${item}-${idx}`} className="py-2.5 font-mono text-xs tabular-nums text-neutral-800 dark:text-neutral-200">
                  {item}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </ToolShell>
  );
}
