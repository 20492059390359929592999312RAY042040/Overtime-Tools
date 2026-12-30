import { useEffect, useRef, useState } from 'react';
import ToolShell from '../../components/ToolShell';

export default function MetronomePage() {
  const [bpm, setBpm] = useState(120);
  const [beatsPerMeasure, setBeatsPerMeasure] = useState(4);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentBeat, setCurrentBeat] = useState(-1);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const beatRef = useRef(0);

  function playClick(accent: boolean) {
    try {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = accent ? 1050 : 720;
      gain.gain.setValueAtTime(accent ? 0.35 : 0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.07);
    } catch {
      // Ignore if audio is blocked
    }
  }

  useEffect(() => {
    if (!isPlaying) {
      setCurrentBeat(-1);
      beatRef.current = 0;
      return;
    }

    const trigger = () => {
      const idx = beatRef.current % beatsPerMeasure;
      setCurrentBeat(idx);
      playClick(idx === 0);
      beatRef.current += 1;
    };

    trigger();
    const intervalMs = (60 / Math.max(30, Math.min(240, bpm))) * 1000;
    const id = window.setInterval(trigger, intervalMs);
    return () => window.clearInterval(id);
  }, [isPlaying, bpm, beatsPerMeasure]);

  return (
    <ToolShell
      title="Metronome"
      description="Steady adjustable tempo click track with downbeat accents and visual pulse."
      categoryId="audio-and-music"
      maxWidthClass="max-w-3xl"
    >
      <div className="border-b border-neutral-200 pb-10 text-center dark:border-neutral-800">
        <div className="font-mono text-6xl font-medium tabular-nums text-black sm:text-7xl dark:text-white">
          {bpm}
        </div>
        <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">BPM</p>

        {/* Visual Beat Squares */}
        <div className="mt-8 flex items-center justify-center gap-3">
          {Array.from({ length: beatsPerMeasure }).map((_, idx) => {
            const active = currentBeat === idx;
            return (
              <div
                key={idx}
                className={`flex h-12 w-12 items-center justify-center border font-mono text-sm transition-colors duration-75 ${
                  active
                    ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
                    : 'border-neutral-300 bg-white text-neutral-400 dark:border-neutral-700 dark:bg-black dark:text-neutral-600'
                }`}
              >
                {idx + 1}
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            className="min-w-[140px] cursor-pointer border border-black bg-black px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
          >
            {isPlaying ? 'Stop' : 'Start'}
          </button>
        </div>
      </div>

      <div className="mt-8 space-y-6">
        <div>
          <div className="mb-2 flex items-center justify-between text-xs text-neutral-600 dark:text-neutral-400">
            <span>Tempo (30–240 BPM)</span>
            <div className="flex gap-1.5">
              {[-5, -1, 1, 5].map((delta) => (
                <button
                  key={delta}
                  type="button"
                  onClick={() => setBpm((prev) => Math.max(30, Math.min(240, prev + delta)))}
                  className="cursor-pointer border border-neutral-300 px-2 py-1 font-mono text-xs text-black hover:border-black dark:border-neutral-700 dark:text-white dark:hover:border-white"
                >
                  {delta > 0 ? `+${delta}` : delta}
                </button>
              ))}
            </div>
          </div>
          <input
            type="range"
            min={30}
            max={240}
            value={bpm}
            onChange={(e) => setBpm(parseInt(e.target.value, 10))}
            className="w-full accent-black dark:accent-white"
          />
        </div>

        <div>
          <span className="mb-2 block text-xs text-neutral-600 dark:text-neutral-400">
            Beats per measure
          </span>
          <div className="flex flex-wrap gap-2">
            {[2, 3, 4, 5, 6].map((beats) => (
              <button
                key={beats}
                type="button"
                onClick={() => setBeatsPerMeasure(beats)}
                className={`cursor-pointer border px-4 py-2 font-mono text-xs font-medium transition-colors ${
                  beatsPerMeasure === beats
                    ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
                    : 'border-neutral-300 bg-white text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white'
                }`}
              >
                {beats}/4
              </button>
            ))}
          </div>
        </div>
      </div>
    </ToolShell>
  );
}
