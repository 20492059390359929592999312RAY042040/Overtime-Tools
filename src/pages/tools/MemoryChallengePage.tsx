import { useEffect, useRef, useState } from 'react';
import ToolShell from '../../components/ToolShell';

const HIGH_SCORE_KEY = 'overtime-memory-best';

export default function MemoryChallengePage() {
  const [sequence, setSequence] = useState<number[]>([]);
  const [playerInput, setPlayerInput] = useState<number[]>([]);
  const [activeTile, setActiveTile] = useState<number | null>(null);
  const [status, setStatus] = useState<'idle' | 'showing' | 'input' | 'gameover'>('idle');
  const [best, setBest] = useState<number>(() => {
    try {
      return parseInt(localStorage.getItem(HIGH_SCORE_KEY) || '0', 10) || 0;
    } catch {
      return 0;
    }
  });

  const timeoutsRef = useRef<number[]>([]);

  function clearTimers() {
    timeoutsRef.current.forEach((id) => window.clearTimeout(id));
    timeoutsRef.current = [];
  }

  useEffect(() => () => clearTimers(), []);

  function playSequence(seq: number[]) {
    clearTimers();
    setStatus('showing');
    setPlayerInput([]);
    seq.forEach((tile, idx) => {
      const onId = window.setTimeout(() => setActiveTile(tile), 450 + idx * 580);
      const offId = window.setTimeout(() => setActiveTile(null), 450 + idx * 580 + 360);
      timeoutsRef.current.push(onId, offId);
    });
    const endId = window.setTimeout(() => setStatus('input'), 450 + seq.length * 580);
    timeoutsRef.current.push(endId);
  }

  function startGame() {
    const first = [Math.floor(Math.random() * 9)];
    setSequence(first);
    playSequence(first);
  }

  function handleTileClick(tile: number) {
    if (status !== 'input') return;
    setActiveTile(tile);
    window.setTimeout(() => setActiveTile(null), 140);

    const nextInput = [...playerInput, tile];
    const step = nextInput.length - 1;

    if (sequence[step] !== tile) {
      setStatus('gameover');
      const cleared = sequence.length - 1;
      if (cleared > best) {
        setBest(cleared);
        try {
          localStorage.setItem(HIGH_SCORE_KEY, String(cleared));
        } catch {
          // Ignore
        }
      }
      return;
    }

    setPlayerInput(nextInput);
    if (nextInput.length === sequence.length) {
      const nextSeq = [...sequence, Math.floor(Math.random() * 9)];
      setSequence(nextSeq);
      const id = window.setTimeout(() => playSequence(nextSeq), 400);
      timeoutsRef.current.push(id);
    }
  }

  const level = sequence.length;

  return (
    <ToolShell
      title="Memory Challenge"
      description="Watch the sequence flash across the grid and repeat it in the exact same order."
      categoryId="the-lab"
      maxWidthClass="max-w-xl"
    >
      <div className="mb-6 flex items-baseline justify-between border-b border-black pb-3 dark:border-white">
        <span className="font-mono text-sm tabular-nums text-black dark:text-white">
          Level {level}
        </span>
        <span className="font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
          Best: {best}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: 9 }).map((_, idx) => {
          const isLit = activeTile === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => handleTileClick(idx)}
              disabled={status !== 'input'}
              aria-label={`Tile ${idx + 1}`}
              className={`aspect-square w-full border border-neutral-300 transition-colors duration-100 dark:border-neutral-700 ${
                status === 'input' ? 'cursor-pointer hover:border-black dark:hover:border-white' : 'cursor-default'
              } ${
                isLit
                  ? 'border-black bg-black dark:border-white dark:bg-white'
                  : 'bg-neutral-50 dark:bg-neutral-950'
              }`}
            />
          );
        })}
      </div>

      <div className="mt-8 text-center">
        <p className="mb-4 text-sm text-neutral-600 dark:text-neutral-400">
          {status === 'idle' && 'Press start to begin Round 1.'}
          {status === 'showing' && 'Watch carefully...'}
          {status === 'input' && `Repeat the sequence (${playerInput.length}/${sequence.length}).`}
          {status === 'gameover' && `Game over at Level ${level}.`}
        </p>

        {(status === 'idle' || status === 'gameover') && (
          <button
            type="button"
            onClick={startGame}
            className="min-w-[140px] cursor-pointer border border-black bg-black px-8 py-3 text-sm font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
          >
            {status === 'gameover' ? 'Play again' : 'Start'}
          </button>
        )}
      </div>
    </ToolShell>
  );
}
