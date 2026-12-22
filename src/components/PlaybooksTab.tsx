import React, { useEffect, useMemo, useState } from 'react';
import { Clock, Eye, EyeOff, Info, Pause, Play, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { InterviewObservation, StudentProfile } from '../types';
import { SUBJECT_PLAYBOOKS } from '../data/curriculum';
import { INTERVIEW_QUESTION_BANK, InterviewQuestion } from '../data/interviewBank';
import { getCourseKitByPlaybook } from '../data/courseKits';
import { InterviewDojo } from './InterviewDojo';

interface PlaybooksTabProps {
  profile: StudentProfile;
  onUpdate: (updated: StudentProfile) => void;
}

const SCALE_LABELS = [
  '0 — Not yet demonstrated / insufficient evidence',
  '1 — Emerging with substantial support',
  '2 — Developing with intermittent support',
  '3 — Consistent independent demonstration',
  '4 — Flexible transfer to novel situations'
];

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const PlaybooksTab: React.FC<PlaybooksTabProps> = ({ profile, onUpdate }) => {
  const [selectedId, setSelectedId] = useState(SUBJECT_PLAYBOOKS[0].id);
  const pb = SUBJECT_PLAYBOOKS.find((p) => p.id === selectedId) ?? SUBJECT_PLAYBOOKS[0];

  const [difficultyFilter, setDifficultyFilter] = useState<'All' | InterviewQuestion['difficulty']>('All');
  const [activePromptId, setActivePromptId] = useState<string>('playbook');
  const [showHint, setShowHint] = useState(false);
  const [showExtension, setShowExtension] = useState(false);

  const [timerMinutes, setTimerMinutes] = useState(10);
  const [secondsLeft, setSecondsLeft] = useState(600);
  const [running, setRunning] = useState(false);
  const [timerNotice, setTimerNotice] = useState<string | null>(null);

  const [conditions, setConditions] = useState('Untimed low-pressure academic discussion');
  const [obsText, setObsText] = useState('');
  const [nextStep, setNextStep] = useState('');
  const [dims, setDims] = useState({
    foundations: 2,
    reasoning: 2,
    evidence: 2,
    adaptability: 2,
    communication: 2,
    reflection: 2
  });

  const subjectQuestions = useMemo(
    () => INTERVIEW_QUESTION_BANK.filter((q) => q.playbookId === pb.id),
    [pb.id]
  );

  const filteredQuestions = useMemo(
    () =>
      difficultyFilter === 'All'
        ? subjectQuestions
        : subjectQuestions.filter((q) => q.difficulty === difficultyFilter),
    [subjectQuestions, difficultyFilter]
  );

  const activeQuestion = useMemo(
    () => subjectQuestions.find((q) => q.id === activePromptId) ?? null,
    [subjectQuestions, activePromptId]
  );

  const currentPromptTitle = activeQuestion ? activeQuestion.title : pb.originalPrompt.title;

  useEffect(() => {
    setActivePromptId('playbook');
    setShowHint(false);
    setShowExtension(false);
    setRunning(false);
    setTimerNotice(null);
    setSecondsLeft(timerMinutes * 60);
  }, [pb.id]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setTimerNotice('Practice timer finished. Pause, summarise your reasoning aloud, and log a quick reflection below.');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const loadQuestion = (q: InterviewQuestion) => {
    setActivePromptId(q.id);
    setShowHint(false);
    setShowExtension(false);
    setRunning(false);
    setTimerNotice(null);
    setTimerMinutes(q.suggestedMinutes);
    setSecondsLeft(q.suggestedMinutes * 60);
    setConditions(`Self-timed thinking aloud (${q.suggestedMinutes} min target)`);
  };

  const resetTimer = (mins = timerMinutes) => {
    setRunning(false);
    setTimerNotice(null);
    setTimerMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const saveObs = (e: React.FormEvent) => {
    e.preventDefault();
    const item: InterviewObservation = {
      id: `obs-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      subjectFamily: pb.family,
      promptTitle: currentPromptTitle,
      conditions,
      dimensions: { ...dims },
      specificObservations: obsText.trim() || 'Recorded formative practice session.',
      nextStep: nextStep.trim() || 'Revisit unfamiliar extension question.'
    };
    onUpdate({
      ...profile,
      interviewObservations: [item, ...profile.interviewObservations],
      updatedAt: new Date().toISOString().slice(0, 10)
    });
    setObsText('');
    setNextStep('');
  };

  const deleteObs = (id: string) => {
    onUpdate({
      ...profile,
      interviewObservations: profile.interviewObservations.filter((o) => o.id !== id)
    });
  };

  const displayPrompt = activeQuestion
    ? {
        title: activeQuestion.title,
        prompt: activeQuestion.prompt,
        hint: activeQuestion.hint,
        extension: activeQuestion.extension,
        badge: `${activeQuestion.difficulty} · ${activeQuestion.suggestedMinutes} min`
      }
    : {
        title: pb.originalPrompt.title,
        prompt: pb.originalPrompt.prompt,
        hint: pb.originalPrompt.initialHint,
        extension: pb.originalPrompt.extension,
        badge: 'Playbook prompt'
      };

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">Subject Playbooks &amp; Formative Interviews</h1>
          <p className="page-subtitle">
            Original, non-confidential preparation playbooks, a timed thinking-aloud question bank ({INTERVIEW_QUESTION_BANK.length} prompts), and the internal 0–4 developmental rubric. Never summed into an offer probability.
          </p>
        </div>
      </div>

      <div className="subtabs" role="tablist" aria-label="Subject playbooks">
        {SUBJECT_PLAYBOOKS.map((item) => {
          const kit = getCourseKitByPlaybook(item.id);
          return (
            <button
              key={item.id}
              role="tab"
              aria-selected={selectedId === item.id}
              className={`subtab ${selectedId === item.id ? 'active' : ''}`}
              onClick={() => setSelectedId(item.id)}
            >
              {item.family}
              {kit ? ` (${kit.depth})` : ''}
            </button>
          );
        })}
      </div>

      <InterviewDojo
        profile={profile}
        activePlaybookId={pb.id}
        onUpdate={onUpdate}
      />

      <div className="grid-2">
        <div className="panel stack-sm">
          <h2 className="panel-title">{pb.family}</h2>
          <p style={{ color: 'var(--ink-muted)', fontSize: 13.5 }}>{pb.focus}</p>

          <div style={{ marginTop: 6 }}>
            <strong style={{ fontSize: 13 }}>Prerequisite skills</strong>
            <ul style={{ margin: '4px 0', paddingLeft: 18, fontSize: 13.5 }}>
              {pb.prerequisiteSkills.map((s) => <li key={s}>{s}</li>)}
            </ul>
          </div>

          <div>
            <strong style={{ fontSize: 13 }}>Developmental reading ladder</strong>
            <ul style={{ margin: '4px 0', paddingLeft: 18, fontSize: 13.5 }}>
              {pb.readingLadder.map((s) => <li key={s}>{s}</li>)}
            </ul>
          </div>

          <div>
            <strong style={{ fontSize: 13 }}>Accessible free resources</strong>
            <div className="row-wrap" style={{ marginTop: 6 }}>
              {pb.freeResources.map((r) => (
                <span key={r} className="badge badge-teal">{r}</span>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 6 }}>
            <strong style={{ fontSize: 13 }}>Strong alternative university pathways</strong>
            <p style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{pb.alternativePathways.join(' · ')}</p>
          </div>
        </div>

        <div className="panel stack-sm">
          <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
            <h2 className="panel-title">Active practice prompt</h2>
            <span className="badge badge-navy">{displayPrompt.badge}</span>
          </div>
          <h3 style={{ fontSize: 16 }}>{displayPrompt.title}</h3>
          <div className="notice notice-navy" style={{ fontSize: 14 }}>
            <span>{displayPrompt.prompt}</span>
          </div>

          <div
            style={{
              padding: '10px 12px',
              background: 'var(--bg-canvas)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10
            }}
          >
            <div className="row-wrap" style={{ gap: 8 }}>
              <Clock size={16} style={{ color: secondsLeft === 0 ? 'var(--burgundy)' : 'var(--teal)' }} />
              <span
                aria-live="polite"
                aria-label="Practice countdown timer"
                style={{
                  fontVariantNumeric: 'tabular-nums',
                  fontWeight: 700,
                  fontSize: 18,
                  color: secondsLeft === 0 ? 'var(--burgundy)' : 'var(--navy)'
                }}
              >
                {formatClock(secondsLeft)}
              </span>
              <select
                aria-label="Timer duration in minutes"
                className="select"
                style={{ width: 'auto', padding: '4px 8px', fontSize: 12.5 }}
                value={timerMinutes}
                onChange={(e) => resetTimer(Number(e.target.value))}
              >
                {[5, 8, 10, 12, 15, 20].map((m) => (
                  <option key={m} value={m}>{m} min</option>
                ))}
              </select>
            </div>
            <div className="row-wrap" style={{ gap: 6 }}>
              <button
                type="button"
                className={`btn btn-sm ${running ? '' : 'btn-primary'}`}
                onClick={() => {
                  setTimerNotice(null);
                  if (secondsLeft === 0) setSecondsLeft(timerMinutes * 60);
                  setRunning((v) => !v);
                }}
              >
                {running ? <><Pause size={13} /> Pause</> : <><Play size={13} /> Start</>}
              </button>
              <button type="button" className="btn btn-sm" onClick={() => resetTimer(timerMinutes)} aria-label="Reset timer">
                <RotateCcw size={13} /> Reset
              </button>
            </div>
          </div>

          {timerNotice && (
            <div className="notice notice-amber" role="status" aria-live="polite" style={{ fontSize: 13 }}>
              <span>{timerNotice}</span>
            </div>
          )}

          <div className="row-wrap">
            <button type="button" className="btn btn-sm" onClick={() => setShowHint((v) => !v)}>
              {showHint ? <EyeOff size={13} /> : <Eye size={13} />} {showHint ? 'Hide hint' : 'Reveal hint'}
            </button>
            <button type="button" className="btn btn-sm" onClick={() => setShowExtension((v) => !v)}>
              {showExtension ? <EyeOff size={13} /> : <Eye size={13} />} {showExtension ? 'Hide extension' : 'Reveal extension'}
            </button>
          </div>

          {showHint && (
            <p style={{ fontSize: 13 }}><strong>Graduated hint:</strong> {displayPrompt.hint}</p>
          )}
          {showExtension && (
            <p style={{ fontSize: 13 }}><strong>Extension:</strong> {displayPrompt.extension}</p>
          )}
          {!activeQuestion && (
            <p style={{ fontSize: 13, color: 'var(--amber)' }}>
              <strong>Common misconception:</strong> {pb.originalPrompt.misconception}
            </p>
          )}
        </div>
      </div>

      <div className="panel stack-sm">
        <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
          <div>
            <h2 className="panel-title">Question bank: {pb.family}</h2>
            <p className="field-hint" style={{ marginTop: 2 }}>
              Original thinking-aloud prompts (not past official questions). Load any prompt into the timer above.
            </p>
          </div>
          <div className="row-wrap" role="group" aria-label="Filter questions by difficulty">
            {(['All', 'Foundation', 'Core', 'Stretch'] as const).map((level) => (
              <button
                key={level}
                type="button"
                className={`btn btn-sm ${difficultyFilter === level ? 'btn-teal' : ''}`}
                onClick={() => setDifficultyFilter(level)}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        <div className="grid-2">
          {filteredQuestions.map((q) => {
            const isActive = activePromptId === q.id;
            return (
              <div
                key={q.id}
                style={{
                  padding: 12,
                  border: `1px solid ${isActive ? 'var(--teal)' : 'var(--border)'}`,
                  borderRadius: 'var(--radius-sm)',
                  background: isActive ? 'var(--teal-soft)' : 'var(--bg-canvas)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6
                }}
              >
                <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                  <strong style={{ fontSize: 13.5 }}>{q.title}</strong>
                  <span
                    className={`badge ${
                      q.difficulty === 'Foundation'
                        ? 'badge-teal'
                        : q.difficulty === 'Core'
                          ? 'badge-navy'
                          : 'badge-amber'
                    }`}
                  >
                    {q.difficulty} · {q.suggestedMinutes} min
                  </span>
                </div>
                <p style={{ fontSize: 13, color: 'var(--ink-muted)', margin: 0 }}>{q.prompt}</p>
                <div style={{ marginTop: 2 }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${isActive ? 'btn-teal' : ''}`}
                    onClick={() => loadQuestion(q)}
                  >
                    {isActive ? 'Loaded in timer' : 'Practise this prompt'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="panel stack-md">
        <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
          <h2 className="panel-title">Internal 0–4 Formative Interview Rubric</h2>
          <span className="badge badge-neutral">Non-official developmental scale</span>
        </div>
        <div className="notice">
          <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            Assess reasoning, evidence, and adaptability to hints—never accent, eye contact, or extroversion. Do not add dimension scores into a claimed admissions likelihood.
          </span>
        </div>

        <form onSubmit={saveObs} className="stack-sm">
          <div className="grid-2">
            <div className="field">
              <label htmlFor="obs-prompt-title">Prompt practised</label>
              <input id="obs-prompt-title" className="input" value={currentPromptTitle} readOnly />
            </div>
            <div className="field">
              <label htmlFor="obs-cond">Session conditions (record difficulty so progress is interpreted fairly)</label>
              <input id="obs-cond" className="input" value={conditions} onChange={(e) => setConditions(e.target.value)} />
            </div>
          </div>

          <div className="grid-3">
            {(
              [
                ['foundations', 'Subject foundations'],
                ['reasoning', 'Reasoning'],
                ['evidence', 'Evidence'],
                ['adaptability', 'Adaptability to hints'],
                ['communication', 'Communication clarity'],
                ['reflection', 'Reflection & limits']
              ] as const
            ).map(([key, label]) => (
              <div className="field" key={key}>
                <label htmlFor={`dim-${key}`}>{label}</label>
                <select
                  id={`dim-${key}`}
                  className="select"
                  value={dims[key]}
                  onChange={(e) => setDims({ ...dims, [key]: Number(e.target.value) })}
                >
                  {SCALE_LABELS.map((txt, val) => (
                    <option key={val} value={val}>{txt}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <div className="grid-2">
            <div className="field">
              <label htmlFor="obs-notes">Specific observations</label>
              <textarea
                id="obs-notes"
                className="textarea"
                placeholder="How did the student respond after a hint or counterexample?"
                value={obsText}
                onChange={(e) => setObsText(e.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="obs-next">Next developmental step</label>
              <textarea
                id="obs-next"
                className="textarea"
                placeholder="One concrete habit to practise before the next discussion..."
                value={nextStep}
                onChange={(e) => setNextStep(e.target.value)}
              />
            </div>
          </div>

          <div>
            <button type="submit" className="btn btn-primary">
              <Plus size={15} /> Save observation for {pb.family}
            </button>
          </div>
        </form>

        {profile.interviewObservations.length > 0 && (
          <div className="stack-sm">
            <h3 style={{ fontSize: 15 }}>Saved observations ({profile.interviewObservations.length})</h3>
            {profile.interviewObservations.map((o) => (
              <div
                key={o.id}
                style={{
                  padding: 12,
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-canvas)'
                }}
              >
                <div className="row-wrap" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
                  <div>
                    <strong>{o.subjectFamily}: {o.promptTitle}</strong>{' '}
                    <span style={{ fontSize: 12, color: 'var(--ink-soft)' }}>· {o.date} · {o.conditions}</span>
                  </div>
                  <button
                    className="btn btn-sm btn-danger"
                    aria-label={`Delete observation for ${o.promptTitle}`}
                    onClick={() => deleteObs(o.id)}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                <div className="row-wrap" style={{ marginBottom: 6 }}>
                  <span className="badge badge-neutral">Foundations: {o.dimensions.foundations}/4</span>
                  <span className="badge badge-neutral">Reasoning: {o.dimensions.reasoning}/4</span>
                  <span className="badge badge-neutral">Evidence: {o.dimensions.evidence}/4</span>
                  <span className="badge badge-neutral">Adaptability: {o.dimensions.adaptability}/4</span>
                  <span className="badge badge-neutral">Clarity: {o.dimensions.communication}/4</span>
                  <span className="badge badge-neutral">Reflection: {o.dimensions.reflection}/4</span>
                </div>
                <p style={{ fontSize: 13 }}><strong>Notes:</strong> {o.specificObservations}</p>
                <p style={{ fontSize: 13, color: 'var(--teal)' }}><strong>Next step:</strong> {o.nextStep}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
