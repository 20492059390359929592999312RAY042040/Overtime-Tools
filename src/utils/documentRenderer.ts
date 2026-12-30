import { PDFDocument } from 'pdf-lib';

export type DocumentStyle = 'classic' | 'executive' | 'minimal';

export interface BrandConfig {
  businessName: string;
  subtitle: string;
  logoDataUrl: string | null;
  style: DocumentStyle;
  footerNote: string;
}

export interface InvoiceDocumentData {
  kind: 'invoice';
  invoiceNumber: string;
  issueDate: string;
  toName: string;
  items: { description: string; qty: number; rate: number }[];
  taxRate: number;
}

export interface AgendaDocumentData {
  kind: 'agenda';
  title: string;
  date: string;
  items: { topic: string; owner: string; minutes: number }[];
}

export interface TimelineDocumentData {
  kind: 'timeline';
  title: string;
  tasks: { name: string; start: string; end: string }[];
}

export interface ExpenseDocumentData {
  kind: 'expenses';
  title: string;
  date: string;
  items: { label: string; category: string; amount: number }[];
}

export interface ScheduleDocumentData {
  kind: 'schedule';
  title: string;
  weekLabel: string;
  days: string[];
  rows: { name: string; shifts: Record<string, string> }[];
}

export type BusinessDocumentData =
  | InvoiceDocumentData
  | AgendaDocumentData
  | TimelineDocumentData
  | ExpenseDocumentData
  | ScheduleDocumentData;

interface Palette {
  bg: string;
  ink: string;
  muted: string;
  subtle: string;
  rule: string;
  ruleStrong: string;
  surface: string;
  bandBg: string;
  bandInk: string;
  bandMuted: string;
}

const FONT_DISPLAY = '"Manrope", system-ui, -apple-system, sans-serif';
const FONT_SANS = '"Public Sans", system-ui, -apple-system, sans-serif';
const FONT_MONO = '"IBM Plex Mono", ui-monospace, SFMono-Regular, monospace';

function getPalette(style: DocumentStyle): Palette {
  if (style === 'executive') {
    return {
      bg: '#FFFFFF',
      ink: '#0F1115',
      muted: '#52525B',
      subtle: '#71717A',
      rule: '#E4E4E7',
      ruleStrong: '#0F1115',
      surface: '#F4F4F5',
      bandBg: '#0F1115',
      bandInk: '#FFFFFF',
      bandMuted: '#A1A1AA',
    };
  }
  if (style === 'minimal') {
    return {
      bg: '#FFFFFF',
      ink: '#171717',
      muted: '#737373',
      subtle: '#A3A3A3',
      rule: '#EAEAEA',
      ruleStrong: '#D4D4D4',
      surface: '#FAFAFA',
      bandBg: '#FFFFFF',
      bandInk: '#171717',
      bandMuted: '#737373',
    };
  }
  return {
    bg: '#FFFFFF',
    ink: '#000000',
    muted: '#525252',
    subtle: '#737373',
    rule: '#E5E5E5',
    ruleStrong: '#000000',
    surface: '#F5F5F5',
    bandBg: '#FFFFFF',
    bandInk: '#000000',
    bandMuted: '#525252',
  };
}

export function isLandscapeDoc(doc: BusinessDocumentData): boolean {
  return doc.kind === 'timeline' || doc.kind === 'schedule';
}

function formatMoney(val: number): string {
  return val.toLocaleString(undefined, { style: 'currency', currency: 'USD' });
}

function formatDateDisplay(iso: string): string {
  if (!iso) return '';
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return iso;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 3
): string[] {
  const safe = (text || '').trim();
  if (!safe) return [''];
  const words = safe.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) {
        lines.push(current);
        current = word;
      } else {
        // Hard-break overly long word
        let chunk = '';
        for (const ch of word) {
          if (ctx.measureText(chunk + ch).width <= maxWidth) {
            chunk += ch;
          } else {
            if (chunk) lines.push(chunk);
            chunk = ch;
          }
        }
        current = chunk;
      }
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current) lines.push(current);

  if (lines.length > maxLines) {
    lines.length = maxLines;
  }

  // Ellipsize last line if content overflowed
  const joined = lines.join(' ');
  if (joined.length < safe.length && lines.length > 0) {
    let last = lines[lines.length - 1];
    while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
      last = last.slice(0, -1);
    }
    lines[lines.length - 1] = `${last.trimEnd()}…`;
  }

  return lines;
}

