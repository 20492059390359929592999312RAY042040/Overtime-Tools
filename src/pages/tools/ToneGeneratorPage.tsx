import { useEffect, useRef, useState } from 'react';
import ToolShell from '../../components/ToolShell';

const waveforms: OscillatorType[] = ['sine', 'square', 'triangle', 'sawtooth'];

const notePresets = [
  { label: 'C4 (261.6 Hz)', freq: 261.63 },
  { label: 'A4 (440 Hz)', freq: 440 },
  { label: 'C5 (523.3 Hz)', freq: 523.25 },
  { label: '1 kHz', freq: 1000 },
];

export default function ToneGeneratorPage() {
  const [freq, setFreq] = useState(440);
  const [volume, setVolume] = useState(0.25);
  const [waveform, setWaveform] = useState<OscillatorType>('sine');
  const [playing, setPlaying] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  function stopTone() {
    if (oscRef.current) {
      try {
        oscRef.current.stop();
        oscRef.current.disconnect();
      } catch {
        // Ignore
      }
      oscRef.current = null;
    }
    setPlaying(false);
  }

  function startTone() {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!ctxRef.current) ctxRef.current = new AudioCtx();
    const ctx = ctxRef.current;
    if (ctx.state === 'suspended') void ctx.resume();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = waveform;
    osc.frequency.value = freq;
    gain.gain.value = volume;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();

    oscRef.current = osc;
    gainRef.current = gain;
    setPlaying(true);
  }

  useEffect(() => {
    if (oscRef.current) {
      oscRef.current.frequency.value = freq;
    }
  }, [freq]);

  useEffect(() => {
    if (oscRef.current) {
      oscRef.current.type = waveform;
    }
  }, [waveform]);

  useEffect(() => {
    if (gainRef.current) {
      gainRef.current.gain.value = volume;
    }
  }, [volume]);

  useEffect(() => {
    return () => stopTone();
  }, []);

  return (
    <ToolShell
      title="Tone Generator"
      description="Generate clean test frequencies from 50 Hz to 4,000 Hz using Web Audio."
      categoryId="audio-and-music"
      maxWidthClass="max-w-3xl"
    >
      <div className="border-b border-neutral-200 pb-10 text-center dark:border-neutral-800">
        <div className="font-mono text-6xl font-medium tabular-nums text-black sm:text-7xl dark:text-white">
          {Math.round(freq)}
        </div>
        <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">Hertz (Hz)</p>

        <button
          type="button"
          onClick={() => (playing ? stopTone() : startTone())}
          className="mt-8 min-w-[140px] cursor-pointer border border-black bg-black px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
        >
          {playing ? 'Stop tone' : 'Play tone'}
        </button>
      </div>

      <div className="mt-8 space-y-6">
        <div>
          <div className="mb-2 flex items-center justify-between text-xs text-neutral-600 dark:text-neutral-400">
            <span>Frequency</span>
            <input
              type="number"
              min={20}
              max={20000}
              step="1"
              value={freq}
              onChange={(e) => setFreq(Math.max(20, Math.min(20000, parseFloat(e.target.value) || 440)))}
              className="h-8 w-24 border border-neutral-300 bg-white px-2 text-right font-mono text-xs tabular-nums text-black dark:border-neutral-700 dark:bg-black dark:text-white"
            />
          </div>
          <input
            type="range"
            min={50}
            max={4000}
            value={Math.min(4000, Math.max(50, freq))}
            onChange={(e) => setFreq(parseFloat(e.target.value))}
            className="w-full accent-black dark:accent-white"
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between text-xs text-neutral-600 dark:text-neutral-400">
            <span>Volume</span>
            <span className="font-mono tabular-nums">{Math.round(volume * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={0.8}
            step={0.01}
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="w-full accent-black dark:accent-white"
          />
        </div>

        <div>
          <span className="mb-2 block text-xs text-neutral-600 dark:text-neutral-400">Waveform</span>
          <div className="grid grid-cols-4 gap-2">
            {waveforms.map((wf) => (
              <button
                key={wf}
                type="button"
                onClick={() => setWaveform(wf)}
                className={`cursor-pointer border py-2 text-xs font-medium capitalize transition-colors ${
                  waveform === wf
                    ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
                    : 'border-neutral-300 bg-white text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white'
                }`}
              >
                {wf}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {notePresets.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setFreq(preset.freq)}
              className="cursor-pointer border border-neutral-300 bg-white px-3 py-1.5 font-mono text-xs text-black transition-colors hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </ToolShell>
  );
}
