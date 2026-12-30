import { useEffect, useRef, useState } from 'react';
import ToolShell from '../../components/ToolShell';

interface Body {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
}

export default function GravitySimulatorPage() {
  const [gravity, setGravity] = useState(9.8);
  const [bounciness, setBounciness] = useState(0.78);
  const [count, setCount] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bodiesRef = useRef<Body[]>([
    { x: 180, y: 90, vx: 120, vy: 0, r: 14 },
    { x: 420, y: 140, vx: -95, vy: -40, r: 20 },
  ]);
  const paramsRef = useRef({ gravity, bounciness });
  paramsRef.current = { gravity, bounciness };

  useEffect(() => {
    setCount(bodiesRef.current.length);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const { gravity: g, bounciness: b } = paramsRef.current;
      const dark = document.documentElement.classList.contains('dark');
      const w = canvas.width;
      const h = canvas.height;

      ctx.fillStyle = dark ? '#000000' : '#FFFFFF';
      ctx.fillRect(0, 0, w, h);

      const pxPerMeter = 90;
      for (const body of bodiesRef.current) {
        body.vy += g * pxPerMeter * dt;
        body.x += body.vx * dt;
        body.y += body.vy * dt;

        if (body.y + body.r > h) {
          body.y = h - body.r;
          body.vy = -body.vy * b;
          body.vx *= 0.992;
        }
        if (body.y - body.r < 0) {
          body.y = body.r;
          body.vy = -body.vy * b;
        }
        if (body.x + body.r > w) {
          body.x = w - body.r;
          body.vx = -body.vx * b;
        }
        if (body.x - body.r < 0) {
          body.x = body.r;
          body.vx = -body.vx * b;
        }

        ctx.beginPath();
        ctx.arc(body.x, body.y, body.r, 0, Math.PI * 2);
        ctx.fillStyle = dark ? '#FFFFFF' : '#000000';
        ctx.fill();
      }

      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  function spawnAt(event: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    bodiesRef.current.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 260,
      vy: (Math.random() - 0.5) * 80,
      r: 8 + Math.random() * 14,
    });
    setCount(bodiesRef.current.length);
  }

  function clear() {
    bodiesRef.current = [];
    setCount(0);
  }

  return (
    <ToolShell
      title="Gravity Simulator"
      description="Click anywhere inside the frame to drop objects under adjustable gravity and elasticity."
      categoryId="the-lab"
      maxWidthClass="max-w-5xl"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-6">
          <label className="flex items-center gap-3 text-xs text-neutral-600 dark:text-neutral-400">
            <span className="font-mono tabular-nums">Gravity: {gravity.toFixed(1)} m/s²</span>
            <input
              type="range"
              min={0}
              max={25}
              step={0.2}
              value={gravity}
              onChange={(e) => setGravity(parseFloat(e.target.value))}
              className="w-28 accent-black dark:accent-white"
            />
          </label>
          <label className="flex items-center gap-3 text-xs text-neutral-600 dark:text-neutral-400">
            <span className="font-mono tabular-nums">Bounce: {Math.round(bounciness * 100)}%</span>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.02}
              value={bounciness}
              onChange={(e) => setBounciness(parseFloat(e.target.value))}
              className="w-28 accent-black dark:accent-white"
            />
          </label>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
            {count} objects
          </span>
          <button
            type="button"
            onClick={() => setGravity(1.62)}
            className="cursor-pointer border border-neutral-300 px-3 py-1.5 text-xs hover:border-black dark:border-neutral-700 dark:hover:border-white"
          >
            Moon
          </button>
          <button
            type="button"
            onClick={() => setGravity(9.8)}
            className="cursor-pointer border border-neutral-300 px-3 py-1.5 text-xs hover:border-black dark:border-neutral-700 dark:hover:border-white"
          >
            Earth
          </button>
          <button
            type="button"
            onClick={clear}
            className="cursor-pointer border border-black bg-black px-3 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
          >
            Clear
          </button>
        </div>
      </div>

      <div className="border border-black bg-white dark:border-white dark:bg-black">
        <canvas
          ref={canvasRef}
          width={920}
          height={420}
          onClick={spawnAt}
          className="block h-72 w-full cursor-crosshair sm:h-[420px]"
        />
      </div>
    </ToolShell>
  );
}
