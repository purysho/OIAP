import React, { useState } from 'react';
import { CheckSquare, Plus, Square, Trash2 } from 'lucide-react';
import { EvidenceEntry, StudentProfile } from '../types';
import { LONGITUDINAL_STAGES } from '../data/curriculum';
import {
  FUTURE_SKILL_CLUSTERS,
  FutureSkillId,
  MAX_EVIDENCE_SKILL_TAGS
} from '../data/futureSkills';
import { resolveAgeBand } from '../utils/ageBand';

interface RoadmapTabProps {
  profile: StudentProfile;
  onUpdate: (updated: StudentProfile) => void;
}

export const RoadmapTab: React.FC<RoadmapTabProps> = ({ profile, onUpdate }) => {
  const [activity, setActivity] = useState('');
  const [initialQuestion, setInitialQuestion] = useState('');
  const [source, setSource] = useState('');
  const [findings, setFindings] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [nextQuestion, setNextQuestion] = useState('');
  const [skillTags, setSkillTags] = useState<FutureSkillId[]>([]);
  const [verifiedNote, setVerifiedNote] = useState('');

  const toggleSkillTag = (id: FutureSkillId) => {
    setSkillTags((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= MAX_EVIDENCE_SKILL_TAGS) return prev;
      return [...prev, id];
    });
  };

  const toggleCheck = (id: string) => {
    const exists = profile.completedChecklistIds.includes(id);
    onUpdate({
      ...profile,
      completedChecklistIds: exists
        ? profile.completedChecklistIds.filter((c) => c !== id)
        : [...profile.completedChecklistIds, id],
      updatedAt: new Date().toISOString().slice(0, 10)
    });
  };

  const addEvidence = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activity.trim() || !findings.trim()) return;
    const entry: EvidenceEntry = {
      id: `ev-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      activity: activity.trim(),
      initialQuestion: initialQuestion.trim() || 'Recorded independently',
      source: source.trim() || 'Self-directed reading / project',
      findings: findings.trim(),
      difficultyAndFeedback: difficulty.trim() || 'To reflect on later',
      nextQuestion: nextQuestion.trim() || 'Follow-up inquiry pending',
      linkedCourse: profile.chosenCourseId,
      ...(skillTags.length > 0 ? { skillTags } : {}),
      ...(verifiedNote.trim() ? { verifiedNote: verifiedNote.trim().slice(0, 500) } : {})
    };
    onUpdate({
      ...profile,
      evidenceJournal: [entry, ...profile.evidenceJournal],
      updatedAt: new Date().toISOString().slice(0, 10)
    });
    setActivity('');
    setInitialQuestion('');
    setSource('');
    setFindings('');
    setDifficulty('');
    setNextQuestion('');
    setSkillTags([]);
    setVerifiedNote('');
  };

  const deleteEvidence = (id: string) => {
    onUpdate({
      ...profile,
      evidenceJournal: profile.evidenceJournal.filter((item) => item.id !== id)
    });
  };

  const explorationMode = resolveAgeBand(profile.age, profile.schoolStage).band === 'exploration';
  const currentStage = LONGITUDINAL_STAGES[0];

  const renderStageCard = (stage: (typeof LONGITUDINAL_STAGES)[number]) => {
    const doneCount = stage.checklist.filter((c) => profile.completedChecklistIds.includes(c.id)).length;
    const pct = Math.round((doneCount / stage.checklist.length) * 100);
    return (
      <div className="panel stack-sm" key={stage.id}>
        <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
          <h2 className="panel-title">{stage.windowLabel}</h2>
          <span className="badge badge-neutral">
            {doneCount}/{stage.checklist.length} done
          </span>
        </div>
        <div style={{ fontSize: 12.5, color: 'var(--ink-soft)' }}>{stage.ukEquivalent}</div>
        <div className="bar-track">
          <div className="bar-fill" style={{ width: `${pct}%` }} />
        </div>
        <ul style={{ margin: '4px 0', paddingLeft: 18, fontSize: 13, color: 'var(--ink-muted)' }}>
          {stage.objectives.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
        <div className="stack-sm" style={{ marginTop: 4 }}>
          {stage.checklist.map((ck) => {
            const done = profile.completedChecklistIds.includes(ck.id);
            return (
              <div
                key={ck.id}
                role="checkbox"
                aria-checked={done}
                tabIndex={0}
                className={`checklist-row ${done ? 'done' : ''}`}
                onClick={() => toggleCheck(ck.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleCheck(ck.id);
                  }
                }}
              >
                {done ? (
                  <CheckSquare size={17} style={{ color: 'var(--teal)', flexShrink: 0, marginTop: 2 }} />
                ) : (
                  <Square size={17} style={{ color: 'var(--ink-soft)', flexShrink: 0, marginTop: 2 }} />
                )}
                <div style={{ flex: 1 }}>
                  <span className="ck-text" style={{ fontSize: 13.5 }}>{ck.text}</span>
                </div>
                <span
                  className={`badge ${
                    ck.priority === 'Mandatory' ? 'badge-navy' : 'badge-neutral'
                  }`}
                >
                  {ck.priority}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">Longitudinal Roadmap &amp; Evidence Journal</h1>
          <p className="page-subtitle">
            Adaptable preparation stages from early secondary through post-offer transition—plus your personal intellectual Evidence Journal (internal learning tool, not submitted as a portfolio).
          </p>
        </div>
      </div>

      {explorationMode ? (
        <>
          <div className="notice notice-navy">
            <div>
              <strong>Exploration mode (under 14).</strong> Your age band is set automatically from your profile, so the road starts at <strong>{currentStage.windowLabel}</strong>. Later stages stay collapsed below as a preview; application tools unlock automatically at 14 or Year 10.
            </div>
          </div>
          {renderStageCard(currentStage)}
          <details className="panel">
            <summary style={{ cursor: 'pointer', fontWeight: 600 }}>
              Later stages (Years 10–13) — preview only
            </summary>
            <div className="grid-2" style={{ marginTop: 12 }}>
              {LONGITUDINAL_STAGES.slice(1).map(renderStageCard)}
            </div>
          </details>
        </>
      ) : (
        <div className="grid-2">{LONGITUDINAL_STAGES.map(renderStageCard)}</div>
      )}

      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Student Evidence Journal</h2>
          <span className="badge badge-teal">{profile.evidenceJournal.length} reflection(s) saved locally</span>
        </div>
        <p style={{ color: 'var(--ink-muted)', fontSize: 13.5, marginBottom: 14 }}>
          {explorationMode
            ? 'Record genuine thinking—what surprised you, what you questioned, and how your reasoning changed. At this stage it is simply a curiosity log: there is no draft to fill in, and nobody else reads it unless you choose to share it.'
            : 'Record genuine thinking—what surprised you, what you questioned, and how your reasoning changed. Later, these notes form authentic raw material for your 3-question UCAS draft and interview discussions.'}
        </p>

        <form onSubmit={addEvidence} className="stack-sm" style={{ marginBottom: 20 }}>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="ev-act">Activity / book / lecture / problem</label>
              <input
                id="ev-act"
                className="input"
                placeholder="e.g. UK Supreme Court summary or Isaac Physics set"
                value={activity}
                onChange={(e) => setActivity(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="ev-src">Source (URL, author, or library book)</label>
              <input
                id="ev-src"
                className="input"
                placeholder="e.g. core-econ.org Unit 3"
                value={source}
                onChange={(e) => setSource(e.target.value)}
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="ev-q">Initial question you wanted to explore</label>
            <input
              id="ev-q"
              className="input"
              placeholder="What puzzled you or drew you in?"
              value={initialQuestion}
              onChange={(e) => setInitialQuestion(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="ev-find">What you found &amp; how your thinking changed</label>
            <textarea
              id="ev-find"
              className="textarea"
              placeholder="Summarise the key idea, counterargument, or surprise..."
              value={findings}
              onChange={(e) => setFindings(e.target.value)}
              required
            />
          </div>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="ev-diff">Difficulty / mistake / feedback</label>
              <input
                id="ev-diff"
                className="input"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="ev-next">Next question to investigate</label>
              <input
                id="ev-next"
                className="input"
                value={nextQuestion}
                onChange={(e) => setNextQuestion(e.target.value)}
              />
            </div>
          </div>
          <div className="field">
            <label>Which habits did this use? (optional, up to {MAX_EVIDENCE_SKILL_TAGS})</label>
            <div className="row-wrap" style={{ gap: 6, marginTop: 4 }}>
              {FUTURE_SKILL_CLUSTERS.map((cluster) => {
                const selected = skillTags.includes(cluster.id);
                const disabled = !selected && skillTags.length >= MAX_EVIDENCE_SKILL_TAGS;
                return (
                  <button
                    key={cluster.id}
                    type="button"
                    aria-pressed={selected}
                    disabled={disabled}
                    className={`btn btn-sm ${selected ? 'btn-primary' : ''}`}
                    onClick={() => toggleSkillTag(cluster.id)}
                  >
                    {cluster.label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="field">
            <label htmlFor="ev-verified">
              If you used AI or a summary, what did you check against the original? (optional)
            </label>
            <input
              id="ev-verified"
              className="input"
              maxLength={500}
              placeholder="e.g. Checked the statistic against p. 36 of the original; the summary had the year wrong."
              value={verifiedNote}
              onChange={(e) => setVerifiedNote(e.target.value)}
            />
          </div>
          <div>
            <button type="submit" className="btn btn-primary">
              <Plus size={15} /> Save reflection to journal
            </button>
          </div>
        </form>

        {profile.evidenceJournal.length === 0 ? (
          <div className="notice">
            <span>No reflections logged yet. Start with one free article, lecture, or problem set you explored recently.</span>
          </div>
        ) : (
          <div className="stack-sm">
            {profile.evidenceJournal.map((ev) => (
              <div
                key={ev.id}
                style={{
                  padding: 14,
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-canvas)'
                }}
              >
                <div className="row-wrap" style={{ justifyContent: 'space-between', marginBottom: 6 }}>
                  <div>
                    <strong>{ev.activity}</strong>{' '}
                    <span style={{ fontSize: 12, color: 'var(--ink-soft)' }}>· {ev.date} · {ev.source}</span>
                  </div>
                  <button className="btn btn-sm btn-danger" onClick={() => deleteEvidence(ev.id)}>
                    <Trash2 size={13} />
                  </button>
                </div>
                {ev.skillTags && ev.skillTags.length > 0 && (
                  <div className="row-wrap" style={{ gap: 6, marginBottom: 6 }}>
                    {ev.skillTags.map((tagId) => {
                      const meta = FUTURE_SKILL_CLUSTERS.find((c) => c.id === tagId);
                      return (
                        <span key={tagId} className="badge badge-teal">
                          {meta ? meta.label : tagId}
                        </span>
                      );
                    })}
                  </div>
                )}
                <p style={{ fontSize: 13.5, marginBottom: 4 }}><strong>Question:</strong> {ev.initialQuestion}</p>
                <p style={{ fontSize: 13.5, marginBottom: 4 }}><strong>Findings:</strong> {ev.findings}</p>
                {ev.verifiedNote && (
                  <p style={{ fontSize: 13, marginBottom: 4, color: 'var(--teal)' }}>
                    <strong>Source check:</strong> {ev.verifiedNote}
                  </p>
                )}
                <p style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                  <strong>Difficulty / revision:</strong> {ev.difficultyAndFeedback} · <strong>Next:</strong> {ev.nextQuestion}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
