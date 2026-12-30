import { useEffect, useRef, useState } from 'react';
import ToolShell from '../../components/ToolShell';

interface Planet {
  name: string;
  orbit: number;
  size: number;
  speed: number;
  distanceAU: string;
  period: string;
  diameterKm: string;
}

const planets: Planet[] = [
  { name: 'Mercury', orbit: 42, size: 3.5, speed: 4.15, distanceAU: '0.39 AU', period: '88 days', diameterKm: '4,879 km' },
  { name: 'Venus', orbit: 64, size: 5.5, speed: 1.62, distanceAU: '0.72 AU', period: '225 days', diameterKm: '12,104 km' },
  { name: 'Earth', orbit: 90, size: 6, speed: 1, distanceAU: '1.00 AU', period: '365 days', diameterKm: '12,742 km' },
  { name: 'Mars', orbit: 118, size: 4.5, speed: 0.53, distanceAU: '1.52 AU', period: '687 days', diameterKm: '6,779 km' },
  { name: 'Jupiter', orbit: 162, size: 11, speed: 0.19, distanceAU: '5.20 AU', period: '11.9 years', diameterKm: '139,820 km' },
  { name: 'Saturn', orbit: 204, size: 9.5, speed: 0.12, distanceAU: '9.58 AU', period: '29.5 years', diameterKm: '116,460 km' },
  { name: 'Uranus', orbit: 238, size: 7, speed: 0.08, distanceAU: '19.2 AU', period: '84 years', diameterKm: '50,724 km' },
  { name: 'Neptune', orbit: 268, size: 6.5, speed: 0.06, distanceAU: '30.1 AU', period: '165 years', diameterKm: '49,244 km' },
];

export default function SolarSystemExplorerPage() {
  const [speedMult, setSpeedMult] = useState(1);
  const [paused, setPaused] = useState(false);
  const [selected, setSelected] = useState<Planet>(planets[2]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const angleRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      if (!paused) angleRef.current += dt * speedMult * 0.5;

      const dark = document.documentElement.classList.contains('dark');
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;

      ctx.fillStyle = dark ? '#000000' : '#FFFFFF';
      ctx.fillRect(0, 0, w, h);

      // Sun
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.fillStyle = dark ? '#FFFFFF' : '#000000';
      ctx.fill();

      planets.forEach((p) => {
        // Orbit line
        ctx.beginPath();
        ctx.arc(cx, cy, p.orbit, 0, Math.PI * 2);
        ctx.strokeStyle =
          p.name === selected.name
            ? dark ? '#FFFFFF' : '#000000'
            : dark ? '#262626' : '#E5E5E5';
        ctx.lineWidth = p.name === selected.name ? 1.5 : 1;
        ctx.stroke();

        // Planet position
        const a = angleRef.current * p.speed + p.orbit;
        const px = cx + Math.cos(a) * p.orbit;
        const py = cy + Math.sin(a) * p.orbit;

        if (p.name === 'Saturn') {
          ctx.beginPath();
          ctx.ellipse(px, py, p.size * 1.9, p.size * 0.65, -0.4, 0, Math.PI * 2);
          ctx.strokeStyle = dark ? '#FFFFFF' : '#000000';
          ctx.lineWidth = 1.25;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.name === selected.name ? (dark ? '#FFFFFF' : '#000000') : dark ? '#A3A3A3' : '#525252';
        ctx.fill();
      });

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [paused, speedMult, selected]);

  return (
    <ToolShell
      title="Solar System Explorer"
      description="Interactive monochrome orrery showing relative orbital speeds and key planetary data."
      categoryId="the-lab"
      maxWidthClass="max-w-5xl"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {planets.map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => setSelected(p)}
              className={`cursor-pointer border px-3 py-1.5 text-xs font-medium ${
                selected.name === p.name
                  ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
                  : 'border-neutral-300 bg-white text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPaused((v) => !v)}
            className="cursor-pointer border border-black px-3 py-1.5 text-xs font-medium text-black dark:border-white dark:text-white"
          >
            {paused ? 'Resume' : 'Pause'}
          </button>
          <label className="flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400">
            <span className="font-mono tabular-nums">{speedMult.toFixed(1)}×</span>
            <input
              type="range"
              min={0.2}
              max={4}
              step={0.2}
              value={speedMult}
              onChange={(e) => setSpeedMult(parseFloat(e.target.value))}
              className="w-24 accent-black dark:accent-white"
            />
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex items-center justify-center border border-black bg-white lg:col-span-8 dark:border-white dark:bg-black">
          <canvas ref={canvasRef} width={580} height={580} className="aspect-square max-h-[500px] w-full object-contain" />
        </div>

        <div className="border border-neutral-300 bg-neutral-50 p-6 lg:col-span-4 dark:border-neutral-700 dark:bg-neutral-950">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Selected planet</p>
          <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-black dark:text-white">
            {selected.name}
          </h2>
          <dl className="mt-6 divide-y divide-neutral-200 text-sm dark:divide-neutral-800">
            <div className="flex justify-between py-3">
              <dt className="text-neutral-600 dark:text-neutral-400">Mean distance</dt>
              <dd className="font-mono tabular-nums text-black dark:text-white">{selected.distanceAU}</dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-neutral-600 dark:text-neutral-400">Orbital period</dt>
              <dd className="font-mono tabular-nums text-black dark:text-white">{selected.period}</dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-neutral-600 dark:text-neutral-400">Diameter</dt>
              <dd className="font-mono tabular-nums text-black dark:text-white">{selected.diameterKm}</dd>
            </div>
          </dl>
        </div>
      </div>
    </ToolShell>
  );
}
