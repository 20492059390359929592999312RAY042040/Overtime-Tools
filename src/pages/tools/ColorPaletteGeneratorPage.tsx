import { useState } from 'react';
import { Shuffle } from 'lucide-react';
import CopyButton from '../../components/CopyButton';
import ToolShell from '../../components/ToolShell';

function hslToHex(h: number, s: number, l: number): string {
  const sn = s / 100;
  const ln = l / 100;
  const a = sn * Math.min(ln, 1 - ln);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = ln - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`.toUpperCase();
}

type Scheme = 'analogous' | 'complementary' | 'triadic' | 'monochrome';

function buildPalette(baseHue: number, scheme: Scheme): string[] {
  if (scheme === 'monochrome') {
    return [18, 34, 50, 68, 84].map((l) => hslToHex(baseHue, 45, l));
  }
  if (scheme === 'complementary') {
    return [
      hslToHex(baseHue, 65, 28),
      hslToHex(baseHue, 60, 48),
      hslToHex(baseHue, 45, 76),
      hslToHex((baseHue + 180) % 360, 60, 48),
      hslToHex((baseHue + 180) % 360, 65, 26),
    ];
  }
  if (scheme === 'triadic') {
    return [
      hslToHex(baseHue, 60, 45),
      hslToHex((baseHue + 120) % 360, 55, 45),
      hslToHex((baseHue + 240) % 360, 55, 45),
      hslToHex(baseHue, 35, 80),
      hslToHex((baseHue + 120) % 360, 50, 22),
    ];
  }
  return [-40, -20, 0, 20, 40].map((offset) => hslToHex((baseHue + offset + 360) % 360, 60, 50));
}

export default function ColorPaletteGeneratorPage() {
  const [baseHue, setBaseHue] = useState(215);
  const [scheme, setScheme] = useState<Scheme>('analogous');

  const colors = buildPalette(baseHue, scheme);

  return (
    <ToolShell
      title="Color Palette Generator"
      description="Generate harmonious 5-color palettes and copy individual HEX codes or the full set."
      categoryId="color-and-design"
      maxWidthClass="max-w-5xl"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-black pb-5 dark:border-white">
        <div className="flex flex-wrap gap-1.5">
          {(['analogous', 'complementary', 'triadic', 'monochrome'] as Scheme[]).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setScheme(s)}
              className={`cursor-pointer border px-3 py-1.5 text-xs font-medium capitalize ${
                scheme === s
                  ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
                  : 'border-neutral-300 bg-white text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <CopyButton text={colors.join(', ')} label="Copy palette" />
          <button
            type="button"
            onClick={() => setBaseHue(Math.floor(Math.random() * 360))}
            className="flex cursor-pointer items-center gap-1.5 border border-black bg-black px-4 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
          >
            <Shuffle className="h-3.5 w-3.5" strokeWidth={2} />
            <span>Randomize</span>
          </button>
        </div>
      </div>

      <label className="mb-6 block">
        <span className="mb-1.5 flex justify-between text-xs text-neutral-600 dark:text-neutral-400">
          <span>Base hue</span>
          <span className="font-mono tabular-nums">{baseHue}°</span>
        </span>
        <input
          type="range"
          min={0}
          max={359}
          value={baseHue}
          onChange={(e) => setBaseHue(parseInt(e.target.value, 10))}
          className="w-full accent-black dark:accent-white"
        />
      </label>

      <div className="grid grid-cols-1 border border-neutral-300 sm:grid-cols-5 dark:border-neutral-700">
        {colors.map((hex) => (
          <div key={hex} className="border-b border-neutral-300 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0 dark:border-neutral-700">
            <div className="h-40 w-full" style={{ backgroundColor: hex }} />
            <div className="flex items-center justify-between p-3">
              <span className="font-mono text-xs font-medium text-black dark:text-white">{hex}</span>
              <CopyButton text={hex} label="Copy" />
            </div>
          </div>
        ))}
      </div>
    </ToolShell>
  );
}
