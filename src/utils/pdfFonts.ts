/**
 * Fonts bundled for the worksheet PDF export.
 *
 * They are static, Latin-subsetted copies of the same families the interface
 * uses (DM Sans for UI text, Source Serif 4 for headings), plus a small
 * Noto Sans SC subset that covers the Chinese characters used in worksheets.
 * Serving them from the app itself keeps worksheet export working offline and
 * lets the PDF embed real text instead of page images.
 *
 * If worksheet copy gains new Chinese characters, re-run
 * `scripts/fetch-pdf-fonts.sh` and update tests (the font coverage test will
 * tell you which character is missing).
 */
export const PDF_FONT_URLS = {
  sansRegular: './fonts/dmsans-400.ttf',
  sansMedium: './fonts/dmsans-500.ttf',
  sansBold: './fonts/dmsans-700.ttf',
  serifSemiBold: './fonts/sourceserif-600.ttf',
  serifBold: './fonts/sourceserif-700.ttf',
  cjkRegular: './fonts/notosanssc-400.ttf',
  cjkBold: './fonts/notosanssc-700.ttf'
} as const;

export type PdfFontId = keyof typeof PDF_FONT_URLS;

export type WorksheetFontBytes = Record<PdfFontId, Uint8Array>;

const cache = new Map<PdfFontId, Promise<Uint8Array>>();

async function fetchFont(id: PdfFontId): Promise<Uint8Array> {
  const response = await fetch(PDF_FONT_URLS[id]);
  if (!response.ok) {
    throw new Error(`Could not load the PDF font "${id}" (${response.status}).`);
  }
  return new Uint8Array(await response.arrayBuffer());
}

/**
 * Loads every bundled PDF font once in the browser and caches the promises,
 * so repeated exports do not re-download anything.
 */
export async function loadWorksheetFontBytes(): Promise<WorksheetFontBytes> {
  const entries = await Promise.all(
    (Object.keys(PDF_FONT_URLS) as PdfFontId[]).map(async (id) => {
      let pending = cache.get(id);
      if (!pending) {
        pending = fetchFont(id);
        cache.set(id, pending);
      }
      try {
        return [id, await pending] as const;
      } catch (error) {
        // Allow a later attempt if the first fetch failed (for example offline).
        cache.delete(id);
        throw error;
      }
    })
  );
  return Object.fromEntries(entries) as WorksheetFontBytes;
}
