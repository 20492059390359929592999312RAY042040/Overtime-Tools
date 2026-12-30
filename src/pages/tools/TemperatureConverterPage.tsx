import { useState } from 'react';
import ToolShell from '../../components/ToolShell';

function fmt(n: number): string {
  if (!Number.isFinite(n)) return '';
  return String(Math.round(n * 1000) / 1000);
}

export default function TemperatureConverterPage() {
  const [celsius, setCelsius] = useState('20');
  const [fahrenheit, setFahrenheit] = useState('68');
  const [kelvin, setKelvin] = useState('293.15');

  function fromC(val: string) {
    setCelsius(val);
    const n = parseFloat(val);
    if (Number.isNaN(n)) {
      setFahrenheit('');
      setKelvin('');
      return;
    }
    setFahrenheit(fmt((n * 9) / 5 + 32));
    setKelvin(fmt(n + 273.15));
  }

  function fromF(val: string) {
    setFahrenheit(val);
    const n = parseFloat(val);
    if (Number.isNaN(n)) {
      setCelsius('');
      setKelvin('');
      return;
    }
    const c = ((n - 32) * 5) / 9;
    setCelsius(fmt(c));
    setKelvin(fmt(c + 273.15));
  }

  function fromK(val: string) {
    setKelvin(val);
    const n = parseFloat(val);
    if (Number.isNaN(n)) {
      setCelsius('');
      setFahrenheit('');
      return;
    }
    const c = n - 273.15;
    setCelsius(fmt(c));
    setFahrenheit(fmt((c * 9) / 5 + 32));
  }

  const inputClass =
    'h-14 w-full border border-neutral-300 bg-white px-4 font-mono text-2xl tabular-nums text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Temperature Converter"
      description="Convert live between Celsius, Fahrenheit, and Kelvin."
      categoryId="math-and-science"
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-5">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
            Celsius (°C)
          </span>
          <input type="number" step="any" value={celsius} onChange={(e) => fromC(e.target.value)} className={inputClass} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
            Fahrenheit (°F)
          </span>
          <input type="number" step="any" value={fahrenheit} onChange={(e) => fromF(e.target.value)} className={inputClass} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
            Kelvin (K)
          </span>
          <input type="number" step="any" value={kelvin} onChange={(e) => fromK(e.target.value)} className={inputClass} />
        </label>
      </div>

      <div className="mt-8 border-t border-neutral-200 pt-6 dark:border-neutral-800">
        <p className="mb-3 text-xs text-neutral-500 dark:text-neutral-400">Quick references</p>
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'Water freezes (0°C)', c: '0' },
            { label: 'Room temp (20°C)', c: '20' },
            { label: 'Body temp (37°C)', c: '37' },
            { label: 'Water boils (100°C)', c: '100' },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => fromC(preset.c)}
              className="cursor-pointer border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-black transition-colors hover:border-black hover:bg-black hover:text-white dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white dark:hover:bg-white dark:hover:text-black"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </ToolShell>
  );
}
