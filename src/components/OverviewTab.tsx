import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  CheckSquare,
  ClipboardList,
  Compass,
  Download,
  Info,
  Plus,
  Printer,
  ShieldCheck,
  Square,
  Trash2,
  Users
} from 'lucide-react';
import { AppMode, EducatorAssignment, StudentProfile } from '../types';
import { evaluateProfile } from '../utils/engine';
import { generateEntryYearDeadlines } from '../utils/deadlineEngine';
import { resolveAgeBand } from '../utils/ageBand';
import { LAST_VERIFIED_DATE } from '../data/officialRules';
import { LONGITUDINAL_STAGES, WORKSHOP_MODULES } from '../data/curriculum';
import {
  FUTURE_SKILL_CLUSTERS,
  countVerifiedJournalEntries,
  getSkillPortfolioCoverage
} from '../data/futureSkills';
import { WORKSHEETS } from '../data/worksheets';
import { buildPrintReportAppendix } from '../utils/printReport';
import { buildCohortCsv } from '../utils/cohortCsv';
import { SundaySessionCard } from './SundaySessionCard';
import { ReviewHandoffPanel } from './ReviewHandoffPanel';

interface OverviewTabProps {
  mode: AppMode;
  profile: StudentProfile;
  profiles: StudentProfile[];
  onSelectProfile: (id: string) => void;
  onUpdateProfile: (updated: StudentProfile) => void;
  onCreateProfile: () => void;
  onNavigate: (tab: string) => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  mode,
  profile,
  profiles,
  onSelectProfile,
  onUpdateProfile,
  onCreateProfile,
  onNavigate
}) => {
  const result = evaluateProfile(profile);
  const [assignKind, setAssignKind] = useState<'module' | 'worksheet'>('module');
  const [assignRef, setAssignRef] = useState<string>(WORKSHOP_MODULES[0].code);
  const [assignDue, setAssignDue] = useState('');
  const [assignNote, setAssignNote] = useState('');

  const exportCohortCsv = () => {
    const csv = buildCohortCsv(profiles);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `oaip-cohort-summary-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const addAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    const title =
      assignKind === 'module'
        ? WORKSHOP_MODULES.find((m) => m.code === assignRef)?.title ?? assignRef
        : WORKSHEETS.find((w) => w.id === assignRef)?.title ?? assignRef;
    const item: EducatorAssignment = {
      id: `asg-${Date.now()}`,
      kind: assignKind,
      refId: assignRef,
      title,
      assignedDate: new Date().toISOString().slice(0, 10),
      dueDate: assignDue || undefined,
      status: 'Assigned',
      note: assignNote.trim() || undefined
    };
    const current = profile.educatorAssignments ?? [];
    onUpdateProfile({
      ...profile,
      educatorAssignments: [item, ...current],
      updatedAt: new Date().toISOString().slice(0, 10)
    });
    setAssignDue('');
    setAssignNote('');
  };

  const setAssignmentStatus = (id: string, status: EducatorAssignment['status']) => {
    const current = profile.educatorAssignments ?? [];
    onUpdateProfile({
      ...profile,
      educatorAssignments: current.map((a) => (a.id === id ? { ...a, status } : a)),
      updatedAt: new Date().toISOString().slice(0, 10)
    });
  };

  const removeAssignment = (id: string) => {
    const current = profile.educatorAssignments ?? [];
    onUpdateProfile({
      ...profile,
      educatorAssignments: current.filter((a) => a.id !== id),
      updatedAt: new Date().toISOString().slice(0, 10)
    });
  };

  if (mode === 'educator') {
    const atRisk = profiles.filter((p) => evaluateProfile(p).status === 'At risk — action needed').length;
    const chinaCount = profiles.filter((p) => p.isChinaPathway).length;

    return (
      <div className="stack-md">
        <div className="page-header">
          <div>
            <h1 className="page-title">Educator &amp; Coach Console</h1>
            <p className="page-subtitle">
              Manage student profiles, verify official eligibility baselines, and review transparent, evidence-linked preparation plans. All records stay saved locally on this device.
            </p>
          </div>
          <div className="row-wrap">
            <button className="btn" onClick={exportCohortCsv}>
              <Download size={15} /> Export cohort CSV
            </button>
            <button className="btn btn-primary" onClick={onCreateProfile}>
              <Plus size={16} /> Add student profile
            </button>
          </div>
        </div>

        <div className="grid-4">
          <div className="metric-tile">
            <div className="metric-label">Saved student profiles</div>
            <div className="metric-value">{profiles.length}</div>
            <div className="metric-foot">Includes synthetic sample cases</div>
          </div>
          <div className="metric-tile">
            <div className="metric-label">Eligibility alerts</div>
            <div className="metric-value" style={{ color: atRisk > 0 ? 'var(--burgundy)' : 'var(--teal)' }}>
              {atRisk}
            </div>
            <div className="metric-foot">Missing subjects or qualification flags</div>
          </div>
          <div className="metric-tile">
            <div className="metric-label">China pathway profiles</div>
            <div className="metric-value">{chinaCount}</div>
            <div className="metric-foot">Gaokao / bilingual / test-date checks</div>
          </div>
          <div className="metric-tile">
            <div className="metric-label">Official rules baseline</div>
            <div className="metric-value">{LAST_VERIFIED_DATE}</div>
            <div className="metric-foot">2027/28 entry cycle checked</div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Student cohort overview</h2>
            <span className="badge badge-neutral">
              <Users size={12} /> Local workspace only
            </span>
          </div>
          <div className="table-wrap">
            <table className="oaip-table">
              <thead>
                <tr>
                  <th scope="col">Student</th>
                  <th scope="col">Stage / Location</th>
                  <th scope="col">Target Course</th>
                  <th scope="col">Eligibility Status</th>
                  <th scope="col">Evidence, Drills &amp; Drafts</th>
                  <th scope="col">Wellbeing</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {profiles.map((p) => {
                  const ev = evaluateProfile(p);
                  const psTotal =
                    p.personalStatement.q1.length +
                    p.personalStatement.q2.length +
                    p.personalStatement.q3.length;
                  return (
                    <tr key={p.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{p.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--ink-soft)' }}>
                          {p.qualificationSystem} · {p.entryYear} entry
                          {p.isSyntheticSample && (
                            <span className="badge badge-neutral" style={{ marginLeft: 6 }}>Sample</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <div>{p.schoolStage}</div>
                        <div style={{ fontSize: 12, color: 'var(--ink-soft)' }}>{p.location}</div>
                      </td>
                      <td>
                        {ev.course ? `${ev.course.university} ${ev.course.title}` : 'Not selected'}
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            ev.status === 'Confirmed baseline'
                              ? 'badge-teal'
                              : ev.status === 'At risk — action needed'
                                ? 'badge-burgundy'
                                : 'badge-amber'
                          }`}
                        >
                          {ev.status}
                        </span>
                      </td>
                      <td style={{ fontSize: 12.5 }}>
                        <div>
                          {p.evidenceJournal.length} journal · {(p.timedDrills ?? []).length} drills · {p.testErrorLog.length} errors
                        </div>
                        <div style={{ color: 'var(--ink-soft)' }}>
                          {psTotal} / 4,000 UCAS chars
                          {(p.educatorAssignments ?? []).length > 0 && (
                            <> · {(p.educatorAssignments ?? []).filter((a) => a.status === 'Done').length}/{(p.educatorAssignments ?? []).length} tasks done</>
                          )}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            p.wellbeingCheck === 'Balanced'
                              ? 'badge-teal'
                              : p.wellbeingCheck === 'Overloaded — reduce pace'
                                ? 'badge-burgundy'
                                : 'badge-amber'
                          }`}
                        >
                          {p.wellbeingCheck}
                        </span>
                      </td>
                      <td>
                        <button
                          className="btn btn-sm"
                          onClick={() => {
                            onSelectProfile(p.id);
                            onNavigate('profile');
                          }}
                        >
                          Review
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel stack-sm">
          <div className="panel-header" style={{ marginBottom: 4 }}>
            <h2 className="panel-title">Future-skills evidence coverage</h2>
            <span className="badge badge-neutral">Formative only</span>
          </div>
          <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', margin: 0 }}>
            Formative coverage of student-chosen Evidence Journal tags — not an employability score and not used for predictions.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Student</th>
                  {FUTURE_SKILL_CLUSTERS.map((c) => (
                    <th key={c.id} scope="col">{c.label.split(' ')[0].replace(/[,&]+$/, '')}</th>
                  ))}
                  <th scope="col">Verified notes</th>
                </tr>
              </thead>
              <tbody>
                {profiles.map((p) => {
                  const coverage = getSkillPortfolioCoverage(p);
                  const verifiedCount = countVerifiedJournalEntries(p);
                  return (
                    <tr key={p.id}>
                      <td style={{ fontWeight: 600 }}>{p.name}</td>
                      {coverage.map((item) => (
                        <td key={item.clusterId} style={{ fontVariantNumeric: 'tabular-nums' }}>
                          {item.entryCount}
                        </td>
                      ))}
                      <td style={{ fontVariantNumeric: 'tabular-nums' }}>{verifiedCount}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid-2">
          <div className="panel">
            <h3 className="panel-title" style={{ marginBottom: 8 }}>Quick adviser actions</h3>
            <div className="stack-sm">
              <button className="btn" style={{ justifyContent: 'space-between' }} onClick={() => onNavigate('evidence')}>
                <span>Open Claim Ledger &amp; Disagreement Register</span>
                <ArrowRight size={15} />
              </button>
              <button className="btn" style={{ justifyContent: 'space-between' }} onClick={() => onNavigate('workshops')}>
                <span>Browse M01–M21 Workshop Curriculum &amp; Templates</span>
                <ArrowRight size={15} />
              </button>
              <button className="btn" style={{ justifyContent: 'space-between' }} onClick={() => onNavigate('courses')}>
                <span>Verify Official Course Rules &amp; Test Matrix</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>

          <div className="panel">
            <h3 className="panel-title" style={{ marginBottom: 8 }}>OAIP integrity standard</h3>
            <p style={{ color: 'var(--ink-muted)', fontSize: 13.5, marginBottom: 10 }}>
              Internal diagnostics distinguish <strong>official eligibility</strong>, <strong>developmental preparedness</strong>, and <strong>missing evidence</strong>. OAIP never produces fabricated offer probabilities, ghostwritten statements, or claims of guaranteed admission.
            </p>
            <div className="notice notice-navy">
              <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                18 named expert leads are logged in the Expert Registry as <em>Pending live verification</em> until primary public sources are attached—preserving full research honesty.
              </span>
            </div>
          </div>
        </div>

        <div className="panel stack-md">
          <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
            <div className="row-wrap" style={{ gap: 8 }}>
              <ClipboardList size={17} style={{ color: 'var(--teal)' }} />
              <h2 className="panel-title">Assign modules &amp; worksheets — {profile.name.split(' (')[0]}</h2>
            </div>
            <span className="badge badge-neutral">
              {(profile.educatorAssignments ?? []).filter((a) => a.status === 'Done').length} / {(profile.educatorAssignments ?? []).length} completed
            </span>
          </div>

          <form onSubmit={addAssignment} className="stack-sm">
            <div className="grid-4">
              <div className="field">
                <label htmlFor="assign-kind">Type</label>
                <select
                  id="assign-kind"
                  className="select"
                  value={assignKind}
                  onChange={(e) => {
                    const k = e.target.value === 'worksheet' ? 'worksheet' : 'module';
                    setAssignKind(k);
                    setAssignRef(k === 'module' ? WORKSHOP_MODULES[0].code : WORKSHEETS[0].id);
                  }}
                >
                  <option value="module">Workshop module (M01–M21)</option>
                  <option value="worksheet">Printable worksheet (ws-01–ws-12)</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="assign-ref">Item</label>
                <select
                  id="assign-ref"
                  className="select"
                  value={assignRef}
                  onChange={(e) => setAssignRef(e.target.value)}
                >
                  {assignKind === 'module'
                    ? WORKSHOP_MODULES.map((m) => (
                        <option key={m.code} value={m.code}>{m.code} — {m.title}</option>
                      ))
                    : WORKSHEETS.map((w) => (
                        <option key={w.id} value={w.id}>{w.id} — {w.title}</option>
                      ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="assign-due">Due date (optional)</label>
                <input
                  id="assign-due"
                  type="date"
                  className="input"
                  value={assignDue}
                  onChange={(e) => setAssignDue(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="assign-note">Adviser note (optional)</label>
                <input
                  id="assign-note"
                  className="input"
                  placeholder="e.g. Bring draft to next 1:1"
                  value={assignNote}
                  onChange={(e) => setAssignNote(e.target.value)}
                />
              </div>
            </div>
            <div>
              <button type="submit" className="btn btn-primary btn-sm">
                <Plus size={14} /> Assign to {profile.name.split(' (')[0]}
              </button>
            </div>
          </form>

          {(profile.educatorAssignments ?? []).length === 0 ? (
            <p className="field-hint">
              No modules or worksheets assigned to this student yet. Pick a module or worksheet above to track completion locally.
            </p>
          ) : (
            <div className="table-wrap">
              <table className="oaip-table">
                <thead>
                  <tr>
                    <th scope="col">Item</th>
                    <th scope="col">Assigned / Due</th>
                    <th scope="col">Note</th>
                    <th scope="col">Status</th>
                    <th scope="col"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {(profile.educatorAssignments ?? []).map((a) => (
                    <tr key={a.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{a.refId} · {a.title}</div>
                        <div style={{ fontSize: 12, color: 'var(--ink-soft)' }}>
                          {a.kind === 'module' ? 'Workshop module' : 'Printable worksheet'}
                        </div>
                      </td>
                      <td style={{ fontSize: 12.5 }}>
                        <div>{a.assignedDate}</div>
                        {a.dueDate && <div style={{ color: 'var(--amber)' }}>Due {a.dueDate}</div>}
                      </td>
                      <td style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>{a.note ?? '—'}</td>
                      <td>
                        <select
                          aria-label={`Status for ${a.title}`}
                          className="select"
                          style={{ width: 'auto', padding: '4px 8px', fontSize: 12.5 }}
                          value={a.status}
                          onChange={(e) => setAssignmentStatus(a.id, e.target.value as EducatorAssignment['status'])}
                        >
                          <option value="Assigned">Assigned</option>
                          <option value="In progress">In progress</option>
                          <option value="Done">Done</option>
                        </select>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          aria-label={`Remove assignment ${a.title}`}
                          onClick={() => removeAssignment(a.id)}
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

        <ReviewHandoffPanel
          mode="educator"
          profile={profile}
          onUpdate={onUpdateProfile}
        />
      </div>
    );
  }

  // Exploration mode is derived automatically from the profile's age band:
  // under 14 leads with the 4–6 years before entry stage and tucks application
  // tools away; 14+ keeps the full workspace.
  const ageBandInfo = resolveAgeBand(profile.age, profile.schoolStage);
  const explorationMode = ageBandInfo.band === 'exploration';
  const earlyStage = LONGITUDINAL_STAGES[0];
  const earlyDone = earlyStage.checklist.filter((c) => profile.completedChecklistIds.includes(c.id)).length;
  const earlyPct = Math.round((earlyDone / earlyStage.checklist.length) * 100);
  const toggleEarlyCheck = (id: string) => {
    const exists = profile.completedChecklistIds.includes(id);
    onUpdateProfile({
      ...profile,
      completedChecklistIds: exists
        ? profile.completedChecklistIds.filter((c) => c !== id)
        : [...profile.completedChecklistIds, id],
      updatedAt: new Date().toISOString().slice(0, 10)
    });
  };

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {profile.name.split(' (')[0]}</h1>
          <p className="page-subtitle">
            {explorationMode
              ? `Exploring ${result.course ? `${result.course.university} ${result.course.title}` : 'degree families'} · ${profile.timelineWindow} before entry · ${profile.location}`
              : result.course
                ? `Preparing for ${result.course.university} ${result.course.title} (${profile.entryYear} entry) · ${profile.timelineWindow} plan · ${profile.location}`
                : 'Add your profile details to generate a personalised, research-backed Oxbridge preparation plan.'}
          </p>
        </div>
        <div className="row-wrap no-print">
          <button className="btn" onClick={() => window.print()}>
            <Printer size={15} /> Print report
          </button>
          <button className="btn btn-primary" onClick={() => onNavigate('profile')}>
            Edit my details
          </button>
        </div>
      </div>

      {explorationMode && (
        <div className="notice notice-navy">
          <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Exploration mode{ageBandInfo.parsedAge !== null ? ` (age ${ageBandInfo.parsedAge})` : ''}.</strong>{' '}
            Your age band is set automatically from your profile. This view leads with the <strong>{earlyStage.windowLabel}</strong> stage — broad curiosity, reading and habits. UCAS drafting, timed drills and interview practice are tucked away until you turn 14 (or reach Year 10); they come back automatically when your age band changes.
          </div>
        </div>
      )}

      {(() => {
        const overloaded = profile.wellbeingCheck === 'Overloaded — reduce pace';
        const stretched =
          profile.wellbeingCheck === 'Slightly stretched' ||
          profile.timelineWindow === '3 months (Urgent)';
        const tightCapacity =
          profile.timelineWindow === '3 months (Urgent)' &&
          profile.weeklyHoursAvailable < 5;
        if (!overloaded && !stretched) return null;
        return (
          <div className={`notice ${overloaded ? 'notice-burgundy' : 'notice-amber'}`}>
            <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>
                {overloaded ? 'Workload guardrail: reduce pace.' : 'Pacing guardrail: protect rest & core schoolwork.'}
              </strong>{' '}
              {overloaded
                ? `You marked your current wellbeing as overloaded. Pause optional enrichment, keep 1–2 full rest days each week, and prioritise core school exams and mandatory deadlines.`
                : tightCapacity
                  ? `You have an urgent 3-month timeline with ${profile.weeklyHoursAvailable} hrs/week available. Focus strictly on mandatory deadlines and keep 4 realistic alternative university choices active.`
                  : `Keep preparation sustainable alongside school. Focus on mandatory deadlines, keep 4 strong alternative university options active, and speak to a trusted adviser if stress rises.`}
            </div>
          </div>
        );
      })()}

      <SundaySessionCard
        profile={profile}
        onUpdate={onUpdateProfile}
        onNavigate={onNavigate}
      />

      {!explorationMode && (() => {
        const dl = generateEntryYearDeadlines(profile);
        const keyOnes = dl.deadlines.filter((d) => d.category === 'Mandatory' || d.category === 'Test registration').slice(0, 4);
        return (
          <div className="panel">
            <div className="panel-header" style={{ marginBottom: 10 }}>
              <div className="row-wrap">
                <Calendar size={17} style={{ color: 'var(--navy)' }} />
                <h2 className="panel-title">Key {profile.entryYear} entry deadlines</h2>
              </div>
              <button className="btn btn-sm no-print" onClick={() => onNavigate('courses')}>
                View full timeline &amp; .ics
              </button>
            </div>
            <div className="grid-2">
              {keyOnes.map((item) => (
                <div
                  key={item.id}
                  style={{
                    padding: '9px 12px',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)',
                    background: item.isChinaSpecific ? 'var(--amber-soft)' : 'var(--bg-canvas)'
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: 13.5 }}>{item.phase}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--navy)', marginTop: 2 }}>{item.displayDate}</div>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {(profile.educatorAssignments ?? []).length > 0 && (
        <div className="panel stack-sm">
          <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
            <div className="row-wrap" style={{ gap: 8 }}>
              <ClipboardList size={17} style={{ color: 'var(--teal)' }} />
              <h2 className="panel-title">Assigned modules &amp; worksheets</h2>
            </div>
            <span className="badge badge-neutral">
              {(profile.educatorAssignments ?? []).filter((a) => a.status === 'Done').length} / {(profile.educatorAssignments ?? []).length} done
            </span>
          </div>
          <div className="stack-sm" style={{ gap: 6 }}>
            {(profile.educatorAssignments ?? []).map((a) => (
              <div
                key={a.id}
                style={{
                  padding: '8px 12px',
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
                  <strong>{a.refId} · {a.title}</strong>
                  {a.dueDate && <span style={{ color: 'var(--amber)', marginLeft: 8, fontSize: 12 }}>Due {a.dueDate}</span>}
                  {a.note && <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{a.note}</div>}
                </div>
                <select
                  aria-label={`Progress for ${a.title}`}
                  className="select"
                  style={{ width: 'auto', padding: '4px 8px', fontSize: 12.5 }}
                  value={a.status}
                  onChange={(e) => setAssignmentStatus(a.id, e.target.value as EducatorAssignment['status'])}
                >
                  <option value="Assigned">Assigned</option>
                  <option value="In progress">In progress</option>
                  <option value="Done">Done</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {explorationMode ? (
        <>
          <div className="panel stack-sm">
            <div className="panel-header" style={{ marginBottom: 4 }}>
              <div className="row-wrap">
                <BookOpen size={17} style={{ color: 'var(--navy)' }} />
                <h2 className="panel-title">Your stage: {earlyStage.windowLabel}</h2>
                <span className="badge badge-teal">Exploration</span>
              </div>
              <span className="badge badge-neutral">
                {earlyDone}/{earlyStage.checklist.length} done
              </span>
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--ink-soft)' }}>{earlyStage.ukEquivalent}</div>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${earlyPct}%` }} />
            </div>
            <ul style={{ margin: '4px 0', paddingLeft: 18, fontSize: 13.5, color: 'var(--ink-muted)' }}>
              {earlyStage.objectives.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
            <div className="stack-sm" style={{ marginTop: 4 }}>
              {earlyStage.checklist.map((ck) => {
                const done = profile.completedChecklistIds.includes(ck.id);
                return (
                  <button
                    key={ck.id}
                    type="button"
                    aria-pressed={done}
                    className={`checklist-row ${done ? 'done' : ''}`}
                    style={{ width: '100%', textAlign: 'left', font: 'inherit', color: 'inherit' }}
                    onClick={() => toggleEarlyCheck(ck.id)}
                  >
                    {done ? (
                      <CheckSquare size={17} style={{ color: 'var(--teal)', flexShrink: 0, marginTop: 2 }} />
                    ) : (
                      <Square size={17} style={{ color: 'var(--ink-soft)', flexShrink: 0, marginTop: 2 }} />
                    )}
                    <span className="ck-text" style={{ flex: 1, fontSize: 13.5 }}>{ck.text}</span>
                    <span className={`badge ${ck.priority === 'Mandatory' ? 'badge-navy' : 'badge-neutral'}`}>
                      {ck.priority}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="row-wrap" style={{ marginTop: 4 }}>
              <button className="btn btn-sm" onClick={() => onNavigate('roadmap')}>
                Open full roadmap &amp; Evidence Journal <ArrowRight size={14} />
              </button>
            </div>
          </div>

          <div className="notice notice-teal">
            <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              <strong>Balance first:</strong> school, sleep and hobbies come before any Oxbridge preparation. One interesting question a month and a good book are plenty at this stage — the application itself stays out of sight until you are older.
            </span>
          </div>
        </>
      ) : (
        <>
      <div
        className={`notice ${
          result.status === 'Confirmed baseline'
            ? 'notice-teal'
            : result.status === 'At risk — action needed'
              ? 'notice-burgundy'
              : 'notice-amber'
        }`}
      >
        {result.status === 'Confirmed baseline' ? (
          <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        ) : (
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        )}
        <div>
          <strong>Eligibility status: {result.status}.</strong> {result.summary}
        </div>
      </div>

      <div className="grid-3">
        {result.readinessBands.map((band) => (
          <div className="metric-tile" key={band.dimension}>
            <div className="row-wrap" style={{ justifyContent: 'space-between', marginBottom: 6 }}>
              <span className="metric-label" style={{ margin: 0 }}>{band.dimension}</span>
              <span
                className={`badge ${
                  band.status === 'On track'
                    ? 'badge-teal'
                    : band.status === 'Action needed'
                      ? 'badge-burgundy'
                      : band.status === 'Developing'
                        ? 'badge-amber'
                        : 'badge-neutral'
                }`}
              >
                {band.status}
              </span>
            </div>
            <div style={{ fontSize: 13.5, color: 'var(--ink)' }}>{band.detail}</div>
          </div>
        ))}
      </div>

      <div className="notice notice-navy">
        <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
        <span>
          <strong>No fake offer percentages:</strong> Admissions are holistic and competitive. OAIP tracks your genuine preparedness and verified rules—not a guessed chance of getting an offer.
        </span>
      </div>
        </>
      )}

      {explorationMode ? (
        <div className="panel">
          <h2 className="panel-title" style={{ marginBottom: 12 }}>Where to explore next</h2>
          <div className="stack-sm">
            <button className="btn" style={{ justifyContent: 'space-between' }} onClick={() => onNavigate('roadmap')}>
              <span className="row-wrap"><BookOpen size={16} /> Log a book, question or small project in the Evidence Journal</span>
              <ArrowRight size={15} />
            </button>
            <button className="btn" style={{ justifyContent: 'space-between' }} onClick={() => onNavigate('courses')}>
              <span className="row-wrap"><Compass size={16} /> Browse Oxford &amp; Cambridge degree families</span>
              <ArrowRight size={15} />
            </button>
            <button className="btn" style={{ justifyContent: 'space-between' }} onClick={() => onNavigate('enrichment')}>
              <span className="row-wrap"><Compass size={16} /> Free things to read, watch and try</span>
              <ArrowRight size={15} />
            </button>
          </div>
          {profile.educatorOverrideNotes && (
            <div className="notice notice-amber" style={{ marginTop: 14 }}>
              <div>
                <strong>Adviser note:</strong> {profile.educatorOverrideNotes}
              </div>
            </div>
          )}
        </div>
      ) : (
      <div className="grid-2">
        <div className="panel">
          <div className="panel-header">
            <h2 className="panel-title">Your next-action decision trace</h2>
            <span className="badge badge-navy">Transparent rules</span>
          </div>
          <div className="stack-sm">
            {result.decisionTrace.map((item) => (
              <div
                key={item.step}
                style={{
                  padding: '10px 12px',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-canvas)'
                }}
              >
                <div className="row-wrap" style={{ justifyContent: 'space-between', marginBottom: 3 }}>
                  <strong style={{ fontSize: 13.5 }}>
                    {item.step}. {item.label}
                  </strong>
                  <span
                    className={`badge ${
                      item.priority === 'Urgent verification'
                        ? 'badge-burgundy'
                        : item.priority === 'Mandatory'
                          ? 'badge-navy'
                          : 'badge-neutral'
                    }`}
                  >
                    {item.priority}
                  </span>
                </div>
                <p style={{ fontSize: 13, color: 'var(--ink-muted)' }}>{item.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <h2 className="panel-title" style={{ marginBottom: 12 }}>Where to work next</h2>
          <div className="stack-sm">
            <button className="btn" style={{ justifyContent: 'space-between' }} onClick={() => onNavigate('courses')}>
              <span className="row-wrap"><Compass size={16} /> Check Oxford vs Cambridge courses &amp; tests</span>
              <ArrowRight size={15} />
            </button>
            <button className="btn" style={{ justifyContent: 'space-between' }} onClick={() => onNavigate('roadmap')}>
              <span className="row-wrap"><BookOpen size={16} /> Log reading &amp; projects in Evidence Journal</span>
              <ArrowRight size={15} />
            </button>
            <button className="btn" style={{ justifyContent: 'space-between' }} onClick={() => onNavigate('application')}>
              <span className="row-wrap"><CheckCircle2 size={16} /> Draft 3-question UCAS statement &amp; test errors</span>
              <ArrowRight size={15} />
            </button>
            <button className="btn" style={{ justifyContent: 'space-between' }} onClick={() => onNavigate('playbooks')}>
              <span className="row-wrap"><BookOpen size={16} /> Practise subject interview prompts (0–4 rubric)</span>
              <ArrowRight size={15} />
            </button>
            <button className="btn" style={{ justifyContent: 'space-between' }} onClick={() => onNavigate('enrichment')}>
              <span className="row-wrap"><Compass size={16} /> Free enrichment &amp; China / bilingual glossary</span>
              <ArrowRight size={15} />
            </button>
          </div>
          {profile.educatorOverrideNotes && (
            <div className="notice notice-amber" style={{ marginTop: 14 }}>
              <div>
                <strong>Adviser note:</strong> {profile.educatorOverrideNotes}
              </div>
            </div>
          )}
        </div>
      </div>
      )}

      {(() => {
        const appendix = buildPrintReportAppendix(profile);
        return (
          <div className="panel print-only stack-md" style={{ marginTop: 16 }}>
            <h2 className="panel-title">{appendix.heading}</h2>
            <p style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: -6 }}>
              Student: <strong>{appendix.studentName}</strong>
              {explorationMode ? ' · Exploration mode (under 14)' : ''}
            </p>

            <div className="grid-2">
              <div>
                <strong>Checklists &amp; readiness tracking</strong>
                <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 13 }}>
                  {appendix.checklistSummary.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
              {!explorationMode && (
                <div>
                  <strong>UCAS 3-question draft status</strong>
                  <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 13 }}>
                    {appendix.ucasSummary.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div>
              <strong>Future-skills evidence summary (external context, formative only)</strong>
              <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 13 }}>
                {appendix.skillsSummary.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>

            {!explorationMode && (
              <>
                <div>
                  <strong>Mapped Evidence Journal cues by UCAS question</strong>
                  <div className="stack-sm" style={{ marginTop: 6 }}>
                    {appendix.mappedEvidence.map((row) => (
                      <div key={row.question} style={{ fontSize: 13 }}>
                        <strong>{row.question} ({row.mappedCount} mapped):</strong>{' '}
                        {row.cues.length === 0 ? 'No journal entries mapped yet.' : row.cues.join(' · ')}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <strong>Recent test error log ({profile.testErrorLog.length} total)</strong>
                  {appendix.recentErrors.length === 0 ? (
                    <p style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: 4 }}>No test errors logged yet.</p>
                  ) : (
                    <ul style={{ margin: '6px 0 0', paddingLeft: 18, fontSize: 13 }}>
                      {appendix.recentErrors.map((line, index) => (
                        <li key={`${index}-${line}`}>{line}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            )}
          </div>
        );
      })()}
    </div>
  );
};