function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  const safe = (text || '').trim();
  if (ctx.measureText(safe).width <= maxWidth) return safe;
  let out = safe;
  while (out.length > 1 && ctx.measureText(`${out}…`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out.trimEnd()}…`;
}

function drawSpacedCaps(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  align: CanvasTextAlign,
  tracking: number
) {
  const upper = text.toUpperCase();
  const widths = Array.from(upper).map((ch) => ctx.measureText(ch).width);
  const totalWidth = widths.reduce((sum, w) => sum + w, 0) + tracking * Math.max(0, upper.length - 1);

  let cursor = x;
  if (align === 'right') cursor = x - totalWidth;
  else if (align === 'center') cursor = x - totalWidth / 2;

  const prevAlign = ctx.textAlign;
  ctx.textAlign = 'left';
  for (let i = 0; i < upper.length; i++) {
    ctx.fillText(upper[i], cursor, y);
    cursor += widths[i] + tracking;
  }
  ctx.textAlign = prevAlign;
}

function drawLogoInBox(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  maxW: number,
  maxH: number,
  withWhiteFrame: boolean
): number {
  const natW = img.naturalWidth || img.width || 1;
  const natH = img.naturalHeight || img.height || 1;
  const scale = Math.min(maxW / natW, maxH / natH);
  const drawW = natW * scale;
  const drawH = natH * scale;

  const prevSmooth = ctx.imageSmoothingEnabled;
  const prevQuality = ctx.imageSmoothingQuality;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (withWhiteFrame) {
    const pad = 16;
    const boxH = drawH + pad * 2;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x, y + (maxH + pad * 2 - boxH) / 2, drawW + pad * 2, boxH);
    ctx.drawImage(img, x + pad, y + (maxH + pad * 2 - boxH) / 2 + pad, drawW, drawH);
    ctx.imageSmoothingEnabled = prevSmooth;
    ctx.imageSmoothingQuality = prevQuality;
    return drawW + pad * 2;
  }

  ctx.drawImage(img, x, y + (maxH - drawH) / 2, drawW, drawH);
  ctx.imageSmoothingEnabled = prevSmooth;
  ctx.imageSmoothingQuality = prevQuality;
  return drawW;
}

function drawHeader(
  ctx: CanvasRenderingContext2D,
  W: number,
  margin: number,
  brand: BrandConfig,
  palette: Palette,
  logoImg: HTMLImageElement | null,
  docLabel: string,
  metaLines: string[]
): number {
  const isExec = brand.style === 'executive';
  const isLandscape = W > 1900;
  const logoMaxW = isLandscape ? 420 : 380;
  const logoMaxH = isLandscape ? 164 : 156;
  const bandHeight = isExec ? 292 : 260;
  const topY = isExec ? (bandHeight - (logoMaxH + 32)) / 2 : 76;

  if (isExec) {
    ctx.fillStyle = palette.bandBg;
    ctx.fillRect(0, 0, W, bandHeight);
  }

  // Left: prominent logo + business name + subtitle
  let textStartX = margin;
  let actualLogoBottom = topY;
  if (logoImg) {
    const usedW = drawLogoInBox(
      ctx,
      logoImg,
      margin,
      topY,
      logoMaxW,
      logoMaxH,
      isExec
    );
    actualLogoBottom = topY + (isExec ? logoMaxH + 32 : logoMaxH);
    textStartX = margin + usedW + 34;
  }

  // Reserve room for right-aligned doc label & meta
  const rightReserve = isLandscape ? 380 : 340;
  const maxBrandW = Math.max(260, W - margin - rightReserve - textStartX);
  const nameText = brand.businessName.trim() || 'Your Organization';
  const hasSubtitle = Boolean(brand.subtitle.trim());
  ctx.fillStyle = isExec ? palette.bandInk : palette.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = `${brand.style === 'minimal' ? '600' : '800'} 44px ${FONT_DISPLAY}`;
  const brandLines = wrapText(ctx, nameText, maxBrandW, 2);

  const blockH = brandLines.length * 50 + (hasSubtitle ? 32 : 0);
  const logoCenterY = logoImg
    ? topY + (isExec ? (logoMaxH + 32) / 2 : logoMaxH / 2)
    : isExec
      ? bandHeight / 2
      : topY + blockH / 2;

  let brandCursorY = Math.max(isExec ? 48 : topY, logoCenterY - blockH / 2);

  for (const line of brandLines) {
    ctx.fillText(line, textStartX, brandCursorY);
    brandCursorY += 50;
  }

  if (hasSubtitle) {
    ctx.fillStyle = isExec ? palette.bandMuted : palette.muted;
    ctx.font = `400 21px ${FONT_SANS}`;
    const subLines = wrapText(ctx, brand.subtitle.trim(), maxBrandW, 1);
    ctx.fillText(subLines[0], textStartX, brandCursorY + 4);
    brandCursorY += 32;
  }

  // Right: document type badge + meta lines
  const rightX = W - margin;
  const metaCount = metaLines.filter(Boolean).length;
  const metaBlockH = 34 + metaCount * 29;
  const metaTop = Math.max(isExec ? 58 : topY + 8, logoCenterY - metaBlockH / 2);
  ctx.fillStyle = isExec ? palette.bandInk : palette.ink;
  ctx.font = `600 18px ${FONT_MONO}`;
  drawSpacedCaps(ctx, docLabel, rightX, metaTop, 'right', 3.5);

  ctx.fillStyle = isExec ? palette.bandMuted : palette.muted;
  ctx.font = `400 20px ${FONT_MONO}`;
  ctx.textAlign = 'right';
  let metaY = metaTop + 34;
  for (const line of metaLines) {
    if (!line) continue;
    ctx.fillText(line, rightX, metaY);
    metaY += 29;
  }

  if (!isExec) {
    const ruleY = Math.max(bandHeight + 12, actualLogoBottom + 28, brandCursorY + 28, metaY + 24);
    ctx.fillStyle = palette.ruleStrong;
    ctx.fillRect(margin, ruleY, W - margin * 2, brand.style === 'minimal' ? 1.5 : 3);
    return ruleY + 48;
  }

  // Subtle accent line directly beneath dark band
  ctx.fillStyle = '#3F3F46';
  ctx.fillRect(0, bandHeight, W, 2);
  return bandHeight + 52;
}

function drawFooter(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  margin: number,
  brand: BrandConfig,
  palette: Palette,
  rightText: string
) {
  const footerLineY = H - 104;
  ctx.fillStyle = palette.rule;
  ctx.fillRect(margin, footerLineY, W - margin * 2, 1.5);

  ctx.textBaseline = 'top';
  ctx.font = `500 18px ${FONT_SANS}`;
  ctx.fillStyle = palette.muted;
  ctx.textAlign = 'left';

  const leftParts = [brand.businessName.trim() || 'Your Organization'];
  if (brand.footerNote.trim()) leftParts.push(brand.footerNote.trim());
  ctx.fillText(fitText(ctx, leftParts.join('  ·  '), W * 0.65), margin, footerLineY + 22);

  ctx.font = `400 16px ${FONT_MONO}`;
  ctx.fillStyle = palette.subtle;
  ctx.textAlign = 'right';
  ctx.fillText(rightText, W - margin, footerLineY + 24);
}

function drawInvoice(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  margin: number,
  brand: BrandConfig,
  palette: Palette,
  logoImg: HTMLImageElement | null,
  doc: InvoiceDocumentData
) {
  const contentW = W - margin * 2;
  let y = drawHeader(ctx, W, margin, brand, palette, logoImg, 'Invoice', [
    doc.invoiceNumber ? `# ${doc.invoiceNumber}` : '',
    doc.issueDate ? formatDateDisplay(doc.issueDate) : '',
  ]);

  // Bill To block
  ctx.fillStyle = palette.subtle;
  ctx.font = `600 15px ${FONT_MONO}`;
  drawSpacedCaps(ctx, 'Bill to', margin, y, 'left', 2.4);
  y += 28;
  ctx.fillStyle = palette.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = `700 30px ${FONT_DISPLAY}`;
  ctx.fillText(fitText(ctx, doc.toName || 'Client Name', contentW * 0.7), margin, y);
  y += 66;

  // Table header
  const colDescX = margin;
  const colQtyX = margin + contentW * 0.62;
  const colRateX = margin + contentW * 0.80;
  const colAmtX = W - margin;

  ctx.fillStyle = palette.surface;
  ctx.fillRect(margin, y, contentW, 48);
  ctx.fillStyle = palette.ruleStrong;
  ctx.fillRect(margin, y + 48, contentW, 2);

  ctx.fillStyle = palette.muted;
  ctx.font = `600 15px ${FONT_MONO}`;
  ctx.textBaseline = 'middle';
  drawSpacedCaps(ctx, 'Description', colDescX + 16, y + 24, 'left', 2);
  drawSpacedCaps(ctx, 'Qty', colQtyX, y + 24, 'right', 2);
  drawSpacedCaps(ctx, 'Rate', colRateX, y + 24, 'right', 2);
  drawSpacedCaps(ctx, 'Amount', colAmtX - 16, y + 24, 'right', 2);
  y += 50;

  // Items
  const bottomLimit = H - 350;
  const visibleItems = doc.items.length > 0 ? doc.items : [{ description: 'No items added', qty: 0, rate: 0 }];
  const rowStep = Math.min(74, Math.max(46, Math.floor((bottomLimit - y) / Math.max(visibleItems.length, 1))));
  const fontSize = rowStep < 56 ? 19 : 22;

  for (let i = 0; i < visibleItems.length; i++) {
    if (y + rowStep > bottomLimit) {
      ctx.fillStyle = palette.subtle;
      ctx.font = `400 18px ${FONT_SANS}`;
      ctx.textAlign = 'left';
      ctx.fillText(`+ ${visibleItems.length - i} more line items`, colDescX + 16, y + 16);
      y += 40;
      break;
    }

    const item = visibleItems[i];
    const lineTotal = (item.qty || 0) * (item.rate || 0);
    const midY = y + rowStep / 2;

    if (i % 2 === 1 && brand.style !== 'minimal') {
      ctx.fillStyle = '#FAFAFA';
      ctx.fillRect(margin, y, contentW, rowStep);
    }

    ctx.textBaseline = 'middle';
    ctx.fillStyle = palette.ink;
    ctx.textAlign = 'left';
    ctx.font = `500 ${fontSize}px ${FONT_SANS}`;
    ctx.fillText(fitText(ctx, item.description || 'Untitled item', contentW * 0.54), colDescX + 16, midY);

    ctx.font = `400 ${fontSize - 1}px ${FONT_MONO}`;
    ctx.textAlign = 'right';
    ctx.fillStyle = palette.muted;
    ctx.fillText(String(item.qty || 0), colQtyX, midY);
    ctx.fillText(formatMoney(item.rate || 0), colRateX, midY);

    ctx.fillStyle = palette.ink;
    ctx.font = `500 ${fontSize - 1}px ${FONT_MONO}`;
    ctx.fillText(formatMoney(lineTotal), colAmtX - 16, midY);

    y += rowStep;
    ctx.fillStyle = palette.rule;
    ctx.fillRect(margin, y, contentW, 1);
  }

  // Totals box
  const subtotal = doc.items.reduce((sum, item) => sum + (item.qty || 0) * (item.rate || 0), 0);
  const tax = subtotal * (Math.max(0, doc.taxRate || 0) / 100);
  const total = subtotal + tax;

  const totalsX = W - margin - 520;
  let ty = Math.max(y + 52, H - 350);

  ctx.textBaseline = 'middle';
  ctx.font = `400 22px ${FONT_SANS}`;
  ctx.fillStyle = palette.muted;
  ctx.textAlign = 'left';
  ctx.fillText('Subtotal', totalsX, ty);
  ctx.font = `500 22px ${FONT_MONO}`;
  ctx.fillStyle = palette.ink;
  ctx.textAlign = 'right';
  ctx.fillText(formatMoney(subtotal), colAmtX - 16, ty);
  ty += 48;

  ctx.font = `400 22px ${FONT_SANS}`;
  ctx.fillStyle = palette.muted;
  ctx.textAlign = 'left';
  ctx.fillText(`Tax (${Math.max(0, doc.taxRate || 0)}%)`, totalsX, ty);
  ctx.font = `500 22px ${FONT_MONO}`;
  ctx.fillStyle = palette.ink;
  ctx.textAlign = 'right';
  ctx.fillText(formatMoney(tax), colAmtX - 16, ty);
  ty += 38;

  ctx.fillStyle = palette.ruleStrong;
  ctx.fillRect(totalsX - 12, ty, 532, 2.5);
  ty += 48;

  if (brand.style === 'executive') {
    ctx.fillStyle = palette.bandBg;
    ctx.fillRect(totalsX - 24, ty - 34, 544, 72);
    ctx.fillStyle = palette.bandInk;
  } else {
    ctx.fillStyle = palette.ink;
  }
  ctx.font = `700 26px ${FONT_DISPLAY}`;
  ctx.textAlign = 'left';
  ctx.fillText('Total Due', totalsX, ty + 2);
  ctx.font = `700 32px ${FONT_MONO}`;
  ctx.textAlign = 'right';
  ctx.fillText(formatMoney(total), colAmtX - 16, ty + 2);

  drawFooter(
    ctx,
    W,
    H,
    margin,
    brand,
    palette,
    `Invoice ${doc.invoiceNumber || ''}  ·  ${formatDateDisplay(doc.issueDate)}`.trim()
  );
}

