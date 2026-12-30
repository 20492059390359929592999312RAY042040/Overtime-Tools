import { useEffect, useRef, useState } from 'react';
import ToolShell from '../../components/ToolShell';

export default function SoundVisualizerPage() {
  const [mode, setMode] = useState<'waveform' | 'bars'>('bars');
  const [source, setSource] = useState<'none' | 'mic' | 'tone'>('none');
  const [error, setError] = useState('');

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);

  function stopAll() {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (oscRef.current) {
      try {
        oscRef.current.stop();
        oscRef.current.disconnect();
      } catch {
        // Ignore
      }
      oscRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setSource('none');
  }

  function startDrawLoop() {
    const canvas = canvasRef.current;
    const analyser = analyserRef.current;
    if (!canvas || !analyser) return;
    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return;

    const bufferLen = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLen);

    const draw = () => {
      const dark = document.documentElement.classList.contains('dark');
      const w = canvas.width;
      const h = canvas.height;
      ctx2d.fillStyle = dark ? '#000000' : '#FFFFFF';
      ctx2d.fillRect(0, 0, w, h);

      ctx2d.fillStyle = dark ? '#FFFFFF' : '#000000';
      ctx2d.strokeStyle = dark ? '#FFFFFF' : '#000000';

      if (mode === 'bars') {
        analyser.getByteFrequencyData(dataArray);
        const bars = 48;
        const step = Math.max(1, Math.floor(bufferLen / bars));
        const barW = w / bars;
        for (let i = 0; i < bars; i += 1) {
          const v = dataArray[i * step] / 255;
          const barH = Math.max(2, v * (h - 24));
          ctx2d.fillRect(i * barW + 2, h - barH, barW - 4, barH);
        }
      } else {
        analyser.getByteTimeDomainData(dataArray);
        ctx2d.lineWidth = 2;
        ctx2d.beginPath();
        const sliceW = w / bufferLen;
        let x = 0;
        for (let i = 0; i < bufferLen; i += 1) {
          const y = (dataArray[i] / 128.0) * (h / 2);
          if (i === 0) ctx2d.moveTo(x, y);
          else ctx2d.lineTo(x, y);
          x += sliceW;
        }
        ctx2d.lineTo(w, h / 2);
        ctx2d.stroke();
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(draw);
  }

  useEffect(() => {
    if (source !== 'none') startDrawLoop();
  }, [mode, source]);

  useEffect(() => () => stopAll(), []);

  async function startMic() {
    stopAll();
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!ctxRef.current) ctxRef.current = new AudioCtx();
      const audioCtx = ctxRef.current;
      if (audioCtx.state === 'suspended') await audioCtx.resume();
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      const src = audioCtx.createMediaStreamSource(stream);
      src.connect(analyser);
      analyserRef.current = analyser;
      setSource('mic');
    } catch {
      setError('Microphone permission denied or unavailable. Try the built-in test tone instead.');
    }
  }

  function startDemoTone() {
    stopAll();
    setError('');
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!ctxRef.current) ctxRef.current = new AudioCtx();
    const audioCtx = ctxRef.current;
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    const analyser = audioCtx.createAnalyser();
    analyser.fftSize = 256;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = 196;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(analyser);
    analyser.connect(audioCtx.destination);
    osc.start();
    oscRef.current = osc;
    analyserRef.current = analyser;
    setSource('tone');
  }

  return (
    <ToolShell
      title="Sound Visualizer"
      description="Live monochrome frequency bars and waveform monitor driven by microphone or test tone."
      categoryId="the-lab"
      maxWidthClass="max-w-4xl"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={startMic}
            className="cursor-pointer border border-black bg-black px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
          >
            {source === 'mic' ? 'Restart mic' : 'Use microphone'}
          </button>
          <button
            type="button"
            onClick={startDemoTone}
            className="cursor-pointer border border-neutral-300 bg-white px-4 py-2 text-xs font-medium text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white"
          >
            Use test tone
          </button>
          {source !== 'none' && (
            <button
              type="button"
              onClick={stopAll}
              className="cursor-pointer border border-neutral-300 bg-white px-4 py-2 text-xs font-medium text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white"
            >
              Stop
            </button>
          )}
        </div>

        <div className="inline-flex border border-neutral-300 dark:border-neutral-700">
          <button
            type="button"
            onClick={() => setMode('bars')}
            className={`cursor-pointer px-3 py-1.5 text-xs font-medium ${
              mode === 'bars'
                ? 'bg-black text-white dark:bg-white dark:text-black'
                : 'bg-white text-black dark:bg-black dark:text-white'
            }`}
          >
            Bars
          </button>
          <button
            type="button"
            onClick={() => setMode('waveform')}
            className={`cursor-pointer border-l border-neutral-300 px-3 py-1.5 text-xs font-medium dark:border-neutral-700 ${
              mode === 'waveform'
                ? 'bg-black text-white dark:bg-white dark:text-black'
                : 'bg-white text-black dark:bg-black dark:text-white'
            }`}
          >
            Waveform
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 border border-black bg-neutral-100 px-4 py-3 text-xs text-black dark:border-white dark:bg-neutral-900 dark:text-white">
          {error}
        </div>
      )}

      <div className="border border-black bg-white dark:border-white dark:bg-black">
        <canvas ref={canvasRef} width={860} height={320} className="block h-64 w-full sm:h-80" />
      </div>
      {source === 'none' && (
        <p className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">
          Select microphone input or test tone to start visualizing live audio.
        </p>
      )}
    </ToolShell>
  );
}
