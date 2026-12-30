import { useState } from 'react';
import CopyButton from '../../components/CopyButton';
import ToolShell from '../../components/ToolShell';

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function rgbToHex(r: number, g: number, b: number): string {
  const h = (n: number) => clampByte(n).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`.toUpperCase();
}

function hexToRgb(input: string): { r: number; g: number; b: number } | null {
  const clean = input.replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

function rgbToHsl(r: number, g: number, b: number): string {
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
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h /= 6;
  }
  return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

export default function HexRgbConverterPage() {
  const [hexInput, setHexInput] = useState('#111827');
  const [r, setR] = useState('17');
  const [g, setG] = useState('24');
  const [b, setB] = useState('39');

  const validHex = hexToRgb(hexInput);
  const rgbObj = {
    r: clampByte(parseInt(r, 10) || 0),
    g: clampByte(parseInt(g, 10) || 0),
    b: clampByte(parseInt(b, 10) || 0),
  };
  const currentHex = validHex ? rgbToHex(validHex.r, validHex.g, validHex.b) : rgbToHex(rgbObj.r, rgbObj.g, rgbObj.b);
  const rgbString = `rgb(${rgbObj.r}, ${rgbObj.g}, ${rgbObj.b})`;
  const hslString = rgbToHsl(rgbObj.r, rgbObj.g, rgbObj.b);

  function handleHexChange(val: string) {
    setHexInput(val);
    const parsed = hexToRgb(val);
    if (parsed) {
      setR(String(parsed.r));
      setG(String(parsed.g));
      setB(String(parsed.b));
    }
  }

  function handleRgbChange(nr: string, ng: string, nb: string) {
    setR(nr);
    setG(ng);
    setB(nb);
    setHexInput(rgbToHex(parseInt(nr, 10) || 0, parseInt(ng, 10) || 0, parseInt(nb, 10) || 0));
  }

  const inputClass =
    'h-12 w-full border border-neutral-300 bg-white px-3 font-mono text-sm tabular-nums text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="HEX/RGB Converter"
      description="Convert color codes instantaneously between HEX, RGB, and HSL."
      categoryId="color-and-design"
      maxWidthClass="max-w-4xl"
    >
      <div className="mb-8 h-28 w-full border border-neutral-300 dark:border-neutral-700" style={{ backgroundColor: currentHex }} />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
              HEX code
            </span>
            <input
              type="text"
              value={hexInput}
              onChange={(e) => handleHexChange(e.target.value)}
              placeholder="#000000"
              className={inputClass}
            />
          </label>
          {!validHex && (
            <p className="mt-1.5 text-xs text-neutral-500">Enter a valid 3- or 6-digit hex color.</p>
          )}
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
            RGB channels (0–255)
          </span>
          <div className="grid grid-cols-3 gap-2">
            <input type="number" min={0} max={255} value={r} onChange={(e) => handleRgbChange(e.target.value, g, b)} aria-label="Red" className={inputClass} />
            <input type="number" min={0} max={255} value={g} onChange={(e) => handleRgbChange(r, e.target.value, b)} aria-label="Green" className={inputClass} />
            <input type="number" min={0} max={255} value={b} onChange={(e) => handleRgbChange(r, g, e.target.value)} aria-label="Blue" className={inputClass} />
          </div>
        </div>
      </div>

      <div className="mt-8 divide-y divide-neutral-200 border-t border-black dark:divide-neutral-800 dark:border-white">
        {[
          { label: 'HEX', value: currentHex },
          { label: 'RGB', value: rgbString },
          { label: 'HSL', value: hslString },
        ].map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-4 py-3.5">
            <div>
              <span className="block text-xs text-neutral-500 dark:text-neutral-400">{row.label}</span>
              <span className="font-mono text-sm font-medium text-black dark:text-white">{row.value}</span>
            </div>
            <CopyButton text={row.value} />
          </div>
        ))}
      </div>
    </ToolShell>
  );
}
