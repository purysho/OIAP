import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { PDFDocument } from 'pdf-lib';
import { LAST_VERIFIED_DATE } from '../src/data/officialRules';
import { WORKSHEETS, WorksheetBlock, WorksheetDefinition } from '../src/data/worksheets';
import { PDF_FONT_URLS } from '../src/utils/pdfFonts';
import {
  A4_HEIGHT_PT,
  A4_WIDTH_PT,
  FOOTER_TEXT,
  WORKSHEET_LAYOUT_LITERALS,
  buildWorksheetPdfWithFonts,
  isCjkCodePoint,
  splitTextRuns,
  tokenizeForWrap,
  wrapTextWithMeasure
} from '../src/utils/worksheetPdf';
import {
  extractPdfText,
  loadFontCoverage,
  normalizeWhitespace,
  readBundledFonts
} from './pdfTestUtils';

const fonts = readBundledFonts();
const builtPdfs = new Map<string, Awaited<ReturnType<typeof buildWorksheetPdfWithFonts>>>();

async function pdfFor(id: string) {
  const cached = builtPdfs.get(id);
  if (cached) return cached;
  const worksheet = WORKSHEETS.find((entry) => entry.id === id);
  assert.ok(worksheet, `Unknown worksheet ${id}`);
  const result = await buildWorksheetPdfWithFonts(worksheet, fonts);
  builtPdfs.set(id, result);
  return result;
}

/** Every piece of worksheet copy that the PDF draws, in reading order. */
function worksheetStrings(worksheet: WorksheetDefinition): string[] {
  const out: string[] = [worksheet.title, worksheet.purpose, worksheet.timeEstimate];
  for (const block of worksheet.blocks) {
    switch (block.type) {
      case 'intro':
        out.push(block.text);
        break;
      case 'fields':
        out.push(block.label);
        break;
      case 'notes':
        out.push(block.hint ? `${block.title} — ${block.hint}` : block.title);
        break;
      case 'checklist':
        out.push(block.title, ...block.items);
        break;
      case 'table':
        out.push(block.title ?? '', ...block.columns, ...block.rows.flat());
        break;
    }
  }
  return out.filter((value) => value.trim().length > 0);
}

const LATIN_FONT_FILES = [
  'dmsans-400.ttf',
  'dmsans-500.ttf',
  'dmsans-700.ttf',
  'sourceserif-600.ttf',
  'sourceserif-700.ttf'
];
const CJK_FONT_FILES = ['notosanssc-400.ttf', 'notosanssc-700.ttf'];

test('worksheet catalogue has 12 unique, complete, cleanly encoded worksheets', () => {
  assert.equal(WORKSHEETS.length, 12);
  const ids = new Set(WORKSHEETS.map((w) => w.id));
  assert.equal(ids.size, 12);

  const encoder = new TextEncoder();
  const decoder = new TextDecoder('utf-8', { fatal: true });

  for (const worksheet of WORKSHEETS) {
    assert.ok(worksheet.title.trim().length > 0, `${worksheet.id} needs a title`);
    assert.ok(worksheet.purpose.trim().length > 0, `${worksheet.id} needs a purpose`);
    assert.ok(worksheet.timeEstimate.trim().length > 0, `${worksheet.id} needs a time estimate`);
    assert.ok(worksheet.blocks.length >= 2, `${worksheet.id} should have at least two blocks`);

    for (const block of worksheet.blocks) {
      switch (block.type) {
        case 'intro':
          assert.ok(block.text.trim().length > 0);
          break;
        case 'fields':
          assert.ok(block.label.trim().length > 0);
          assert.ok(block.lines > 0);
          break;
        case 'notes':
          assert.ok(block.title.trim().length > 0);
          assert.ok(block.lines > 0);
          break;
        case 'checklist':
          assert.ok(block.title.trim().length > 0);
          assert.ok(block.items.length > 0);
          break;
        case 'table': {
          assert.ok(block.columns.length > 0);
          assert.ok(block.rows.length > 0);
          for (const row of block.rows) {
            assert.equal(row.length, block.columns.length, `${worksheet.id} table row width mismatch`);
          }
          if (block.widths) {
            const sum = block.widths.reduce((a, b) => a + b, 0);
            assert.ok(Math.abs(sum - 1) < 0.001, `${worksheet.id} table widths should sum to 1`);
          }
          break;
        }
      }
    }

    for (const text of worksheetStrings(worksheet)) {
      assert.equal(decoder.decode(encoder.encode(text)), text);
      assert.ok(!text.includes('\uFFFD'));
      assert.doesNotThrow(() => encodeURIComponent(text));
    }
  }

  const joined = WORKSHEETS.flatMap(worksheetStrings).join('\n');
  for (const expected of ['—', '–', '’', '中国大陆', '香港', '澳门', '高考', '0–4']) {
    assert.ok(joined.includes(expected), `Expected worksheet text to include ${expected}`);
  }
});

