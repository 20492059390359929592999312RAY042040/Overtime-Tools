import { useEffect, useRef, useState } from 'react';
import ToolShell from '../../components/ToolShell';

type NoiseColor = 'white' | 'pink' | 'brown';

export default function WhiteNoiseGeneratorPage() {
  const [color, setColor] = useState<NoiseColor>('pink');
  const [volume, setVolume] = useState(0.25);
  const [playing, setPlaying] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  function stop() {
    if (sourceRef.current) {
      try {
        sourceRef.current.stop();
        sourceRef.current.disconnect();
      } catch {
        // Ignore
      }
      sourceRef.current = null;
    }
    setPlaying(false);
  }

  function start(selectedColor = color) {
    stop();
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!ctxRef.current) ctxRef.current = new AudioCtx();
    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') void ctx.resume();

    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const out = buffer.getChannelData(0);

    if (selectedColor === 'white') {
      for (let i = 0; i < bufferSize; i += 1) out[i] = Math.random() * 2 - 1;
    } else if (selectedColor === 'pink') {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i += 1) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.969 * b2 + w * 0.153852;
        b3 = 0.8665 * b3 + w * 0.3104856;
        b4 = 0.55 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.016898;
        out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
        b6 = w * 0.115926;
      }
    } else {
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i += 1) {
        const w = Math.random() * 2 - 1;
        out[i] = (lastOut + 0.02 * w) / 1.02;
        lastOut = out[i];
        out[i] *= 3.5;
      }
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    src.connect(gain);
    gain.connect(ctx.destination);
    src.start();
    sourceRef.current = src;
    gainRef.current = gain;
    setPlaying(true);
  }

  useEffect(() => {
    if (gainRef.current) gainRef.current.gain.value = volume;
  }, [volume]);

  useEffect(() => () => stop(), []);

  return (
    <ToolShell
      title="White Noise Generator"
      description="Generate steady ambient white, pink, or brown noise locally for focus or sound masking."
      categoryId="audio-and-music"
      maxWidthClass="max-w-3xl"
    >
      <div className="mb-8 grid grid-cols-3 gap-3">
        {([
          { id: 'white', label: 'White noise', desc: 'Bright, even spectrum' },
          { id: 'pink', label: 'Pink noise', desc: 'Soft, rainfall balance' },
          { id: 'brown', label: 'Brown noise', desc: 'Deep, warm rumble' },
        ] as const).map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => {
              setColor(opt.id);
              if (playing) start(opt.id);
            }}
            className={`cursor-pointer border p-4 text-left transition-colors ${
              color === opt.id
                ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
                : 'border-neutral-300 bg-white text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white'
            }`}
          >
            <p className="font-display text-sm font-bold">{opt.label}</p>
            <p className="mt-1 text-xs opacity-70">{opt.desc}</p>
          </button>
        ))}
      </div>

      <div className="border-t border-black pt-8 text-center dark:border-white">
        <button
          type="button"
          onClick={() => (playing ? stop() : start())}
          className="min-w-[160px] cursor-pointer border border-black bg-black px-8 py-3 text-sm font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
        >
          {playing ? 'Stop noise' : 'Play noise'}
        </button>

        <div className="mx-auto mt-8 max-w-md">
          <div className="mb-1.5 flex justify-between text-xs text-neutral-600 dark:text-neutral-400">
            <span>Volume</span>
            <span className="font-mono tabular-nums">{Math.round(volume * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={0.7}
            step={0.01}
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-full accent-black dark:accent-white"
          />
        </div>
      </div>
    </ToolShell>
  );
}
