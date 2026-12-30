import { useState } from 'react';
import ToolShell from '../../components/ToolShell';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ImageConverterPage() {
  const [srcUrl, setSrcUrl] = useState<string | null>(null);
  const [origName, setOrigName] = useState('');
  const [origSize, setOrigSize] = useState(0);
  const [target, setTarget] = useState<'image/png' | 'image/jpeg' | 'image/webp'>('image/webp');
  const [quality, setQuality] = useState(0.88);
  const [convertedUrl, setConvertedUrl] = useState<string | null>(null);
  const [convertedSize, setConvertedSize] = useState(0);

  function convert(dataUrl: string, mime: typeof target, q: number) {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      if (mime === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0);
      canvas.toBlob(
        (blob) => {
          if (!blob) return;
          if (convertedUrl) URL.revokeObjectURL(convertedUrl);
          setConvertedUrl(URL.createObjectURL(blob));
          setConvertedSize(blob.size);
        },
        mime,
        q
      );
    };
    img.src = dataUrl;
  }

  function handleUpload(file: File | null) {
    if (!file) return;
    setOrigName(file.name.replace(/\.[^.]+$/, '') || 'converted');
    setOrigSize(file.size);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSrcUrl(reader.result);
        convert(reader.result, target, quality);
      }
    };
    reader.readAsDataURL(file);
  }

  const ext = target.split('/')[1];

  return (
    <ToolShell
      title="Image Converter"
      description="Convert images cleanly between PNG, JPEG, and WebP right in your browser."
      categoryId="files-and-documents"
      maxWidthClass="max-w-4xl"
    >
      <label className="flex cursor-pointer flex-col items-center justify-center border border-dashed border-neutral-400 bg-neutral-50 px-6 py-10 text-center transition-colors hover:border-black dark:border-neutral-700 dark:bg-neutral-950 dark:hover:border-white">
        <span className="font-display text-sm font-bold text-black dark:text-white">
          {srcUrl ? 'Choose another image' : 'Upload an image to convert'}
        </span>
        <span className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">
          Your files never leave this device
        </span>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => handleUpload(e.target.files?.[0] ?? null)}
          className="hidden"
        />
      </label>

      {srcUrl && (
        <div className="mt-8 space-y-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
                Convert to
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(['image/png', 'image/jpeg', 'image/webp'] as const).map((mime) => (
                  <button
                    key={mime}
                    type="button"
                    onClick={() => {
                      setTarget(mime);
                      convert(srcUrl, mime, quality);
                    }}
                    className={`cursor-pointer border py-2 font-mono text-xs font-medium uppercase ${
                      target === mime
                        ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
                        : 'border-neutral-300 bg-white text-black hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white'
                    }`}
                  >
                    {mime.split('/')[1]}
                  </button>
                ))}
              </div>
            </div>

            {target !== 'image/png' && (
              <div>
                <div className="mb-1.5 flex justify-between text-xs text-neutral-600 dark:text-neutral-400">
                  <span>Quality</span>
                  <span className="font-mono tabular-nums">{Math.round(quality * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.02}
                  value={quality}
                  onChange={(e) => {
                    const q = parseFloat(e.target.value);
                    setQuality(q);
                    convert(srcUrl, target, q);
                  }}
                  className="mt-2 w-full accent-black dark:accent-white"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border border-black bg-neutral-50 p-5 dark:border-white dark:bg-neutral-950">
            <div className="flex gap-8 text-sm">
              <div>
                <span className="block text-xs text-neutral-500 dark:text-neutral-400">Original</span>
                <span className="font-mono tabular-nums text-black dark:text-white">{formatBytes(origSize)}</span>
              </div>
              <div>
                <span className="block text-xs text-neutral-500 dark:text-neutral-400">Converted ({ext.toUpperCase()})</span>
                <span className="font-mono tabular-nums text-black dark:text-white">{formatBytes(convertedSize)}</span>
              </div>
            </div>

            {convertedUrl && (
              <a
                href={convertedUrl}
                download={`${origName}.${ext}`}
                className="border border-black bg-black px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
              >
                Download .{ext}
              </a>
            )}
          </div>
        </div>
      )}
    </ToolShell>
  );
}
