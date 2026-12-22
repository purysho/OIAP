import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  Clock,
  ExternalLink,
  History,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Square,
  Trash2
} from 'lucide-react';
import {
  StudentProfile,
  TestErrorEntry,
  TimedDrillEntry,
  UcasDraftSnapshot,
  UcasEvidenceMap,
  UcasReviewChecks
} from '../types';
import { COURSE_RULES } from '../data/officialRules';
import { StatementCritiquePanel } from './StatementCritiquePanel';
import { MasteryQueuePanel } from './MasteryQueuePanel';
import { ReviewHandoffPanel } from './ReviewHandoffPanel';

interface ApplicationTabProps {
  profile: StudentProfile;
  onUpdate: (updated: StudentProfile) => void;
}

const WRITTEN_WORK_ITEMS = [
  { id: 'ww-1', text: 'Confirm whether your target course & college require marked written work or a portfolio.' },
  { id: 'ww-2', text: 'Select existing marked school work (follow official rules on allowed edits & page/word limits).' },
  { id: 'ww-3', text: 'Complete official cover sheet signed/verified by your teacher where required.' },
  { id: 'ww-4', text: 'If essays were not originally written in English, check exact official translation rules.' },
  { id: 'ww-5', text: 'Confirm authentic independent work—keep process notes & rough sketches for portfolios.' }
];

const REFERENCE_ITEMS = [
  { id: 'ref-1', text: 'Confirm who writes your UCAS academic reference and share your timeline early.' },
  { id: 'ref-2', text: 'Share accurate subject achievements, reading/project notes, and school-limitation facts (never draft false praise).' },
  { id: 'ref-3', text: 'Verify whether your school does not offer Further Maths or a recommended subject—ask referee to note context.' },
  { id: 'ref-4', text: 'Check predicted grades align realistically with official course typical offers.' },
  { id: 'ref-5', text: 'Note any genuine extenuating circumstances via official school/adviser channels (not public statements).' }
];

const UCAS_REVIEW_CRITERIA = [
  { id: 'specific', label: 'Specific example (not vague interest)' },
  { id: 'subject', label: 'Clearly tied to the target course' },
  { id: 'reflection', label: 'Shows what you thought/learnt, not just a list' },
  { id: 'nocliche', label: 'No cliché opener ("Since I was young…")' },
  { id: 'voice', label: 'Reads naturally in your own voice' }
];

