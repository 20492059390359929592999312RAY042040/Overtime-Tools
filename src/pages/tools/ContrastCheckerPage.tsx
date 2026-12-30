import { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import ToolShell from '../../components/ToolShell';

function parseHex(hex: string): [number, number, number] | null {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
}

function luminance([r, g, b]: [number, number, number]): number {
  const mapped = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * mapped[0] + 0.7152 * mapped[1] + 0.0722 * mapped[2];
}

function contrastRatio(fg: string, bg: string): number {
  const a = parseHex(fg);
  const b = parseHex(bg);
  if (!a || !b) return 1;
  const la = luminance(a);
  const lb = luminance(b);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

export default function ContrastCheckerPage() {
  const [fg, setFg] = useState('#111111');
  const [bg, setBg] = useState('#FFFFFF');

  const ratio = contrastRatio(fg, bg);
  const checks = [
    { label: 'WCAG AA · Normal text', min: 4.5, pass: ratio >= 4.5 },
    { label: 'WCAG AA · Large text', min: 3, pass: ratio >= 3 },
    { label: 'WCAG AAA · Normal text', min: 7, pass: ratio >= 7 },
    { label: 'WCAG AAA · Large text', min: 4.5, pass: ratio >= 4.5 },
  ];

  return (
    <ToolShell
      title="Contrast Checker"
      description="Check foreground and background readability against WCAG AA and AAA contrast ratios."
      categoryId="color-and-design"
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-11">
        <div className="sm:col-span-5">
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
            Foreground (text)
          </span>
          <div className="flex items-center border border-neutral-300 dark:border-neutral-700">
            <input
              type="color"
              value={parseHex(fg) ? fg : '#000000'}
              onChange={(e) => setFg(e.target.value.toUpperCase())}
              className="h-12 w-14 shrink-0 cursor-pointer border-r border-neutral-300 bg-transparent p-1 dark:border-neutral-700"
            />
            <input
              type="text"
              value={fg}
              onChange={(e) => setFg(e.target.value)}
              className="h-12 w-full bg-white px-3 font-mono text-sm text-black focus:outline-none dark:bg-black dark:text-white"
            />
          </div>
        </div>

        <div className="sm:col-span-1">
          <button
            type="button"
            onClick={() => {
              setFg(bg);
              setBg(fg);
            }}
            aria-label="Swap colors"
            className="flex h-12 w-full cursor-pointer items-center justify-center border border-neutral-300 bg-white text-black hover:border-black hover:bg-black hover:text-white dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white dark:hover:bg-white dark:hover:text-black"
          >
            <ArrowLeftRight className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="sm:col-span-5">
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
            Background
          </span>
          <div className="flex items-center border border-neutral-300 dark:border-neutral-700">
            <input
              type="color"
              value={parseHex(bg) ? bg : '#FFFFFF'}
              onChange={(e) => setBg(e.target.value.toUpperCase())}
              className="h-12 w-14 shrink-0 cursor-pointer border-r border-neutral-300 bg-transparent p-1 dark:border-neutral-700"
            />
            <input
              type="text"
              value={bg}
              onChange={(e) => setBg(e.target.value)}
              className="h-12 w-full bg-white px-3 font-mono text-sm text-black focus:outline-none dark:bg-black dark:text-white"
            />
          </div>
        </div>
      </div>

      <div className="mt-8 border-t border-black pt-8 dark:border-white">
        <div className="mb-6 flex items-baseline justify-between">
          <div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Contrast ratio</p>
            <p className="font-mono text-5xl font-medium tabular-nums text-black dark:text-white">
              {ratio.toFixed(2)}:1
            </p>
          </div>
        </div>

        <div
          className="border border-neutral-300 p-8 dark:border-neutral-700"
          style={{ backgroundColor: bg, color: fg }}
        >
          <p className="font-display text-2xl font-extrabold tracking-tight">
            Readable contrast preview
          </p>
          <p className="mt-2 max-w-xl text-base leading-relaxed">
            The quick brown fox jumps over the lazy dog. Small body copy should remain sharp and legible in both bright and low-light environments.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 border-l border-t border-neutral-200 sm:grid-cols-2 dark:border-neutral-800">
          {checks.map((c) => (
            <div
              key={c.label}
              className="flex items-center justify-between border-b border-r border-neutral-200 px-4 py-3.5 text-sm dark:border-neutral-800"
            >
              <span className="text-neutral-700 dark:text-neutral-300">
                {c.label} ({c.min}:1)
              </span>
              <span
                className={`font-mono text-xs font-semibold ${
                  c.pass ? 'text-black dark:text-white' : 'text-neutral-400 line-through dark:text-neutral-500'
                }`}
              >
                {c.pass ? 'Pass' : 'Fail'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </ToolShell>
  );
}
