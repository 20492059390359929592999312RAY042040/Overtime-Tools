import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, FileText, Image as ImageIcon, Printer, Trash2, Upload } from 'lucide-react';
import {
  downloadCanvasPdf,
  downloadCanvasPng,
  isLandscapeDoc,
  printCanvasImage,
  renderBusinessDocumentCanvas,
  slugifyFilename,
  type BrandConfig,
  type BusinessDocumentData,
  type DocumentStyle,
} from '../utils/documentRenderer';

const STORAGE_KEY = 'overtime-tools-business-brand';

const DEFAULT_BRAND: BrandConfig = {
  businessName: '',
  subtitle: '',
  logoDataUrl: null,
  style: 'classic',
  footerNote: '',
};

function readStoredBrand(): BrandConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_BRAND;
    const parsed = JSON.parse(raw) as Partial<BrandConfig>;
    const style: DocumentStyle =
      parsed.style === 'executive' || parsed.style === 'minimal' ? parsed.style : 'classic';
    return {
      businessName: typeof parsed.businessName === 'string' ? parsed.businessName : '',
      subtitle: typeof parsed.subtitle === 'string' ? parsed.subtitle : '',
      logoDataUrl: typeof parsed.logoDataUrl === 'string' ? parsed.logoDataUrl : null,
      style,
      footerNote: typeof parsed.footerNote === 'string' ? parsed.footerNote : '',
    };
  } catch {
    return DEFAULT_BRAND;
  }
}

export function getStoredBusinessName(): string {
  return readStoredBrand().businessName;
}

function saveStoredBrand(brand: BrandConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(brand));
  } catch {
    // If logo data URL exceeds localStorage quota, still persist text preferences
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...brand, logoDataUrl: null }));
    } catch {
      // Ignore storage failures
    }
  }
}

const STYLES: { id: DocumentStyle; label: string }[] = [
  { id: 'classic', label: 'Classic' },
  { id: 'executive', label: 'Executive' },
  { id: 'minimal', label: 'Minimal' },
];

interface BusinessBrandExportProps {
  documentData: BusinessDocumentData;
  fileBaseName: string;
  businessName?: string;
  onBusinessNameChange?: (name: string) => void;
}