function drawAgenda(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  margin: number,
  brand: BrandConfig,
  palette: Palette,
  logoImg: HTMLImageElement | null,
  doc: AgendaDocumentData
) {
  const contentW = W - margin * 2;
  const totalMinutes = doc.items.reduce((sum, i) => sum + (i.minutes || 0), 0);
  let y = drawHeader(ctx, W, margin, brand, palette, logoImg, 'Meeting Agenda', [
    doc.date ? formatDateDisplay(doc.date) : '',
    `${totalMinutes} min total`,
  ]);

  // Title block
  ctx.fillStyle = palette.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = `800 44px ${FONT_DISPLAY}`;
  const titleLines = wrapText(ctx, doc.title || 'Meeting Agenda', contentW, 2);
  for (const line of titleLines) {
    ctx.fillText(line, margin, y);
    y += 52;
  }
  y += 20;

  // Quick summary strip
  ctx.fillStyle = palette.surface;
  ctx.fillRect(margin, y, contentW, 64);
  ctx.fillStyle = palette.rule;
  ctx.fillRect(margin, y, contentW, 1);
  ctx.fillRect(margin, y + 63, contentW, 1);

  ctx.textBaseline = 'middle';
  const stripY = y + 32;
  ctx.font = `600 14px ${FONT_MONO}`;
  ctx.fillStyle = palette.subtle;
  drawSpacedCaps(ctx, 'Date', margin + 20, stripY - 12, 'left', 2);
  drawSpacedCaps(ctx, 'Topics', margin + contentW * 0.36, stripY - 12, 'left', 2);
  drawSpacedCaps(ctx, 'Duration', margin + contentW * 0.68, stripY - 12, 'left', 2);

  ctx.font = `600 20px ${FONT_SANS}`;
  ctx.fillStyle = palette.ink;
  ctx.textAlign = 'left';
  ctx.fillText(formatDateDisplay(doc.date) || 'TBD', margin + 20, stripY + 13);
  ctx.font = `600 20px ${FONT_MONO}`;
  ctx.fillText(`${doc.items.length}`, margin + contentW * 0.36, stripY + 13);
  ctx.fillText(`${totalMinutes} min`, margin + contentW * 0.68, stripY + 13);
  y += 100;

  // Column header
  const colNumX = margin + 16;
  const colTopicX = margin + 84;
  const colOwnerX = margin + contentW * 0.66;
  const colTimeX = W - margin - 16;

  ctx.fillStyle = palette.subtle;
  ctx.font = `600 14px ${FONT_MONO}`;
  drawSpacedCaps(ctx, '#', colNumX, y, 'left', 2);
  drawSpacedCaps(ctx, 'Topic', colTopicX, y, 'left', 2);
  drawSpacedCaps(ctx, 'Owner', colOwnerX, y, 'left', 2);
  drawSpacedCaps(ctx, 'Time', colTimeX, y, 'right', 2);
  y += 22;
  ctx.fillStyle = palette.ruleStrong;
  ctx.fillRect(margin, y, contentW, 2);
  y += 10;

  // Agenda items
  const notesReserve = 340;
  const bottomLimit = H - notesReserve - 110;
  const items = doc.items.length > 0 ? doc.items : [{ topic: 'Open discussion', owner: 'All', minutes: 15 }];
  const rowStep = Math.min(88, Math.max(54, Math.floor((bottomLimit - y) / Math.max(items.length, 1))));
  const fontSize = rowStep < 66 ? 21 : 24;

  let elapsed = 0;
  for (let i = 0; i < items.length; i++) {
    if (y + rowStep > bottomLimit + 10) {
      ctx.fillStyle = palette.subtle;
      ctx.font = `400 18px ${FONT_SANS}`;
      ctx.textAlign = 'left';
      ctx.fillText(`+ ${items.length - i} more agenda items`, colTopicX, y + 18);
      y += 42;
      break;
    }

    const item = items[i];
    const mins = item.minutes || 0;
    const midY = y + rowStep / 2;

    if (i % 2 === 1 && brand.style !== 'minimal') {
      ctx.fillStyle = '#FAFAFA';
      ctx.fillRect(margin, y, contentW, rowStep);
    }

    ctx.textBaseline = 'middle';
    ctx.font = `600 20px ${FONT_MONO}`;
    ctx.fillStyle = palette.subtle;
    ctx.textAlign = 'left';
    ctx.fillText(String(i + 1).padStart(2, '0'), colNumX, midY);

    ctx.font = `600 ${fontSize}px ${FONT_DISPLAY}`;
    ctx.fillStyle = palette.ink;
    const topicText = fitText(ctx, item.topic || 'Untitled topic', contentW * 0.52);
    ctx.fillText(topicText, colTopicX, midY - (rowStep >= 72 ? 8 : 0));

    if (rowStep >= 72) {
      ctx.font = `400 15px ${FONT_MONO}`;
      ctx.fillStyle = palette.subtle;
      ctx.fillText(`+${elapsed}m → +${elapsed + mins}m`, colTopicX, midY + 19);
    }
    elapsed += mins;

    ctx.font = `500 ${fontSize - 3}px ${FONT_SANS}`;
    ctx.fillStyle = palette.muted;
    ctx.fillText(fitText(ctx, item.owner || '—', contentW * 0.18), colOwnerX, midY);

    ctx.font = `600 ${fontSize - 2}px ${FONT_MONO}`;
    ctx.fillStyle = palette.ink;
    ctx.textAlign = 'right';
    ctx.fillText(`${mins} min`, colTimeX, midY);

    y += rowStep;
    ctx.fillStyle = palette.rule;
    ctx.fillRect(margin, y, contentW, 1);
  }

  // Printable Notes & Action Items lined block
  const notesY = Math.max(y + 44, H - 390);
  if (notesY + 160 < H - 104) {
    ctx.fillStyle = palette.subtle;
    ctx.font = `600 15px ${FONT_MONO}`;
    ctx.textBaseline = 'top';
    drawSpacedCaps(ctx, 'Notes & Action Items', margin, notesY, 'left', 2.4);

    let lineY = notesY + 50;
    while (lineY < H - 135) {
      // small square checkbox on left for print writing
      ctx.strokeStyle = '#D4D4D4';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(margin, lineY - 18, 18, 18);

      ctx.fillStyle = '#E5E5E5';
      ctx.fillRect(margin + 34, lineY, contentW - 34, 1.5);
      lineY += 48;
    }
  }

  drawFooter(
    ctx,
    W,
    H,
    margin,
    brand,
    palette,
    `Meeting Agenda  ·  ${formatDateDisplay(doc.date)}`
  );
}

