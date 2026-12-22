import React from 'react';
import { LAST_VERIFIED_DATE } from '../data/officialRules';
import { WorksheetBlock, WorksheetDefinition } from '../data/worksheets';

interface WorksheetSheetPreviewProps {
  worksheet: WorksheetDefinition;
  pageCount: number;
}

function columnPercents(columns: string[], widths?: number[]): number[] {
  const raw = widths && widths.length === columns.length ? widths : columns.map(() => 1);
  const total = raw.reduce((sum, value) => sum + value, 0) || 1;
  return raw.map((value) => (value / total) * 100);
}

function BlockPreview({ block }: { block: WorksheetBlock }) {
  switch (block.type) {
    case 'intro':
      return <div className="ws-sheet-intro">{block.text}</div>;

    case 'fields':
      return (
        <div className="ws-sheet-section">
          <h4>{block.label}</h4>
          <div className="ws-sheet-lines" aria-hidden="true">
            {Array.from({ length: block.lines }, (_, index) => (
              <span key={index} />
            ))}
          </div>
        </div>
      );

    case 'notes':
      return (
        <div className="ws-sheet-section">
          <h4>{block.hint ? `${block.title} — ${block.hint}` : block.title}</h4>
          <div className="ws-sheet-lines" aria-hidden="true">
            {Array.from({ length: block.lines }, (_, index) => (
              <span key={index} />
            ))}
          </div>
        </div>
      );

    case 'checklist':
      return (
        <div className="ws-sheet-section">
          <h4>{block.title}</h4>
          <ul className="ws-sheet-checklist">
            {block.items.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>
      );

    case 'table': {
      const percents = columnPercents(block.columns, block.widths);
      const rowHeight = Math.max(24, (block.minRowHeight ?? 40) * 0.68);
      return (
        <div className="ws-sheet-section">
          {block.title ? <h4>{block.title}</h4> : null}
          <table className="ws-sheet-table">
            <colgroup>
              {percents.map((percent, index) => (
                <col key={index} style={{ width: `${percent}%` }} />
              ))}
            </colgroup>
            <thead>
              <tr>
                {block.columns.map((column, index) => (
                  <th key={index}>{column}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {block.columns.map((_, cellIndex) => (
                    <td key={cellIndex} style={{ height: rowHeight }}>
                      {row[cellIndex] ?? ''}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
  }
}

/**
 * On-screen preview of a worksheet's content and order. It mirrors the PDF
 * layout closely and uses the same worksheet data, but renders as ordinary
 * HTML so it works on every device (including browsers without an inline PDF
 * viewer). The downloaded PDF is laid out by `worksheetPdf.ts`.
 */
export const WorksheetSheetPreview: React.FC<WorksheetSheetPreviewProps> = ({ worksheet, pageCount }) => (
  <div className="ws-sheet" aria-label={`Worksheet content preview: ${worksheet.title}`}>
    <div className="ws-sheet-head">
      <div className="ws-sheet-brand">
        <span className="ws-sheet-mono" aria-hidden="true">OA</span>
        <div>
          <strong>OAIP · Adviser Worksheet</strong>
          <span>Oxbridge Admissions Intelligence Programme</span>
        </div>
      </div>
      <span className="ws-sheet-time">Time: {worksheet.timeEstimate}</span>
    </div>

    <h3 className="ws-sheet-title">{worksheet.title}</h3>
    <p className="ws-sheet-purpose">{worksheet.purpose}</p>

    <div className="ws-sheet-meta" aria-hidden="true">
      <span>Student</span>
      <span>Adviser</span>
      <span>Date</span>
    </div>

    {worksheet.blocks.map((block, index) => (
      <BlockPreview key={index} block={block} />
    ))}

    <div className="ws-sheet-foot">
      <span>OAIP · Local-first worksheet · Rules baseline {LAST_VERIFIED_DATE} · Verify official dates before relying on them.</span>
      <strong>{pageCount === 1 ? 'Page 1' : `1 of ${pageCount}`}</strong>
    </div>
  </div>
);
