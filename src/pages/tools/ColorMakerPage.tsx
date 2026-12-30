import { useState } from 'react';
import { Shuffle } from 'lucide-react';
import CopyButton from '../../components/CopyButton';
import ToolShell from '../../components/ToolShell';

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function rgbToHex(r: number, g: number, b: number): string {
  const h = (n: number) => clamp(n, 0, 255).toString(16).padStart(2, '0');
  return `#${h(r)}${h(g)}${h(b)}`.toUpperCase();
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
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  const sn = s / 100;
  const ln = l / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = ln - c / 2;
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (h < 60) [r1, g1, b1] = [c, x, 0];
  else if (h < 120) [r1, g1, b1] = [x, c, 0];
  else if (h < 180) [r1, g1, b1] = [0, c, x];
  else if (h < 240) [r1, g1, b1] = [0, x, c];
  else if (h < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];
  return {
    r: clamp((r1 + m) * 255, 0, 255),
    g: clamp((g1 + m) * 255, 0, 255),
    b: clamp((b1 + m) * 255, 0, 255),
  };
}

function textColorFor(r: number, g: number, b: number): string {
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 145 ? '#000000' : '#FFFFFF';
}

export default function ColorMakerPage() {
  const [rgb, setRgb] = useState({ r: 42, g: 112, b: 196 });
  const [saved, setSaved] = useState<string[]>([]);

  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
  const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
  const rgbCode = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  const hslCode = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
  const fg = textColorFor(rgb.r, rgb.g, rgb.b);

  function randomize() {
    setRgb({
      r: Math.floor(Math.random() * 256),
      g: Math.floor(Math.random() * 256),
      b: Math.floor(Math.random() * 256),
    });
  }

  function saveSwatch() {
    setSaved((prev) => (prev.includes(hex) ? prev : [hex, ...prev].slice(0, 12)));
  }

  function applyHex(raw: string) {
    const clean = raw.replace('#', '').trim();
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
    if (!/^[0-9a-fA-F]{6}$/.test(full)) return;
    setRgb({
      r: parseInt(full.slice(0, 2), 16),
      g: parseInt(full.slice(2, 4), 16),
      b: parseInt(full.slice(4, 6), 16),
    });
  }

  const shades = [20, 35, 50, 65, 80].map((light) => {
    const c = hslToRgb(hsl.h, hsl.s, light);
    return { light, hex: rgbToHex(c.r, c.g, c.b), rgb: c };
  });

  return (
    <ToolShell
      title="Color Maker"
      description="Mix any custom color with RGB or HSL sliders and copy the exact HEX and RGB codes."
      categoryId="color-and-design"
      maxWidthClass="max-w-5xl"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Live Swatch */}
        <div className="lg:col-span-5">
          <div
            className="flex h-64 w-full flex-col justify-between border border-black p-6 dark:border-white"
            style={{ backgroundColor: hex, color: fg }}
          >
            <div className="flex items-start justify-between">
              <span className="font-mono text-xs opacity-80">Custom color</span>
              <input
                type="color"
                value={hex}
                onChange={(e) => applyHex(e.target.value)}
                aria-label="Color picker"
                className="h-8 w-8 cursor-pointer border border-current bg-transparent p-0"
              />
            </div>
            <div>
              <p className="font-mono text-3xl font-medium tracking-tight">{hex}</p>
              <p className="mt-1 font-mono text-sm opacity-90">{rgbCode}</p>
            </div>
          </div>

          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={randomize}
              className="flex flex-1 cursor-pointer items-center justify-center gap-2 border border-black bg-black py-2.5 text-xs font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
            >
              <Shuffle className="h-3.5 w-3.5" strokeWidth={2} />
              <span>Random color</span>
            </button>
            <button
              type="button"
              onClick={saveSwatch}
              className="cursor-pointer border border-neutral-300 bg-white px-4 py-2.5 text-xs font-medium text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white"
            >
              Save swatch
            </button>
          </div>

          {/* Copy Codes */}
          <div className="mt-6 divide-y divide-neutral-200 border-t border-black dark:divide-neutral-800 dark:border-white">
            {[
              { label: 'HEX code', value: hex },
              { label: 'RGB code', value: rgbCode },
              { label: 'HSL code', value: hslCode },
              { label: 'Raw RGB values', value: `${rgb.r}, ${rgb.g}, ${rgb.b}` },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <span className="block text-xs text-neutral-500 dark:text-neutral-400">{row.label}</span>
                  <span className="font-mono text-sm font-medium text-black dark:text-white">{row.value}</span>
                </div>
                <CopyButton text={row.value} />
              </div>
            ))}
          </div>
        </div>

        {/* Sliders */}
        <div className="space-y-8 lg:col-span-7">
          <div>
            <h2 className="mb-4 border-b border-neutral-200 pb-2 font-display text-sm font-bold dark:border-neutral-800">
              Mix by RGB (0–255)
            </h2>
            <div className="space-y-4">
              {(
                [
                  { key: 'r', label: 'Red', value: rgb.r },
                  { key: 'g', label: 'Green', value: rgb.g },
                  { key: 'b', label: 'Blue', value: rgb.b },
                ] as const
              ).map((ch) => (
                <div key={ch.key}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-neutral-700 dark:text-neutral-300">{ch.label}</span>
                    <input
                      type="number"
                      min={0}
                      max={255}
                      value={ch.value}
                      onChange={(e) => setRgb((prev) => ({ ...prev, [ch.key]: clamp(parseInt(e.target.value, 10) || 0, 0, 255) }))}
                      className="h-7 w-16 border border-neutral-300 bg-white px-2 text-right font-mono text-xs tabular-nums text-black dark:border-neutral-700 dark:bg-black dark:text-white"
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={255}
                    value={ch.value}
                    onChange={(e) => setRgb((prev) => ({ ...prev, [ch.key]: parseInt(e.target.value, 10) }))}
                    className="w-full accent-black dark:accent-white"
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="mb-4 border-b border-neutral-200 pb-2 font-display text-sm font-bold dark:border-neutral-800">
              Fine-tune by Hue, Saturation &amp; Lightness
            </h2>
            <div className="space-y-4">
              {[
                { key: 'h', label: 'Hue (°)', min: 0, max: 360, value: hsl.h },
                { key: 's', label: 'Saturation (%)', min: 0, max: 100, value: hsl.s },
                { key: 'l', label: 'Lightness (%)', min: 0, max: 100, value: hsl.l },
              ].map((ch) => (
                <div key={ch.key}>
                  <div className="mb-1.5 flex justify-between text-xs">
                    <span className="font-medium text-neutral-700 dark:text-neutral-300">{ch.label}</span>
                    <span className="font-mono tabular-nums text-black dark:text-white">{ch.value}</span>
                  </div>
                  <input
                    type="range"
                    min={ch.min}
                    max={ch.max}
                    value={ch.value}
                    onChange={(e) => {
                      const nextVal = parseInt(e.target.value, 10);
                      const nextHsl = { ...hsl, [ch.key]: nextVal };
                      setRgb(hslToRgb(nextHsl.h, nextHsl.s, nextHsl.l));
                    }}
                    className="w-full accent-black dark:accent-white"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Tints & Shades */}
          <div>
            <h2 className="mb-3 font-display text-sm font-bold">Lightness steps</h2>
            <div className="grid grid-cols-5 border border-neutral-300 dark:border-neutral-700">
              {shades.map((s) => (
                <button
                  key={s.light}
                  type="button"
                  onClick={() => setRgb(s.rgb)}
                  className="group flex h-20 cursor-pointer flex-col justify-end p-2 text-left transition-opacity hover:opacity-90"
                  style={{ backgroundColor: s.hex, color: textColorFor(s.rgb.r, s.rgb.g, s.rgb.b) }}
                >
                  <span className="font-mono text-[10px] leading-tight">{s.hex}</span>
                </button>
              ))}
            </div>
          </div>

          {saved.length > 0 && (
            <div>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="font-display text-sm font-bold">Saved swatches</h2>
                <button
                  type="button"
                  onClick={() => setSaved([])}
                  className="cursor-pointer text-xs text-neutral-500 underline underline-offset-4 hover:text-black dark:text-neutral-400 dark:hover:text-white"
                >
                  Clear
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {saved.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => applyHex(code)}
                    className="flex cursor-pointer items-center gap-2 border border-neutral-300 px-2.5 py-1.5 font-mono text-xs text-black hover:border-black dark:border-neutral-700 dark:text-white dark:hover:border-white"
                  >
                    <span className="h-3.5 w-3.5 border border-neutral-400" style={{ backgroundColor: code }} />
                    <span>{code}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </ToolShell>
  );
}
