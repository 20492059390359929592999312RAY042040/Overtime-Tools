import { useEffect, useState } from 'react';
import { Delete } from 'lucide-react';
import ToolShell from '../../components/ToolShell';

type Operator = '+' | '-' | '×' | '÷';

function compute(a: number, b: number, op: Operator): number | string {
  switch (op) {
    case '+':
      return a + b;
    case '-':
      return a - b;
    case '×':
      return a * b;
    case '÷':
      return b === 0 ? 'Cannot divide by 0' : a / b;
  }
}

function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return 'Error';
  const rounded = Math.round(value * 1e10) / 1e10;
  return String(rounded);
}

export default function BasicCalculatorPage() {
  const [display, setDisplay] = useState('0');
  const [accumulator, setAccumulator] = useState<number | null>(null);
  const [operator, setOperator] = useState<Operator | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  function inputDigit(digit: string) {
    if (display === 'Cannot divide by 0' || display === 'Error') {
      setDisplay(digit);
      setAccumulator(null);
      setOperator(null);
      setWaitingForOperand(false);
      return;
    }
    if (waitingForOperand) {
      setDisplay(digit);
      setWaitingForOperand(false);
    } else {
      setDisplay((prev) => (prev === '0' ? digit : prev + digit));
    }
  }

  function inputDot() {
    if (waitingForOperand) {
      setDisplay('0.');
      setWaitingForOperand(false);
      return;
    }
    if (!display.includes('.')) {
      setDisplay((prev) => prev + '.');
    }
  }

  function clearAll() {
    setDisplay('0');
    setAccumulator(null);
    setOperator(null);
    setWaitingForOperand(false);
  }

  function backspace() {
    if (waitingForOperand || display === 'Cannot divide by 0' || display === 'Error') return;
    setDisplay((prev) => (prev.length > 1 ? prev.slice(0, -1) : '0'));
  }

  function toggleSign() {
    const val = parseFloat(display);
    if (Number.isNaN(val) || val === 0) return;
    setDisplay(formatNumber(-val));
  }

  function percent() {
    const val = parseFloat(display);
    if (Number.isNaN(val)) return;
    setDisplay(formatNumber(val / 100));
  }

  function handleOperator(nextOp: Operator) {
    const currentVal = parseFloat(display);
    if (Number.isNaN(currentVal)) return;

    if (accumulator === null) {
      setAccumulator(currentVal);
    } else if (operator && !waitingForOperand) {
      const result = compute(accumulator, currentVal, operator);
      if (typeof result === 'string') {
        setDisplay(result);
        setAccumulator(null);
        setOperator(null);
        setWaitingForOperand(true);
        return;
      }
      const formatted = formatNumber(result);
      setHistory((prev) => [`${formatNumber(accumulator)} ${operator} ${formatNumber(currentVal)} = ${formatted}`, ...prev].slice(0, 8));
      setAccumulator(result);
      setDisplay(formatted);
    }
    setOperator(nextOp);
    setWaitingForOperand(true);
  }

  function handleEquals() {
    if (operator === null || accumulator === null) return;
    const currentVal = parseFloat(display);
    if (Number.isNaN(currentVal)) return;

    const result = compute(accumulator, currentVal, operator);
    if (typeof result === 'string') {
      setDisplay(result);
      setAccumulator(null);
      setOperator(null);
      setWaitingForOperand(true);
      return;
    }
    const formatted = formatNumber(result);
    setHistory((prev) => [`${formatNumber(accumulator)} ${operator} ${formatNumber(currentVal)} = ${formatted}`, ...prev].slice(0, 8));
    setDisplay(formatted);
    setAccumulator(null);
    setOperator(null);
    setWaitingForOperand(true);
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key >= '0' && e.key <= '9') inputDigit(e.key);
      else if (e.key === '.') inputDot();
      else if (e.key === '+') handleOperator('+');
      else if (e.key === '-') handleOperator('-');
      else if (e.key === '*') handleOperator('×');
      else if (e.key === '/') {
        e.preventDefault();
        handleOperator('÷');
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleEquals();
      } else if (e.key === 'Backspace') backspace();
      else if (e.key === 'Escape') clearAll();
      else if (e.key === '%') percent();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const btnBase =
    'flex h-16 cursor-pointer items-center justify-center border-b border-r border-neutral-200 font-display text-xl font-bold transition-colors duration-100 active:opacity-75 dark:border-neutral-800';
  const btnNum =
    `${btnBase} bg-white text-black hover:bg-neutral-100 dark:bg-black dark:text-white dark:hover:bg-neutral-900`;
  const btnOp =
    `${btnBase} bg-neutral-100 text-black hover:bg-black hover:text-white dark:bg-neutral-900 dark:text-white dark:hover:bg-white dark:hover:text-black`;
  const btnEq =
    `${btnBase} bg-black text-white hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200`;

  return (
    <ToolShell
      title="Basic Calculator"
      description="Everyday arithmetic with keyboard support and a recent calculation tape."
      categoryId="calculators"
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="md:col-span-7">
          <div className="border border-black bg-white dark:border-white dark:bg-black">
            <div className="border-b border-neutral-200 px-5 py-6 text-right dark:border-neutral-800">
              <div className="min-h-[1.25rem] font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                {accumulator !== null && operator ? `${formatNumber(accumulator)} ${operator}` : ''}
              </div>
              <div
                aria-live="polite"
                className="mt-1 overflow-x-auto font-mono text-4xl font-medium tracking-tight tabular-nums text-black sm:text-5xl dark:text-white"
              >
                {display}
              </div>
            </div>

            <div className="grid grid-cols-4 border-l-0 border-t-0 [&>*:nth-child(4n)]:border-r-0 [&>*:nth-last-child(-n+4)]:border-b-0">
              <button type="button" onClick={clearAll} className={btnOp}>C</button>
              <button type="button" onClick={toggleSign} className={btnOp}>+/−</button>
              <button type="button" onClick={percent} className={btnOp}>%</button>
              <button type="button" onClick={() => handleOperator('÷')} className={btnOp}>÷</button>

              <button type="button" onClick={() => inputDigit('7')} className={btnNum}>7</button>
              <button type="button" onClick={() => inputDigit('8')} className={btnNum}>8</button>
              <button type="button" onClick={() => inputDigit('9')} className={btnNum}>9</button>
              <button type="button" onClick={() => handleOperator('×')} className={btnOp}>×</button>

              <button type="button" onClick={() => inputDigit('4')} className={btnNum}>4</button>
              <button type="button" onClick={() => inputDigit('5')} className={btnNum}>5</button>
              <button type="button" onClick={() => inputDigit('6')} className={btnNum}>6</button>
              <button type="button" onClick={() => handleOperator('-')} className={btnOp}>−</button>

              <button type="button" onClick={() => inputDigit('1')} className={btnNum}>1</button>
              <button type="button" onClick={() => inputDigit('2')} className={btnNum}>2</button>
              <button type="button" onClick={() => inputDigit('3')} className={btnNum}>3</button>
              <button type="button" onClick={() => handleOperator('+')} className={btnOp}>+</button>

              <button type="button" onClick={backspace} aria-label="Backspace" className={btnNum}>
                <Delete className="h-5 w-5" strokeWidth={1.75} />
              </button>
              <button type="button" onClick={() => inputDigit('0')} className={btnNum}>0</button>
              <button type="button" onClick={inputDot} className={btnNum}>.</button>
              <button type="button" onClick={handleEquals} className={btnEq}>=</button>
            </div>
          </div>
          <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">
            Keyboard: numbers, + − * /, Enter, Backspace, Esc
          </p>
        </div>

        <div className="md:col-span-5">
          <div className="flex items-baseline justify-between border-b border-black pb-2 dark:border-white">
            <h2 className="font-display text-sm font-bold text-black dark:text-white">History</h2>
            {history.length > 0 && (
              <button
                type="button"
                onClick={() => setHistory([])}
                className="cursor-pointer text-xs text-neutral-500 underline underline-offset-4 hover:text-black dark:text-neutral-400 dark:hover:text-white"
              >
                Clear
              </button>
            )}
          </div>
          {history.length === 0 ? (
            <p className="py-6 text-sm text-neutral-500 dark:text-neutral-400">
              Completed calculations will appear here.
            </p>
          ) : (
            <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {history.map((entry, idx) => (
                <li
                  key={`${entry}-${idx}`}
                  className="py-3 font-mono text-sm tabular-nums text-neutral-800 dark:text-neutral-200"
                >
                  {entry}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </ToolShell>
  );
}