function drawTimeline(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  margin: number,
  brand: BrandConfig,
  palette: Palette,
  logoImg: HTMLImageElement | null,
  doc: TimelineDocumentData
) {
  const contentW = W - margin * 2;
  const timestamps = doc.tasks
    .flatMap((t) => [new Date(t.start).getTime(), new Date(t.end).getTime()])
    .filter((n) => Number.isFinite(n));
  const minTs = timestamps.length ? Math.min(...timestamps) : Date.now();
  const maxTs = timestamps.length ? Math.max(...timestamps) : minTs + 86400000 * 7;
  const span = Math.max(86400000, maxTs - minTs);

  const rangeStr = timestamps.length
    ? `${formatDateDisplay(new Date(minTs).toISOString().slice(0, 10))} – ${formatDateDisplay(new Date(maxTs).toISOString().slice(0, 10))}`
    : '';

  let y = drawHeader(ctx, W, margin, brand, palette, logoImg, 'Project Timeline', [
    rangeStr,
    `${doc.tasks.length} milestones`,
  ]);

  ctx.fillStyle = palette.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = `800 40px ${FONT_DISPLAY}`;
  ctx.fillText(fitText(ctx, doc.title || 'Project Timeline', contentW), margin, y);
  y += 74;

  // Layout split: left label column + right Gantt track
  const labelW = 460;
  const chartX = margin + labelW;
  const chartW = contentW - labelW;

  // Header strip & grid ticks
  ctx.fillStyle = palette.surface;
  ctx.fillRect(margin, y, contentW, 48);
  ctx.fillStyle = palette.ruleStrong;
  ctx.fillRect(margin, y + 48, contentW, 2);

  ctx.textBaseline = 'middle';
  ctx.fillStyle = palette.muted;
  ctx.font = `600 14px ${FONT_MONO}`;
  drawSpacedCaps(ctx, 'Milestone', margin + 16, y + 24, 'left', 2);

  const tickCount = 5;
  ctx.font = `500 14px ${FONT_MONO}`;
  ctx.fillStyle = palette.subtle;
  for (let i = 0; i <= tickCount; i++) {
    const frac = i / tickCount;
    const tx = chartX + frac * chartW;
    const dateIso = new Date(minTs + frac * span).toISOString().slice(0, 10);
    const shortDate = dateIso.slice(5); // MM-DD
    ctx.textAlign = i === 0 ? 'left' : i === tickCount ? 'right' : 'center';
    ctx.fillText(shortDate, tx, y + 24);
  }
  y += 50;

  // Task rows
  const bottomLimit = H - 150;
  const tasks = doc.tasks.length > 0 ? doc.tasks : [{ name: 'No tasks', start: '', end: '' }];
  const rowStep = Math.min(82, Math.max(50, Math.floor((bottomLimit - y) / Math.max(tasks.length, 1))));
  const chartTopY = y;

  // Draw vertical gridlines behind rows
  const gridBottom = Math.min(bottomLimit, y + rowStep * tasks.length);
  ctx.fillStyle = palette.rule;
  for (let i = 0; i <= tickCount; i++) {
    const tx = chartX + (i / tickCount) * chartW;
    ctx.fillRect(tx, chartTopY, 1, gridBottom - chartTopY);
  }

  for (let i = 0; i < tasks.length; i++) {
    if (y + rowStep > bottomLimit + 4) break;
    const t = tasks[i];
    const midY = y + rowStep / 2;

    if (i % 2 === 1 && brand.style !== 'minimal') {
      ctx.fillStyle = 'rgba(245, 245, 245, 0.7)';
      ctx.fillRect(margin, y, contentW, rowStep);
    }

    // Label
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = palette.ink;
    ctx.font = `600 22px ${FONT_DISPLAY}`;
    ctx.fillText(fitText(ctx, t.name || 'Untitled', labelW - 36), margin + 16, midY - 10);

    const s = new Date(t.start).getTime();
    const e = new Date(t.end).getTime();
    const valid = Number.isFinite(s) && Number.isFinite(e);
    const days = valid ? Math.max(1, Math.round(Math.abs(e - s) / 86400000) + 1) : 1;

    ctx.font = `400 15px ${FONT_MONO}`;
    ctx.fillStyle = palette.subtle;
    ctx.fillText(valid ? `${t.start} → ${t.end} (${days}d)` : 'Unscheduled', margin + 16, midY + 15);

    // Bar
    if (valid) {
      const leftFrac = Math.max(0, (Math.min(s, e) - minTs) / span);
      const widthFrac = Math.max(0.03, Math.abs(e - s) / span);
      const barX = chartX + leftFrac * chartW;
      const barW = Math.min(chartW - leftFrac * chartW, widthFrac * chartW);
      const barH = Math.min(34, rowStep - 22);
      ctx.fillStyle = brand.style === 'executive' ? '#18181B' : palette.ink;
      ctx.fillRect(barX, midY - barH / 2, Math.max(16, barW), barH);
    }

    y += rowStep;
    ctx.fillStyle = palette.rule;
    ctx.fillRect(margin, y, contentW, 1);
  }

  drawFooter(ctx, W, H, margin, brand, palette, `Project Timeline  ·  ${rangeStr}`);
}

