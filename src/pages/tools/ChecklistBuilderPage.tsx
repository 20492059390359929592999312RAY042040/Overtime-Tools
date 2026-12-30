import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import CopyButton from '../../components/CopyButton';
import ToolShell from '../../components/ToolShell';

interface CheckItem {
  id: number;
  text: string;
  done: boolean;
}

const STORAGE_KEY = 'overtime-checklist-items';

export default function ChecklistBuilderPage() {
  const [items, setItems] = useState<CheckItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as CheckItem[];
    } catch {
      // Ignore
    }
    return [
      { id: 1, text: 'Draft project outline', done: true },
      { id: 2, text: 'Review calculations', done: false },
      { id: 3, text: 'Share final link', done: false },
    ];
  });
  const [draft, setDraft] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore
    }
  }, [items]);

  function addItem(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    setItems((prev) => [...prev, { id: Date.now(), text: trimmed, done: false }]);
    setDraft('');
  }

  const doneCount = items.filter((i) => i.done).length;
  const exportText = items.map((i) => `[${i.done ? 'x' : ' '}] ${i.text}`).join('\n');

  return (
    <ToolShell
      title="Checklist Builder"
      description="Create, check off, and copy checklists saved automatically in your browser."
      categoryId="text-and-productivity"
      maxWidthClass="max-w-3xl"
    >
      <form onSubmit={addItem} className="mb-6 flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add a checklist item..."
          className="h-12 flex-1 border border-neutral-300 bg-white px-4 text-sm text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white"
        />
        <button
          type="submit"
          className="h-12 cursor-pointer border border-black bg-black px-6 text-sm font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
        >
          Add
        </button>
      </form>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-black pb-3 text-xs dark:border-white">
        <span className="font-mono tabular-nums text-neutral-600 dark:text-neutral-400">
          {doneCount} of {items.length} completed
        </span>
        <div className="flex items-center gap-3">
          <CopyButton text={exportText} label="Copy list" />
          <button
            type="button"
            onClick={() => setItems((prev) => prev.filter((i) => !i.done))}
            className="cursor-pointer text-xs text-neutral-500 underline underline-offset-4 hover:text-black dark:hover:text-white"
          >
            Clear completed
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="py-10 text-center text-sm text-neutral-500 dark:text-neutral-400">
          Your checklist is empty. Add your first task above.
        </p>
      ) : (
        <ul className="divide-y divide-neutral-200 dark:divide-neutral-800">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-3">
              <label className="flex flex-1 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() =>
                    setItems((prev) =>
                      prev.map((x) => (x.id === item.id ? { ...x, done: !x.done } : x))
                    )
                  }
                  className="h-4 w-4 accent-black dark:accent-white"
                />
                <span
                  className={`text-sm ${
                    item.done ? 'text-neutral-400 line-through dark:text-neutral-600' : 'text-black dark:text-white'
                  }`}
                >
                  {item.text}
                </span>
              </label>
              <button
                type="button"
                onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                aria-label="Delete item"
                className="cursor-pointer p-1.5 text-neutral-400 hover:text-black dark:hover:text-white"
              >
                <Trash2 className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </ToolShell>
  );
}
