import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  HelpCircle,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Square
} from 'lucide-react';
import { InterviewDojoAttempt, StudentProfile } from '../types';
import {
  COURSE_KITS,
  CourseKit,
  KitConcept,
  KitSeedQuestion,
  getCourseKitByPlaybook
} from '../data/courseKits';
import {
  SocraticStepResult,
  addCustomLexiconPhrase,
  pickWeakestDueConcept,
  selectNextSocraticStep,
  updateConceptMastery
} from '../utils/socraticEngine';

interface InterviewDojoProps {
  profile: StudentProfile;
  activePlaybookId: string;
  onUpdate: (updated: StudentProfile) => void;
}

type DojoMode = 'practice' | 'mock' | 'review';
type RoundPhase = 'setup' | 'think' | 'answer' | 'objection' | 'debrief';

interface TurnEntry {
  role: 'coach' | 'student';
  text: string;
  why?: string;
  isHint?: boolean;
  moves?: string[];
}

export const InterviewDojo: React.FC<InterviewDojoProps> = ({
  profile,
  activePlaybookId,
  onUpdate
}) => {
  const defaultKit = getCourseKitByPlaybook(activePlaybookId) ?? COURSE_KITS[0];
  const [kitId, setKitId] = useState(defaultKit.id);
  const kit: CourseKit = COURSE_KITS.find((k) => k.id === kitId) ?? COURSE_KITS[0];

  const [seedId, setSeedId] = useState(kit.seeds[0]?.id ?? '');
  const seed: KitSeedQuestion = kit.seeds.find((s) => s.id === seedId) ?? kit.seeds[0];
  const concept: KitConcept =
    kit.concepts.find((c) => c.id === seed.conceptId) ?? kit.concepts[0];

  const [mode, setMode] = useState<DojoMode>('practice');
  const [phase, setPhase] = useState<RoundPhase>('setup');
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [answerElapsed, setAnswerElapsed] = useState(0);
  const [timerPaused, setTimerPaused] = useState(false);

  const [draft, setDraft] = useState('');
  const [turns, setTurns] = useState<TurnEntry[]>([]);
  const [probeIndex, setProbeIndex] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [demonstratedMoves, setDemonstratedMoves] = useState<string[]>([]);
  const [hintedMoves, setHintedMoves] = useState<string[]>([]);
  const [pausesCount, setPausesCount] = useState(0);
  const [restartsCount, setRestartsCount] = useState(0);
  const [showWhyIdx, setShowWhyIdx] = useState<number | null>(null);
  const [customPhrase, setCustomPhrase] = useState('');
  const [lexiconMsg, setLexiconMsg] = useState<string | null>(null);
  const [reanswer, setReanswer] = useState('');
  const [lastStep, setLastStep] = useState<SocraticStepResult | null>(null);
  const [checkedConditions, setCheckedConditions] = useState<Record<number, boolean>>({});
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Optional browser-only audio self-listening (never uploaded, hidden on desktop)
  const isDesktop =
    typeof __DESKTOP__ !== 'undefined' && Boolean(__DESKTOP__);
  const canRecord =
    !isDesktop &&
    typeof window !== 'undefined' &&
    typeof MediaRecorder !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia);
  const [recording, setRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (getCourseKitByPlaybook(activePlaybookId)?.id) {
      const next = getCourseKitByPlaybook(activePlaybookId)!;
      setKitId(next.id);
      setSeedId(next.seeds[0]?.id ?? '');
    }
  }, [activePlaybookId]);

  useEffect(() => {
    if (phase === 'think' && !timerPaused) {
      const id = window.setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            setPhase('answer');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => window.clearInterval(id);
    }
    if ((phase === 'answer' || phase === 'objection') && !timerPaused) {
      const id = window.setInterval(() => setAnswerElapsed((s) => s + 1), 1000);
      return () => window.clearInterval(id);
    }
  }, [phase, timerPaused]);

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  const customLexicon =
    (profile.socraticProgress ?? []).find((s) => s.conceptId === concept.id)
      ?.customLexicon ?? [];

  const startRound = (targetSeed?: KitSeedQuestion) => {
    const s = targetSeed ?? seed;
    if (targetSeed) setSeedId(targetSeed.id);
    setTurns([{ role: 'coach', text: s.prompt, why: 'Opening question for this concept.' }]);
    setProbeIndex(0);
    setHintsUsed(0);
    setDemonstratedMoves([]);
    setHintedMoves([]);
    setPausesCount(0);
    setRestartsCount(0);
    setDraft('');
    setReanswer('');
    setLastStep(null);
    setCheckedConditions({});
    setSavedNotice(null);
    setLexiconMsg(null);
    setShowWhyIdx(null);
    setSecondsLeft(30);
    setAnswerElapsed(0);
    setTimerPaused(false);
    setPhase(mode === 'mock' ? 'think' : 'answer');
  };

  const surpriseMe = () => {
    const weakest = pickWeakestDueConcept(kit, profile.socraticProgress ?? []);
    const target = kit.seeds.find((s) => s.conceptId === weakest.id) ?? kit.seeds[0];
    if (target) startRound(target);
  };

  const submitTurn = () => {
    if (!draft.trim()) return;
    const text = draft.trim();
    const step = selectNextSocraticStep({
      answer: text,
      concept,
      seed,
      mode,
      probeIndex,
      hintsUsed,
      customPhrases: customLexicon
    });
    setLastStep(step);
    setDraft('');
    setTurns((prev) => [
      ...prev,
      { role: 'student', text, moves: step.detection.movesDetected },
      {
        role: 'coach',
        text: step.nextQuestion,
        why: step.why,
        isHint: step.isHint
      }
    ]);
    if (step.isHint) {
      setHintsUsed((h) => h + 1);
      setHintedMoves((prev) => Array.from(new Set([...prev, concept.label])));
    } else {
      setProbeIndex((p) => p + 1);
      if (step.detection.movesDetected.length > 0) {
        setDemonstratedMoves((prev) =>
          Array.from(new Set([...prev, ...step.detection.movesDetected]))
        );
      }
    }
    if (step.branch === 'complete') {
      setPhase('objection');
    }
  };

  const saveCustomPhrase = () => {
    if (customPhrase.trim().length < 2) return;
    const nextProgress = addCustomLexiconPhrase(
      profile.socraticProgress ?? [],
      kit,
      concept.id,
      customPhrase
    );
    onUpdate({
      ...profile,
      socraticProgress: nextProgress,
      updatedAt: new Date().toISOString().slice(0, 10)
    });
    setLexiconMsg(`Saved "${customPhrase.trim()}" locally to recognize your phrasing next time.`);
    setCustomPhrase('');
  };

  const finishDebrief = () => {
    const metCount = concept.conditionsChecklist.filter((_, i) => checkedConditions[i]).length;
    const ratio = concept.conditionsChecklist.length
      ? metCount / concept.conditionsChecklist.length
      : 0;
    const studentAnswer = turns
      .filter((t) => t.role === 'student')
      .map((t) => t.text)
      .join(' | ');
    const attempt: InterviewDojoAttempt = {
      id: `dojo-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      promptId: seed.id,
      promptTitle: seed.title,
      playbookId: kit.playbookId,
      mode,
      answerText: studentAnswer,
      reanswerText: reanswer.trim() || undefined,
      pausesCount,
      restartsCount,
      anchorScores: {
        clarity: Math.max(1, Math.min(4, Math.round(ratio * 4) || 1)),
        reasoning: Math.max(1, Math.min(4, Math.min(4, 1 + demonstratedMoves.length))),
        evidence: studentAnswer.length > 100 ? 3 : 2,
        adaptability: reanswer.trim().length > 20 ? 3 : 2
      },
      demonstratedMoves,
      hintedMoves,
      objectionShown: true,
      nextStep:
        hintsUsed > 0
          ? `Retry "${seed.title}" without hints after reviewing ${concept.label}.`
          : `Move to the next difficulty or transfer question for ${concept.label}.`
    };
    const nextProgress = updateConceptMastery(
      profile.socraticProgress ?? [],
      kit,
      concept.id,
      { demonstratedMoves, hintsUsed }
    );
    onUpdate({
      ...profile,
      socraticProgress: nextProgress,
      dojoAttempts: [attempt, ...(profile.dojoAttempts ?? [])].slice(0, 40),
      updatedAt: new Date().toISOString().slice(0, 10)
    });
    setSavedNotice('Round saved to your local Dojo history and spaced-review mastery queue.');
    setPhase('setup');
  };

  const toggleRecording = async () => {
    if (!canRecord) return;
    if (recording && recorderRef.current) {
      recorderRef.current.stop();
      setRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        setAudioUrl(URL.createObjectURL(blob));
      };
      recorderRef.current = rec;
      rec.start();
      setRecording(true);
    } catch {
      setLexiconMsg('Microphone permission was declined — typed practice still works fully.');
    }
  };

  const recentAttempts = (profile.dojoAttempts ?? []).slice(0, 5);
  const conceptState = (profile.socraticProgress ?? []).find((s) => s.conceptId === concept.id);

  return (
    <div className="panel stack-sm">
      <div className="panel-header" style={{ marginBottom: 2 }}>
        <div className="row-wrap">
          <Sparkles size={17} style={{ color: 'var(--navy)' }} />
          <h3 className="panel-title">Interview Dojo &amp; Socratic Course Coach</h3>
        </div>
        <div className="row-wrap" style={{ gap: 6 }}>
          <span className="badge badge-teal">{kit.depth} kit</span>
          <span className="badge badge-neutral">Zero AI / offline rules</span>
        </div>
      </div>

      <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', margin: 0 }}>
        Practice original reasoning prompts with deterministic follow-up probes, objection cards and a conditions checklist. No model answers or scripts are ever generated.
      </p>

      {savedNotice && (
        <div className="notice notice-teal" role="status" aria-live="polite" style={{ fontSize: 12.5 }}>
          <CheckCircle2 size={15} /> <span>{savedNotice}</span>
        </div>
      )}

      {phase === 'setup' && (
        <div className="stack-sm">
          <div className="grid-3" style={{ gap: 8 }}>
            <div className="field">
              <label htmlFor="dojo-kit">Subject kit</label>
              <select
                id="dojo-kit"
                className="input"
                value={kitId}
                onChange={(e) => {
                  const next = COURSE_KITS.find((k) => k.id === e.target.value) ?? COURSE_KITS[0];
                  setKitId(next.id);
                  setSeedId(next.seeds[0]?.id ?? '');
                }}
              >
                {COURSE_KITS.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.family} ({k.depth})
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="dojo-seed">Original seed prompt</label>
              <select
                id="dojo-seed"
                className="input"
                value={seedId}
                onChange={(e) => setSeedId(e.target.value)}
              >
                {kit.seeds.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title} ({s.difficulty})
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="dojo-mode">Mode</label>
              <select
                id="dojo-mode"
                className="input"
                value={mode}
                onChange={(e) => setMode(e.target.value as DojoMode)}
              >
                <option value="practice">Practice (hints allowed)</option>
                <option value="mock">Mock (30s think timer, no hints)</option>
                <option value="review">Review (focused probe)</option>
              </select>
            </div>
          </div>

          <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
            Concept: <strong>{concept.label}</strong> — {concept.summary} · Mastery level{' '}
            <strong>{conceptState?.level ?? 0}/3</strong>
            {conceptState ? ` · Next review ${conceptState.nextReviewDate}` : ''}
          </div>

          <div className="row-wrap" style={{ gap: 8 }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => startRound()}>
              <Play size={14} /> Start round
            </button>
            <button type="button" className="btn btn-sm" onClick={surpriseMe}>
              <RotateCcw size={14} /> Surprise me (weakest due)
            </button>
          </div>
        </div>
      )}

      {phase !== 'setup' && (
        <div className="stack-sm">
          <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
            <div className="row-wrap" style={{ gap: 8, fontSize: 12.5 }}>
              <span className="badge badge-navy">{mode.toUpperCase()}</span>
              <span className="row-wrap" style={{ gap: 4 }}>
                <Clock size={14} />
                {phase === 'think'
                  ? `Think time: ${secondsLeft}s`
                  : `Answer time: ${Math.floor(answerElapsed / 60)}:${String(answerElapsed % 60).padStart(2, '0')}`}
              </span>
              <span className="badge badge-neutral">Pauses: {pausesCount}</span>
              <span className="badge badge-neutral">Restarts: {restartsCount}</span>
            </div>
            <div className="row-wrap" style={{ gap: 6 }}>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setTimerPaused((p) => !p);
                  if (!timerPaused) setPausesCount((c) => c + 1);
                }}
              >
                {timerPaused ? <Play size={13} /> : <Pause size={13} />}{' '}
                {timerPaused ? 'Resume' : 'Pause'}
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setRestartsCount((r) => r + 1);
                  setDraft('');
                }}
              >
                <RotateCcw size={13} /> Restart answer
              </button>
              <button type="button" className="btn btn-sm" onClick={() => setPhase('setup')}>
                Exit
              </button>
            </div>
          </div>

          {phase === 'think' ? (
            <div className="notice notice-navy" style={{ fontSize: 13 }}>
              <div>
                <strong>30-second think time:</strong> {seed.prompt}
                <div style={{ marginTop: 8 }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setPhase('answer')}
                  >
                    Start answering now
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="stack-sm">
              {turns.map((turn, idx) => (
                <div
                  key={`${idx}-${turn.role}`}
                  style={{
                    padding: 10,
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border)',
                    background: turn.role === 'coach' ? 'var(--bg-subtle)' : 'var(--bg)'
                  }}
                >
                  <div className="row-wrap" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
                    <strong style={{ fontSize: 12 }}>
                      {turn.role === 'coach' ? (turn.isHint ? 'Coach nudge (hint)' : 'Interviewer / Coach') : 'You'}
                    </strong>
                    {turn.role === 'coach' && turn.why && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        style={{ padding: '2px 6px', fontSize: 11.5 }}
                        onClick={() => setShowWhyIdx(showWhyIdx === idx ? null : idx)}
                      >
                        <HelpCircle size={12} /> Why this question?
                      </button>
                    )}
                  </div>
                  <div style={{ fontSize: 13 }}>{turn.text}</div>
                  {showWhyIdx === idx && turn.why && (
                    <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 6 }}>
                      <strong>Reasoning:</strong> {turn.why}
                    </div>
                  )}
                </div>
              ))}

              {phase === 'answer' && (
                <div className="stack-sm">
                  <textarea
                    className="input"
                    rows={3}
                    placeholder="Type your reasoning step by step (definitions, assumptions, boundary cases)..."
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                  />
                  <div className="row-wrap" style={{ gap: 8 }}>
                    <button type="button" className="btn btn-primary btn-sm" onClick={submitTurn}>
                      <Send size={13} /> Submit reasoning
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => setPhase('objection')}
                    >
                      Show objection card
                    </button>
                    {canRecord && (
                      <button type="button" className="btn btn-sm" onClick={toggleRecording}>
                        {recording ? <Square size={13} /> : <Mic size={13} />}{' '}
                        {recording ? 'Stop recording' : 'Optional self-record'}
                      </button>
                    )}
                  </div>
                  {!canRecord && (
                    <span style={{ fontSize: 11.5, color: 'var(--ink-soft)' }}>
                      Optional microphone self-listening is browser-only (not enabled in desktop builds or restricted browsers).
                    </span>
                  )}
                  {audioUrl && (
                    <audio controls src={audioUrl} style={{ width: '100%', height: 34 }} />
                  )}

                  {lastStep && (
                    <div className="row-wrap" style={{ gap: 6, marginTop: 4 }}>
                      <input
                        className="input"
                        style={{ maxWidth: 260, fontSize: 12 }}
                        placeholder="Add your phrasing (“I meant that”)..."
                        value={customPhrase}
                        onChange={(e) => setCustomPhrase(e.target.value)}
                      />
                      <button type="button" className="btn btn-sm" onClick={saveCustomPhrase}>
                        I meant that
                      </button>
                    </div>
                  )}
                  {lexiconMsg && (
                    <div style={{ fontSize: 12, color: 'var(--teal)' }}>{lexiconMsg}</div>
                  )}
                </div>
              )}

              {phase === 'objection' && (
                <div className="stack-sm">
                  <div className="notice notice-amber" style={{ fontSize: 13 }}>
                    <ShieldAlert size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <strong>Objection card:</strong> {seed.objectionCard}
                    </div>
                  </div>
                  <textarea
                    className="input"
                    rows={3}
                    placeholder="Re-answer the objection in your own words..."
                    value={reanswer}
                    onChange={(e) => setReanswer(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setPhase('debrief')}
                  >
                    Continue to debrief checklist
                  </button>
                </div>
              )}

              {phase === 'debrief' && (
                <div className="stack-sm">
                  <strong style={{ fontSize: 13 }}>
                    Conditions checklist (check what YOUR answer actually did):
                  </strong>
                  {concept.conditionsChecklist.map((cond, idx) => (
                    <label
                      key={cond}
                      className="row-wrap"
                      style={{ fontSize: 12.5, gap: 8, cursor: 'pointer' }}
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(checkedConditions[idx])}
                        onChange={(e) =>
                          setCheckedConditions((prev) => ({
                            ...prev,
                            [idx]: e.target.checked
                          }))
                        }
                      />
                      <span>{cond}</span>
                    </label>
                  ))}
                  <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                    Demonstrated moves:{' '}
                    {demonstratedMoves.length > 0 ? demonstratedMoves.join(', ') : 'none yet'} · Hints used: {hintsUsed}
                  </div>
                  <button type="button" className="btn btn-primary btn-sm" onClick={finishDebrief}>
                    Save round &amp; update mastery
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {recentAttempts.length > 0 && phase === 'setup' && (
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10 }}>
          <strong style={{ fontSize: 12.5 }}>Recent Dojo attempts ({recentAttempts.length})</strong>
          <div className="stack-sm" style={{ marginTop: 6 }}>
            {recentAttempts.map((a) => (
              <div key={a.id} style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                <strong>{a.promptTitle}</strong> ({a.mode}, {a.date}) — Clarity {a.anchorScores.clarity}/4 · Reasoning {a.anchorScores.reasoning}/4 · {a.nextStep}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
