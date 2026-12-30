import { useState } from 'react';
import CopyButton from '../../components/CopyButton';
import ToolShell from '../../components/ToolShell';

export default function GradientGeneratorPage() {
  const [type, setType] = useState<'linear' | 'radial'>('linear');
  const [angle, setAngle] = useState(135);
  const [c1, setC1] = useState('#111827');
  const [c2, setC2] = useState('#4B5563');

  const gradient =
    type === 'linear'
      ? `linear-gradient(${angle}deg, ${c1}, ${c2})`
      : `radial-gradient(circle, ${c1}, ${c2})`;
  const cssCode = `background: ${gradient};`;

  return (
    <ToolShell
      title="Gradient Generator"
      description="Create linear or radial CSS gradients and copy ready-to-use CSS."
      categoryId="color-and-design"
      maxWidthClass="max-w-4xl"
    >
      <div
        className="mb-8 h-60 w-full border border-neutral-300 dark:border-neutral-700"
        style={{ background: gradient }}
      />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="space-y-5">
          <div>
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Type</span>
            <div className="inline-flex border border-neutral-300 dark:border-neutral-700">
              {(['linear', 'radial'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`cursor-pointer px-4 py-2 text-xs font-medium capitalize ${
                    type === t
                      ? 'bg-black text-white dark:bg-white dark:text-black'
                      : 'bg-white text-black dark:bg-black dark:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {type === 'linear' && (
            <label className="block">
              <div className="mb-1.5 flex justify-between text-xs text-neutral-600 dark:text-neutral-400">
                <span>Angle</span>
                <span className="font-mono tabular-nums">{angle}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={360}
                value={angle}
                onChange={(e) => setAngle(parseInt(e.target.value, 10))}
                className="w-full accent-black dark:accent-white"
              />
            </label>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <label>
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Start color</span>
            <div className="flex items-center border border-neutral-300 dark:border-neutral-700">
              <input type="color" value={c1} onChange={(e) => setC1(e.target.value.toUpperCase())} className="h-11 w-12 cursor-pointer border-r border-neutral-300 bg-transparent p-1 dark:border-neutral-700" />
              <input type="text" value={c1} onChange={(e) => setC1(e.target.value)} className="h-11 w-full bg-white px-2.5 font-mono text-xs text-black focus:outline-none dark:bg-black dark:text-white" />
            </div>
          </label>
          <label>
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">End color</span>
            <div className="flex items-center border border-neutral-300 dark:border-neutral-700">
              <input type="color" value={c2} onChange={(e) => setC2(e.target.value.toUpperCase())} className="h-11 w-12 cursor-pointer border-r border-neutral-300 bg-transparent p-1 dark:border-neutral-700" />
              <input type="text" value={c2} onChange={(e) => setC2(e.target.value)} className="h-11 w-full bg-white px-2.5 font-mono text-xs text-black focus:outline-none dark:bg-black dark:text-white" />
            </div>
          </label>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border border-black bg-neutral-50 p-4 dark:border-white dark:bg-neutral-950">
        <code className="overflow-x-auto font-mono text-xs text-black dark:text-white">{cssCode}</code>
        <CopyButton text={cssCode} label="Copy CSS" />
      </div>
    </ToolShell>
  );
}
