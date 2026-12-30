import { useState } from 'react';
import CopyButton from '../../components/CopyButton';
import ToolShell from '../../components/ToolShell';

const firstNames = [
  'Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Riley', 'Avery', 'Quinn',
  'Noah', 'Maya', 'Ethan', 'Elena', 'Liam', 'Chloe', 'Lucas', 'Nora',
  'Owen', 'Hannah', 'Leo', 'Grace', 'Julian', 'Clara', 'Miles', 'Ruby',
  'Isaac', 'Zoe', 'Henry', 'Iris', 'Sam', 'Elena', 'Eli', 'Freya',
];

const lastNames = [
  'Bennett', 'Brooks', 'Carter', 'Collins', 'Diaz', 'Ellis', 'Fisher', 'Foster',
  'Grant', 'Hayes', 'Howard', 'Hughes', 'Keller', 'Kim', 'Lane', 'Lawson',
  'Martin', 'Mercer', 'Morgan', 'Nelson', 'Park', 'Patel', 'Reed', 'Rivera',
  'Shaw', 'Stone', 'Sullivan', 'Turner', 'Ward', 'Wells', 'West', 'Wright',
];

function generateNames(count: number, style: 'full' | 'first'): string[] {
  const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
  return Array.from({ length: count }, () =>
    style === 'first' ? pick(firstNames) : `${pick(firstNames)} ${pick(lastNames)}`
  );
}

export default function RandomNameGeneratorPage() {
  const [count, setCount] = useState(6);
  const [style, setStyle] = useState<'full' | 'first'>('full');
  const [names, setNames] = useState<string[]>(() => generateNames(6, 'full'));

  return (
    <ToolShell
      title="Random Name Generator"
      description="Generate quick placeholder names for characters, rosters, or test data."
      categoryId="generators-and-randomizers"
      maxWidthClass="max-w-3xl"
    >
      <div className="flex flex-wrap items-end gap-4 border-b border-black pb-6 dark:border-white">
        <label className="w-28">
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Quantity</span>
          <input
            type="number"
            min={1}
            max={50}
            value={count}
            onChange={(e) => setCount(Math.max(1, Math.min(50, parseInt(e.target.value, 10) || 1)))}
            className="h-10 w-full border border-neutral-300 bg-white px-3 font-mono text-sm tabular-nums text-black dark:border-neutral-700 dark:bg-black dark:text-white"
          />
        </label>

        <div className="inline-flex border border-neutral-300 dark:border-neutral-700">
          {(['full', 'first'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStyle(s)}
              className={`h-10 cursor-pointer px-4 text-xs font-medium capitalize ${
                style === s
                  ? 'bg-black text-white dark:bg-white dark:text-black'
                  : 'bg-white text-black dark:bg-black dark:text-white'
              }`}
            >
              {s} names
            </button>
          ))}
        </div>

        <div className="ml-auto flex gap-2">
          <CopyButton text={names.join('\n')} label="Copy all" className="h-10" />
          <button
            type="button"
            onClick={() => setNames(generateNames(count, style))}
            className="h-10 cursor-pointer border border-black bg-black px-5 text-xs font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
          >
            Generate
          </button>
        </div>
      </div>

      <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
        {names.map((name, i) => (
          <li key={`${name}-${i}`} className="flex items-center justify-between py-3">
            <span className="font-display text-base font-bold text-black dark:text-white">{name}</span>
            <CopyButton text={name} />
          </li>
        ))}
      </ul>
    </ToolShell>
  );
}
