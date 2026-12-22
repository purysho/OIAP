import { PDFDocument, PDFFont, PDFPage, RGB, rgb } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import { LAST_VERIFIED_DATE } from '../data/officialRules';
import { WorksheetBlock, WorksheetDefinition } from '../data/worksheets';
import { PdfFontId, WorksheetFontBytes, loadWorksheetFontBytes } from './pdfFonts';

export interface WorksheetPdfResult {
  bytes: Uint8Array;
  blob: Blob;
  fileName: string;
  pageCount: number;
}

/** A4 in PostScript points. */
export const A4_WIDTH_PT = 595.28;
export const A4_HEIGHT_PT = 841.89;

const PAGE_W = A4_WIDTH_PT;
const PAGE_H = A4_HEIGHT_PT;
const MARGIN_X = 44;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
/** Distance of the footer rule and footer text from the bottom edge, in points. */
const FOOTER_RULE_FROM_BOTTOM = 36;
const FOOTER_BASELINE_FROM_BOTTOM = 22;
/** Lowest top-down y at which body content may end. */
const CONTENT_BOTTOM_Y = PAGE_H - 52;

const NAVY = rgb(0.078, 0.231, 0.427); // #143B6D
const TEAL = rgb(0.11, 0.486, 0.478); // #1C7C7A
const INK = rgb(0.122, 0.161, 0.216); // #1F2937
const MUTED = rgb(0.357, 0.396, 0.467); // #5B6577
const BORDER_RGB = rgb(0.788, 0.824, 0.871); // #C9D2DE
const SOFT = rgb(0.949, 0.965, 0.973); // #F2F6F8
const WHITE = rgb(1, 1, 1);

export const FOOTER_TEXT = `OAIP · Local-first worksheet · Rules baseline ${LAST_VERIFIED_DATE} · Verify official dates before relying on them.`;

/** Fixed labels drawn by the layout engine. Tests check that the bundled fonts cover every character. */
export const WORKSHEET_LAYOUT_LITERALS: readonly string[] = [
  'OA',
  'OAIP · Adviser Worksheet',
  'Oxbridge Admissions Intelligence Programme',
  'Continued from previous page',
  'Time: ',
  'Student',
  'Adviser',
  'Date',
  'Page ',
  ' (continued)',
  FOOTER_TEXT
];

type FontFamily = 'sans' | 'serif';

interface TextStyle {
  family: FontFamily;
  weight: 400 | 500 | 600 | 700;
  size: number;
  color: RGB;
}

const sans = (size: number, color: RGB, weight: TextStyle['weight'] = 400): TextStyle => ({
  family: 'sans',
  weight,
  size,
  color
});
const serif = (size: number, color: RGB, weight: TextStyle['weight'] = 600): TextStyle => ({
  family: 'serif',
  weight,
  size,
  color
});

/** True for CJK ideographs, CJK punctuation and Hangul — rendered with the bundled Noto Sans SC subset. */
export function isCjkCodePoint(codePoint: number): boolean {
  return (
    (codePoint >= 0x2e80 && codePoint <= 0x9fff) ||
    (codePoint >= 0xf900 && codePoint <= 0xfaff) ||
    (codePoint >= 0xff00 && codePoint <= 0xffef) ||
    (codePoint >= 0x3000 && codePoint <= 0x303f) ||
    (codePoint >= 0xac00 && codePoint <= 0xd7af)
  );
}

function fontIdForChar(codePoint: number, style: TextStyle): PdfFontId {
  if (isCjkCodePoint(codePoint)) {
    return style.weight >= 600 ? 'cjkBold' : 'cjkRegular';
  }
  if (style.family === 'serif') {
    return style.weight >= 700 ? 'serifBold' : 'serifSemiBold';
  }
  if (style.weight >= 700) return 'sansBold';
  if (style.weight >= 500) return 'sansMedium';
  return 'sansRegular';
}

export interface TextRun {
  text: string;
  fontId: PdfFontId;
}

/** Splits a string into runs that each use a single bundled font. */
export function splitTextRuns(text: string, style: Pick<TextStyle, 'family' | 'weight'>): TextRun[] {
  const runs: TextRun[] = [];
  let current = '';
  let currentFont: PdfFontId | null = null;
  for (const char of text) {
    const fontId = fontIdForChar(char.codePointAt(0) ?? 0, {
      family: style.family,
      weight: style.weight,
      size: 0,
      color: INK
    });
    if (fontId !== currentFont) {
      if (current && currentFont) runs.push({ text: current, fontId: currentFont });
      current = char;
      currentFont = fontId;
    } else {
      current += char;
    }
  }
  if (current && currentFont) runs.push({ text: current, fontId: currentFont });
  return runs;
}

