import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import ToolShell from '../../components/ToolShell';

function parsePageRange(input: string, maxPages: number): number[] {
  const indices = new Set<number>();
  const parts = input.split(',').map((s) => s.trim()).filter(Boolean);
  for (const part of parts) {
    if (part.includes('-')) {
      const [aStr, bStr] = part.split('-');
      const a = Math.max(1, parseInt(aStr, 10) || 1);
      const b = Math.min(maxPages, parseInt(bStr, 10) || maxPages);
      for (let i = Math.min(a, b); i <= Math.max(a, b); i += 1) {
        indices.add(i - 1);
      }
    } else {
      const p = parseInt(part, 10);
      if (p >= 1 && p <= maxPages) indices.add(p - 1);
    }
  }
  return Array.from(indices).sort((a, b) => a - b);
}

export default function PdfSplitterPage() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [rangeStr, setRangeStr] = useState('1');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleFile(selected: File | null) {
    if (!selected) return;
    setError('');
    try {
      const bytes = await selected.arrayBuffer();
      const doc = await PDFDocument.load(bytes);
      const count = doc.getPageCount();
      setFile(selected);
      setPageCount(count);
      setRangeStr(count > 1 ? `1-${Math.min(2, count)}` : '1');
    } catch {
      setError('Could not read PDF file. Make sure it is not password-protected.');
      setFile(null);
      setPageCount(0);
    }
  }

  async function extract() {
    if (!file || pageCount === 0) return;
    const indices = parsePageRange(rangeStr, pageCount);
    if (indices.length === 0) {
      setError(`Enter valid page numbers between 1 and ${pageCount}.`);
      return;
    }
    setBusy(true);
    setError('');
    try {
      const bytes = await file.arrayBuffer();
      const src = await PDFDocument.load(bytes);
      const out = await PDFDocument.create();
      const pages = await out.copyPages(src, indices);
      pages.forEach((p) => out.addPage(p));
      const pdfBytes = await out.save();
      const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${file.name.replace(/\.pdf$/i, '')}-split.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError('Failed to extract pages from PDF.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ToolShell
      title="PDF Splitter"
      description="Extract specific pages or ranges from a PDF locally inside your browser."
      categoryId="files-and-documents"
      maxWidthClass="max-w-3xl"
    >
      <label className="flex cursor-pointer flex-col items-center justify-center border border-dashed border-neutral-400 bg-neutral-50 px-6 py-10 text-center transition-colors hover:border-black dark:border-neutral-700 dark:bg-neutral-950 dark:hover:border-white">
        <span className="font-display text-sm font-bold text-black dark:text-white">
          {file ? file.name : 'Choose a PDF file'}
        </span>
        <span className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
          {file ? `${pageCount} pages detected` : 'Processed locally — never uploaded'}
        </span>
        <input
          type="file"
          accept=".pdf,application/pdf"
          onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
          className="hidden"
        />
      </label>

      {error && (
        <p className="mt-4 border border-black bg-neutral-100 px-4 py-3 text-xs text-black dark:border-white dark:bg-neutral-900 dark:text-white">
          {error}
        </p>
      )}

      {file && pageCount > 0 && (
        <div className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Pages to extract (e.g. 1-3, 5) — total {pageCount}
            </span>
            <input
              type="text"
              value={rangeStr}
              onChange={(e) => setRangeStr(e.target.value)}
              className="h-12 w-full border border-neutral-300 bg-white px-4 font-mono text-sm text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white"
            />
          </label>

          <button
            type="button"
            onClick={extract}
            disabled={busy}
            className="cursor-pointer border border-black bg-black px-6 py-3 text-sm font-semibold text-white hover:bg-neutral-800 disabled:opacity-40 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
          >
            {busy ? 'Extracting...' : 'Extract & download PDF'}
          </button>
        </div>
      )}
    </ToolShell>
  );
}
