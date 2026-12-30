import { useEffect, useRef, useState } from 'react';
import ToolShell from '../../components/ToolShell';

const tracks = ['Kick', 'Snare', 'Hi-Hat', 'Clap'];
const STEPS = 8;

const initialGrid = [
  [true, false, false, false, true, false, false, false],
  [false, false, true, false, false, false, true, false],
  [true, true, true, true, true, true, true, true],
  [false, false, false, false, true, false, false, false],
];

function triggerDrum(ctx: AudioContext, row: number) {
  const now = ctx.currentTime;
  if (row === 0) {
    // Kick
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.14);
    gain.gain.setValueAtTime(0.6, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  } else {
    // Noise-based snare / hat / clap
    const len = row === 2 ? ctx.sampleRate * 0.05 : ctx.sampleRate * 0.14;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = row === 2 ? 'highpass' : 'bandpass';
    filter.frequency.value = row === 2 ? 7000 : row === 1 ? 1800 : 1200;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(row === 2 ? 0.15 : 0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (row === 2 ? 0.05 : 0.14));
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }
}

export default function DrumMachinePage() {
  const [grid, setGrid] = useState<boolean[][]>(initialGrid);
  const [bpm, setBpm] = useState(110);
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(-1);

  const ctxRef = useRef<AudioContext | null>(null);
  const gridRef = useRef(grid);
  gridRef.current = grid;

  useEffect(() => {
    if (!playing) {
      setStep(-1);
      return;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!ctxRef.current) ctxRef.current = new AudioCtx();
    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') void ctx.resume();

    let cur = 0;
    const run = () => {
      const idx = cur % STEPS;
      setStep(idx);
      gridRef.current.forEach((row, rIdx) => {
        if (row[idx]) triggerDrum(ctx, rIdx);
      });
      cur += 1;
    };
    run();
    const id = window.setInterval(run, (60 / bpm / 2) * 1000);
    return () => window.clearInterval(id);
  }, [playing, bpm]);

  function toggleCell(r: number, c: number) {
    setGrid((prev) => prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? !v : v)) : row)));
  }

  return (
    <ToolShell
      title="Drum Machine"
      description="8-step browser percussion sequencer powered by Web Audio synthesis."
      categoryId="audio-and-music"
      maxWidthClass="max-w-4xl"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-black pb-5 dark:border-white">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            className="min-w-[110px] cursor-pointer border border-black bg-black px-6 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
          >
            {playing ? 'Stop' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => setGrid(tracks.map(() => Array(STEPS).fill(false)))}
            className="cursor-pointer border border-neutral-300 px-4 py-2.5 text-xs font-medium text-black hover:border-black dark:border-neutral-700 dark:text-white dark:hover:border-white"
          >
            Clear pattern
          </button>
        </div>

        <label className="flex items-center gap-3 text-xs text-neutral-600 dark:text-neutral-400">
          <span className="font-mono tabular-nums">{bpm} BPM</span>
          <input
            type="range"
            min={60}
            max={180}
            value={bpm}
            onChange={(e) => setBpm(parseInt(e.target.value, 10))}
            className="w-36 accent-black dark:accent-white"
          />
        </label>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[520px] space-y-2.5">
          {tracks.map((name, r) => (
            <div key={name} className="grid grid-cols-10 items-center gap-2">
              <span className="col-span-2 font-display text-sm font-bold text-black dark:text-white">
                {name}
              </span>
              {Array.from({ length: STEPS }).map((_, c) => {
                const active = grid[r][c];
                const current = step === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleCell(r, c)}
                    aria-label={`${name} step ${c + 1}`}
                    className={`h-12 cursor-pointer border transition-colors duration-75 ${
                      active
                        ? 'border-black bg-black dark:border-white dark:bg-white'
                        : 'border-neutral-300 bg-white hover:border-black dark:border-neutral-700 dark:bg-black dark:hover:border-white'
                    } ${current ? 'ring-2 ring-black ring-offset-1 dark:ring-white dark:ring-offset-black' : ''}`}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </ToolShell>
  );
}
