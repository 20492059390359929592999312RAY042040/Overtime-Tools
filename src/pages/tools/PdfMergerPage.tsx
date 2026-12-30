import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import ToolShell from '../../components/ToolShell';

export default function PdfMergerPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function addFiles(list: FileList | null) {
    if (!list) return;
    const pdfs = Array.from(list).filter((f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'));
    setFiles((prev) => [...prev, ...pdfs]);
    setError('');
  }

  function move(index: number, delta: number) {
    setFiles((prev) => {
      const next = [...prev];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  async function merge() {
    if (files.length < 2) return;
    setBusy(true);
    setError('');
    try {
      const merged = await PDFDocument.create();
      for (const file of files) {
        const bytes = await file.arrayBuffer();
        const doc = await PDFDocument.load(bytes);
        const pages = await merged.copyPages(doc, doc.getPageIndices());
        pages.forEach((p) => merged.addPage(p));
      }
      const pdfBytes = await merged.save();
      const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'merged.pdf';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError('Could not merge one of the PDF files. Make sure none are password-protected.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ToolShell
      title="PDF Merger"
      description="Combine multiple PDF files in your preferred order entirely inside your browser."
      categoryId="files-and-documents"
      maxWidthClass="max-w-3xl"
    >
      <label className="flex cursor-pointer flex-col items-center justify-center border border-dashed border-neutral-400 bg-neutral-50 px-6 py-10 text-center transition-colors hover:border-black dark:border-neutral-700 dark:bg-neutral-950 dark:hover:border-white">
        <span className="font-display text-sm font-bold text-black dark:text-white">
          Add PDF files
        </span>
        <span className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
          Select two or more PDFs — merged locally on your device
        </span>
        <input
          type="file"
          accept=".pdf,application/pdf"
          multiple
          onChange={(e) => addFiles(e.target.files)}
          className="hidden"
        />
      </label>

      {error && (
        <p className="mt-4 border border-black bg-neutral-100 px-4 py-3 text-xs text-black dark:border-white dark:bg-neutral-900 dark:text-white">
          {error}
        </p>
      )}

      {files.length > 0 && (
        <div className="mt-6">
          <ul className="divide-y divide-neutral-200 border-b border-t border-neutral-200 dark:divide-neutral-800 dark:border-neutral-800">
            {files.map((f, i) => (
              <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-black dark:text-white">{f.name}</p>
                  <p className="font-mono text-xs text-neutral-500">{(f.size / 1024).toFixed(1)} KB</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => move(i, -1)}
                    disabled={i === 0}
                    aria-label="Move up"
                    className="cursor-pointer border border-neutral-300 p-1.5 hover:border-black disabled:opacity-30 dark:border-neutral-700 dark:hover:border-white"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(i, 1)}
                    disabled={i === files.length - 1}
                    aria-label="Move down"
                    className="cursor-pointer border border-neutral-300 p-1.5 hover:border-black disabled:opacity-30 dark:border-neutral-700 dark:hover:border-white"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))}
                    aria-label="Remove file"
                    className="cursor-pointer border border-neutral-300 p-1.5 hover:border-black dark:border-neutral-700 dark:hover:border-white"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={merge}
            disabled={files.length < 2 || busy}
            className="mt-5 cursor-pointer border border-black bg-black px-6 py-3 text-sm font-semibold text-white hover:bg-neutral-800 disabled:opacity-40 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
          >
            {busy ? 'Merging PDFs...' : `Merge ${files.length} PDFs & download`}
          </button>
        </div>
      )}
    </ToolShell>
  );
}