/** Splits text into breakable tokens: Latin words, single spaces, and single CJK characters. */
export function tokenizeForWrap(text: string): string[] {
  const tokens: string[] = [];
  let word = '';
  const flush = () => {
    if (word) {
      tokens.push(word);
      word = '';
    }
  };
  for (const char of text) {
    const cp = char.codePointAt(0) ?? 0;
    if (char === ' ' || char === '\t') {
      flush();
      tokens.push(' ');
    } else if (isCjkCodePoint(cp)) {
      flush();
      tokens.push(char);
    } else {
      word += char;
    }
  }
  flush();
  return tokens;
}

/**
 * Greedy line wrapping driven by a caller-supplied width measurement. Keeps
 * Latin words intact where possible, breaks CJK between characters, and hard
 * breaks any single token that is wider than the line.
 */
export function wrapTextWithMeasure(
  text: string,
  maxWidth: number,
  measure: (value: string) => number
): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split('\n')) {
    const trimmed = paragraph.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }
    let line = '';
    for (const token of tokenizeForWrap(trimmed)) {
      if (token === ' ') {
        if (line && measure(`${line} `) <= maxWidth) line += ' ';
        continue;
      }
      const candidate = line + token;
      if (measure(candidate) <= maxWidth) {
        line = candidate;
        continue;
      }
      if (line) lines.push(line.replace(/[ \t]+$/, ''));
      line = '';
      if (measure(token) > maxWidth) {
        let piece = '';
        for (const char of token) {
          if (piece && measure(piece + char) > maxWidth) {
            lines.push(piece);
            piece = char;
          } else {
            piece += char;
          }
        }
        line = piece;
      } else {
        line = token;
      }
    }
    if (line) lines.push(line.replace(/[ \t]+$/, ''));
  }
  return lines.length > 0 ? lines : [''];
}

function sanitizeFileName(worksheet: WorksheetDefinition): string {
  const slug = worksheet.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
    .replace(/-+$/, '');
  return `oaip-${worksheet.id}-${slug || 'worksheet'}.pdf`;
}

/**
 * Top-down layout engine. Every coordinate passed to its helpers is measured
 * from the top edge of the page in points; conversion to PDF's bottom-up
 * coordinate space happens in one place (`pageY`).
 */
class WorksheetLayout {
  private readonly page: PDFPage;
  private readonly fonts: Record<PdfFontId, PDFFont>;
  private readonly worksheet: WorksheetDefinition;
  private y = 0;
  private pageNumber = 0;
  private finishedPages: PDFPage[] = [];

  constructor(doc: PDFDocument, fonts: Record<PdfFontId, PDFFont>, worksheet: WorksheetDefinition) {
    this.fonts = fonts;
    this.worksheet = worksheet;
    this.page = doc.addPage([PAGE_W, PAGE_H]);
  }

  private pageY(yFromTop: number): number {
    return PAGE_H - yFromTop;
  }

  measure(text: string, style: TextStyle): number {
    let total = 0;
    for (const run of splitTextRuns(text, style)) {
      total += this.fonts[run.fontId].widthOfTextAtSize(run.text, style.size);
    }
    return total;
  }

  wrap(text: string, maxWidth: number, style: TextStyle): string[] {
    return wrapTextWithMeasure(text, maxWidth, (value) => this.measure(value, style));
  }

  /** Draws a single line, mixing Latin and CJK fonts as needed. `topY` is the top of the line box. */
  drawLine(
    text: string,
    x: number,
    topY: number,
    style: TextStyle,
    align: 'left' | 'right' = 'left'
  ): void {
    if (!text) return;
    const baseline = this.pageY(topY + style.size * 0.92);
    let cursor = x;
    if (align === 'right') cursor = x - this.measure(text, style);
    for (const run of splitTextRuns(text, style)) {
      this.page.drawText(run.text, {
        x: cursor,
        y: baseline,
        size: style.size,
        font: this.fonts[run.fontId],
        color: style.color
      });
      cursor += this.fonts[run.fontId].widthOfTextAtSize(run.text, style.size);
    }
  }

  drawHLine(yFromTop: number, thickness: number, color: RGB, x1 = MARGIN_X, x2 = MARGIN_X + CONTENT_W): void {
    this.page.drawLine({
      start: { x: x1, y: this.pageY(yFromTop) },
      end: { x: x2, y: this.pageY(yFromTop) },
      thickness,
      color
    });
  }

