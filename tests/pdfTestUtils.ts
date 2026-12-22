import { readFileSync } from 'node:fs';
import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFName,
  PDFNumber,
  PDFRawStream,
  decodePDFRawStream
} from 'pdf-lib';
import { PdfFontId, WorksheetFontBytes } from '../src/utils/pdfFonts';

export const FONT_FILES: Record<PdfFontId, string> = {
  sansRegular: 'dmsans-400.ttf',
  sansMedium: 'dmsans-500.ttf',
  sansBold: 'dmsans-700.ttf',
  serifSemiBold: 'sourceserif-600.ttf',
  serifBold: 'sourceserif-700.ttf',
  cjkRegular: 'notosanssc-400.ttf',
  cjkBold: 'notosanssc-700.ttf'
};

/** Loads the bundled PDF fonts from disk (the same bytes the browser fetches from /fonts/). */
export function readBundledFonts(): WorksheetFontBytes {
  const dir = new URL('../public/fonts/', import.meta.url);
  const entries = (Object.keys(FONT_FILES) as PdfFontId[]).map((id) => [
    id,
    new Uint8Array(readFileSync(new URL(FONT_FILES[id], dir)))
  ]);
  return Object.fromEntries(entries) as WorksheetFontBytes;
}

export function loadFontCoverage(): { note: string; fonts: Record<string, number[]> } {
  const raw = readFileSync(new URL('../public/fonts/coverage.json', import.meta.url), 'utf8');
  return JSON.parse(raw) as { note: string; fonts: Record<string, number[]> };
}

function decodeStream(stream: PDFRawStream): string {
  const bytes = decodePDFRawStream(stream).decode();
  return new TextDecoder('latin1').decode(bytes);
}

function hexToUtf16(hex: string): string {
  let out = '';
  for (let i = 0; i + 3 < hex.length; i += 4) {
    out += String.fromCharCode(parseInt(hex.slice(i, i + 4), 16));
  }
  return out;
}

/** Parses a ToUnicode CMap stream into glyph id → text. */
export function parseToUnicodeCMap(cmap: string): Map<number, string> {
  const map = new Map<number, string>();
  for (const block of cmap.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) {
    for (const match of block[1].matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g)) {
      map.set(parseInt(match[1], 16), hexToUtf16(match[2]));
    }
  }
  for (const block of cmap.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
    for (const match of block[1].matchAll(
      /<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*(?:<([0-9A-Fa-f]+)>|\[([^\]]*)\])/g
    )) {
      const start = parseInt(match[1], 16);
      const end = parseInt(match[2], 16);
      if (match[3]) {
        const base = hexToUtf16(match[3]);
        for (let gid = start; gid <= end; gid += 1) {
          const lastCode = base.charCodeAt(base.length - 1) + (gid - start);
          map.set(gid, base.slice(0, -1) + String.fromCharCode(lastCode));
        }
      } else if (match[4]) {
        const items = [...match[4].matchAll(/<([0-9A-Fa-f]+)>/g)].map((item) => hexToUtf16(item[1]));
        items.forEach((text, index) => map.set(start + index, text));
      }
    }
  }
  return map;
}

export interface ExtractedTextItem {
  text: string;
  x: number;
  y: number;
  endX: number;
  font: string;
}

interface FontMetrics {
  cmap: Map<number, string>;
  widths: Map<number, number>;
  defaultWidth: number;
}

export interface ExtractedPdf {
  pageCount: number;
  pageSizes: { width: number; height: number }[];
  pages: string[];
  items: ExtractedTextItem[][];
  fonts: {
    name: string;
    subtype: string;
    hasToUnicode: boolean;
    hasFontFile: boolean;
  }[];
  embeddedFontFileCount: number;
}

/**
 * Minimal text extractor for the PDFs this app produces. It mirrors what a
 * viewer does for copy/search: decode the content stream's hex strings using
 * each font's ToUnicode CMap, tracking the font set by the `Tf` operator and
 * the position set by `Tm`. Any glyph the CMap cannot map becomes U+FFFD so
 * tests notice missing coverage.
 */