test('bundled PDF fonts are valid TrueType files covering every character in worksheets and layout', () => {
  const coverage = loadFontCoverage();
  const covered = new Map<string, Set<number>>();
  for (const [name, codepoints] of Object.entries(coverage.fonts)) {
    covered.set(name, new Set(codepoints));
  }

  assert.deepEqual(
    Object.keys(PDF_FONT_URLS).map((id) => PDF_FONT_URLS[id as keyof typeof PDF_FONT_URLS]).sort(),
    [
      './fonts/dmsans-400.ttf',
      './fonts/dmsans-500.ttf',
      './fonts/dmsans-700.ttf',
      './fonts/notosanssc-400.ttf',
      './fonts/notosanssc-700.ttf',
      './fonts/sourceserif-600.ttf',
      './fonts/sourceserif-700.ttf'
    ]
  );

  const fontsDir = new URL('../public/fonts/', import.meta.url);
  for (const file of [...LATIN_FONT_FILES, ...CJK_FONT_FILES]) {
    const bytes = readFileSync(new URL(file, fontsDir));
    const magic = bytes.readUInt32BE(0);
    assert.ok(magic === 0x00010000 || magic === 0x74727565, `${file} is not a TrueType font`);
    assert.ok(bytes.length > 5000, `${file} looks truncated`);
    const set = covered.get(file);
    assert.ok(set && set.size > 20, `coverage.json has no entry for ${file}`);
    if (LATIN_FONT_FILES.includes(file)) {
      assert.ok(set.has(0x20) && set.has(0x41), `${file} should cover basic Latin`);
    }
  }

  const used = new Set<string>();
  for (const worksheet of WORKSHEETS) {
    for (const text of worksheetStrings(worksheet)) {
      for (const char of text) used.add(char);
    }
  }
  for (const literal of WORKSHEET_LAYOUT_LITERALS) {
    for (const char of literal) used.add(char);
  }
  for (const char of LAST_VERIFIED_DATE) used.add(char);

  const missing: string[] = [];
  for (const char of [...used].sort()) {
    const cp = char.codePointAt(0) ?? 0;
    if (cp < 0x20 || cp === 0x7f) continue; // newlines and control characters are never drawn
    const pool = isCjkCodePoint(cp) ? CJK_FONT_FILES : LATIN_FONT_FILES;
    for (const file of pool) {
      if (!covered.get(file)?.has(cp)) {
        const label = `U+${cp.toString(16).toUpperCase().padStart(4, '0')} ${JSON.stringify(char)}`;
        missing.push(`${label} missing from ${file}`);
      }
    }
  }
  assert.deepEqual(missing, [], `Re-run scripts/fetch-pdf-fonts.sh:\n${missing.join('\n')}`);
});

test('splitTextRuns assigns CJK characters to Noto Sans SC and Latin text to the style font', () => {
  assert.deepEqual(splitTextRuns('Gaokao 高考 acceptance', { family: 'sans', weight: 700 }), [
    { text: 'Gaokao ', fontId: 'sansBold' },
    { text: '高考', fontId: 'cjkBold' },
    { text: ' acceptance', fontId: 'sansBold' }
  ]);
  // Headings ask for semibold or bolder, so CJK heading text uses the bold Noto subset.
  assert.deepEqual(splitTextRuns('标题', { family: 'serif', weight: 600 }), [
    { text: '标题', fontId: 'cjkBold' }
  ]);
  assert.deepEqual(splitTextRuns('正文', { family: 'sans', weight: 400 }), [
    { text: '正文', fontId: 'cjkRegular' }
  ]);
  assert.deepEqual(splitTextRuns('Title', { family: 'serif', weight: 600 }), [
    { text: 'Title', fontId: 'serifSemiBold' }
  ]);
  assert.deepEqual(splitTextRuns('Heading', { family: 'sans', weight: 500 }), [
    { text: 'Heading', fontId: 'sansMedium' }
  ]);
});

