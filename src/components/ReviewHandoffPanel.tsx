import React, { useState } from 'react';
import { Download, Lock, Upload } from 'lucide-react';
import {
  AppMode,
  ReviewReplyPayload,
  ReviewRequestPayload,
  ReviewRubricScores,
  StudentProfile
} from '../types';
import {
  RUBRIC_DIMENSIONS,
  buildReviewReply,
  buildReviewRequest,
  lockExternalReview,
  validateReviewReply,
  validateReviewRequest
} from '../utils/reviewHandoff';

interface ReviewHandoffPanelProps {
  mode: AppMode;
  profile: StudentProfile;
  onUpdate: (updated: StudentProfile) => void;
}

const DEFAULT_SCORES: ReviewRubricScores = {
  specificity: 2,
  reflection: 2,
  evidence: 2,
  structure: 2,
  authenticity: 3
};

function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const ReviewHandoffPanel: React.FC<ReviewHandoffPanelProps> = ({
  mode,
  profile,
  onUpdate
}) => {
  const [selfScores, setSelfScores] = useState<ReviewRubricScores>(DEFAULT_SCORES);
  const [requestMsg, setRequestMsg] = useState<string | null>(null);

  // Educator state
  const [loadedRequest, setLoadedRequest] = useState<ReviewRequestPayload | null>(null);
  const [reviewerName, setReviewerName] = useState('');
  const [reviewerScores, setReviewerScores] = useState<ReviewRubricScores>(DEFAULT_SCORES);
  const [comment, setComment] = useState('');

  const handleExportRequest = () => {
    const req = buildReviewRequest(profile, selfScores, 'ucas', `Draft (${profile.personalStatement.lastUpdated || 'today'})`);
    const safeName = profile.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
    downloadJson(`oaip-review-request-${safeName}.json`, req);
    setRequestMsg(`Exported snapshot (${req.lockedDraftHash}). Share this single file with a teacher or adviser.`);
  };

  const handleImportReply = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const res = validateReviewReply(parsed);
        if (!res.ok) {
          setRequestMsg(res.error);
          return;
        }
        const locked = lockExternalReview(profile.externalReviews ?? [], res.payload as ReviewReplyPayload);
        if (!locked.ok) {
          setRequestMsg(locked.error);
          return;
        }
        onUpdate({
          ...profile,
          externalReviews: locked.records,
          updatedAt: new Date().toISOString().slice(0, 10)
        });
        setRequestMsg(`Imported & locked feedback from ${res.payload.reviewerName} against draft hash ${res.payload.lockedDraftHash}.`);
      } catch {
        setRequestMsg('Could not parse that file as JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleImportRequest = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const res = validateReviewRequest(parsed);
        if (!res.ok) {
          setRequestMsg(res.error);
          return;
        }
        setLoadedRequest(res.payload);
        setReviewerScores(res.payload.selfScores);
        setRequestMsg(`Loaded snapshot for ${res.payload.studentName} (${res.payload.lockedDraftHash}).`);
      } catch {
        setRequestMsg('Could not parse that file as JSON.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleExportReply = () => {
    if (!loadedRequest) return;
    if (!comment.trim()) {
      setRequestMsg('Add at least one or two sentences of honest comment before exporting.');
      return;
    }
    const reply = buildReviewReply(loadedRequest, reviewerName || 'Teacher / Adviser', reviewerScores, comment);
    const safeName = loadedRequest.studentName.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
    downloadJson(`oaip-review-reply-${safeName}.json`, reply);
    setRequestMsg(`Exported review reply (${reply.lockedDraftHash}) for ${loadedRequest.studentName}.`);
  };

  if (mode === 'educator') {
    return (
      <div className="panel stack-sm">
        <div className="panel-header" style={{ marginBottom: 2 }}>
          <h3 className="panel-title">External Review Handoff (Educator Workspace)</h3>
          <span className="badge badge-neutral">Zero cloud / file-based</span>
        </div>
        <p style={{ fontSize: 13, color: 'var(--ink-muted)', margin: 0 }}>
          Open a student’s review-request JSON file, score it against the same rubric anchors, add two sentences of comment, and export a locked reply file.
        </p>

        <div className="row-wrap">
          <label className="btn btn-sm" style={{ cursor: 'pointer' }}>
            <Upload size={14} /> Open review request file
            <input type="file" accept=".json,application/json" style={{ display: 'none' }} onChange={handleImportRequest} />
          </label>
        </div>

        {requestMsg && (
          <div className="notice notice-navy" role="status" aria-live="polite" style={{ fontSize: 12.5 }}>
            <span>{requestMsg}</span>
          </div>
        )}

        {loadedRequest && (
          <div className="stack-sm" style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
            <div style={{ fontSize: 13 }}>
              <strong>{loadedRequest.studentName}</strong> · {loadedRequest.draftLabel} · Hash{' '}
              <code>{loadedRequest.lockedDraftHash}</code> · {loadedRequest.snapshot.totalChars} / 4,000 chars
            </div>
            <div className="stack-sm" style={{ fontSize: 12.5, background: 'var(--bg-subtle)', padding: 10, borderRadius: 'var(--radius-sm)' }}>
              <div><strong>Q1:</strong> {loadedRequest.snapshot.q1 || '—'}</div>
              <div><strong>Q2:</strong> {loadedRequest.snapshot.q2 || '—'}</div>
              <div><strong>Q3:</strong> {loadedRequest.snapshot.q3 || '—'}</div>
            </div>

            <div className="grid-2" style={{ gap: 8 }}>
              <div className="field">
                <label htmlFor="rh-name">Your name / role</label>
                <input
                  id="rh-name"
                  className="input"
                  placeholder="e.g. Dr Patel, Physics Teacher"
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                />
              </div>
            </div>

            <div className="grid-2" style={{ gap: 8 }}>
              {RUBRIC_DIMENSIONS.map(({ key, label }) => (
                <div key={key} className="field">
                  <label htmlFor={`rh-ed-${key}`}>
                    {label} (student self-score: {loadedRequest.selfScores[key]}/4)
                  </label>
                  <select
                    id={`rh-ed-${key}`}
                    className="input"
                    value={reviewerScores[key]}
                    onChange={(e) =>
                      setReviewerScores((prev) => ({ ...prev, [key]: Number(e.target.value) }))
                    }
                  >
                    <option value={1}>1 — Needs foundation</option>
                    <option value={2}>2 — Developing</option>
                    <option value={3}>3 — Strong</option>
                    <option value={4}>4 — Ready / compelling</option>
                  </select>
                </div>
              ))}
            </div>

            <div className="field">
              <label htmlFor="rh-comment">Two sentences of honest feedback</label>
              <textarea
                id="rh-comment"
                className="input"
                rows={3}
                placeholder="Point out what worked and the single biggest gap to address — without rewriting their sentences."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>

            <button type="button" className="btn btn-primary btn-sm" onClick={handleExportReply}>
              <Download size={14} /> Export locked review reply
            </button>
          </div>
        )}
      </div>
    );
  }

  // Student view
  const reviews = profile.externalReviews ?? [];
  return (
    <div className="panel stack-sm">
      <div className="panel-header" style={{ marginBottom: 2 }}>
        <h3 className="panel-title">Send for External Review (File Handoff)</h3>
        <span className="badge badge-teal">{reviews.length} locked review(s)</span>
      </div>
      <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', margin: 0 }}>
        Export one snapshot file to a teacher or adviser. When they return the reply file, import it below — it locks permanently to that draft version.
      </p>

      <div className="grid-3" style={{ gap: 8 }}>
        {RUBRIC_DIMENSIONS.map(({ key, label }) => (
          <div key={key} className="field">
            <label htmlFor={`rh-st-${key}`} style={{ fontSize: 12 }}>{label} (self 1–4)</label>
            <select
              id={`rh-st-${key}`}
              className="input"
              value={selfScores[key]}
              onChange={(e) => setSelfScores((prev) => ({ ...prev, [key]: Number(e.target.value) }))}
            >
              <option value={1}>1</option>
              <option value={2}>2</option>
              <option value={3}>3</option>
              <option value={4}>4</option>
            </select>
          </div>
        ))}
      </div>

      <div className="row-wrap" style={{ gap: 8 }}>
        <button type="button" className="btn btn-primary btn-sm" onClick={handleExportRequest}>
          <Download size={14} /> Export review request file
        </button>
        <label className="btn btn-sm" style={{ cursor: 'pointer' }}>
          <Upload size={14} /> Import feedback reply
          <input type="file" accept=".json,application/json" style={{ display: 'none' }} onChange={handleImportReply} />
        </label>
      </div>

      {requestMsg && (
        <div className="notice notice-navy" role="status" aria-live="polite" style={{ fontSize: 12.5 }}>
          <span>{requestMsg}</span>
        </div>
      )}

      {reviews.length > 0 && (
        <div className="stack-sm" style={{ marginTop: 6 }}>
          {reviews.map((r) => (
            <div
              key={r.id}
              style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: 10, fontSize: 12.5 }}
            >
              <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                <strong className="row-wrap" style={{ gap: 4 }}>
                  <Lock size={13} style={{ color: 'var(--teal)' }} /> Verified external feedback — {r.reviewerName}
                </strong>
                <span className="badge badge-teal">{r.reviewedAt} · {r.lockedDraftHash}</span>
              </div>
              <div style={{ color: 'var(--ink-muted)', marginTop: 4 }}>{r.comment}</div>
              <div style={{ color: 'var(--ink-soft)', marginTop: 4 }}>
                Spec {r.scores.specificity}/4 · Refl {r.scores.reflection}/4 · Evid {r.scores.evidence}/4 · Struct {r.scores.structure}/4 · Auth {r.scores.authenticity}/4
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
