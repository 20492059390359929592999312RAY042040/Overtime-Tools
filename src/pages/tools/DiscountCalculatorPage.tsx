import { useState } from 'react';
import ToolShell from '../../components/ToolShell';

function money(val: number): string {
  return val.toLocaleString(undefined, { style: 'currency', currency: 'USD' });
}

export default function DiscountCalculatorPage() {
  const [price, setPrice] = useState('120');
  const [discount, setDiscount] = useState('25');
  const [extraCoupon, setExtraCoupon] = useState('0');
  const [taxRate, setTaxRate] = useState('0');

  const p = Math.max(0, parseFloat(price) || 0);
  const d1 = Math.max(0, Math.min(100, parseFloat(discount) || 0));
  const d2 = Math.max(0, Math.min(100, parseFloat(extraCoupon) || 0));
  const tax = Math.max(0, parseFloat(taxRate) || 0);

  const afterFirst = p * (1 - d1 / 100);
  const afterSecond = afterFirst * (1 - d2 / 100);
  const savings = p - afterSecond;
  const taxAmount = afterSecond * (tax / 100);
  const finalPrice = afterSecond + taxAmount;

  const inputClass =
    'h-12 w-full border border-neutral-300 bg-white px-3 font-mono text-sm tabular-nums text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <ToolShell
      title="Discount Calculator"
      description="Calculate sale prices, stacked coupons, total savings, and optional sales tax."
      categoryId="everyday-life"
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="space-y-5 md:col-span-6">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Original price ($)
            </span>
            <input type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className={inputClass} />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label>
              <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
                Discount (%)
              </span>
              <input type="number" min={0} max={100} step="0.5" value={discount} onChange={(e) => setDiscount(e.target.value)} className={inputClass} />
            </label>
            <label>
              <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
                Extra coupon (%)
              </span>
              <input type="number" min={0} max={100} step="0.5" value={extraCoupon} onChange={(e) => setExtraCoupon(e.target.value)} className={inputClass} />
            </label>
          </div>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Sales tax (%) — optional
            </span>
            <input type="number" min={0} max={50} step="0.25" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} className={inputClass} />
          </label>
        </div>

        <div className="border border-black bg-neutral-50 p-6 md:col-span-6 dark:border-white dark:bg-neutral-950">
          <div className="border-b border-neutral-200 pb-5 dark:border-neutral-800">
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Final price</p>
            <p className="mt-1 font-mono text-4xl font-medium tabular-nums text-black sm:text-5xl dark:text-white">
              {money(finalPrice)}
            </p>
          </div>
          <dl className="divide-y divide-neutral-200 text-sm dark:divide-neutral-800">
            <div className="flex justify-between py-3">
              <dt className="text-neutral-600 dark:text-neutral-400">You save</dt>
              <dd className="font-mono font-semibold tabular-nums text-black dark:text-white">
                {money(savings)} ({p > 0 ? ((savings / p) * 100).toFixed(1) : '0'}%)
              </dd>
            </div>
            <div className="flex justify-between py-3">
              <dt className="text-neutral-600 dark:text-neutral-400">Subtotal after discounts</dt>
              <dd className="font-mono tabular-nums text-black dark:text-white">{money(afterSecond)}</dd>
            </div>
            {tax > 0 && (
              <div className="flex justify-between py-3">
                <dt className="text-neutral-600 dark:text-neutral-400">Tax ({tax}%)</dt>
                <dd className="font-mono tabular-nums text-black dark:text-white">{money(taxAmount)}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </ToolShell>
  );
}