function drawExpenses(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  margin: number,
  brand: BrandConfig,
  palette: Palette,
  logoImg: HTMLImageElement | null,
  doc: ExpenseDocumentData
) {
  const contentW = W - margin * 2;
  const total = doc.items.reduce((sum, i) => sum + (i.amount || 0), 0);

  let y = drawHeader(ctx, W, margin, brand, palette, logoImg, 'Expense Report', [
    doc.date ? formatDateDisplay(doc.date) : '',
    `${doc.items.length} entries`,
  ]);

  // Title + Total callout
  ctx.textBaseline = 'top';
  ctx.fillStyle = palette.ink;
  ctx.textAlign = 'left';
  ctx.font = `800 40px ${FONT_DISPLAY}`;
  ctx.fillText(fitText(ctx, doc.title || 'Expense Report', contentW * 0.6), margin, y + 6);

  ctx.textAlign = 'right';
  ctx.fillStyle = palette.subtle;
  ctx.font = `600 14px ${FONT_MONO}`;
  drawSpacedCaps(ctx, 'Total Expenses', W - margin, y, 'right', 2.4);
  ctx.fillStyle = palette.ink;
  ctx.font = `700 46px ${FONT_MONO}`;
  ctx.fillText(formatMoney(total), W - margin, y + 22);
  y += 108;

  // Category breakdown bars
  const map = new Map<string, number>();
  for (const item of doc.items) {
    map.set(item.category, (map.get(item.category) ?? 0) + (item.amount || 0));
  }
  const byCategory = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);

  if (byCategory.length > 0) {
    ctx.fillStyle = palette.surface;
    const blockH = 54 + byCategory.length * 40;
    ctx.fillRect(margin, y, contentW, blockH);
    ctx.fillStyle = palette.rule;
    ctx.fillRect(margin, y, contentW, 1);
    ctx.fillRect(margin, y + blockH, contentW, 1);

    ctx.fillStyle = palette.subtle;
    ctx.font = `600 14px ${FONT_MONO}`;
    drawSpacedCaps(ctx, 'Category Breakdown', margin + 24, y + 20, 'left', 2.2);
    let cy = y + 60;
    const barStartX = margin + 210;
    const barMaxW = contentW - 430;

    for (const [cat, amt] of byCategory) {
      const pct = total > 0 ? amt / total : 0;
      ctx.textBaseline = 'middle';
      ctx.font = `600 19px ${FONT_SANS}`;
      ctx.fillStyle = palette.ink;
      ctx.textAlign = 'left';
      ctx.fillText(cat, margin + 24, cy);

      ctx.fillStyle = '#E4E4E7';
      ctx.fillRect(barStartX, cy - 8, barMaxW, 16);
      ctx.fillStyle = palette.ink;
      ctx.fillRect(barStartX, cy - 8, Math.max(4, barMaxW * pct), 16);

      ctx.font = `500 18px ${FONT_MONO}`;
      ctx.textAlign = 'right';
      ctx.fillText(`${formatMoney(amt)}  (${Math.round(pct * 100)}%)`, W - margin - 24, cy);
      cy += 40;
    }

    y += blockH + 54;
  }

  // Itemized table
  const colDescX = margin + 16;
  const colCatX = margin + contentW * 0.56;
  const colAmtX = W - margin - 16;

  ctx.fillStyle = palette.subtle;
  ctx.font = `600 14px ${FONT_MONO}`;
  ctx.textBaseline = 'bottom';
  drawSpacedCaps(ctx, 'Description', colDescX, y + 18, 'left', 2);
  drawSpacedCaps(ctx, 'Category', colCatX, y + 18, 'left', 2);
  drawSpacedCaps(ctx, 'Amount', colAmtX, y + 18, 'right', 2);
  y += 28;
  ctx.fillStyle = palette.ruleStrong;
  ctx.fillRect(margin, y, contentW, 2);
  y += 6;

  const bottomLimit = H - 140;
  const items = doc.items.length > 0 ? doc.items : [{ label: 'No expenses', category: 'Other', amount: 0 }];
  const rowStep = Math.min(64, Math.max(42, Math.floor((bottomLimit - y) / Math.max(items.length, 1))));

  for (let i = 0; i < items.length; i++) {
    if (y + rowStep > bottomLimit) {
      ctx.fillStyle = palette.subtle;
      ctx.font = `400 18px ${FONT_SANS}`;
      ctx.textAlign = 'left';
      ctx.fillText(`+ ${items.length - i} more expenses`, colDescX, y + 20);
      break;
    }

    const item = items[i];
    const midY = y + rowStep / 2;

    if (i % 2 === 1 && brand.style !== 'minimal') {
      ctx.fillStyle = '#FAFAFA';
      ctx.fillRect(margin, y, contentW, rowStep);
    }

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.font = `500 21px ${FONT_SANS}`;
    ctx.fillStyle = palette.ink;
    ctx.fillText(fitText(ctx, item.label || 'Untitled expense', contentW * 0.50), colDescX, midY);

    ctx.font = `400 18px ${FONT_SANS}`;
    ctx.fillStyle = palette.muted;
    ctx.fillText(item.category, colCatX, midY);

    ctx.font = `600 20px ${FONT_MONO}`;
    ctx.fillStyle = palette.ink;
    ctx.textAlign = 'right';
    ctx.fillText(formatMoney(item.amount || 0), colAmtX, midY);

    y += rowStep;
    ctx.fillStyle = palette.rule;
    ctx.fillRect(margin, y, contentW, 1);
  }

  drawFooter(ctx, W, H, margin, brand, palette, `Expense Report  ·  ${formatDateDisplay(doc.date)}`);
}

