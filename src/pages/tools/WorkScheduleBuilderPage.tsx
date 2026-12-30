import { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import BusinessBrandExport from '../../components/BusinessBrandExport';
import ToolShell from '../../components/ToolShell';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface ShiftRow {
  id: number;
  name: string;
  shifts: Record<string, string>;
}

export default function WorkScheduleBuilderPage() {
  const [title, setTitle] = useState('Weekly Staff Schedule');
  const [weekLabel, setWeekLabel] = useState('Week of Mon–Sun');
  const [rows, setRows] = useState<ShiftRow[]>([
    { id: 1, name: 'Alex', shifts: { Mon: '9–5', Tue: '9–5', Wed: '9–5', Thu: '9–5', Fri: '9–3', Sat: '', Sun: '' } },
    { id: 2, name: 'Jordan', shifts: { Mon: '12–8', Tue: '', Wed: '12–8', Thu: '12–8', Fri: '12–8', Sat: '10–4', Sun: '' } },
    { id: 3, name: 'Sam', shifts: { Mon: '', Tue: '10–6', Wed: '10–6', Thu: '', Fri: '10–6', Sat: '10–4', Sun: '11–4' } },
  ]);

  const documentData = useMemo(
    () => ({
      kind: 'schedule' as const,
      title,
      weekLabel,
      days,
      rows: rows.map((r) => ({ name: r.name, shifts: r.shifts })),
    }),
    [title, weekLabel, rows]
  );

  const inputClass =
    'h-10 w-full border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Work Schedule Builder"
      description="Lay out weekly staff shifts across Monday through Sunday, add your logo and name, and export a printable landscape schedule."
      categoryId="business-and-organization"
      maxWidthClass="max-w-6xl"
    >
      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-12">
        <label className="sm:col-span-7">
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Schedule title</span>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
        </label>
        <label className="sm:col-span-5">
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">Week / date range</span>
          <input type="text" value={weekLabel} onChange={(e) => setWeekLabel(e.target.value)} className={`${inputClass} font-mono`} />
        </label>
      </div>

      <div className="mb-4 flex justify-end gap-2 print:hidden">
        <button
          type="button"
          onClick={() =>
            setRows((prev) => [
              ...prev,
              { id: Date.now(), name: 'New staff', shifts: { Mon: '', Tue: '', Wed: '', Thu: '', Fri: '', Sat: '', Sun: '' } },
            ])
          }
          className="cursor-pointer border border-black bg-black px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
        >
          + Add person
        </button>
      </div>

      <div className="overflow-x-auto border border-black dark:border-white">
        <table className="w-full min-w-[700px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-black bg-neutral-50 dark:border-white dark:bg-neutral-950">
              <th className="w-40 border-r border-neutral-200 px-3 py-2.5 text-left font-display text-xs font-bold dark:border-neutral-800">
                Name
              </th>
              {days.map((d) => (
                <th
                  key={d}
                  className="border-r border-neutral-200 px-2 py-2.5 text-center font-mono text-xs font-medium last:border-r-0 dark:border-neutral-800"
                >
                  {d}
                </th>
              ))}
              <th className="w-10 print:hidden" />
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="border-r border-neutral-200 p-1.5 dark:border-neutral-800">
                  <input
                    type="text"
                    value={row.name}
                    onChange={(e) =>
                      setRows((prev) => prev.map((x) => (x.id === row.id ? { ...x, name: e.target.value } : x)))
                    }
                    className="h-9 w-full bg-transparent px-2 text-sm font-medium text-black focus:outline-none dark:text-white"
                  />
                </td>
                {days.map((d) => (
                  <td key={d} className="border-r border-neutral-200 p-1 dark:border-neutral-800">
                    <input
                      type="text"
                      placeholder="Off"
                      value={row.shifts[d] ?? ''}
                      onChange={(e) =>
                        setRows((prev) =>
                          prev.map((x) =>
                            x.id === row.id ? { ...x, shifts: { ...x.shifts, [d]: e.target.value } } : x
                          )
                        )
                      }
                      className="h-9 w-full bg-transparent text-center font-mono text-xs text-black placeholder:text-neutral-300 focus:bg-neutral-50 focus:outline-none dark:text-white dark:placeholder:text-neutral-700 dark:focus:bg-neutral-900"
                    />
                  </td>
                ))}
                <td className="p-1 text-center print:hidden">
                  <button
                    type="button"
                    onClick={() => setRows((prev) => prev.filter((x) => x.id !== row.id))}
                    aria-label="Remove person"
                    className="cursor-pointer p-1.5 text-neutral-400 hover:text-black dark:hover:text-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <BusinessBrandExport
        documentData={documentData}
        fileBaseName={title || 'work-schedule'}
      />
    </ToolShell>
  );
}
