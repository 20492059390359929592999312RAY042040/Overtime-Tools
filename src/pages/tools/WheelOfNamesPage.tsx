import { useEffect, useRef, useState } from 'react';
import ToolShell from '../../components/ToolShell';

export default function WheelOfNamesPage() {
  const [input, setInput] = useState('Alex\nJordan\nTaylor\nMorgan\nCasey\nRiley');
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const items = input
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const size = canvas.width;
    const cx = size / 2;
    const cy = size / 2;
    const r = size / 2 - 6;

    const dark = document.documentElement.classList.contains('dark');
    ctx.clearRect(0, 0, size, size);

    if (items.length === 0) return;

    const arc = (2 * Math.PI) / items.length;
    items.forEach((label, i) => {
      const start = rotation + i * arc;
      const end = start + arc;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, end);
      ctx.closePath();

      const alt = i % 2 === 0;
      if (dark) ctx.fillStyle = alt ? '#FFFFFF' : '#262626';
      else ctx.fillStyle = alt ? '#000000' : '#E5E5E5';
      ctx.fill();
      ctx.strokeStyle = dark ? '#000000' : '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + arc / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = dark ? (alt ? '#000000' : '#FFFFFF') : alt ? '#FFFFFF' : '#000000';
      ctx.font = 'bold 14px "Manrope", sans-serif';
      ctx.fillText(label.slice(0, 16), r - 14, 5);
      ctx.restore();
    });
  }, [items, rotation]);

  function spin() {
    if (spinning || items.length === 0) return;
    setSpinning(true);
    setWinner(null);
    const startRot = rotation;
    const extra = Math.PI * 2 * (5 + Math.random() * 4);
    const duration = 3000;
    const t0 = performance.now();

    const frame = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const cur = startRot + extra * eased;
      setRotation(cur);
      if (p < 1) {
        requestAnimationFrame(frame);
      } else {
        // Pointer sits at right edge (angle 0)
        const normalized = ((2 * Math.PI - (cur % (2 * Math.PI))) + 2 * Math.PI) % (2 * Math.PI);
        const arc = (2 * Math.PI) / items.length;
        const winIdx = Math.floor(normalized / arc) % items.length;
        setWinner(items[winIdx]);
        setSpinning(false);
      }
    };
    requestAnimationFrame(frame);
  }

  return (
    <ToolShell
      title="Wheel of Names"
      description="Spin a crisp monochrome wheel to pick names, topics, or prompts fairly."
      categoryId="generators-and-randomizers"
      maxWidthClass="max-w-5xl"
    >
      <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-12">
        <div className="md:col-span-5">
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
            Entries (one per line)
          </span>
          <textarea
            rows={10}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full border border-neutral-300 bg-white p-3.5 text-sm text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white"
          />
          <button
            type="button"
            onClick={spin}
            disabled={spinning || items.length === 0}
            className="mt-4 w-full cursor-pointer border border-black bg-black py-3 text-sm font-semibold text-white hover:bg-neutral-800 disabled:opacity-40 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
          >
            {spinning ? 'Spinning...' : 'Spin wheel'}
          </button>
          {winner && (
            <div className="mt-4 border border-black bg-neutral-50 p-4 text-center dark:border-white dark:bg-neutral-950">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Winner</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-black dark:text-white">{winner}</p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-center md:col-span-7">
          <div className="relative flex items-center">
            <canvas ref={canvasRef} width={380} height={380} className="max-w-full" />
            <div
              aria-hidden="true"
              className="ml-1 h-0 w-0 border-b-[10px] border-r-[18px] border-t-[10px] border-b-transparent border-r-black border-t-transparent dark:border-r-white"
            />
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
