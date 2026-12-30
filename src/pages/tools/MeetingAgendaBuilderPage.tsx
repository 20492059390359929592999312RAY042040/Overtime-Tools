import { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import BusinessBrandExport from '../../components/BusinessBrandExport';
import CopyButton from '../../components/CopyButton';
import ToolShell from '../../components/ToolShell';

interface AgendaItem {
  id: number;
  topic: string;
  owner: string;
  minutes: string;
}

export default function MeetingAgendaBuilderPage() {
  const [title, setTitle] = useState('Weekly Sync');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [items, setItems] = useState<AgendaItem[]>([
    { id: 1, topic: 'Review last week action items', owner: 'Team', minutes: '10' },
    { id: 2, topic: 'Upcoming release checklist', owner: 'Product', minutes: '15' },
    { id: 3, topic: 'Open blockers & next steps', owner: 'All', minutes: '10' },
  ]);

  const totalMinutes = items.reduce((sum, i) => sum + (parseInt(i.minutes, 10) || 0), 0);

  const documentData = useMemo(
    () => ({
      kind: 'agenda' as const,
      title,
      date,
      items: items.map((item) => ({
        topic: item.topic,
        owner: item.owner,
        minutes: parseInt(item.minutes, 10) || 0,
      })),
    }),
    [title, date, items]
  );

  const markdown = [
    `# ${title || 'Meeting Agenda'}`,
    date ? `Date: ${date}` : '',
    `Total duration: ${totalMinutes} min`,
    '',
    ...items.map((item, idx) => `${idx + 1}. ${item.topic || 'Untitled'} (${item.minutes || 0} min${item.owner ? ` — ${item.owner}` : ''})`),
  ]
    .filter((line, i, arr) => !(line === '' && arr[i - 1] === ''))
    .join('\n');

  const inputClass =
    'h-10 w-full border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Meeting Agenda Builder"
      description="Outline topics, owners, and time blocks, add your logo and name, and export a printable agenda sheet."
      categoryId="business-and-organization"
      maxWidthClass="max-w-5xl"
    >
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-12">
        <label className="sm:col-span-8">
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Meeting title</span>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
        </label>
        <label className="sm:col-span-4">
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Date</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={`${inputClass} font-mono`} />
        </label>
      </div>

      <div className="space-y-2.5">
        {items.map((item, idx) => (
          <div key={item.id} className="grid grid-cols-12 items-center gap-2">
            <span className="col-span-1 font-mono text-xs tabular-nums text-neutral-400">
              {String(idx + 1).padStart(2, '0')}
            </span>
            <input
              type="text"
              placeholder="Agenda topic"
              value={item.topic}
              onChange={(e) => setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, topic: e.target.value } : x)))}
              className={`${inputClass} col-span-6 sm:col-span-6`}
            />
            <input
              type="text"
              placeholder="Owner"
              value={item.owner}
              onChange={(e) => setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, owner: e.target.value } : x)))}
              className={`${inputClass} col-span-2 sm:col-span-2`}
            />
            <input
              type="number"
              min={0}
              placeholder="Min"
              value={item.minutes}
              onChange={(e) => setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, minutes: e.target.value } : x)))}
              className={`${inputClass} col-span-2 font-mono tabular-nums`}
            />
            <button
              type="button"
              onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
              aria-label="Remove item"
              className="col-span-1 flex h-10 cursor-pointer items-center justify-center border border-neutral-300 text-neutral-500 hover:border-black hover:text-black dark:border-neutral-700 dark:hover:border-white dark:hover:text-white"
            >
              <Trash2 className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-black pt-5 dark:border-white">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setItems((prev) => [...prev, { id: Date.now(), topic: '', owner: '', minutes: '10' }])}
            className="cursor-pointer border border-black bg-black px-5 py-2 text-xs font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
          >
            + Add topic
          </button>
          <span className="font-mono text-sm tabular-nums text-neutral-600 dark:text-neutral-400">
            Total: <strong className="text-black dark:text-white">{totalMinutes} min</strong>
          </span>
        </div>

        <CopyButton text={markdown} label="Copy agenda" />
      </div>

      <BusinessBrandExport
        documentData={documentData}
        fileBaseName={title || 'meeting-agenda'}
      />
    </ToolShell>
  );
}
