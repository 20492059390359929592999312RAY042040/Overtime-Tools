import { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import BusinessBrandExport from '../../components/BusinessBrandExport';
import ToolShell from '../../components/ToolShell';

interface Task {
  id: number;
  name: string;
  start: string;
  end: string;
}

function addDays(base: Date, days: number): string {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export default function ProjectTimelinePage() {
  const today = useMemo(() => new Date(), []);
  const [title, setTitle] = useState('Q1 Launch Plan');
  const [tasks, setTasks] = useState<Task[]>(() => [
    { id: 1, name: 'Discovery & scope', start: addDays(today, 0), end: addDays(today, 4) },
    { id: 2, name: 'Interface design', start: addDays(today, 3), end: addDays(today, 10) },
    { id: 3, name: 'Development', start: addDays(today, 8), end: addDays(today, 20) },
    { id: 4, name: 'Testing & launch', start: addDays(today, 18), end: addDays(today, 24) },
  ]);

  const bounds = useMemo(() => {
    const timestamps = tasks
      .flatMap((t) => [new Date(t.start).getTime(), new Date(t.end).getTime()])
      .filter((n) => Number.isFinite(n));
    if (timestamps.length === 0) return { min: 0, span: 1 };
    const min = Math.min(...timestamps);
    const max = Math.max(...timestamps);
    return { min, span: Math.max(86400000, max - min) };
  }, [tasks]);

  const documentData = useMemo(
    () => ({
      kind: 'timeline' as const,
      title,
      tasks: tasks.map((t) => ({ name: t.name, start: t.start, end: t.end })),
    }),
    [title, tasks]
  );

  const inputClass =
    'h-9 w-full border border-neutral-300 bg-white px-2.5 text-xs text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Project Timeline"
      description="Map tasks and milestones along a horizontal schedule, add your logo and name, and export a printable landscape sheet."
      categoryId="business-and-organization"
      maxWidthClass="max-w-5xl"
    >
      <label className="mb-5 block max-w-md">
        <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
          Project title
        </span>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="h-10 w-full border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white"
        />
      </label>

      <div className="space-y-3 border-b border-black pb-6 dark:border-white">
        {tasks.map((t) => (
          <div key={t.id} className="grid grid-cols-12 items-center gap-2">
            <input
              type="text"
              placeholder="Milestone name"
              value={t.name}
              onChange={(e) => setTasks((prev) => prev.map((x) => (x.id === t.id ? { ...x, name: e.target.value } : x)))}
              className={`${inputClass} col-span-5`}
            />
            <input
              type="date"
              value={t.start}
              onChange={(e) => setTasks((prev) => prev.map((x) => (x.id === t.id ? { ...x, start: e.target.value } : x)))}
              className={`${inputClass} col-span-3 font-mono`}
            />
            <input
              type="date"
              value={t.end}
              onChange={(e) => setTasks((prev) => prev.map((x) => (x.id === t.id ? { ...x, end: e.target.value } : x)))}
              className={`${inputClass} col-span-3 font-mono`}
            />
            <button
              type="button"
              onClick={() => setTasks((prev) => prev.filter((x) => x.id !== t.id))}
              aria-label="Remove task"
              className="col-span-1 flex h-9 cursor-pointer items-center justify-center border border-neutral-300 text-neutral-500 hover:border-black hover:text-black dark:border-neutral-700 dark:hover:border-white dark:hover:text-white"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={() =>
            setTasks((prev) => [...prev, { id: Date.now(), name: 'New task', start: addDays(today, 0), end: addDays(today, 5) }])
          }
          className="mt-2 cursor-pointer border border-black bg-black px-5 py-2 text-xs font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
        >
          + Add task
        </button>
      </div>

      {/* Visual Gantt bars */}
      <div className="mt-8 space-y-4">
        {tasks.map((t) => {
          const s = new Date(t.start).getTime();
          const e = new Date(t.end).getTime();
          const valid = Number.isFinite(s) && Number.isFinite(e);
          const leftPct = valid ? Math.max(0, ((Math.min(s, e) - bounds.min) / bounds.span) * 100) : 0;
          const widthPct = valid ? Math.max(4, (Math.abs(e - s) / bounds.span) * 100) : 4;
          const days = valid ? Math.max(1, Math.round(Math.abs(e - s) / 86400000) + 1) : 1;

          return (
            <div key={t.id}>
              <div className="mb-1 flex items-baseline justify-between text-xs">
                <span className="font-medium text-black dark:text-white">{t.name || 'Untitled'}</span>
                <span className="font-mono tabular-nums text-neutral-500 dark:text-neutral-400">
                  {t.start} → {t.end} ({days}d)
                </span>
              </div>
              <div className="relative h-6 w-full border border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-950">
                <div
                  className="absolute bottom-0 top-0 bg-black dark:bg-white"
                  style={{ left: `${leftPct}%`, width: `${Math.min(100 - leftPct, widthPct)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <BusinessBrandExport
        documentData={documentData}
        fileBaseName={title || 'project-timeline'}
      />
    </ToolShell>
  );
}
