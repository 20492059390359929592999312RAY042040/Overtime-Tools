import { useState } from 'react';
import ToolShell from '../../components/ToolShell';

export default function ImageResizerPage() {
  const [srcUrl, setSrcUrl] = useState<string | null>(null);
  const [origW, setOrigW] = useState(0);
  const [origH, setOrigH] = useState(0);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [lockRatio, setLockRatio] = useState(true);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/png');
  const [fileName, setFileName] = useState('image');

  function handleUpload(file: File | null) {
    if (!file) return;
    setFileName(file.name.replace(/\.[^.]+$/, '') || 'image');
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl !== 'string') return;
      const img = new Image();
      img.onload = () => {
        setSrcUrl(dataUrl);
        setOrigW(img.naturalWidth);
        setOrigH(img.naturalHeight);
        setWidth(img.naturalWidth);
        setHeight(img.naturalHeight);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }

  function onWidthChange(val: number) {
    const w = Math.max(1, val || 1);
    setWidth(w);
    if (lockRatio && origW > 0) {
      setHeight(Math.max(1, Math.round((w / origW) * origH)));
    }
  }

  function onHeightChange(val: number) {
    const h = Math.max(1, val || 1);
    setHeight(h);
    if (lockRatio && origH > 0) {
      setWidth(Math.max(1, Math.round((h / origH) * origW)));
    }
  }

  function handleDownload() {
    if (!srcUrl || width <= 0 || height <= 0) return;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, width, height);
      const ext = format.split('/')[1];
      const url = canvas.toDataURL(format, 0.92);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${fileName}-${width}x${height}.${ext}`;
      a.click();
    };
    img.src = srcUrl;
  }

  const inputClass =
    'h-11 w-full border border-neutral-300 bg-white px-3 font-mono text-sm tabular-nums text-black dark:border-neutral-700 dark:bg-black dark:text-white';

  return (
    <ToolShell
      title="Image Resizer"
      description="Resize PNG, JPEG, or WebP images locally in your browser without uploading files."
      categoryId="files-and-documents"
      maxWidthClass="max-w-4xl"
    >
      <label className="flex cursor-pointer flex-col items-center justify-center border border-dashed border-neutral-400 bg-neutral-50 px-6 py-10 text-center transition-colors hover:border-black dark:border-neutral-700 dark:bg-neutral-950 dark:hover:border-white">
        <span className="font-display text-sm font-bold text-black dark:text-white">
          {srcUrl ? 'Replace image' : 'Choose an image file'}
        </span>
        <span className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
          PNG, JPG, WebP, or GIF — processed 100% locally
        </span>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => handleUpload(e.target.files?.[0] ?? null)}
          className="hidden"
        />
      </label>

      {srcUrl && (
        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="space-y-5 md:col-span-5">
            <p className="font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
              Original: {origW} × {origH} px
            </p>

            <div className="grid grid-cols-2 gap-3">
              <label>
                <span className="mb-1 block text-xs text-neutral-600 dark:text-neutral-400">Width (px)</span>
                <input type="number" min={1} value={width} onChange={(e) => onWidthChange(parseInt(e.target.value, 10))} className={inputClass} />
              </label>
              <label>
                <span className="mb-1 block text-xs text-neutral-600 dark:text-neutral-400">Height (px)</span>
                <input type="number" min={1} value={height} onChange={(e) => onHeightChange(parseInt(e.target.value, 10))} className={inputClass} />
              </label>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-neutral-700 dark:text-neutral-300">
              <input
                type="checkbox"
                checked={lockRatio}
                onChange={(e) => setLockRatio(e.target.checked)}
                className="h-3.5 w-3.5 accent-black dark:accent-white"
              />
              <span>Lock aspect ratio</span>
            </label>

            <div className="flex flex-wrap gap-1.5">
              {[0.25, 0.5, 0.75, 1].map((scale) => (
                <button
                  key={scale}
                  type="button"
                  onClick={() => {
                    setWidth(Math.max(1, Math.round(origW * scale)));
                    setHeight(Math.max(1, Math.round(origH * scale)));
                  }}
                  className="cursor-pointer border border-neutral-300 px-2.5 py-1 font-mono text-xs text-black hover:border-black dark:border-neutral-700 dark:text-white dark:hover:border-white"
                >
                  {scale * 100}%
                </button>
              ))}
            </div>

            <label className="block">
              <span className="mb-1 block text-xs text-neutral-600 dark:text-neutral-400">Output format</span>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as typeof format)}
                className={inputClass}
              >
                <option value="image/png">PNG</option>
                <option value="image/jpeg">JPEG</option>
                <option value="image/webp">WebP</option>
              </select>
            </label>

            <button
              type="button"
              onClick={handleDownload}
              className="w-full cursor-pointer border border-black bg-black py-3 text-sm font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
            >
              Download {width}×{height}
            </button>
          </div>

          <div className="border border-neutral-200 bg-neutral-50 p-4 md:col-span-7 dark:border-neutral-800 dark:bg-neutral-950">
            <img
              src={srcUrl}
              alt="Resize preview"
              className="mx-auto max-h-80 object-contain"
            />
          </div>
        </div>
      )}
    </ToolShell>
  );
}