  drawVLine(x: number, topY: number, bottomY: number, thickness: number, color: RGB): void {
    this.page.drawLine({
      start: { x, y: this.pageY(topY) },
      end: { x, y: this.pageY(bottomY) },
      thickness,
      color
    });
  }

  private drawFooter(): void {
    const ruleY = PAGE_H - FOOTER_RULE_FROM_BOTTOM;
    this.drawHLine(ruleY, 0.6, BORDER_RGB);
    this.page.drawText(FOOTER_TEXT, {
      x: MARGIN_X,
      y: FOOTER_BASELINE_FROM_BOTTOM,
      size: 6.3,
      font: this.fonts.sansMedium,
      color: MUTED
    });
    const pageLabel = `Page ${this.pageNumber}`;
    const labelWidth = this.fonts.sansBold.widthOfTextAtSize(pageLabel, 6.9);
    this.page.drawText(pageLabel, {
      x: PAGE_W - MARGIN_X - labelWidth,
      y: FOOTER_BASELINE_FROM_BOTTOM,
      size: 6.9,
      font: this.fonts.sansBold,
      color: NAVY
    });
  }

  private startPage(isFirst: boolean): void {
    this.pageNumber += 1;
    this.y = this.drawHeader(isFirst);
  }

  private finishPage(): void {
    this.drawFooter();
    this.finishedPages.push(this.page);
  }

  private ensureSpace(needed: number): void {
    if (this.y + needed > CONTENT_BOTTOM_Y) {
      this.finishPage();
      this.startPage(false);
    }
  }

  private drawHeader(isFirst: boolean): number {
    // Monogram
    const monoTop = 29;
    const monoSize = 24;
    this.page.drawRectangle({
      x: MARGIN_X,
      y: this.pageY(monoTop + monoSize),
      width: monoSize,
      height: monoSize,
      color: NAVY
    });
    const logoStyle = serif(11.5, WHITE, 700);
    const logoWidth = this.measure('OA', logoStyle);
    this.drawLine('OA', MARGIN_X + monoSize / 2 - logoWidth / 2, monoTop + 5.2, logoStyle);

    this.drawLine('OAIP · Adviser Worksheet', MARGIN_X + 32, monoTop, sans(8.6, NAVY, 700));
    this.drawLine(
      isFirst ? 'Oxbridge Admissions Intelligence Programme' : 'Continued from previous page',
      MARGIN_X + 32,
      monoTop + 11.5,
      sans(7.1, MUTED, 500)
    );
    this.drawLine(`Time: ${this.worksheet.timeEstimate}`, MARGIN_X + CONTENT_W, monoTop + 1, sans(7.4, MUTED, 500), 'right');

    this.drawHLine(68, 1.2, TEAL);

    let y = 88;
    if (isFirst) {
      const titleStyle = serif(17, NAVY, 600);
      const titleLines = this.wrap(this.worksheet.title, CONTENT_W, titleStyle);
      const titleLineH = 21;
      titleLines.forEach((line, index) => this.drawLine(line, MARGIN_X, y + index * titleLineH, titleStyle));
      y += (titleLines.length - 1) * titleLineH + titleStyle.size + 12;

      const purposeStyle = sans(9, MUTED, 400);
      const purposeLines = this.wrap(this.worksheet.purpose, CONTENT_W, purposeStyle);
      const purposeLineH = 13.2;
      purposeLines.forEach((line, index) => this.drawLine(line, MARGIN_X, y + index * purposeLineH, purposeStyle));
      y += (purposeLines.length - 1) * purposeLineH + purposeStyle.size + 11;

      // Student / Adviser / Date line
      const labelStyle = sans(7.4, NAVY, 700);
      const colWidth = CONTENT_W / 3;
      ['Student', 'Adviser', 'Date'].forEach((label, index) => {
        const x = MARGIN_X + index * colWidth;
        this.drawLine(label, x, y, labelStyle);
        const labelWidth = this.measure(label, labelStyle);
        this.page.drawLine({
          start: { x: x + labelWidth + 4, y: this.pageY(y + labelStyle.size * 0.95) },
          end: { x: x + colWidth - 12, y: this.pageY(y + labelStyle.size * 0.95) },
          thickness: 0.6,
          color: BORDER_RGB
        });
      });
      y += 13;
      this.drawHLine(y, 0.6, BORDER_RGB);
      y += 16;
    } else {
      const contStyle = serif(11.5, NAVY, 600);
      const contLines = this.wrap(`${this.worksheet.title} (continued)`, CONTENT_W, contStyle);
      contLines.slice(0, 2).forEach((line, index) => {
        this.drawLine(line, MARGIN_X, y + index * 15, contStyle);
      });
      y += (Math.min(contLines.length, 2) - 1) * 15 + contStyle.size + 11;
    }
    return y;
  }

