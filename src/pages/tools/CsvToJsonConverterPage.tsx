import { useMemo, useState } from 'react';
import CopyButton from '../../components/CopyButton';
import ToolShell from '../../components/ToolShell';

function parseCsvLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export default function CsvToJsonConverterPage() {
  const [csv, setCsv] = useState('name,role,hours\nAlex,Designer,40\nJordan,Engineer,44\nSam,Producer,38');
  const [hasHeader, setHasHeader] = useState(true);
  const [delimiter, setDelimiter] = useState(',');

  const jsonOutput = useMemo(() => {
    const lines = csv
      .split(/\r?\n/)
      .filter((line) => line.trim().length > 0);
    if (lines.length === 0) return '';

    const rows = lines.map((line) => parseCsvLine(line, delimiter));
    if (!hasHeader) return JSON.stringify(rows, null, 2);

    const headers = rows[0];
    const objects = rows.slice(1).map((row) => {
      const obj: Record<string, string> = {};
      headers.forEach((h, i) => {
        obj[h || `column_${i + 1}`] = row[i] ?? '';
      });
      return obj;
    });
    return JSON.stringify(objects, null, 2);
  }, [csv, hasHeader, delimiter]);

  function handleFile(file: File | null) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setCsv(reader.result);
    };
    reader.readAsText(file);
  }

  function downloadJson() {
    if (!jsonOutput) return;
    const blob = new Blob([jsonOutput], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'converted.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <ToolShell
      title="CSV to JSON Converter"
      description="Convert pasted CSV rows or uploaded spreadsheets into structured JSON arrays."
      categoryId="files-and-documents"
      maxWidthClass="max-w-6xl"
    >
      <div className="mb-4 flex flex-wrap items-center gap-4 border-b border-neutral-200 pb-4 dark:border-neutral-800">
        <label className="cursor-pointer border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white">
          Upload CSV
          <input
            type="file"
            accept=".csv,text/csv,text/plain"
            onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
            className="hidden"
          />
        </label>

        <label className="flex items-center gap-2 text-xs text-neutral-700 dark:text-neutral-300">
          <span>Delimiter:</span>
          <select
            value={delimiter}
            onChange={(e) => setDelimiter(e.target.value)}
            className="border border-neutral-300 bg-white px-2 py-1 text-xs text-black dark:border-neutral-700 dark:bg-black dark:text-white"
          >
            <option value=",">Comma (,)</option>
            <option value=";">Semicolon (;)</option>
            <option value={'\t'}>Tab</option>
          </select>
        </label>

        <label className="flex cursor-pointer items-center gap-2 text-xs text-neutral-700 dark:text-neutral-300">
          <input
            type="checkbox"
            checked={hasHeader}
            onChange={(e) => setHasHeader(e.target.checked)}
            className="h-3.5 w-3.5 accent-black dark:accent-white"
          />
          <span>First row is header</span>
        </label>

        <div className="ml-auto flex gap-2">
          <CopyButton text={jsonOutput} label="Copy JSON" />
          <button
            type="button"
            onClick={downloadJson}
            disabled={!jsonOutput}
            className="cursor-pointer border border-black bg-black px-3 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800 disabled:opacity-40 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
          >
            Download
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">CSV input</span>
          <textarea
            rows={14}
            value={csv}
            onChange={(e) => setCsv(e.target.value)}
            spellCheck={false}
            className="w-full border border-neutral-300 bg-white p-4 font-mono text-xs text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white"
          />
        </div>
        <div>
          <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">JSON output</span>
          <textarea
            rows={14}
            value={jsonOutput}
            readOnly
            className="w-full border border-neutral-300 bg-neutral-50 p-4 font-mono text-xs text-black focus:outline-none dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
          />
        </div>
      </div>
    </ToolShell>
  );
}