test('worksheet PDF embeds real fonts and exposes selectable, searchable text including Chinese', async () => {
  const worksheet = WORKSHEETS.find((entry) => entry.id === 'ws-11');
  assert.ok(worksheet);
  const result = await pdfFor('ws-11');

  assert.match(result.fileName, /^oaip-ws-11-[a-z0-9-]+\.pdf$/);
  assert.equal(result.blob.type, 'application/pdf');
  assert.ok(result.bytes.length > 5000 && result.bytes.length < 400 * 1024, `unexpected PDF size ${result.bytes.length}`);
  const header = new TextDecoder('latin1').decode(result.bytes.slice(0, 8));
  assert.ok(header.startsWith('%PDF-1.'), 'missing PDF header');

  const pdf = await extractPdfText(result.bytes);
  assert.equal(pdf.pageCount, result.pageCount);
  assert.ok(pdf.pageCount >= 1);
  for (const size of pdf.pageSizes) {
    assert.ok(Math.abs(size.width - A4_WIDTH_PT) < 0.01, `page width ${size.width}`);
    assert.ok(Math.abs(size.height - A4_HEIGHT_PT) < 0.01, `page height ${size.height}`);
  }

  const fullText = normalizeWhitespace(pdf.pages.join(' '));
  assert.ok(fullText.includes(normalizeWhitespace(worksheet.title)), 'title not extractable');
  assert.ok(fullText.includes(normalizeWhitespace(worksheet.purpose)), 'purpose not extractable');
  for (const needle of [
    '中国大陆',
    '香港',
    '澳门',
    'Gaokao 高考 acceptance',
    'ESAT / TMUA October sitting',
    'Page 1',
    normalizeWhitespace(FOOTER_TEXT),
    LAST_VERIFIED_DATE
  ]) {
    assert.ok(fullText.includes(needle), `Expected extracted text to include "${needle}"`);
  }
  assert.ok(!pdf.pages.join('').includes('\uFFFD'), 'Extracted text contains unmapped glyphs');

  // Fonts must be embedded Type0 fonts with ToUnicode maps (that is what makes the text selectable).
  const type0 = pdf.fonts.filter((font) => font.subtype === '/Type0');
  assert.ok(type0.length >= 2, 'expected at least a Latin and a CJK font');
  for (const font of type0) {
    assert.ok(font.hasToUnicode, `${font.name} has no ToUnicode CMap`);
    assert.ok(font.hasFontFile, `${font.name} has no embedded font program`);
  }
  assert.ok(pdf.embeddedFontFileCount >= 2, 'font programs must be embedded');
  assert.ok(type0.some((font) => font.name.includes('NotoSansSC')), 'CJK font not embedded');
  assert.ok(type0.some((font) => font.name.includes('DMSans')), 'UI font not embedded');

  // Document metadata round-trips, including non-ASCII characters.
  const doc = await PDFDocument.load(result.bytes);
  assert.equal(doc.getTitle(), `OAIP Worksheet — ${worksheet.title}`);
  assert.equal(doc.getAuthor(), 'OAIP — Oxbridge Admissions Intelligence Programme');
  assert.equal(doc.getSubject(), worksheet.purpose);
  assert.equal(doc.getPageCount(), result.pageCount);
});

test('every worksheet produces an A4 PDF with extractable text, page footers and no missing glyphs', async () => {
  for (const worksheet of WORKSHEETS) {
    const result = await pdfFor(worksheet.id);
    const pdf = await extractPdfText(result.bytes);

    assert.ok(pdf.pageCount >= 1 && pdf.pageCount <= 3, `${worksheet.id}: unexpected page count ${pdf.pageCount}`);
    assert.equal(pdf.pageCount, result.pageCount);
    for (const size of pdf.pageSizes) {
      assert.ok(Math.abs(size.width - A4_WIDTH_PT) < 0.01 && Math.abs(size.height - A4_HEIGHT_PT) < 0.01);
    }

    const allText = normalizeWhitespace(pdf.pages.join(' '));
    assert.ok(!allText.includes('\uFFFD'), `${worksheet.id}: unmapped glyph in extracted text`);

    pdf.pages.forEach((pageText, index) => {
      const normalized = normalizeWhitespace(pageText);
      assert.ok(normalized.includes('OAIP · Adviser Worksheet'), `${worksheet.id} p${index + 1}: header missing`);
      assert.ok(normalized.includes(normalizeWhitespace(FOOTER_TEXT)), `${worksheet.id} p${index + 1}: footer missing`);
      assert.ok(normalized.includes(`Page ${index + 1}`), `${worksheet.id} p${index + 1}: page number missing`);
    });

    for (const expected of worksheetStrings(worksheet)) {
      assert.ok(
        allText.includes(normalizeWhitespace(expected)),
        `${worksheet.id}: text not found in PDF: "${expected.slice(0, 70)}"`
      );
    }
  }
});