  private drawSectionTitle(title: string): void {
    const style = sans(10.4, NAVY, 700);
    const lines = this.wrap(title, CONTENT_W, style);
    const lineH = 13.6;
    this.ensureSpace(lines.length * lineH + 5);
    lines.forEach((line, index) => this.drawLine(line, MARGIN_X, this.y + index * lineH, style));
    this.y += lines.length * lineH + 2;
  }

  private drawIntro(text: string): void {
    const style = sans(8.8, INK, 400);
    const padX = 11;
    const padY = 8;
    const barWidth = 2.6;
    const lineH = 12.8;
    const lines = this.wrap(text, CONTENT_W - barWidth - padX * 2, style);
    const boxHeight = lines.length * lineH + padY * 2 - 1;
    this.ensureSpace(boxHeight + 11);
    const top = this.y;
    this.page.drawRectangle({
      x: MARGIN_X,
      y: this.pageY(top + boxHeight),
      width: CONTENT_W,
      height: boxHeight,
      color: SOFT
    });
    this.page.drawRectangle({
      x: MARGIN_X,
      y: this.pageY(top + boxHeight),
      width: barWidth,
      height: boxHeight,
      color: TEAL
    });
    lines.forEach((line, index) => {
      this.drawLine(line, MARGIN_X + barWidth + padX, top + padY + index * lineH, style);
    });
    this.y = top + boxHeight + 11;
  }

  private drawWritingLines(count: number): void {
    for (let index = 0; index < count; index += 1) {
      this.ensureSpace(26);
      this.y += 24;
      this.drawHLine(this.y, 0.6, BORDER_RGB);
    }
    this.y += 9;
  }

  private drawChecklist(title: string, items: string[]): void {
    this.drawSectionTitle(title);
    const style = sans(8.8, INK, 400);
    const lineH = 12.4;
    const boxSize = 9.4;
    items.forEach((item) => {
      const lines = this.wrap(item, CONTENT_W - 19, style);
      const itemHeight = lines.length * lineH + 4.5;
      this.ensureSpace(itemHeight + 1);
      const top = this.y;
      this.page.drawRectangle({
        x: MARGIN_X,
        y: this.pageY(top + boxSize + 0.6),
        width: boxSize,
        height: boxSize,
        borderColor: NAVY,
        borderWidth: 0.9
      });
      lines.forEach((line, index) => {
        this.drawLine(line, MARGIN_X + 19, top + index * lineH, style);
      });
      this.y = top + itemHeight;
    });
    this.y += 7;
  }

  private drawTable(block: Extract<WorksheetBlock, { type: 'table' }>): void {
    if (block.title) this.drawSectionTitle(block.title);

    const colCount = block.columns.length;
    const rawWidths = block.widths && block.widths.length === colCount ? block.widths : block.columns.map(() => 1);
    const totalWeight = rawWidths.reduce((sum, weight) => sum + weight, 0) || 1;
    const colWidths = rawWidths.map((weight) => (weight / totalWeight) * CONTENT_W);
    const padX = 5;
    const padY = 4.6;
    const lineH = 10.6;
    const cellStyle = sans(8, INK, 400);
    const headerStyle = sans(8, WHITE, 700);
    // Data-file minRowHeight values were authored against a 2× canvas; halving them gives sensible points.
    const minRowHeight = (block.minRowHeight ?? 40) * 0.5;

    const wrapRow = (cells: string[], style: TextStyle): string[][] =>
      cells.map((cell, index) => this.wrap(cell, colWidths[index] - padX * 2, style));

    const rowHeightFor = (wrapped: string[][], isHeader: boolean): number => {
      const lineCount = Math.max(1, ...wrapped.map((lines) => lines.length));
      const natural = lineCount * lineH + padY * 2;
      return isHeader ? natural : Math.max(minRowHeight, natural);
    };

    const drawRow = (wrapped: string[][], style: TextStyle, isHeader: boolean): void => {
      const rowHeight = rowHeightFor(wrapped, isHeader);
      const top = this.y;
      const bottom = top + rowHeight;
      const ruleColor = isHeader ? NAVY : BORDER_RGB;
      const ruleWidth = isHeader ? 0.8 : 0.6;

      if (isHeader) {
        this.page.drawRectangle({
          x: MARGIN_X,
          y: this.pageY(bottom),
          width: CONTENT_W,
          height: rowHeight,
          color: NAVY
        });
      }
      this.drawHLine(bottom, ruleWidth, ruleColor);

      let edgeX = MARGIN_X;
      for (let col = 0; col <= colCount; col += 1) {
        this.drawVLine(edgeX, top, bottom, ruleWidth, ruleColor);
        if (col < colCount) edgeX += colWidths[col];
      }

      let cellX = MARGIN_X;
      wrapped.forEach((lines, index) => {
        lines.forEach((line, lineIndex) => {
          this.drawLine(line, cellX + padX, top + padY + lineIndex * lineH, style);
        });
        cellX += colWidths[index];
      });

      this.y = bottom;
    };

    const headerWrapped = wrapRow(block.columns, headerStyle);
    const headerHeight = rowHeightFor(headerWrapped, true);

    this.ensureSpace(headerHeight + 20);
    drawRow(headerWrapped, headerStyle, true);

    for (const row of block.rows) {
      const cells = block.columns.map((_, index) => row[index] ?? '');
      const wrapped = wrapRow(cells, cellStyle);
      const rowHeight = rowHeightFor(wrapped, false);
      if (this.y + rowHeight > CONTENT_BOTTOM_Y) {
        this.finishPage();
        this.startPage(false);
        drawRow(headerWrapped, headerStyle, true);
      }
      drawRow(wrapped, cellStyle, false);
    }

    this.y += 11;
  }