export const ApplicationTab: React.FC<ApplicationTabProps> = ({ profile, onUpdate }) => {
  const [sub, setSub] = useState<'ucas' | 'written' | 'drills' | 'errors'>('ucas');
  const [testName, setTestName] = useState('ESAT');
  const [topic, setTopic] = useState('');
  const [errorType, setErrorType] = useState<TestErrorEntry['errorType']>('Reasoning error');
  const [note, setNote] = useState('');
  const [fixAction, setFixAction] = useState('');

  // UCAS draft history state
  const [snapshotLabel, setSnapshotLabel] = useState('');

  // Timed drill log state
  const [drillTest, setDrillTest] = useState('ESAT');
  const [drillPaper, setDrillPaper] = useState('');
  const [drillDuration, setDrillDuration] = useState(40);
  const [drillTarget, setDrillTarget] = useState(40);
  const [drillScore, setDrillScore] = useState('');
  const [drillConditions, setDrillConditions] = useState<TimedDrillEntry['conditions']>('Timed (standard)');
  const [drillReflection, setDrillReflection] = useState('');

  const course = COURSE_RULES.find((c) => c.id === profile.chosenCourseId);
  const ps = profile.personalStatement;
  const totalChars = ps.q1.length + ps.q2.length + ps.q3.length;
  const remaining = 4000 - totalChars;
  const overLimit = totalChars > 4000;

  const evMap: UcasEvidenceMap = profile.ucasEvidenceMap ?? { q1: [], q2: [], q3: [] };
  const reviewChecks: UcasReviewChecks = profile.ucasReviewChecks ?? { q1: [], q2: [], q3: [] };
  const draftHistory: UcasDraftSnapshot[] = profile.ucasDraftHistory ?? [];
  const timedDrills: TimedDrillEntry[] = profile.timedDrills ?? [];
  const wwDone = profile.writtenWorkChecklist ?? [];
  const refDone = profile.referenceChecklist ?? [];

  const toggleReviewCheck = (q: keyof UcasReviewChecks, criterionId: string) => {
    const current = reviewChecks[q];
    const next = current.includes(criterionId)
      ? current.filter((x) => x !== criterionId)
      : [...current, criterionId];
    onUpdate({
      ...profile,
      ucasReviewChecks: { ...reviewChecks, [q]: next },
      updatedAt: new Date().toISOString().slice(0, 10)
    });
  };

  const saveDraftSnapshot = () => {
    const now = new Date();
    const label = snapshotLabel.trim() || `Draft ${draftHistory.length + 1}`;
    const snap: UcasDraftSnapshot = {
      id: `snap-${now.getTime()}`,
      savedAt: now.toISOString().slice(0, 16).replace('T', ' '),
      label,
      q1: ps.q1,
      q2: ps.q2,
      q3: ps.q3
    };
    onUpdate({
      ...profile,
      ucasDraftHistory: [snap, ...draftHistory].slice(0, 12),
      updatedAt: now.toISOString().slice(0, 10)
    });
    setSnapshotLabel('');
  };

  const restoreDraftSnapshot = (snap: UcasDraftSnapshot) => {
    if (!window.confirm(`Restore "${snap.label}"? Save a snapshot of your current draft first if you want to keep it.`)) {
      return;
    }
    onUpdate({
      ...profile,
      personalStatement: {
        ...profile.personalStatement,
        q1: snap.q1,
        q2: snap.q2,
        q3: snap.q3,
        lastUpdated: new Date().toISOString().slice(0, 10)
      },
      updatedAt: new Date().toISOString().slice(0, 10)
    });
  };

  const deleteDraftSnapshot = (id: string) => {
    onUpdate({
      ...profile,
      ucasDraftHistory: draftHistory.filter((s) => s.id !== id)
    });
  };

  const addDrill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!drillPaper.trim()) return;
    const item: TimedDrillEntry = {
      id: `drill-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      testName: drillTest.trim() || 'Test',
      paperOrSection: drillPaper.trim(),
      durationMinutes: Math.max(0, Number(drillDuration) || 0),
      targetMinutes: Math.max(0, Number(drillTarget) || 0),
      rawScore: drillScore.trim() || '—',
      conditions: drillConditions,
      reflection: drillReflection.trim() || 'Logged practice session.'
    };
    onUpdate({
      ...profile,
      timedDrills: [item, ...timedDrills],
      updatedAt: new Date().toISOString().slice(0, 10)
    });
    setDrillPaper('');
    setDrillScore('');
    setDrillReflection('');
  };

  const removeDrill = (id: string) => {
    onUpdate({
      ...profile,
      timedDrills: timedDrills.filter((d) => d.id !== id)
    });
  };

  const toggleEvidenceLink = (q: keyof UcasEvidenceMap, evId: string) => {
    const current = evMap[q];
    const next = current.includes(evId)
      ? current.filter((id) => id !== evId)
      : [...current, evId];
    onUpdate({
      ...profile,
      ucasEvidenceMap: { ...evMap, [q]: next },
      updatedAt: new Date().toISOString().slice(0, 10)
    });
  };

  const toggleChecklist = (kind: 'written' | 'ref', id: string) => {
    const list = kind === 'written' ? wwDone : refDone;
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    onUpdate({
      ...profile,
      writtenWorkChecklist: kind === 'written' ? next : wwDone,
      referenceChecklist: kind === 'ref' ? next : refDone,
      updatedAt: new Date().toISOString().slice(0, 10)
    });
  };

  const updatePS = (partial: Partial<StudentProfile['personalStatement']>) => {
    onUpdate({
      ...profile,
      personalStatement: {
        ...profile.personalStatement,
        ...partial,
        lastUpdated: new Date().toISOString().slice(0, 10)
      },
      updatedAt: new Date().toISOString().slice(0, 10)
    });
  };

  const addError = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || !note.trim()) return;
    const item: TestErrorEntry = {
      id: `err-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      testName: testName.trim(),
      topic: topic.trim(),
      errorType,
      note: note.trim(),
      fixAction: fixAction.trim() || 'Re-attempt unseen equivalent untimed'
    };
    onUpdate({
      ...profile,
      testErrorLog: [item, ...profile.testErrorLog],
      updatedAt: new Date().toISOString().slice(0, 10)
    });
    setTopic('');
    setNote('');
    setFixAction('');
  };

  const removeError = (id: string) => {
    onUpdate({
      ...profile,
      testErrorLog: profile.testErrorLog.filter((err) => err.id !== id)
    });
  };

  const statusBadge = (len: number) => {
    if (len === 0) return <span className="badge badge-neutral">0 / min 350</span>;
    if (len < 350) return <span className="badge badge-amber">{len} / min 350 (short)</span>;
    return <span className="badge badge-teal">{len} chars (meets min)</span>;
  };

  const renderLinkedCues = (q: keyof UcasEvidenceMap) => {
    const linked = profile.evidenceJournal.filter((ev) => evMap[q].includes(ev.id));
    if (linked.length === 0) return null;
    return (
      <div
        style={{
          padding: '8px 10px',
          background: 'var(--teal-soft)',
          border: '1px solid #B7DFDD',
          borderRadius: 'var(--radius-sm)',
          fontSize: 12.5,
          color: '#135453'
        }}
      >
        <strong style={{ display: 'block', marginBottom: 3 }}>
          Your mapped journal cues ({linked.length}):
        </strong>
        <ul style={{ margin: 0, paddingLeft: 16 }}>
          {linked.map((ev) => (
            <li key={ev.id}>
              <strong>{ev.activity}:</strong> {ev.findings}
            </li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">UCAS, Written Work &amp; Test Prep</h1>
          <p className="page-subtitle">
            Student-authored 3-question UCAS planner linked directly to your Evidence Journal, course-aware written-work &amp; reference checklists, and structured test error log.
          </p>
        </div>
      </div>

      <div className="subtabs" role="tablist" aria-label="Application sections">
        <button role="tab" aria-selected={sub === 'ucas'} className={`subtab ${sub === 'ucas' ? 'active' : ''}`} onClick={() => setSub('ucas')}>
          3-Question UCAS Planner
        </button>
        <button role="tab" aria-selected={sub === 'written'} className={`subtab ${sub === 'written' ? 'active' : ''}`} onClick={() => setSub('written')}>
          Written Work &amp; References
        </button>
        <button role="tab" aria-selected={sub === 'drills'} className={`subtab ${sub === 'drills' ? 'active' : ''}`} onClick={() => setSub('drills')}>
          Timed Drills ({timedDrills.length})
        </button>
        <button role="tab" aria-selected={sub === 'errors'} className={`subtab ${sub === 'errors' ? 'active' : ''}`} onClick={() => setSub('errors')}>
          Test Error Log ({profile.testErrorLog.length})
        </button>
      </div>

      {sub === 'ucas' && (
        <div className="stack-md">
          <div className="notice notice-navy">
            <ShieldCheck size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              <strong>Student-authored policy:</strong> OAIP never ghostwrites essays. Map your real Evidence Journal entries to Q1–Q3 below as outline cues, then write in your own voice. One statement goes to all five UCAS choices.
            </span>
          </div>

          <div className="panel stack-sm">
            <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
              <div className="row-wrap">
                <BookOpen size={16} style={{ color: 'var(--teal)' }} />
                <strong>Map Evidence Journal entries to UCAS questions</strong>
              </div>
              <span className="badge badge-neutral">{profile.evidenceJournal.length} available</span>
            </div>
            {profile.evidenceJournal.length === 0 ? (
              <p className="field-hint">
                No reflections in your Evidence Journal yet. Add genuine reading, projects, or problem reflections under <strong>Roadmap &amp; Journal</strong> to map them directly to Q1–Q3.
              </p>
            ) : (
              <div className="stack-sm">
                {profile.evidenceJournal.map((ev) => (
                  <div
                    key={ev.id}
                    style={{
                      padding: '9px 11px',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-canvas)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 10,
                      flexWrap: 'wrap'
                    }}
                  >
                    <div style={{ minWidth: 180, flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{ev.activity}</div>
                      <div style={{ fontSize: 12, color: 'var(--ink-soft)' }}>{ev.date} · {ev.source}</div>
                    </div>
                    <div className="row-wrap">
                      {(['q1', 'q2', 'q3'] as const).map((qKey) => {
                        const active = evMap[qKey].includes(ev.id);
                        return (
                          <button
                            key={qKey}
                            type="button"
                            className={`btn btn-sm ${active ? 'btn-teal' : ''}`}
                            onClick={() => toggleEvidenceLink(qKey, ev.id)}
                          >
                            {active ? `✓ ${qKey.toUpperCase()}` : `+ ${qKey.toUpperCase()}`}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="panel">
            <div className="row-wrap" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
              <strong>Total character budget (including spaces)</strong>
              <span className={`badge ${overLimit ? 'badge-burgundy' : remaining < 200 ? 'badge-amber' : 'badge-teal'}`}>
                {totalChars} / 4,000 ({overLimit ? `${Math.abs(remaining)} over` : `${remaining} remaining`})
              </span>
            </div>
            <div className="bar-track">
              <div
                className={`bar-fill ${overLimit ? 'danger' : remaining < 200 ? 'warn' : ''}`}
                style={{ width: `${Math.min(100, (totalChars / 4000) * 100)}%` }}
              />
            </div>
          </div>

          <div className="panel stack-md">
            <div className="field">
              <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                <label htmlFor="ucas-q1">1. Why do you want to study this course or subject?</label>
                {statusBadge(ps.q1.length)}
              </div>
              {renderLinkedCues('q1')}
              <textarea
                id="ucas-q1"
                className="textarea"
                style={{ minHeight: 130 }}
                value={ps.q1}
                onChange={(e) => updatePS({ q1: e.target.value })}
                placeholder="Write in your own voice..."
              />
            </div>

            <div className="field">
              <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                <label htmlFor="ucas-q2">2. How have your qualifications and studies helped you to prepare for this course or subject?</label>
                {statusBadge(ps.q2.length)}
              </div>
              {renderLinkedCues('q2')}
              <textarea
                id="ucas-q2"
                className="textarea"
                style={{ minHeight: 130 }}
                value={ps.q2}
                onChange={(e) => updatePS({ q2: e.target.value })}
                placeholder="Write in your own voice..."
              />
            </div>

            <div className="field">
              <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                <label htmlFor="ucas-q3">3. What else have you done to prepare outside of education, and why are these experiences useful?</label>
                {statusBadge(ps.q3.length)}
              </div>
              {renderLinkedCues('q3')}
              <textarea
                id="ucas-q3"
                className="textarea"
                style={{ minHeight: 130 }}
                value={ps.q3}
                onChange={(e) => updatePS({ q3: e.target.value })}
                placeholder="Write in your own voice..."
              />
            </div>

            <label className="row-wrap" style={{ cursor: 'pointer', fontSize: 13.5 }}>
              <input
                type="checkbox"
                checked={ps.aiUseDeclarationConfirmed}
                onChange={(e) => updatePS({ aiUseDeclarationConfirmed: e.target.checked })}
              />
              <span>
                I confirm this draft is my own authentic work and complies with UCAS and university AI-use declarations.
              </span>
            </label>

            {overLimit && (
              <div className="notice notice-burgundy">
                <AlertTriangle size={16} style={{ flexShrink: 0 }} />
                <span>Your draft exceeds the strict 4,000-character UCAS limit. Trim repetition while keeping specific evidence.</span>
              </div>
            )}
            {!overLimit && ps.q1.length >= 350 && ps.q2.length >= 350 && ps.q3.length >= 350 && (
              <div className="notice notice-teal">
                <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
                <span>Format check passed: all three answers meet the 350-character minimum and total under 4,000 characters.</span>
              </div>
            )}
          </div>

          <StatementCritiquePanel profile={profile} />

          <ReviewHandoffPanel
            mode="student"
            profile={profile}
            onUpdate={onUpdate}
          />

          <div className="panel stack-sm">
            <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
              <div>
                <h2 className="panel-title">Self-review &amp; adviser rubric (non-ghostwriting)</h2>
                <p className="field-hint" style={{ marginTop: 2 }}>
                  Check each draft for clarity, evidence, and subject focus without rewriting the student’s voice.
                </p>
              </div>
            </div>
            <div className="grid-3">
              {(['q1', 'q2', 'q3'] as const).map((qKey, idx) => {
                const checkedCount = reviewChecks[qKey].length;
                return (
                  <div
                    key={qKey}
                    style={{
                      padding: 12,
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-canvas)'
                    }}
                  >
                    <div className="row-wrap" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
                      <strong style={{ fontSize: 13 }}>Question {idx + 1}</strong>
                      <span className={`badge ${checkedCount === UCAS_REVIEW_CRITERIA.length ? 'badge-teal' : 'badge-neutral'}`}>
                        {checkedCount} / {UCAS_REVIEW_CRITERIA.length}
                      </span>
                    </div>
                    <div className="stack-sm" style={{ gap: 6 }}>
                      {UCAS_REVIEW_CRITERIA.map((crit) => {
                        const checked = reviewChecks[qKey].includes(crit.id);
                        return (
                          <label
                            key={crit.id}
                            style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 12.5, cursor: 'pointer' }}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleReviewCheck(qKey, crit.id)}
                              style={{ marginTop: 2 }}
                            />
                            <span>{crit.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="panel stack-sm">
            <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
              <div className="row-wrap" style={{ gap: 8 }}>
                <History size={16} style={{ color: 'var(--navy)' }} />
                <h2 className="panel-title">Local draft version history</h2>
              </div>
              <span className="badge badge-neutral">{draftHistory.length} / 12 saved</span>
            </div>
            <p className="field-hint">
              Save snapshots before major edits so you can compare progress or restore an earlier draft. Stored strictly in this browser.
            </p>
            <div className="row-wrap">
              <input
                className="input"
                style={{ flex: '1 1 200px' }}
                placeholder="Snapshot label (e.g. Before adviser feedback)"
                value={snapshotLabel}
                onChange={(e) => setSnapshotLabel(e.target.value)}
                aria-label="Draft snapshot label"
              />
              <button type="button" className="btn btn-primary btn-sm" onClick={saveDraftSnapshot}>
                <Save size={14} /> Save snapshot
              </button>
            </div>
            {draftHistory.length > 0 && (
              <div className="stack-sm" style={{ gap: 6 }}>
                {draftHistory.map((snap) => {
                  const snapTotal = snap.q1.length + snap.q2.length + snap.q3.length;
                  return (
                    <div
                      key={snap.id}
                      style={{
                        padding: '8px 10px',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--bg-canvas)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 8
                      }}
                    >
                      <div style={{ fontSize: 13 }}>
                        <strong>{snap.label}</strong>{' '}
                        <span style={{ color: 'var(--ink-soft)', fontSize: 12 }}>
                          · {snap.savedAt} · Q1 {snap.q1.length} / Q2 {snap.q2.length} / Q3 {snap.q3.length} ({snapTotal} total)
                        </span>
                      </div>
                      <div className="row-wrap" style={{ gap: 6 }}>
                        <button type="button" className="btn btn-sm" onClick={() => restoreDraftSnapshot(snap)}>
                          <RotateCcw size={13} /> Restore
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          aria-label={`Delete snapshot ${snap.label}`}
                          onClick={() => deleteDraftSnapshot(snap.id)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {sub === 'written' && (
        <div className="stack-md">
          <div className="notice notice-navy">
            <div>
              <strong>Your target course ({course ? `${course.university} ${course.title}` : 'Not selected'}):</strong>{' '}
              Written work / portfolio requirement: <strong>{course ? course.writtenWork : 'Select a course first'}</strong>.{' '}
              {course && (
                <a href={course.officialUrl} target="_blank" rel="noreferrer">
                  Check official course page <ExternalLink size={11} />
                </a>
              )}
            </div>
          </div>

          <div className="grid-2">
            <div className="panel stack-sm">
              <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                <h2 className="panel-title">Written work &amp; portfolio checklist</h2>
                <span className="badge badge-neutral">{wwDone.length}/{WRITTEN_WORK_ITEMS.length}</span>
              </div>
              <div className="stack-sm">
                {WRITTEN_WORK_ITEMS.map((item) => {
                  const done = wwDone.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      role="checkbox"
                      aria-checked={done}
                      tabIndex={0}
                      className={`checklist-row ${done ? 'done' : ''}`}
                      onClick={() => toggleChecklist('written', item.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleChecklist('written', item.id);
                        }
                      }}
                    >
                      {done ? (
                        <CheckSquare size={17} style={{ color: 'var(--teal)', flexShrink: 0, marginTop: 2 }} />
                      ) : (
                        <Square size={17} style={{ color: 'var(--ink-soft)', flexShrink: 0, marginTop: 2 }} />
                      )}
                      <span className="ck-text" style={{ fontSize: 13.5 }}>{item.text}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="panel stack-sm">
              <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                <h2 className="panel-title">Reference &amp; predicted-grades checklist</h2>
                <span className="badge badge-neutral">{refDone.length}/{REFERENCE_ITEMS.length}</span>
              </div>
              <div className="stack-sm">
                {REFERENCE_ITEMS.map((item) => {
                  const done = refDone.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      role="checkbox"
                      aria-checked={done}
                      tabIndex={0}
                      className={`checklist-row ${done ? 'done' : ''}`}
                      onClick={() => toggleChecklist('ref', item.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleChecklist('ref', item.id);
                        }
                      }}
                    >
                      {done ? (
                        <CheckSquare size={17} style={{ color: 'var(--teal)', flexShrink: 0, marginTop: 2 }} />
                      ) : (
                        <Square size={17} style={{ color: 'var(--ink-soft)', flexShrink: 0, marginTop: 2 }} />
                      )}
                      <span className="ck-text" style={{ fontSize: 13.5 }}>{item.text}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {sub === 'drills' && (
        <div className="panel stack-md">
          <div>
            <div className="row-wrap" style={{ gap: 8 }}>
              <Clock size={17} style={{ color: 'var(--teal)' }} />
              <h2 className="panel-title">Timed Drills &amp; Past-Paper Log</h2>
            </div>
            <p className="field-hint" style={{ marginTop: 4 }}>
              Record official specimen/past papers with real timing conditions (including approved extra time) alongside your Test Error Log. Raw scores are never converted into offer predictions.
            </p>
          </div>

          <form onSubmit={addDrill} className="stack-sm">
            <div className="grid-3">
              <div className="field">
                <label htmlFor="drill-test">Test name</label>
                <input
                  id="drill-test"
                  className="input"
                  value={drillTest}
                  onChange={(e) => setDrillTest(e.target.value)}
                  placeholder="ESAT / TMUA / TARA / MAT / LNAT / UCAT"
                />
              </div>
              <div className="field">
                <label htmlFor="drill-paper">Paper / section</label>
                <input
                  id="drill-paper"
                  className="input"
                  value={drillPaper}
                  onChange={(e) => setDrillPaper(e.target.value)}
                  placeholder="e.g. Specimen Paper 1 — Maths 1"
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="drill-conditions">Conditions</label>
                <select
                  id="drill-conditions"
                  className="select"
                  value={drillConditions}
                  onChange={(e) => setDrillConditions(e.target.value as TimedDrillEntry['conditions'])}
                >
                  <option>Untimed</option>
                  <option>Timed (standard)</option>
                  <option>Timed (+25% extra time)</option>
                  <option>Partial section</option>
                </select>
              </div>
            </div>
            <div className="grid-3">
              <div className="field">
                <label htmlFor="drill-actual">Time taken (min)</label>
                <input
                  id="drill-actual"
                  type="number"
                  min={0}
                  max={300}
                  className="input"
                  value={drillDuration}
                  onChange={(e) => setDrillDuration(Number(e.target.value))}
                />
              </div>
              <div className="field">
                <label htmlFor="drill-target">Target time (min)</label>
                <input
                  id="drill-target"
                  type="number"
                  min={0}
                  max={300}
                  className="input"
                  value={drillTarget}
                  onChange={(e) => setDrillTarget(Number(e.target.value))}
                />
              </div>
              <div className="field">
                <label htmlFor="drill-score">Raw score (optional)</label>
                <input
                  id="drill-score"
                  className="input"
                  value={drillScore}
                  onChange={(e) => setDrillScore(e.target.value)}
                  placeholder="e.g. 19 / 27"
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor="drill-reflection">Pacing &amp; next-step reflection</label>
              <input
                id="drill-reflection"
                className="input"
                value={drillReflection}
                onChange={(e) => setDrillReflection(e.target.value)}
                placeholder="Where did you spend too long or rush? Link follow-ups in Test Error Log."
              />
            </div>
            <div>
              <button type="submit" className="btn btn-primary">
                <Plus size={15} /> Log drill / paper
              </button>
            </div>
          </form>

          {timedDrills.length === 0 ? (
            <div className="notice">
              <span>No drills or past papers logged yet. Start untimed on one official free specimen paper, then log timed sections as foundations solidify.</span>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="oaip-table">
                <thead>
                  <tr>
                    <th scope="col">Date / Test</th>
                    <th scope="col">Paper / Section</th>
                    <th scope="col">Conditions</th>
                    <th scope="col">Time</th>
                    <th scope="col">Raw score</th>
                    <th scope="col">Reflection</th>
                    <th scope="col"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {timedDrills.map((d) => (
                    <tr key={d.id}>
                      <td style={{ fontSize: 12.5 }}>
                        <div style={{ fontWeight: 600 }}>{d.testName}</div>
                        <div style={{ color: 'var(--ink-soft)' }}>{d.date}</div>
                      </td>
                      <td>{d.paperOrSection}</td>
                      <td><span className="badge badge-neutral">{d.conditions}</span></td>
                      <td style={{ fontVariantNumeric: 'tabular-nums', fontSize: 12.5 }}>
                        {d.durationMinutes} / {d.targetMinutes} min
                      </td>
                      <td style={{ fontWeight: 600 }}>{d.rawScore}</td>
                      <td style={{ fontSize: 13 }}>{d.reflection}</td>
                      <td>
                        <button
                          className="btn btn-sm btn-danger"
                          aria-label={`Delete drill ${d.paperOrSection}`}
                          onClick={() => removeDrill(d.id)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {sub === 'errors' && (
        <div className="stack-md">
          <MasteryQueuePanel profile={profile} onUpdate={onUpdate} />
          <div className="panel stack-md">
            <div>
              <h2 className="panel-title">Structured Test Error Log</h2>
            <p className="field-hint" style={{ marginTop: 4 }}>
              Classify every error untimed before adding strict speed drills.
            </p>
          </div>

          <form onSubmit={addError} className="stack-sm">
            <div className="grid-3">
              <div className="field">
                <label htmlFor="err-test">Test / paper</label>
                <input
                  id="err-test"
                  className="input"
                  value={testName}
                  onChange={(e) => setTestName(e.target.value)}
                  placeholder="ESAT / TMUA / TARA / LNAT / UCAT"
                />
              </div>
              <div className="field">
                <label htmlFor="err-topic">Topic / question type</label>
                <input
                  id="err-topic"
                  className="input"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. Kinematics graph or LNAT assumption"
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="err-type">Error classification</label>
                <select
                  id="err-type"
                  className="select"
                  value={errorType}
                  onChange={(e) => setErrorType(e.target.value as TestErrorEntry['errorType'])}
                >
                  <option>Missing knowledge</option>
                  <option>Misreading</option>
                  <option>Reasoning error</option>
                  <option>Calculation slip</option>
                  <option>Time management</option>
                  <option>Unfamiliar format</option>
                  <option>Anxiety / pacing</option>
                </select>
              </div>
            </div>
            <div className="grid-2">
              <div className="field">
                <label htmlFor="err-note">What went wrong?</label>
                <input
                  id="err-note"
                  className="input"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Brief diagnosis of the mistake"
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="err-fix">Concrete fix action</label>
                <input
                  id="err-fix"
                  className="input"
                  value={fixAction}
                  onChange={(e) => setFixAction(e.target.value)}
                  placeholder="e.g. Sketch boundary cases before solving"
                />
              </div>
            </div>
            <div>
              <button type="submit" className="btn btn-primary">
                <Plus size={15} /> Log error reflection
              </button>
            </div>
          </form>

          {profile.testErrorLog.length === 0 ? (
            <div className="notice">
              <span>No test errors logged yet. Start with one official free specimen paper untimed and record what you learnt from missed items.</span>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="oaip-table">
                <thead>
                  <tr>
                    <th>Date / Test</th>
                    <th>Topic</th>
                    <th>Type</th>
                    <th>Diagnosis &amp; Fix</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {profile.testErrorLog.map((item) => (
                    <tr key={item.id}>
                      <td style={{ fontSize: 12.5 }}>
                        <div style={{ fontWeight: 600 }}>{item.testName}</div>
                        <div style={{ color: 'var(--ink-soft)' }}>{item.date}</div>
                      </td>
                      <td>{item.topic}</td>
                      <td><span className="badge badge-amber">{item.errorType}</span></td>
                      <td style={{ fontSize: 13 }}>
                        <div>{item.note}</div>
                        <div style={{ color: 'var(--teal)', marginTop: 2 }}><strong>Fix:</strong> {item.fixAction}</div>
                      </td>
                      <td>
                        <button className="btn btn-sm btn-danger" onClick={() => removeError(item.id)}>
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          </div>
        </div>
      )}
    </div>
  );
};
