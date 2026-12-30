import { useState } from 'react';
import CopyButton from '../../components/CopyButton';
import ToolShell from '../../components/ToolShell';

export default function RandomTeamGeneratorPage() {
  const [input, setInput] = useState('Alex\nJordan\nTaylor\nMorgan\nCasey\nRiley\nAvery\nQuinn');
  const [teamCount, setTeamCount] = useState(2);
  const [teams, setTeams] = useState<string[][]>([]);

  function splitTeams() {
    const names = input
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (names.length === 0) return;
    const shuffled = [...names];
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const k = Math.max(2, Math.min(shuffled.length, teamCount));
    const buckets: string[][] = Array.from({ length: k }, () => []);
    shuffled.forEach((name, idx) => {
      buckets[idx % k].push(name);
    });
    setTeams(buckets);
  }

  const copyText = teams
    .map((t, i) => `Team ${i + 1}:\n${t.map((p) => `- ${p}`).join('\n')}`)
    .join('\n\n');

  return (
    <ToolShell
      title="Random Team Generator"
      description="Shuffle any list of participants evenly into balanced random teams."
      categoryId="generators-and-randomizers"
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="space-y-4 md:col-span-5">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Participants (one per line)
            </span>
            <textarea
              rows={9}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full border border-neutral-300 bg-white p-3.5 text-sm text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white"
            />
          </label>
          <div className="flex items-end gap-3">
            <label className="w-28">
              <span className="mb-1 block text-xs text-neutral-600 dark:text-neutral-400">Teams</span>
              <input
                type="number"
                min={2}
                max={20}
                value={teamCount}
                onChange={(e) => setTeamCount(Math.max(2, parseInt(e.target.value, 10) || 2))}
                className="h-11 w-full border border-neutral-300 bg-white px-3 font-mono text-sm tabular-nums text-black dark:border-neutral-700 dark:bg-black dark:text-white"
              />
            </label>
            <button
              type="button"
              onClick={splitTeams}
              className="h-11 flex-1 cursor-pointer border border-black bg-black text-xs font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
            >
              Generate teams
            </button>
          </div>
        </div>

        <div className="md:col-span-7">
          {teams.length === 0 ? (
            <div className="border border-neutral-200 bg-neutral-50 p-10 text-center text-sm text-neutral-500 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400">
              Click &ldquo;Generate teams&rdquo; to shuffle participants.
            </div>
          ) : (
            <div>
              <div className="mb-3 flex justify-end">
                <CopyButton text={copyText} label="Copy teams" />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {teams.map((members, i) => (
                  <div key={i} className="border border-black p-4 dark:border-white">
                    <h3 className="mb-2 border-b border-neutral-200 pb-2 font-display text-sm font-bold dark:border-neutral-800">
                      Team {i + 1} ({members.length})
                    </h3>
                    <ul className="space-y-1 text-sm text-neutral-800 dark:text-neutral-200">
                      {members.map((m, idx) => (
                        <li key={`${m}-${idx}`}>{m}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </ToolShell>
  );
}