test('no drawn text falls outside the page or into the footer zone', async () => {
  for (const worksheet of WORKSHEETS) {
    const result = await pdfFor(worksheet.id);
    const pdf = await extractPdfText(result.bytes);
    pdf.items.forEach((items, pageIndex) => {
      assert.ok(items.length > 5, `${worksheet.id} p${pageIndex + 1}: no text items extracted`);
      for (const item of items) {
        assert.ok(
          item.y > 10 && item.y < A4_HEIGHT_PT - 10,
          `${worksheet.id} p${pageIndex + 1}: "${item.text}" has baseline y=${item.y} outside the page`
        );
        const isFooter = item.text.includes('Rules baseline') || /^Page \d+$/.test(item.text);
        if (isFooter) {
          assert.ok(
            item.y > 12 && item.y < 40,
            `${worksheet.id} p${pageIndex + 1}: footer "${item.text}" should sit in the bottom margin, not y=${item.y}`
          );
        } else {
          assert.ok(
            item.y >= 50,
            `${worksheet.id} p${pageIndex + 1}: content "${item.text}" dips into the footer at y=${item.y}`
          );
          assert.ok(
            item.y < A4_HEIGHT_PT - 24,
            `${worksheet.id} p${pageIndex + 1}: "${item.text}" overlaps the top edge at y=${item.y}`
          );
        }
      }
    });
  }
});

test('worksheet PDF sources and bundled fonts are clean UTF-8 assets', () => {
  const decoder = new TextDecoder('utf-8', { fatal: true });
  const encoder = new TextEncoder();
  for (const relative of [
    '../src/data/worksheets.ts',
    '../src/utils/worksheetPdf.ts',
    '../src/utils/pdfFonts.ts',
    '../src/components/WorkshopsTab.tsx'
  ]) {
    const content = readFileSync(new URL(relative, import.meta.url), 'utf8');
    assert.ok(!content.includes('\uFFFD'), `${relative} contains a replacement character`);
    assert.equal(decoder.decode(encoder.encode(content)), content);
  }

  const worksheetsSource = readFileSync(new URL('../src/data/worksheets.ts', import.meta.url), 'utf8');
  for (const glyph of ['中国大陆', '香港', '澳门', '高考', '—', '’']) {
    assert.ok(worksheetsSource.includes(glyph), `worksheets.ts should contain ${glyph}`);
  }

  // Every font referenced by the browser loader exists on disk and is cached for offline export.
  const serviceWorker = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
  for (const url of Object.values(PDF_FONT_URLS)) {
    assert.ok(existsSync(new URL(`../public${url.replace(/^\.\//, '/')}`, import.meta.url)), `${url} is missing from public/`);
    assert.ok(serviceWorker.includes(`'${url}'`), `sw.js should precache ${url}`);
  }
});

test('tokenizeForWrap splits CJK per character while keeping Latin words intact', () => {
  assert.deepEqual(tokenizeForWrap('Physics 物理 café'), ['Physics', ' ', '物', '理', ' ', 'café']);
  assert.deepEqual(tokenizeForWrap('高考 — Gaokao'), ['高', '考', ' ', '—', ' ', 'Gaokao']);
});

test('wrapTextWithMeasure wraps Latin and CJK text within the measured width', () => {
  const measure = (text: string) => Array.from(text).length * 10;

  assert.deepEqual(wrapTextWithMeasure('one two three four', 100, measure), ['one two', 'three four']);
  assert.deepEqual(wrapTextWithMeasure('牛津大学物理', 20, measure), ['牛津', '大学', '物理']);
  assert.deepEqual(wrapTextWithMeasure('abcdefgh', 30, measure), ['abc', 'def', 'gh']);
  assert.deepEqual(wrapTextWithMeasure('第一行\n第二行', 100, measure), ['第一行', '第二行']);
  assert.deepEqual(wrapTextWithMeasure('   ', 100, measure), ['']);

  for (const line of wrapTextWithMeasure('Reading 《费曼物理学讲义》 — naïve café 25°C ± 0.5', 120, measure)) {
    assert.ok(Array.from(line).length * 10 <= 120, `Line exceeds width: ${line}`);
    assert.ok(!line.includes('\uFFFD'));
  }
});
