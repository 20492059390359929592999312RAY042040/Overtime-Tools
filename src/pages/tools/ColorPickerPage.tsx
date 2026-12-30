import { useState } from 'react';
import CopyButton from '../../components/CopyButton';
import ToolShell from '../../components/ToolShell';

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export default function ColorPickerPage() {
  const [hex, setHex] = useState('#1F4E79');
  const rgb = hexToRgb(hex) ?? { r: 31, g: 78, b: 121 };
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);

  const hexStr = rgbToHex(rgb.r, rgb.g, rgb.b);
  const rgbStr = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  const hslStr = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;

  return (
    <ToolShell
      title="Color Picker"
      description="Sample and fine-tune colors visually with instant HEX, RGB, and HSL codes."
      categoryId="color-and-design"
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="md:col-span-5">
          <div
            className="h-56 w-full border border-neutral-300 dark:border-neutral-700"
            style={{ backgroundColor: hexStr }}
          />
          <label className="mt-4 flex cursor-pointer items-center justify-between border border-neutral-300 px-4 py-3 dark:border-neutral-700">
            <span className="text-sm font-medium text-black dark:text-white">Pick color</span>
            <input
              type="color"
              value={hexStr}
              onChange={(e) => setHex(e.target.value)}
              className="h-8 w-12 cursor-pointer border-0 bg-transparent p-0"
            />
          </label>
        </div>

        <div className="space-y-6 md:col-span-7">
          <div className="space-y-4">
            {[
              { label: 'Red (R)', key: 'r' as const, val: rgb.r },
              { label: 'Green (G)', key: 'g' as const, val: rgb.g },
              { label: 'Blue (B)', key: 'b' as const, val: rgb.b },
            ].map((ch) => (
              <div key={ch.key}>
                <div className="mb-1 flex justify-between text-xs text-neutral-600 dark:text-neutral-400">
                  <span>{ch.label}</span>
                  <span className="font-mono tabular-nums">{ch.val}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={255}
                  value={ch.val}
                  onChange={(e) => {
                    const next = { ...rgb, [ch.key]: parseInt(e.target.value, 10) };
                    setHex(rgbToHex(next.r, next.g, next.b));
                  }}
                  className="w-full accent-black dark:accent-white"
                />
              </div>
            ))}
          </div>

          <div className="divide-y divide-neutral-200 border-t border-black dark:divide-neutral-800 dark:border-white">
            {[
              { label: 'HEX', value: hexStr },
              { label: 'RGB', value: rgbStr },
              { label: 'HSL', value: hslStr },
            ].map((fmt) => (
              <div key={fmt.label} className="flex items-center justify-between gap-4 py-3.5">
                <div>
                  <span className="block text-xs text-neutral-500 dark:text-neutral-400">{fmt.label}</span>
                  <span className="font-mono text-sm font-medium text-black dark:text-white">{fmt.value}</span>
                </div>
                <CopyButton text={fmt.value} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
