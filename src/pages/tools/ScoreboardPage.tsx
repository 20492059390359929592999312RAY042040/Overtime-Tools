import { useState } from 'react';
import ToolShell from '../../components/ToolShell';

export default function ScoreboardPage() {
  const [homeName, setHomeName] = useState('Home');
  const [awayName, setAwayName] = useState('Away');
  const [homeScore, setHomeScore] = useState(0);
  const [awayScore, setAwayScore] = useState(0);
  const [period, setPeriod] = useState(1);

  return (
    <ToolShell
      title="Scoreboard"
      description="Clean two-team score keeper with editable names, quick increments, and period tracking."
      categoryId="sports-and-recreation"
      maxWidthClass="max-w-5xl"
    >
      <div className="mb-6 flex items-center justify-between border-b border-neutral-200 pb-4 dark:border-neutral-800">
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">Period</span>
          <button
            type="button"
            onClick={() => setPeriod((p) => Math.max(1, p - 1))}
            className="h-8 w-8 cursor-pointer border border-neutral-300 font-mono text-sm hover:border-black dark:border-neutral-700 dark:hover:border-white"
          >
            −
          </button>
          <span className="w-6 text-center font-mono text-base font-medium tabular-nums">{period}</span>
          <button
            type="button"
            onClick={() => setPeriod((p) => p + 1)}
            className="h-8 w-8 cursor-pointer border border-neutral-300 font-mono text-sm hover:border-black dark:border-neutral-700 dark:hover:border-white"
          >
            +
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            setHomeScore(0);
            setAwayScore(0);
            setPeriod(1);
          }}
          className="cursor-pointer border border-neutral-300 px-4 py-1.5 text-xs font-medium text-black hover:border-black dark:border-neutral-700 dark:text-white dark:hover:border-white"
        >
          Reset scores
        </button>
      </div>

      <div className="grid grid-cols-1 border border-black sm:grid-cols-2 dark:border-white">
        {[
          { name: homeName, setName: setHomeName, score: homeScore, setScore: setHomeScore },
          { name: awayName, setName: setAwayName, score: awayScore, setScore: setAwayScore },
        ].map((team, idx) => (
          <div
            key={idx}
            className={`flex flex-col items-center p-8 ${
              idx === 0 ? 'border-b border-black sm:border-b-0 sm:border-r dark:border-white' : ''
            }`}
          >
            <input
              type="text"
              value={team.name}
              onChange={(e) => team.setName(e.target.value)}
              aria-label={`Team ${idx + 1} name`}
              className="w-full max-w-[220px] border-b border-transparent bg-transparent text-center font-display text-xl font-bold text-black focus:border-black focus:outline-none dark:text-white dark:focus:border-white"
            />
            <div className="my-6 font-mono text-7xl font-medium tabular-nums text-black sm:text-8xl dark:text-white">
              {team.score}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => team.setScore((s) => Math.max(0, s - 1))}
                className="cursor-pointer border border-neutral-300 px-3.5 py-2 font-mono text-sm hover:border-black dark:border-neutral-700 dark:hover:border-white"
              >
                −1
              </button>
              {[1, 2, 3].map((delta) => (
                <button
                  key={delta}
                  type="button"
                  onClick={() => team.setScore((s) => s + delta)}
                  className="cursor-pointer border border-black bg-black px-4 py-2 font-mono text-sm font-medium text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
                >
                  +{delta}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </ToolShell>
  );
}