function drawSchedule(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  margin: number,
  brand: BrandConfig,
  palette: Palette,
  logoImg: HTMLImageElement | null,
  doc: ScheduleDocumentData
) {
  const contentW = W - margin * 2;
  let y = drawHeader(ctx, W, margin, brand, palette, logoImg, 'Work Schedule', [
    doc.weekLabel || 'Weekly Schedule',
    `${doc.rows.length} staff`,
  ]);

  ctx.fillStyle = palette.ink;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.font = `800 40px ${FONT_DISPLAY}`;
  ctx.fillText(fitText(ctx, doc.title || 'Weekly Work Schedule', contentW), margin, y);
  y += 74;

  const nameColW = 300;
  const dayColW = (contentW - nameColW) / doc.days.length;
  const headerH = 56;
  const bottomLimit = H - 220;
  const rows = doc.rows.length > 0 ? doc.rows : [{ name: 'Team Member', shifts: {} }];
  const rowH = Math.min(82, Math.max(48, Math.floor((bottomLimit - y - headerH) / Math.max(rows.length, 1))));

  // Outer table top
  ctx.fillStyle = palette.surface;
  ctx.fillRect(margin, y, contentW, headerH);
  ctx.strokeStyle = palette.ruleStrong;
  ctx.lineWidth = 2;
  ctx.strokeRect(margin, y, contentW, headerH + rowH * Math.min(rows.length, Math.floor((bottomLimit - y - headerH) / rowH)));

  ctx.textBaseline = 'middle';
  ctx.font = `600 15px ${FONT_MONO}`;
  ctx.fillStyle = palette.ink;
  drawSpacedCaps(ctx, 'Team Member', margin + 20, y + headerH / 2, 'left', 2);

  for (let d = 0; d < doc.days.length; d++) {
    const cx = margin + nameColW + d * dayColW;
    ctx.fillStyle = palette.rule;
    ctx.fillRect(cx, y, 1, headerH);
    ctx.fillStyle = palette.ink;
    ctx.font = `600 16px ${FONT_MONO}`;
    drawSpacedCaps(ctx, doc.days[d], cx + dayColW / 2, y + headerH / 2, 'center', 2);
  }
  y += headerH;

  ctx.fillStyle = palette.ruleStrong;
  ctx.fillRect(margin, y, contentW, 2);

  const maxRows = Math.floor((bottomLimit - y) / rowH);
  for (let r = 0; r < Math.min(rows.length, maxRows); r++) {
    const row = rows[r];
    const midY = y + rowH / 2;

    if (r % 2 === 1 && brand.style !== 'minimal') {
      ctx.fillStyle = '#FAFAFA';
      ctx.fillRect(margin + 1, y + 1, contentW - 2, rowH - 1);
    }

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = palette.ink;
    ctx.font = `700 22px ${FONT_DISPLAY}`;
    ctx.fillText(fitText(ctx, row.name || 'Staff', nameColW - 36), margin + 20, midY);

    for (let d = 0; d < doc.days.length; d++) {
      const dayKey = doc.days[d];
      const val = (row.shifts[dayKey] ?? '').trim();
      const cx = margin + nameColW + d * dayColW;

      ctx.fillStyle = palette.rule;
      ctx.fillRect(cx, y, 1, rowH);

      ctx.textAlign = 'center';
      if (val) {
        ctx.fillStyle = palette.ink;
        ctx.font = `600 20px ${FONT_MONO}`;
        ctx.fillText(fitText(ctx, val, dayColW - 20), cx + dayColW / 2, midY);
      } else {
        ctx.fillStyle = '#C4C4C8';
        ctx.font = `400 16px ${FONT_MONO}`;
        ctx.fillText('Off', cx + dayColW / 2, midY);
      }
    }

    y += rowH;
    ctx.fillStyle = palette.rule;
    ctx.fillRect(margin, y, contentW, 1);
  }

  // Notes strip below schedule
  const notesY = Math.max(y + 40, H - 180);
  if (notesY + 30 < H - 104) {
    ctx.fillStyle = palette.subtle;
    ctx.font = `600 14px ${FONT_MONO}`;
    ctx.textBaseline = 'top';
    drawSpacedCaps(ctx, 'Schedule Notes', margin, notesY, 'left', 2);
    ctx.fillStyle = palette.rule;
    ctx.fillRect(margin + 210, notesY + 14, contentW - 210, 1.5);
  }

  drawFooter(ctx, W, H, margin, brand, palette, `Work Schedule  ·  ${doc.weekLabel || 'Weekly'}`);
}