export async function extractPdfText(bytes: Uint8Array): Promise<ExtractedPdf> {
  const doc = await PDFDocument.load(bytes);
  const pages: string[] = [];
  const items: ExtractedTextItem[][] = [];
  const pageSizes: { width: number; height: number }[] = [];

  for (const page of doc.getPages()) {
    const size = page.getSize();
    pageSizes.push({ width: size.width, height: size.height });

    const resources = page.node.Resources();
    const fontDict = resources?.lookup(PDFName.of('Font'), PDFDict);
    const metrics = new Map<string, FontMetrics>();
    if (fontDict) {
      for (const [key, ref] of fontDict.entries()) {
        const descriptor = doc.context.lookup(ref);
        if (!(descriptor instanceof PDFDict)) continue;
        const toUnicodeValue = descriptor.get(PDFName.of('ToUnicode'));
        const toUnicode = toUnicodeValue ? doc.context.lookup(toUnicodeValue) : undefined;
        const widths = new Map<number, number>();
        let defaultWidth = 1000;
        const descendantsValue = descriptor.get(PDFName.of('DescendantFonts'));
        const descendants = descendantsValue ? doc.context.lookup(descendantsValue) : undefined;
        const descendant = descendants instanceof PDFArray ? doc.context.lookup(descendants.get(0)) : undefined;
        if (descendant instanceof PDFDict) {
          const dwValue = descendant.get(PDFName.of('DW'));
          const dw = dwValue ? doc.context.lookup(dwValue) : undefined;
          if (dw instanceof PDFNumber) defaultWidth = dw.asNumber();
          const wValue = descendant.get(PDFName.of('W'));
          const wArray = wValue ? doc.context.lookup(wValue) : undefined;
          if (wArray instanceof PDFArray) {
            let index = 0;
            while (index + 1 < wArray.size()) {
              const firstValue = doc.context.lookup(wArray.get(index));
              const second = doc.context.lookup(wArray.get(index + 1));
              if (!(firstValue instanceof PDFNumber)) break;
              const first = firstValue.asNumber();
              if (second instanceof PDFArray) {
                second.asArray().forEach((entry, offset) => {
                  const value = doc.context.lookup(entry);
                  if (value instanceof PDFNumber) widths.set(first + offset, value.asNumber());
                });
                index += 2;
              } else if (second instanceof PDFNumber) {
                const third = doc.context.lookup(wArray.get(index + 2));
                if (!(third instanceof PDFNumber)) break;
                for (let gid = first; gid <= second.asNumber(); gid += 1) {
                  widths.set(gid, third.asNumber());
                }
                index += 3;
              } else {
                break;
              }
            }
          }
        }
        metrics.set(key.toString(), {
          cmap: toUnicode ? parseToUnicodeCMap(decodeStream(toUnicode)) : new Map(),
          widths,
          defaultWidth
        });
      }
    }

    const contentRef = page.node.Contents();
    const contentValue = contentRef ? doc.context.lookup(contentRef) : undefined;
    const streams: PDFRawStream[] = [];
    if (contentValue instanceof PDFRawStream) streams.push(contentValue);
    else if (contentValue instanceof PDFArray) {
      for (const entry of contentValue.asArray()) {
        const stream = doc.context.lookup(entry);
        if (stream instanceof PDFRawStream) streams.push(stream);
      }
    }

    const pageItems: ExtractedTextItem[] = [];
    for (const stream of streams) {
      const content = decodeStream(stream);
      let activeFont = '';
      let activeSize = 0;
      let tx = 0;
      let ty = 0;
      const tokenPattern =
        /\/([^\s/<>[\]()]+)\s+([\d.-]+)\s+Tf|([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s+([\d.-]+)\s+Tm|<([0-9A-Fa-f]+)>\s*Tj|\[([^\]]*)\]\s*TJ/g;
      for (const match of content.matchAll(tokenPattern)) {
        if (match[1]) {
          activeFont = `/${match[1]}`;
          activeSize = Number(match[2]);
        } else if (match[7] !== undefined) {
          tx = Number(match[7]);
          ty = Number(match[8]);
        } else {
          const fontMetrics = metrics.get(activeFont);
          const hexSequences: string[] = [];
          if (match[9]) hexSequences.push(match[9]);
          if (match[10]) {
            for (const hex of match[10].matchAll(/<([0-9A-Fa-f]+)>/g)) hexSequences.push(hex[1]);
          }
          let text = '';
          let advance = 0;
          for (const hex of hexSequences) {
            for (let i = 0; i + 3 < hex.length; i += 4) {
              const gid = parseInt(hex.slice(i, i + 4), 16);
              text += fontMetrics?.cmap.get(gid) ?? '\uFFFD';
              const width = fontMetrics?.widths.get(gid) ?? fontMetrics?.defaultWidth ?? 1000;
              advance += (width / 1000) * activeSize;
            }
          }
          pageItems.push({ text, x: tx, y: ty, endX: tx + advance, font: activeFont });
        }
      }
    }

    // Rebuild readable text the way a viewer does: glyph runs that touch on the
    // same baseline form one continuous string; anything else starts a new line.
    let pageText = '';
    let previous: ExtractedTextItem | null = null;
    for (const item of pageItems) {
      if (!previous) {
        pageText = item.text;
      } else if (Math.abs(item.y - previous.y) < 0.5 && Math.abs(item.x - previous.endX) < 0.6) {
        pageText += item.text;
      } else {
        pageText += `\n${item.text}`;
      }
      previous = item;
    }

    items.push(pageItems);
    pages.push(pageText);
  }

  const fonts: ExtractedPdf['fonts'] = [];
  let embeddedFontFileCount = 0;
  for (const [, object] of doc.context.enumerateIndirectObjects()) {
    if (!(object instanceof PDFRawStream) && !(object instanceof PDFDict)) continue;
    const dict = object instanceof PDFRawStream ? object.dict : object;
    const type = dict.get(PDFName.of('Type'))?.toString();
    if (type === '/Font') {
      fonts.push({
        name: dict.get(PDFName.of('BaseFont'))?.toString() ?? '',
        subtype: dict.get(PDFName.of('Subtype'))?.toString() ?? '',
        hasToUnicode: Boolean(dict.get(PDFName.of('ToUnicode'))),
        hasFontFile: false
      });
    }
  }
  for (const [, object] of doc.context.enumerateIndirectObjects()) {
    const dict = object instanceof PDFRawStream ? object.dict : object instanceof PDFDict ? object : null;
    if (!dict) continue;
    if (dict.get(PDFName.of('Type'))?.toString() === '/FontDescriptor' && dict.get(PDFName.of('FontFile2'))) {
      embeddedFontFileCount += 1;
      // Subset descriptors are named like /ABCDEF+BaseFontName — match them back to the Type0 font.
      const descriptorName = dict.get(PDFName.of('FontName'))?.toString().replace(/^\/[A-Z]{6}\+/, '') ?? '';
      const match = fonts.find((font) => font.name === descriptorName);
      if (match) match.hasFontFile = true;
    }
  }

  return {
    pageCount: doc.getPageCount(),
    pageSizes,
    pages,
    items,
    fonts,
    embeddedFontFileCount
  };
}

export function normalizeWhitespace(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}