export default function BusinessBrandExport({
  documentData,
  fileBaseName,
  businessName: controlledName,
  onBusinessNameChange,
}: BusinessBrandExportProps) {
  const [brand, setBrand] = useState<BrandConfig>(() => readStoredBrand());
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [exportingPng, setExportingPng] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isFirstRender = useRef(true);

  const effectiveBrand = useMemo<BrandConfig>(
    () => (controlledName !== undefined ? { ...brand, businessName: controlledName } : brand),
    [brand, controlledName]
  );

  const landscape = isLandscapeDoc(documentData);

  // Persist brand updates locally after mount
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    saveStoredBrand(effectiveBrand);
  }, [effectiveBrand]);

  // Re-render high-resolution preview canvas on changes
  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      const canvas = canvasRef.current;
      if (!canvas || !active) return;
      void renderBusinessDocumentCanvas(canvas, effectiveBrand, documentData);
    }, 90);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [effectiveBrand, documentData]);

  function updateField<K extends keyof BrandConfig>(key: K, value: BrandConfig[K]) {
    if (key === 'businessName' && onBusinessNameChange) {
      onBusinessNameChange(value as string);
    }
    setBrand((prev) => ({ ...prev, [key]: value }));
  }

  function handleLogoFile(file: File | null | undefined) {
    if (!file) return;
    setUploadError(null);
    if (!file.type.startsWith('image/')) {
      setUploadError('Please upload an image file (PNG, JPG, SVG, or WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Logo file must be under 5 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBrand((prev) => ({ ...prev, logoDataUrl: reader.result as string }));
      }
    };
    reader.onerror = () => {
      setUploadError('Could not read that image file. Please try another.');
    };
    reader.readAsDataURL(file);
  }

  async function handleDownloadPng() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setExportingPng(true);
    try {
      await renderBusinessDocumentCanvas(canvas, effectiveBrand, documentData);
      const slug = slugifyFilename(
        `${effectiveBrand.businessName || 'document'}-${fileBaseName}`
      );
      await downloadCanvasPng(canvas, `${slug}.png`);
    } finally {
      setExportingPng(false);
    }
  }

  async function handleDownloadPdf() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setExportingPdf(true);
    try {
      await renderBusinessDocumentCanvas(canvas, effectiveBrand, documentData);
      const slug = slugifyFilename(
        `${effectiveBrand.businessName || 'document'}-${fileBaseName}`
      );
      await downloadCanvasPdf(canvas, `${slug}.pdf`, landscape);
    } finally {
      setExportingPdf(false);
    }
  }

  async function handlePrint() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    await renderBusinessDocumentCanvas(canvas, effectiveBrand, documentData);
    printCanvasImage(canvas, `${effectiveBrand.businessName || 'Document'} — ${fileBaseName}`, landscape);
  }

  const inputClass =
    'h-10 w-full border border-neutral-300 bg-white px-3 text-sm text-black focus:border-black focus:outline-none dark:border-neutral-700 dark:bg-black dark:text-white dark:focus:border-white';

  return (
    <section className="mt-10 border-t-2 border-black pt-8 print:hidden dark:border-white">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-500 dark:text-neutral-400">
            Branded Document Export
          </p>
          <h2 className="mt-1 font-display text-xl font-extrabold tracking-tight text-black sm:text-2xl dark:text-white">
            Logo, name &amp; printable image
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleDownloadPng()}
            disabled={exportingPng}
            className="inline-flex cursor-pointer items-center gap-2 border border-black bg-black px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-neutral-800 disabled:opacity-50 dark:border-white dark:bg-white dark:text-black dark:hover:bg-neutral-200"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={1.9} />
            <span>{exportingPng ? 'Rendering…' : 'Download PNG'}</span>
          </button>
          <button
            type="button"
            onClick={() => void handleDownloadPdf()}
            disabled={exportingPdf}
            className="inline-flex cursor-pointer items-center gap-2 border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-black transition-colors hover:border-black disabled:opacity-50 dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white"
          >
            <FileText className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{exportingPdf ? 'Building PDF…' : 'Download PDF'}</span>
          </button>
          <button
            type="button"
            onClick={() => void handlePrint()}
            className="inline-flex cursor-pointer items-center gap-2 border border-neutral-300 bg-white px-4 py-2 text-xs font-semibold text-black transition-colors hover:border-black dark:border-neutral-700 dark:bg-black dark:text-white dark:hover:border-white"
          >
            <Printer className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>Print</span>
          </button>
        </div>
      </div>

      {/* Branding Controls */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          {/* Logo drop zone */}
          <div>
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Logo (optional)
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => {
                handleLogoFile(e.target.files?.[0]);
                e.target.value = '';
              }}
              className="hidden"
            />
            {effectiveBrand.logoDataUrl ? (
              <div className="flex items-center justify-between gap-3 border border-neutral-300 bg-white p-3 dark:border-neutral-700 dark:bg-black">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="flex h-20 w-28 shrink-0 items-center justify-center border border-neutral-200 bg-white p-2">
                    <img
                      src={effectiveBrand.logoDataUrl}
                      alt="Uploaded logo"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-black dark:text-white">
                      Logo ready
                    </p>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="cursor-pointer text-[11px] text-neutral-500 underline underline-offset-2 hover:text-black dark:text-neutral-400 dark:hover:text-white"
                    >
                      Replace image
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => updateField('logoDataUrl', null)}
                  aria-label="Remove logo"
                  className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-neutral-300 text-neutral-500 hover:border-black hover:text-black dark:border-neutral-700 dark:hover:border-white dark:hover:text-white"
                >
                  <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleLogoFile(e.dataTransfer.files?.[0]);
                }}
                className={`flex w-full cursor-pointer items-center justify-center gap-3 border border-dashed px-4 py-5 text-left transition-colors ${
                  isDragging
                    ? 'border-black bg-neutral-100 dark:border-white dark:bg-neutral-900'
                    : 'border-neutral-300 bg-neutral-50 hover:border-black dark:border-neutral-700 dark:bg-neutral-950 dark:hover:border-white'
                }`}
              >
                <Upload className="h-4 w-4 shrink-0 text-neutral-500 dark:text-neutral-400" strokeWidth={1.75} />
                <div>
                  <p className="text-xs font-medium text-black dark:text-white">
                    Upload logo or drag it here
                  </p>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    PNG, JPG, SVG, or WebP · Saved in your browser
                  </p>
                </div>
              </button>
            )}
            {uploadError && (
              <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{uploadError}</p>
            )}
          </div>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Business / organization name
            </span>
            <input
              type="text"
              placeholder="e.g. Northside Studio"
              value={effectiveBrand.businessName}
              onChange={(e) => updateField('businessName', e.target.value)}
              className={inputClass}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Subtitle or contact line (optional)
            </span>
            <input
              type="text"
              placeholder="e.g. northsidestudio.com · hello@northside.co"
              value={effectiveBrand.subtitle}
              onChange={(e) => updateField('subtitle', e.target.value)}
              className={inputClass}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Footer note (optional)
            </span>
            <input
              type="text"
              placeholder="e.g. Confidentially prepared · Net 30"
              value={effectiveBrand.footerNote}
              onChange={(e) => updateField('footerNote', e.target.value)}
              className={inputClass}
            />
          </label>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-neutral-600 dark:text-neutral-400">
              Layout style
            </span>
            <div className="grid grid-cols-3 border border-neutral-300 dark:border-neutral-700">
              {STYLES.map((opt, idx) => {
                const active = effectiveBrand.style === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateField('style', opt.id)}
                    className={`cursor-pointer py-2 text-xs font-semibold transition-colors ${
                      idx > 0 ? 'border-l border-neutral-300 dark:border-neutral-700' : ''
                    } ${
                      active
                        ? 'bg-black text-white dark:bg-white dark:text-black'
                        : 'bg-white text-neutral-600 hover:text-black dark:bg-black dark:text-neutral-400 dark:hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Refined Printable Sheet Preview */}
        <div className="lg:col-span-7">
          <div className="mb-1.5 flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <ImageIcon className="h-3.5 w-3.5" strokeWidth={1.75} />
              Live print preview
            </span>
            <span className="font-mono text-[11px] tabular-nums">
              {landscape ? 'US Letter Landscape · 2200×1700' : 'US Letter Portrait · 1700×2200'}
            </span>
          </div>
          <div className="border border-neutral-300 bg-neutral-100 p-4 sm:p-6 dark:border-neutral-700 dark:bg-neutral-950">
            <div className={`mx-auto ${landscape ? 'max-w-full' : 'max-w-[560px]'}`}>
              <canvas
                ref={canvasRef}
                aria-label="Printable document preview"
                className="block h-auto w-full border border-neutral-300 bg-white dark:border-neutral-800"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