export async function renderBusinessDocumentCanvas(
  canvas: HTMLCanvasElement,
  brand: BrandConfig,
  doc: BusinessDocumentData
): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const landscape = isLandscapeDoc(doc);
  const W = landscape ? 2200 : 1700;
  const H = landscape ? 1700 : 2200;
  const margin = landscape ? 104 : 112;

  canvas.width = W;
  canvas.height = H;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const palette = getPalette(brand.style);
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, W, H);

  const logoImg = brand.logoDataUrl ? await loadImage(brand.logoDataUrl) : null;

  if (doc.kind === 'invoice') {
    drawInvoice(ctx, W, H, margin, brand, palette, logoImg, doc);
  } else if (doc.kind === 'agenda') {
    drawAgenda(ctx, W, H, margin, brand, palette, logoImg, doc);
  } else if (doc.kind === 'timeline') {
    drawTimeline(ctx, W, H, margin, brand, palette, logoImg, doc);
  } else if (doc.kind === 'expenses') {
    drawExpenses(ctx, W, H, margin, brand, palette, logoImg, doc);
  } else {
    drawSchedule(ctx, W, H, margin, brand, palette, logoImg, doc);
  }
}

export function slugifyFilename(value: string): string {
  return (value || 'document')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'document';
}

export async function downloadCanvasPng(canvas: HTMLCanvasElement, filename: string): Promise<void> {
  const dataUrl = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename.endsWith('.png') ? filename : `${filename}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export async function downloadCanvasPdf(
  canvas: HTMLCanvasElement,
  filename: string,
  landscape: boolean
): Promise<void> {
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return;
  const pngBytes = new Uint8Array(await blob.arrayBuffer());

  const pdfDoc = await PDFDocument.create();
  const pageW = landscape ? 792 : 612;
  const pageH = landscape ? 612 : 792;
  const page = pdfDoc.addPage([pageW, pageH]);
  const embedded = await pdfDoc.embedPng(pngBytes);
  page.drawImage(embedded, { x: 0, y: 0, width: pageW, height: pageH });

  const pdfBytes = await pdfDoc.save();
  const pdfBlob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
  const url = URL.createObjectURL(pdfBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function printCanvasImage(canvas: HTMLCanvasElement, title: string, landscape: boolean): void {
  const dataUrl = canvas.toDataURL('image/png');
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const frameDoc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!frameDoc) {
    document.body.removeChild(iframe);
    return;
  }

  frameDoc.open();
  frameDoc.write(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${title.replace(/[<>&"]/g, '')}</title>
    <style>
      @page { size: letter ${landscape ? 'landscape' : 'portrait'}; margin: 0; }
      html, body { margin: 0; padding: 0; background: #fff; }
      img { display: block; width: 100%; height: auto; }
    </style>
  </head>
  <body>
    <img id="doc" src="${dataUrl}" alt="" />
  </body>
</html>`);
  frameDoc.close();

  const img = frameDoc.getElementById('doc') as HTMLImageElement | null;
  const cleanup = () => {
    setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 1000);
  };

  const triggerPrint = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      cleanup();
    }
  };

  if (img && img.complete) {
    setTimeout(triggerPrint, 80);
  } else if (img) {
    img.onload = () => setTimeout(triggerPrint, 80);
    img.onerror = cleanup;
  } else {
    cleanup();
  }
}
