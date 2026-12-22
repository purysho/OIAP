import React from 'react';
import { AlertCircle, CheckCircle2, MessageSquareWarning, TrendingDown, TrendingUp } from 'lucide-react';
import { StudentProfile } from '../types';
import { critiquePersonalStatement } from '../utils/statementCritique';

interface StatementCritiquePanelProps {
  profile: StudentProfile;
}

export const StatementCritiquePanel: React.FC<StatementCritiquePanelProps> = ({ profile }) => {
  const report = critiquePersonalStatement(profile);

  return (
    <div className="panel stack-sm">
      <div className="panel-header" style={{ marginBottom: 2 }}>
        <div className="row-wrap">
          <MessageSquareWarning size={17} style={{ color: 'var(--navy)' }} />
          <h3 className="panel-title">Statement Critique Panel (Feedback Only)</h3>
        </div>
        <span className="badge badge-teal">Specificity index: {report.specificityScore}%</span>
      </div>

      <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', margin: 0 }}>{report.readOnlyNotice}</p>

      <div className="grid-3" style={{ gap: 8 }}>
        <div className="stat-card" style={{ padding: 10 }}>
          <div className="stat-label">Evidence sentences</div>
          <div className="stat-value" style={{ fontSize: 18 }}>{report.totalEvidenceSignals}</div>
        </div>
        <div className="stat-card" style={{ padding: 10 }}>
          <div className="stat-label">Assertion-only</div>
          <div className="stat-value" style={{ fontSize: 18 }}>{report.totalAssertionOnly}</div>
        </div>
        <div className="stat-card" style={{ padding: 10 }}>
          <div className="stat-label">Budget remaining</div>
          <div className="stat-value" style={{ fontSize: 18, color: report.overBudget ? 'var(--burgundy)' : undefined }}>
            {report.remainingChars}
          </div>
        </div>
      </div>

      {report.trend && (
        <div className="notice notice-navy" style={{ fontSize: 12.5 }}>
          {report.trend.deltaSpecificity >= 0 ? <TrendingUp size={15} /> : <TrendingDown size={15} />}
          <span>{report.trend.summary}</span>
        </div>
      )}

      <div className="grid-3" style={{ gap: 8 }}>
        {report.questions.map((q) => (
          <div
            key={q.question}
            style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: 10, fontSize: 12.5 }}
          >
            <div className="row-wrap" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
              <strong>{q.question.toUpperCase()}</strong>
              <span className={`badge ${q.meetsMinimum ? 'badge-teal' : 'badge-amber'}`}>
                {q.chars} chars
              </span>
            </div>
            <div style={{ color: 'var(--ink-muted)' }}>
              {q.words} words · {q.paragraphs} para(s) · avg {q.avgSentenceWords} w/sentence
            </div>
            <div style={{ color: 'var(--ink-muted)', marginTop: 2 }}>
              Evidence signals: {q.evidenceSignals} · Journal mapped: {q.mappedEvidenceCount}
            </div>
          </div>
        ))}
      </div>

      {report.cliches.length > 0 && (
        <div className="stack-sm">
          <strong style={{ fontSize: 13 }}>Clichés &amp; filler flagged (no replacement wording given)</strong>
          {report.cliches.map((c, idx) => (
            <div key={`${c.question}-${c.phrase}-${idx}`} className="notice notice-amber" style={{ fontSize: 12.5 }}>
              <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>{c.question.toUpperCase()} — “{c.phrase}”:</strong> {c.reason}
              </div>
            </div>
          ))}
        </div>
      )}

      {report.reflectionFlags.length > 0 && (
        <div className="stack-sm">
          <strong style={{ fontSize: 13 }}>Describe-don’t-reflect paragraphs</strong>
          {report.reflectionFlags.map((f, idx) => (
            <div key={`${f.question}-${f.paragraphIndex}-${idx}`} className="notice notice-navy" style={{ fontSize: 12.5 }}>
              <div>
                <strong>{f.question.toUpperCase()} para {f.paragraphIndex}:</strong> “{f.preview}” — <em>{f.promptQuestion}</em>
              </div>
            </div>
          ))}
        </div>
      )}

      {report.unsupportedHints.length > 0 && (
        <div className="stack-sm">
          <strong style={{ fontSize: 13 }}>Claims not yet backed in the Evidence Journal</strong>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: 'var(--ink-muted)' }}>
            {report.unsupportedHints.map((hint, idx) => (
              <li key={`${idx}-${hint}`}>{hint}</li>
            ))}
          </ul>
        </div>
      )}

      {report.totalWords > 0 &&
        report.cliches.length === 0 &&
        report.reflectionFlags.length === 0 &&
        report.unsupportedHints.length === 0 && (
          <div className="notice notice-teal" style={{ fontSize: 12.5 }}>
            <CheckCircle2 size={15} />
            <span>No clichés, unreflective blocks or unbacked quotes detected by the automated rules. Keep asking a real reader for judgment on ideas.</span>
          </div>
        )}
    </div>
  );
};