  private drawBlock(block: WorksheetBlock): void {
    switch (block.type) {
      case 'intro':
        this.drawIntro(block.text);
        break;
      case 'fields':
        this.drawSectionTitle(block.label);
        this.drawWritingLines(block.lines);
        break;
      case 'notes':
        this.drawSectionTitle(block.hint ? `${block.title} — ${block.hint}` : block.title);
        this.drawWritingLines(block.lines);
        break;
      case 'checklist':
        this.drawChecklist(block.title, block.items);
        break;
      case 'table':
        this.drawTable(block);
        break;
    }
  }

  render(blocks: WorksheetBlock[]): PDFPage[] {
    this.startPage(true);
    for (const block of blocks) {
      this.drawBlock(block);
    }
    this.finishPage();
    return this.finishedPages;
  }
}

async function embedWorksheetFonts(doc: PDFDocument, bytes: WorksheetFontBytes): Promise<Record<PdfFontId, PDFFont>> {
  doc.registerFontkit(fontkit);
  const entries = await Promise.all(
    (Object.keys(bytes) as PdfFontId[]).map(async (id) => {
      const font = await doc.embedFont(bytes[id], { subset: true });
      return [id, font] as const;
    })
  );
  return Object.fromEntries(entries) as Record<PdfFontId, PDFFont>;
}

/**
 * Builds a text-based (selectable, searchable) A4 worksheet PDF. Works in any
 * environment with pdf-lib — the browser passes fonts fetched from `/fonts/`,
 * while tests pass font bytes read from disk.
 */
export async function buildWorksheetPdfWithFonts(
  worksheet: WorksheetDefinition,
  fontBytes: WorksheetFontBytes
): Promise<WorksheetPdfResult> {
  const doc = await PDFDocument.create();
  const fonts = await embedWorksheetFonts(doc, fontBytes);
  const layout = new WorksheetLayout(doc, fonts, worksheet);
  const pages = layout.render(worksheet.blocks);

  doc.setTitle(`OAIP Worksheet — ${worksheet.title}`);
  doc.setAuthor('OAIP — Oxbridge Admissions Intelligence Programme');
  doc.setSubject(worksheet.purpose);
  doc.setKeywords(['OAIP', 'Oxbridge', 'admissions', 'worksheet', 'adviser']);
  doc.setCreator('OAIP — Oxbridge Admissions Intelligence Programme');
  doc.setProducer('OAIP (pdf-lib)');
  doc.setCreationDate(new Date());

  const saved = await doc.save();
  const bytes = new Uint8Array(saved);
  return {
    bytes,
    blob: new Blob([bytes], { type: 'application/pdf' }),
    fileName: sanitizeFileName(worksheet),
    pageCount: pages.length
  };
}

/** Browser entry point: loads the bundled fonts, then builds the worksheet PDF. */
export async function buildWorksheetPdf(worksheet: WorksheetDefinition): Promise<WorksheetPdfResult> {
  const fontBytes = await loadWorksheetFontBytes();
  return buildWorksheetPdfWithFonts(worksheet, fontBytes);
}

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}
