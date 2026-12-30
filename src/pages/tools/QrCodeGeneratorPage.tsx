import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import ToolShell from '../../components/ToolShell';

export default function QrCodeGeneratorPage() {
  const [text, setText] = useState('https://overtimetools.example');
  const [size, setSize] = useState(320);
  const [dataUrl, setDataUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const trimmed = text.trim();
    if (!trimmed) {
      setDataUrl('');
      setError('');
      return;
    }
    QRCode.toDataURL(trimmed, {
      width: size,
      margin: 2,
      color: { dark: '#000000', light: '#FFFFFF' },
    })
      .then((url) => {
        setDataUrl(url);
        setError('');
      })
      .catch(() => {
        setDataUrl('');
        setError('Unable to generate QR code for this input.');
      });
  }, [text, size]);

  return (
    <ToolShell
      title="QR Code Generator"
      description="Create crisp scannable QR codes for URLs, plain text, or contact details and download as PNG."
      categoryId="developer-tools"
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="space-y-5 md:col-span-7">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
              URL or text content
            </span>
            <textarea
              rows={5}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter link or text..."
              className="w-full border border-neutral-300 bg-white p-3.5 font-mono text-sm text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white"
            />
          </label>

          <label className="block">
            <div className="mb-1.5 flex justify-between text-xs text-neutral-600 dark:text-neutral-400">
              <span>Output size</span>
              <span className="font-mono tabular-nums">{size} × {size} px</span>
            </div>
            <input
              type="range"
              min={160}
              max={640}
              step={40}
              value={size}
              onChange={(e) => setSize(parseInt(e.target.value, 10))}
              className="w-full accent-black dark:accent-white"
            />
          </label>

          {error && <p className="text-xs text-neutral-600 dark:text-neutral-400">{error}</p>}

          {dataUrl && (
            <a
              href={dataUrl}
              download="qr-code.png"
              className="inline-block border border-black bg-black px-6 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
            >
              Download PNG
            </a>
          )}
        </div>

        <div className="flex items-center justify-center border border-neutral-300 bg-white p-6 md:col-span-5 dark:border-neutral-700">
          {dataUrl ? (
            <img src={dataUrl} alt="Generated QR code" className="max-h-64 w-auto" />
          ) : (
            <p className="text-xs text-neutral-500">Enter text to render QR code</p>
          )}
        </div>
      </div>
    </ToolShell>
  );
}
