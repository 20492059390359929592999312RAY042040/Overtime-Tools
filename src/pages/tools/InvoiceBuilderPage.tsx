import { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import BusinessBrandExport, { getStoredBusinessName } from '../../components/BusinessBrandExport';
import ToolShell from '../../components/ToolShell';

interface LineItem {
  id: number;
  description: string;
  qty: string;
  rate: string;
}

function money(val: number): string {
  return val.toLocaleString(undefined, { style: 'currency', currency: 'USD' });
}

export default function InvoiceBuilderPage() {
  const [invoiceNumber, setInvoiceNumber] = useState('INV-001');
  const [fromName, setFromName] = useState(() => getStoredBusinessName() || 'Your Studio');
  const [toName, setToName] = useState('Client Name');
  const [issueDate, setIssueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [taxRate, setTaxRate] = useState('0');
  const [items, setItems] = useState<LineItem[]>([
    { id: 1, description: 'Design & prototyping', qty: '10', rate: '95' },
  ]);

  const subtotal = items.reduce(
    (sum, item) => sum + (parseFloat(item.qty) || 0) * (parseFloat(item.rate) || 0),
    0
  );
  const tax = subtotal * ((Math.max(0, parseFloat(taxRate) || 0)) / 100);
  const total = subtotal + tax;

  const documentData = useMemo(
    () => ({
      kind: 'invoice' as const,
      invoiceNumber,
      issueDate,
      toName,
      taxRate: Math.max(0, parseFloat(taxRate) || 0),
      items: items.map((item) => ({
        description: item.description,
        qty: parseFloat(item.qty) || 0,
        rate: parseFloat(item.rate) || 0,
      })),
    }),
    [invoiceNumber, issueDate, toName, taxRate, items]
  );

  const inputClass =
    'h-10 w-full border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Invoice Builder"
      description="Create a clean itemized invoice, add your logo and business name, and export a printable PNG or PDF."
      categoryId="business-and-organization"
      maxWidthClass="max-w-5xl"
    >
      <div className="border border-neutral-300 bg-white p-6 sm:p-8 dark:border-neutral-700 dark:bg-black">
        <div className="grid grid-cols-1 gap-4 border-b border-black pb-6 sm:grid-cols-2 dark:border-white">
          <label>
            <span className="mb-1 block text-xs text-neutral-500 dark:text-neutral-400">From</span>
            <input type="text" value={fromName} onChange={(e) => setFromName(e.target.value)} className={inputClass} />
          </label>
          <label>
            <span className="mb-1 block text-xs text-neutral-500 dark:text-neutral-400">Bill to</span>
            <input type="text" value={toName} onChange={(e) => setToName(e.target.value)} className={inputClass} />
          </label>
          <label>
            <span className="mb-1 block text-xs text-neutral-500 dark:text-neutral-400">Invoice #</span>
            <input type="text" value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} className={`${inputClass} font-mono`} />
          </label>
          <label>
            <span className="mb-1 block text-xs text-neutral-500 dark:text-neutral-400">Issue date</span>
            <input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} className={`${inputClass} font-mono`} />
          </label>
        </div>

        <div className="mt-6 space-y-2.5">
          {items.map((item) => {
            const lineTotal = (parseFloat(item.qty) || 0) * (parseFloat(item.rate) || 0);
            return (
              <div key={item.id} className="grid grid-cols-12 items-center gap-2">
                <input
                  type="text"
                  placeholder="Service or item description"
                  value={item.description}
                  onChange={(e) => setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, description: e.target.value } : x)))}
                  className={`${inputClass} col-span-5`}
                />
                <input
                  type="number"
                  min={0}
                  step="0.5"
                  placeholder="Qty"
                  value={item.qty}
                  onChange={(e) => setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, qty: e.target.value } : x)))}
                  className={`${inputClass} col-span-2 font-mono tabular-nums`}
                />
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  placeholder="Rate"
                  value={item.rate}
                  onChange={(e) => setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, rate: e.target.value } : x)))}
                  className={`${inputClass} col-span-2 font-mono tabular-nums`}
                />
                <span className="col-span-2 text-right font-mono text-sm tabular-nums text-black dark:text-white">
                  {money(lineTotal)}
                </span>
                <button
                  type="button"
                  onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
                  aria-label="Remove line item"
                  className="col-span-1 flex h-10 cursor-pointer items-center justify-center border border-neutral-300 text-neutral-500 hover:border-black hover:text-black dark:border-neutral-700 dark:hover:border-white dark:hover:text-white"
                >
                  <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setItems((prev) => [...prev, { id: Date.now(), description: '', qty: '1', rate: '0' }])}
          className="mt-4 cursor-pointer border border-neutral-300 px-4 py-2 text-xs font-medium text-black hover:border-black dark:border-neutral-700 dark:text-white dark:hover:border-white"
        >
          + Add line item
        </button>

        <div className="mt-8 flex flex-col items-end gap-2 border-t border-black pt-6 dark:border-white">
          <div className="flex w-full max-w-xs justify-between text-sm">
            <span className="text-neutral-600 dark:text-neutral-400">Subtotal</span>
            <span className="font-mono tabular-nums">{money(subtotal)}</span>
          </div>
          <div className="flex w-full max-w-xs items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400">
              <span>Tax (%)</span>
              <input
                type="number"
                min={0}
                step="0.25"
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
                className="h-7 w-16 border border-neutral-300 bg-white px-2 font-mono text-xs tabular-nums text-black dark:border-neutral-700 dark:bg-black dark:text-white"
              />
            </label>
            <span className="font-mono tabular-nums">{money(tax)}</span>
          </div>
          <div className="mt-2 flex w-full max-w-xs justify-between border-t border-neutral-200 pt-3 text-lg font-bold dark:border-neutral-800">
            <span>Total</span>
            <span className="font-mono tabular-nums">{money(total)}</span>
          </div>
        </div>
      </div>

      <BusinessBrandExport
        documentData={documentData}
        fileBaseName={invoiceNumber || 'invoice'}
        businessName={fromName}
        onBusinessNameChange={setFromName}
      />
    </ToolShell>
  );
}
