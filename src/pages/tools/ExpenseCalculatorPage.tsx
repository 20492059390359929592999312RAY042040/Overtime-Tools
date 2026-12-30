import { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import BusinessBrandExport from '../../components/BusinessBrandExport';
import ToolShell from '../../components/ToolShell';

interface Expense {
  id: number;
  label: string;
  category: string;
  amount: string;
}

const cats = ['Software', 'Hardware', 'Travel', 'Meals', 'Office', 'Other'];

function money(val: number): string {
  return val.toLocaleString(undefined, { style: 'currency', currency: 'USD' });
}

export default function ExpenseCalculatorPage() {
  const [title, setTitle] = useState('Monthly Expense Report');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [items, setItems] = useState<Expense[]>([
    { id: 1, label: 'Domain renewal', category: 'Software', amount: '18.00' },
    { id: 2, label: 'Team lunch', category: 'Meals', amount: '64.50' },
  ]);

  const total = useMemo(
    () => items.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0),
    [items]
  );

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      map.set(item.category, (map.get(item.category) ?? 0) + (parseFloat(item.amount) || 0));
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [items]);

  const documentData = useMemo(
    () => ({
      kind: 'expenses' as const,
      title,
      date,
      items: items.map((item) => ({
        label: item.label,
        category: item.category,
        amount: parseFloat(item.amount) || 0,
      })),
    }),
    [title, date, items]
  );

  function addRow() {
    setItems((prev) => [...prev, { id: Date.now(), label: '', category: 'Other', amount: '' }]);
  }

  function exportCsv() {
    const header = 'Description,Category,Amount\n';
    const rows = items.map((i) => `"${i.label.replace(/"/g, '""')}","${i.category}",${parseFloat(i.amount) || 0}`).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'expenses.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  const inputClass =
    'h-10 w-full border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Expense Calculator"
      description="Tally itemized expenses with category totals, CSV export, and a branded printable report image."
      categoryId="business-and-organization"
      maxWidthClass="max-w-5xl"
    >
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-12">
        <label className="sm:col-span-8">
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Report title</span>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
        </label>
        <label className="sm:col-span-4">
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Date</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={`${inputClass} font-mono`} />
        </label>
      </div>

      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-black pb-6 dark:border-white">
        <div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">Total expenses</p>
          <p className="mt-1 font-mono text-4xl font-medium tabular-nums text-black sm:text-5xl dark:text-white">
            {money(total)}
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          disabled={items.length === 0}
          className="cursor-pointer border border-neutral-300 bg-white px-4 py-2 text-xs font-medium text-black hover:border-black disabled:opacity-40 dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white"
        >
          Export CSV
        </button>
      </div>

      <div className="space-y-2.5">
        {items.map((item) => (
          <div key={item.id} className="grid grid-cols-12 items-center gap-2">
            <input
              type="text"
              placeholder="Description"
              value={item.label}
              onChange={(e) => setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, label: e.target.value } : x)))}
              className={`${inputClass} col-span-5 sm:col-span-6`}
            />
            <select
              value={item.category}
              onChange={(e) => setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, category: e.target.value } : x)))}
              className={`${inputClass} col-span-3`}
            >
              {cats.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              type="number"
              min={0}
              step="0.01"
              placeholder="0.00"
              value={item.amount}
              onChange={(e) => setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, amount: e.target.value } : x)))}
              className={`${inputClass} col-span-3 font-mono tabular-nums sm:col-span-2`}
            />
            <button
              type="button"
              onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
              aria-label="Remove expense"
              className="col-span-1 flex h-10 cursor-pointer items-center justify-center border border-neutral-300 text-neutral-500 hover:border-black hover:text-black dark:border-neutral-700 dark:hover:border-white dark:hover:text-white"
            >
              <Trash2 className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={addRow}
        className="mt-4 cursor-pointer border border-black bg-black px-5 py-2.5 text-xs font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
      >
        + Add expense
      </button>

      {byCategory.length > 0 && (
        <div className="mt-10 border-t border-neutral-200 pt-6 dark:border-neutral-800">
          <p className="mb-3 text-xs font-medium text-neutral-500 dark:text-neutral-400">By category</p>
          <div className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {byCategory.map(([cat, amt]) => (
              <div key={cat} className="flex justify-between py-2.5 text-sm">
                <span className="text-neutral-700 dark:text-neutral-300">{cat}</span>
                <span className="font-mono tabular-nums text-black dark:text-white">{money(amt)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <BusinessBrandExport
        documentData={documentData}
        fileBaseName={title || 'expense-report'}
      />
    </ToolShell>
  );
}
