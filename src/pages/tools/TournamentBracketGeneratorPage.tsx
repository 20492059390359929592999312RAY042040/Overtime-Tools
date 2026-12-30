import { useState } from 'react';
import ToolShell from '../../components/ToolShell';

interface Match {
  a: string;
  b: string;
  winner: string | null;
}

function nextPowerOfTwo(n: number): number {
  let p = 2;
  while (p < n) p *= 2;
  return p;
}

function buildRounds(names: string[]): Match[][] {
  const size = nextPowerOfTwo(Math.max(2, names.length));
  const padded = [...names];
  while (padded.length < size) padded.push('BYE');

  const round1: Match[] = [];
  for (let i = 0; i < padded.length; i += 2) {
    const a = padded[i];
    const b = padded[i + 1];
    round1.push({ a, b, winner: b === 'BYE' ? a : a === 'BYE' ? b : null });
  }

  const rounds: Match[][] = [round1];
  let count = round1.length / 2;
  while (count >= 1) {
    rounds.push(Array.from({ length: count }, () => ({ a: 'TBD', b: 'TBD', winner: null })));
    count /= 2;
  }

  // Propagate initial BYE winners
  for (let m = 0; m < round1.length; m += 1) {
    if (round1[m].winner && rounds[1]) {
      const target = rounds[1][Math.floor(m / 2)];
      if (m % 2 === 0) target.a = round1[m].winner!;
      else target.b = round1[m].winner!;
    }
  }
  return rounds;
}

export default function TournamentBracketGeneratorPage() {
  const [input, setInput] = useState('Seed 1\nSeed 2\nSeed 3\nSeed 4\nSeed 5\nSeed 6\nSeed 7\nSeed 8');
  const [rounds, setRounds] = useState<Match[][]>(() =>
    buildRounds(['Seed 1', 'Seed 2', 'Seed 3', 'Seed 4', 'Seed 5', 'Seed 6', 'Seed 7', 'Seed 8'])
  );

  function generate() {
    const list = input
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (list.length < 2) return;
    setRounds(buildRounds(list));
  }

  function advance(rIdx: number, mIdx: number, chosen: string) {
    if (!chosen || chosen === 'TBD' || chosen === 'BYE') return;
    setRounds((prev) => {
      const next = prev.map((r) => r.map((m) => ({ ...m })));
      next[rIdx][mIdx].winner = chosen;
      if (next[rIdx + 1]) {
        const nextMatch = next[rIdx + 1][Math.floor(mIdx / 2)];
        if (mIdx % 2 === 0) nextMatch.a = chosen;
        else nextMatch.b = chosen;
        nextMatch.winner = null;
      }
      return next;
    });
  }

  const finalWinner = rounds[rounds.length - 1]?.[0]?.winner;

  return (
    <ToolShell
      title="Tournament Bracket Generator"
      description="Create single-elimination brackets and click winners to advance them to the final."
      categoryId="sports-and-recreation"
      maxWidthClass="max-w-6xl"
    >
      <div className="mb-8 flex flex-col gap-4 border-b border-black pb-6 sm:flex-row sm:items-end dark:border-white">
        <label className="flex-1">
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
            Teams or players (one per line)
          </span>
          <textarea
            rows={4}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full border border-neutral-300 bg-white p-3 text-sm text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white"
          />
        </label>
        <button
          type="button"
          onClick={generate}
          className="h-12 cursor-pointer border border-black bg-black px-6 text-xs font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
        >
          Build bracket
        </button>
      </div>

      {finalWinner && (
        <div className="mb-6 border border-black bg-neutral-50 px-5 py-3 text-sm dark:border-white dark:bg-neutral-950">
          Champion: <strong className="font-display text-base">{finalWinner}</strong>
        </div>
      )}

      <div className="overflow-x-auto pb-4">
        <div className="flex min-w-max gap-6">
          {rounds.map((round, rIdx) => (
            <div key={rIdx} className="flex w-48 flex-col justify-around gap-4">
              <p className="border-b border-neutral-200 pb-1 font-mono text-xs text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
                {rIdx === rounds.length - 1 ? 'Final' : `Round ${rIdx + 1}`}
              </p>
              {round.map((match, mIdx) => (
                <div key={mIdx} className="border border-neutral-300 dark:border-neutral-700">
                  {[match.a, match.b].map((side, sIdx) => {
                    const isWinner = match.winner === side && side !== 'TBD' && side !== 'BYE';
                    return (
                      <button
                        key={sIdx}
                        type="button"
                        onClick={() => advance(rIdx, mIdx, side)}
                        className={`block w-full cursor-pointer truncate px-3 py-2 text-left text-xs transition-colors ${
                          sIdx === 0 ? 'border-b border-neutral-200 dark:border-neutral-800' : ''
                        } ${
                          isWinner
                            ? 'bg-black font-bold text-white dark:bg-white dark:text-black'
                            : 'bg-white text-black hover:bg-neutral-100 dark:bg-black dark:text-white dark:hover:bg-neutral-900'
                        }`}
                      >
                        {side}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </ToolShell>
  );
}
