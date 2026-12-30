import { useEffect, useRef, useState } from 'react';
import ToolShell from '../../components/ToolShell';
import { evaluateMath } from '../../utils/mathParser';

export default function GraphingCalculatorPage() {
  const [eq1, setEq1] = useState('sin(x)');
  const [eq2, setEq2] = useState('0.25*x^2 - 2');
  const [xMin, setXMin] = useState('-10');
  const [xMax, setXMax] = useState('10');
  const [yMin, setYMin] = useState('-6');
  const [yMax, setYMax] = useState('6');
  const [error, setError] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const xmin = parseFloat(xMin);
    const xmax = parseFloat(xMax);
    const ymin = parseFloat(yMin);
    const ymax = parseFloat(yMax);
    if (!(xmax > xmin && ymax > ymin)) {
      setError('Invalid axis range.');
      return;
    }

    const dark = document.documentElement.classList.contains('dark');
    ctx.fillStyle = dark ? '#000000' : '#FFFFFF';
    ctx.fillRect(0, 0, w, h);

    const toPxX = (x: number) => ((x - xmin) / (xmax - xmin)) * w;
    const toPxY = (y: number) => h - ((y - ymin) / (ymax - ymin)) * h;

    // Gridlines
    ctx.strokeStyle = dark ? '#262626' : '#E5E5E5';
    ctx.lineWidth = 1;
    const xStep = Math.pow(10, Math.floor(Math.log10((xmax - xmin) / 4))) || 1;
    for (let x = Math.ceil(xmin / xStep) * xStep; x <= xmax; x += xStep) {
      const px = toPxX(x);
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, h);
      ctx.stroke();
    }
    const yStep = Math.pow(10, Math.floor(Math.log10((ymax - ymin) / 4))) || 1;
    for (let y = Math.ceil(ymin / yStep) * yStep; y <= ymax; y += yStep) {
      const py = toPxY(y);
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(w, py);
      ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = dark ? '#737373' : '#737373';
    ctx.lineWidth = 1.5;
    if (xmin <= 0 && xmax >= 0) {
      ctx.beginPath();
      ctx.moveTo(toPxX(0), 0);
      ctx.lineTo(toPxX(0), h);
      ctx.stroke();
    }
    if (ymin <= 0 && ymax >= 0) {
      ctx.beginPath();
      ctx.moveTo(0, toPxY(0));
      ctx.lineTo(w, toPxY(0));
      ctx.stroke();
    }

    let errMsg = '';
    const plot = (formula: string, stroke: string, dashed: boolean) => {
      const trimmed = formula.trim();
      if (!trimmed) return;
      ctx.save();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.5;
      if (dashed) ctx.setLineDash([7, 5]);
      ctx.beginPath();
      let started = false;
      const samples = 500;
      for (let i = 0; i <= samples; i += 1) {
        const x = xmin + (i / samples) * (xmax - xmin);
        try {
          const y = evaluateMath(trimmed, { x }, false);
          if (!Number.isFinite(y) || Math.abs(y) > 1e5) {
            started = false;
            continue;
          }
          const px = toPxX(x);
          const py = toPxY(y);
          if (!started) {
            ctx.moveTo(px, py);
            started = true;
          } else {
            ctx.lineTo(px, py);
          }
        } catch (e) {
          errMsg = e instanceof Error ? e.message : 'Invalid equation';
          break;
        }
      }
      ctx.stroke();
      ctx.restore();
    };

    plot(eq1, dark ? '#FFFFFF' : '#000000', false);
    plot(eq2, dark ? '#A3A3A3' : '#525252', true);
    setError(errMsg);
  }, [eq1, eq2, xMin, xMax, yMin, yMax]);

  const inputClass =
    'h-10 w-full border border-neutral-300 bg-white px-3 font-mono text-sm text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Graphing Calculator"
      description="Plot up to two equations in terms of x on an interactive coordinate grid."
      categoryId="calculators"
      maxWidthClass="max-w-5xl"
    >
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label>
          <span className="mb-1 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
            y₁ = (solid line)
          </span>
          <input type="text" value={eq1} onChange={(e) => setEq1(e.target.value)} placeholder="e.g. sin(x)" className={inputClass} />
        </label>
        <label>
          <span className="mb-1 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
            y₂ = (dashed line, optional)
          </span>
          <input type="text" value={eq2} onChange={(e) => setEq2(e.target.value)} placeholder="e.g. x^2 - 2" className={inputClass} />
        </label>
      </div>

      <div className="mb-4 grid grid-cols-4 gap-3">
        {[
          { label: 'x min', val: xMin, set: setXMin },
          { label: 'x max', val: xMax, set: setXMax },
          { label: 'y min', val: yMin, set: setYMin },
          { label: 'y max', val: yMax, set: setYMax },
        ].map((axis) => (
          <label key={axis.label}>
            <span className="mb-1 block text-xs text-neutral-500 dark:text-neutral-400">{axis.label}</span>
            <input type="number" value={axis.val} onChange={(e) => axis.set(e.target.value)} className={inputClass} />
          </label>
        ))}
      </div>

      {error && (
        <p className="mb-3 font-mono text-xs text-neutral-600 dark:text-neutral-400">Error: {error}</p>
      )}

      <div className="border border-black bg-white dark:border-white dark:bg-black">
        <canvas ref={canvasRef} width={960} height={460} className="block h-72 w-full sm:h-[420px]" />
      </div>

      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        <span className="text-neutral-500">Examples:</span>
        {['x^2', 'sin(x)*3', 'cos(x) + 0.5*x', 'sqrt(abs(x))', '1/x'].map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => setEq1(ex)}
            className="cursor-pointer font-mono text-black underline underline-offset-4 hover:opacity-70 dark:text-white"
          >
            {ex}
          </button>
        ))}
      </div>
    </ToolShell>
  );
}
