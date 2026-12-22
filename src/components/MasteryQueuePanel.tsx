import React, { useState } from 'react';
import { CheckCircle2, RefreshCw, RotateCcw } from 'lucide-react';
import { StudentProfile } from '../types';
import { buildMasteryQueue, recordMasteryAttempt, reopenMasteryError } from '../utils/masteryQueue';

interface MasteryQueuePanelProps {
  profile: StudentProfile;
  onUpdate: (updated: StudentProfile) => void;
}

export const MasteryQueuePanel: React.FC<MasteryQueuePanelProps> = ({ profile, onUpdate }) => {
  const snap = buildMasteryQueue(profile.testErrorLog);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [reflection, setReflection] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const submitAttempt = (errorId: string, correct: boolean) => {
    const target = profile.testErrorLog.find((e) => e.id === errorId);
    if (!target) return;
    const res = recordMasteryAttempt(target, { correct, reflection });
    if (!res.ok || !res.updatedError) {
      setFeedback(res.reason ?? 'Could not record attempt.');
      return;
    }
    onUpdate({
      ...profile,
      testErrorLog: profile.testErrorLog.map((e) => (e.id === errorId ? res.updatedError! : e)),
      updatedAt: new Date().toISOString().slice(0, 10)
    });
    setActiveId(null);
    setReflection('');
    setFeedback(
      correct
        ? 'Marked cleared after your unassisted re-attempt and explanation.'
        : 'Kept open and rescheduled for review in 3 days.'
    );
  };

  const reopen = (errorId: string) => {
    onUpdate({
      ...profile,
      testErrorLog: profile.testErrorLog.map((e) => (e.id === errorId ? reopenMasteryError(e) : e)),
      updatedAt: new Date().toISOString().slice(0, 10)
    });
    setFeedback('Returned to the active mastery queue (due in 3 days).');
  };

  return (
    <div className="panel stack-sm">
      <div className="panel-header" style={{ marginBottom: 2 }}>
        <div className="row-wrap">
          <RefreshCw size={17} style={{ color: 'var(--navy)' }} />
          <h3 className="panel-title">Mastery Queue (Spaced Review: 3 &amp; 10 days)</h3>
        </div>
        <div className="row-wrap" style={{ gap: 6 }}>
          <span className="badge badge-burgundy">{snap.counts.overdue} overdue</span>
          <span className="badge badge-amber">{snap.counts.due} due</span>
          <span className="badge badge-neutral">{snap.counts.scheduled} scheduled</span>
          <span className="badge badge-teal">{snap.counts.cleared} cleared</span>
        </div>
      </div>

      <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', margin: 0 }}>
        An error only clears when you log a correct, unassisted re-attempt <strong>and</strong> write one short sentence naming why the original mistake happened.
      </p>

      {feedback && (
        <div className="notice notice-navy" role="status" aria-live="polite" style={{ fontSize: 12.5 }}>
          <span>{feedback}</span>
        </div>
      )}

      {snap.items.length === 0 ? (
        <p style={{ fontSize: 13, color: 'var(--ink-muted)', margin: 0 }}>
          No errors logged yet. Every mistake you add to the Test Error Log enters this review queue automatically.
        </p>
      ) : (
        <div className="stack-sm">
          {snap.items.map((item) => {
            const isOpen = activeId === item.error.id;
            const badgeClass =
              item.state === 'overdue'
                ? 'badge-burgundy'
                : item.state === 'due'
                  ? 'badge-amber'
                  : item.state === 'cleared'
                    ? 'badge-teal'
                    : 'badge-neutral';
            return (
              <div
                key={item.error.id}
                style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: 10 }}
              >
                <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                  <div>
                    <strong style={{ fontSize: 13.5 }}>
                      {item.error.testName} · {item.error.topic}
                    </strong>
                    <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                      {item.error.errorType} · Logged {item.error.date} · Review {item.dueDate}
                    </div>
                  </div>
                  <div className="row-wrap" style={{ gap: 6 }}>
                    <span className={`badge ${badgeClass}`}>{item.state}</span>
                    {item.state === 'cleared' ? (
                      <button type="button" className="btn btn-sm" onClick={() => reopen(item.error.id)}>
                        <RotateCcw size={13} /> Reopen
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => {
                          setActiveId(isOpen ? null : item.error.id);
                          setFeedback(null);
                        }}
                      >
                        {isOpen ? 'Cancel' : 'Log re-attempt'}
                      </button>
                    )}
                  </div>
                </div>

                {isOpen && (
                  <div className="stack-sm" style={{ marginTop: 10 }}>
                    <label htmlFor={`mq-ref-${item.error.id}`} style={{ fontSize: 12.5, fontWeight: 600 }}>
                      Why did the original mistake happen? (required to clear)
                    </label>
                    <input
                      id={`mq-ref-${item.error.id}`}
                      className="input"
                      placeholder="e.g. Forgot to convert kW to MW before summing households"
                      value={reflection}
                      onChange={(e) => setReflection(e.target.value)}
                    />
                    <div className="row-wrap" style={{ gap: 8 }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => submitAttempt(item.error.id, true)}
                      >
                        <CheckCircle2 size={14} /> Correct unassisted — clear
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => submitAttempt(item.error.id, false)}
                      >
                        Still missed — review in 3 days
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {snap.topics.length > 0 && (
        <div style={{ fontSize: 12, color: 'var(--ink-soft)', marginTop: 4 }}>
          By topic: {snap.topics.map((t) => `${t.testName} ${t.topic} (${t.overdue + t.due} due, ${t.cleared} cleared)`).join(' · ')}
        </div>
      )}
    </div>
  );
};
