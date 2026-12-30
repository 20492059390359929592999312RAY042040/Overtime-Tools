import { useMemo, useState } from 'react';
import ToolShell from '../../components/ToolShell';

export default function JsonValidatorPage() {
  const [input, setInput] = useState('{\n  "tool": "Overtime Tools",\n  "valid": true\n}');

  const check = useMemo(() => {
    const trimmed = input.trim();
    if (!trimmed) return { status: 'empty' as const, message: 'Paste JSON above to validate syntax.' };
    try {
      const parsed = JSON.parse(trimmed);
      const kind = Array.isArray(parsed) ? `Array (${parsed.length} items)` : typeof parsed === 'object' && parsed !== null ? `Object (${Object.keys(parsed).length} keys)` : typeof parsed;
      return { status: 'valid' as const, message: `Valid JSON · ${kind}` };
    } catch (e) {
      return { status: 'invalid' as const, message: e instanceof Error ? e.message : 'Invalid JSON syntax' };
    }
  }, [input]);

  return (
    <ToolShell
      title="JSON Validator"
      description="Validate JSON syntax in real time and inspect detailed parser errors."
      categoryId="developer-tools"
      maxWidthClass="max-w-4xl"
    >
      <div
        className={`mb-4 border px-4 py-3 font-mono text-xs ${
          check.status === 'valid'
            ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
            : check.status === 'invalid'
            ? 'border-black bg-neutral-100 text-black dark:border-white dark:bg-neutral-900 dark:text-white'
            : 'border-neutral-300 bg-neutral-50 text-neutral-600 dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-400'
        }`}
      >
        {check.status === 'invalid' ? `Invalid: ${check.message}` : check.message}
      </div>

      <textarea
        rows={14}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        spellCheck={false}
        placeholder="Paste JSON here..."
        className="w-full border border-neutral-300 bg-white p-4 font-mono text-xs leading-relaxed text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white"
      />
    </ToolShell>
  );
}
