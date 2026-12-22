import React, { useEffect, useState } from 'react';
import { Download, Eye, FileText, Printer, ShieldCheck, X } from 'lucide-react';
import { WORKSHOP_MODULES } from '../data/curriculum';
import { WORKSHEETS, WorksheetDefinition } from '../data/worksheets';
import { WorksheetSheetPreview } from './WorksheetSheetPreview';
import type { WorksheetPdfResult } from '../utils/worksheetPdf';

/** The PDF engine (pdf-lib + embedded fonts) is loaded on demand so first page load stays light. */
const loadPdfEngine = () => import('../utils/worksheetPdf');

interface WorksheetPreview {
  worksheet: WorksheetDefinition;
  result: WorksheetPdfResult;
}

export const WorkshopsTab: React.FC = () => {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [status, setStatus] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const [preview, setPreview] = useState<WorksheetPreview | null>(null);

  useEffect(() => {
    if (!preview) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPreview(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [preview]);

  const openPreview = async (worksheet: WorksheetDefinition) => {
    setBusyId(worksheet.id);
    setStatus(null);
    try {
      const { buildWorksheetPdf } = await loadPdfEngine();
      const result = await buildWorksheetPdf(worksheet);
      setPreview({ worksheet, result });
    } catch (error) {
      setStatus({
        kind: 'error',
        text: error instanceof Error ? error.message : 'Could not build this worksheet PDF.'
      });
    } finally {
      setBusyId(null);
    }
  };

  const downloadPdf = async (worksheet: WorksheetDefinition) => {
    setBusyId(worksheet.id);
    setStatus(null);
    try {
      const { buildWorksheetPdf, downloadBlob } = await loadPdfEngine();
      const result =
        preview && preview.worksheet.id === worksheet.id ? preview.result : await buildWorksheetPdf(worksheet);
      downloadBlob(result.blob, result.fileName);
      setStatus({
        kind: 'ok',
        text: `Downloaded ${result.fileName} (${result.pageCount} A4 page${result.pageCount === 1 ? '' : 's'}, selectable text).`
      });
    } catch (error) {
      setStatus({
        kind: 'error',
        text: error instanceof Error ? error.message : 'Could not build the PDF in this browser.'
      });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">Workshop Curriculum &amp; Adviser Toolkit</h1>
          <p className="page-subtitle">
            Complete M01–M21 modular teaching sequence suitable for school enrichment, individual advising, parent briefings, and group workshops — plus {WORKSHEETS.length} printable adviser worksheets with one-tap PDF export.
          </p>
        </div>
        <button className="btn no-print" onClick={() => window.print()}>
          <Printer size={15} /> Print adviser pack
        </button>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Core modules (M01–M21)</h2>
          <span className="badge badge-navy">Adaptable duration · No commercial software needed</span>
        </div>
        <div className="table-wrap">
          <table className="oaip-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Module Title</th>
                <th>Core Outcome</th>
                <th>Audience</th>
                <th>Duration</th>
              </tr>
            </thead>
            <tbody>
              {WORKSHOP_MODULES.map((m) => (
                <tr key={m.code}>
                  <td style={{ fontWeight: 600, color: 'var(--navy)' }}>{m.code}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{m.title}</div>
                    <span className="badge badge-neutral" style={{ marginTop: 2 }}>{m.stageTag}</span>
                  </td>
                  <td style={{ fontSize: 13 }}>{m.outcome}</td>
                  <td style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>{m.audience}</td>
                  <td style={{ fontSize: 12.5 }}>{m.duration}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="panel stack-md">
        <div className="panel-header" style={{ marginBottom: 0 }}>
          <div>
            <h2 className="panel-title">Printable adviser worksheets (PDF)</h2>
            <p className="field-hint" style={{ marginTop: 4 }}>
              Each worksheet is generated locally in your browser as an A4 PDF with real, selectable and searchable text and embedded fonts — preview it, then download to print or complete digitally.
            </p>
          </div>
          <span className="badge badge-teal">Local export · No upload</span>
        </div>

        {status && (
          <div
            className={`notice ${status.kind === 'error' ? 'notice-burgundy' : 'notice-teal'}`}
            role="status"
            style={{ fontSize: 13 }}
          >
            <span>{status.text}</span>
          </div>
        )}

        <div className="grid-2">
          {WORKSHEETS.map((worksheet) => {
            const isBusy = busyId === worksheet.id;
            return (
              <div
                key={worksheet.id}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '12px 14px',
                  background: 'var(--bg-canvas)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8
                }}
              >
                <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                  <div className="row-wrap" style={{ alignItems: 'flex-start' }}>
                    <FileText size={15} style={{ color: 'var(--navy)', marginTop: 2, flexShrink: 0 }} />
                    <strong style={{ fontSize: 14 }}>{worksheet.title}</strong>
                  </div>
                  <span className="badge badge-neutral">{worksheet.timeEstimate}</span>
                </div>
                <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', margin: 0 }}>{worksheet.purpose}</p>
                <div className="row-wrap no-print" style={{ marginTop: 'auto', paddingTop: 2 }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => openPreview(worksheet)}
                    disabled={busyId !== null}
                    aria-label={`Preview ${worksheet.title}`}
                  >
                    <Eye size={14} /> {isBusy ? 'Building…' : 'Preview'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => downloadPdf(worksheet)}
                    disabled={busyId !== null}
                    aria-label={`Download ${worksheet.title} as PDF`}
                  >
                    <Download size={14} /> Download PDF
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="panel stack-sm">
        <h2 className="panel-title">Safeguarding, privacy &amp; ethical AI policy</h2>
        <div className="notice notice-teal" style={{ fontSize: 13.5 }}>
          <ShieldCheck size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            <strong>Local-first privacy:</strong> OAIP keeps all student profiles, drafts, journals, and notes in local browser storage. Nothing is uploaded to any third-party server — worksheet PDFs are built on your device too.
          </span>
        </div>
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <li>Never collect passport numbers, medical diagnoses, or unnecessary identifiers in student profiles.</li>
          <li>Advisers teach, question, and give feedback — never write, fabricate, or submit student application answers.</li>
          <li>Always check workload and wellbeing; offer alternative strong universities and frame rejection honestly as competitive selection, not personal failure.</li>
          <li>Escalate distress or safeguarding concerns to qualified school/professional human support.</li>
        </ul>
      </div>

      {preview && (
        <div className="modal-backdrop no-print" onClick={() => setPreview(null)}>
          <div
            className="modal-card stack-md"
            role="dialog"
            aria-modal="true"
            aria-label={`Worksheet preview: ${preview.worksheet.title}`}
            onClick={(event) => event.stopPropagation()}
            style={{ maxWidth: 820, width: '100%', maxHeight: '94vh', overflowY: 'auto' }}
          >
            <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
              <div>
                <h2 className="panel-title">
                  Worksheet preview — {preview.result.pageCount} A4 page{preview.result.pageCount === 1 ? '' : 's'}
                </h2>
                <p className="field-hint" style={{ marginTop: 2 }}>
                  {preview.worksheet.title} · {preview.result.fileName}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setPreview(null)}
                aria-label="Close worksheet preview"
              >
                <X size={15} />
              </button>
            </div>

            <WorksheetSheetPreview worksheet={preview.worksheet} pageCount={preview.result.pageCount} />

            <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
              <span className="field-hint" style={{ flex: '1 1 220px' }}>
                Preview of the worksheet content. The downloaded PDF has the same text as real, selectable and searchable text with fonts embedded.
              </span>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => downloadPdf(preview.worksheet)}
                disabled={busyId !== null}
              >
                <Download size={14} /> {busyId === preview.worksheet.id ? 'Building PDF…' : 'Download PDF'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
