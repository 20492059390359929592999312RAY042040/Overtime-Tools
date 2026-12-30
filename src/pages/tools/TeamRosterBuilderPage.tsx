import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import CopyButton from '../../components/CopyButton';
import ToolShell from '../../components/ToolShell';

interface Player {
  id: number;
  number: string;
  name: string;
  position: string;
}

export default function TeamRosterBuilderPage() {
  const [teamName, setTeamName] = useState('Metrivox FC');
  const [players, setPlayers] = useState<Player[]>([
    { id: 1, number: '1', name: 'Jordan Hayes', position: 'Goalkeeper' },
    { id: 2, number: '7', name: 'Alex Carter', position: 'Midfielder' },
    { id: 3, number: '10', name: 'Sam Rivera', position: 'Forward' },
  ]);

  const exportText = [
    teamName || 'Team Roster',
    ...players.map((p) => `#${p.number || '—'} ${p.name || 'Unnamed'}${p.position ? ` · ${p.position}` : ''}`),
  ].join('\n');

  const inputClass =
    'h-10 w-full border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Team Roster Builder"
      description="Organize players, jersey numbers, and positions into a clean printable roster."
      categoryId="sports-and-recreation"
      maxWidthClass="max-w-4xl"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-black pb-5 dark:border-white">
        <label className="w-full max-w-sm">
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Team name</span>
          <input type="text" value={teamName} onChange={(e) => setTeamName(e.target.value)} className={inputClass} />
        </label>
        <div className="flex gap-2">
          <CopyButton text={exportText} label="Copy roster" />
          <button
            type="button"
            onClick={() => window.print()}
            className="cursor-pointer border border-neutral-300 px-4 py-1.5 text-xs font-medium text-black hover:border-black dark:border-neutral-700 dark:text-white dark:hover:border-white"
          >
            Print
          </button>
        </div>
      </div>

      <div className="space-y-2.5">
        {players.map((p) => (
          <div key={p.id} className="grid grid-cols-12 items-center gap-2">
            <input
              type="text"
              placeholder="#"
              value={p.number}
              onChange={(e) => setPlayers((prev) => prev.map((x) => (x.id === p.id ? { ...x, number: e.target.value } : x)))}
              className={`${inputClass} col-span-2 font-mono tabular-nums`}
            />
            <input
              type="text"
              placeholder="Player name"
              value={p.name}
              onChange={(e) => setPlayers((prev) => prev.map((x) => (x.id === p.id ? { ...x, name: e.target.value } : x)))}
              className={`${inputClass} col-span-5`}
            />
            <input
              type="text"
              placeholder="Position"
              value={p.position}
              onChange={(e) => setPlayers((prev) => prev.map((x) => (x.id === p.id ? { ...x, position: e.target.value } : x)))}
              className={`${inputClass} col-span-4`}
            />
            <button
              type="button"
              onClick={() => setPlayers((prev) => prev.filter((x) => x.id !== p.id))}
              aria-label="Remove player"
              className="col-span-1 flex h-10 cursor-pointer items-center justify-center border border-neutral-300 text-neutral-500 hover:border-black hover:text-black dark:border-neutral-700 dark:hover:border-white dark:hover:text-white"
            >
              <Trash2 className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setPlayers((prev) => [...prev, { id: Date.now(), number: '', name: '', position: '' }])}
        className="mt-5 cursor-pointer border border-black bg-black px-5 py-2.5 text-xs font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
      >
        + Add player
      </button>
    </ToolShell>
  );
}
