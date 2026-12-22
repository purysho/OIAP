import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckSquare,
  ExternalLink,
  Layers,
  Square
} from 'lucide-react';
import { PrepItemStatus, StudentProfile } from '../types';
import { ADMISSION_TESTS } from '../data/officialRules';
import {
  MECHANICS_CHECKLIST,
  PREP_ENTRIES,
  PREP_LANES,
  PrepLaneId,
  RESEARCH_HARD_RULES,
  RESEARCH_WRITEUP_TEMPLATE
} from '../data/prepCentre';
import {
  FUTURE_SKILL_CLUSTERS,
  WEF_SOURCE,
  WHOLE_PICTURE_CALLOUT
} from '../data/futureSkills';
import { resolveAgeBand } from '../utils/ageBand';

interface PrepCentreTabProps {
  profile: StudentProfile;
  onUpdate: (updated: StudentProfile) => void;
  onNavigate: (tab: string) => void;
}

const STATUS_OPTIONS: { value: PrepItemStatus; label: string }[] = [
  { value: 'saved', label: 'Saved' },
  { value: 'doing', label: 'Doing' },
  { value: 'done', label: 'Done' },
  { value: 'skip', label: 'Skip' }
];

export const PrepCentreTab: React.FC<PrepCentreTabProps> = ({
  profile,
  onUpdate,
  onNavigate
}) => {
  const ageBand = resolveAgeBand(profile.age, profile.schoolStage);
  const isExploration = ageBand.band === 'exploration';

  const orderedLanes = isExploration
    ? [
        ...PREP_LANES.filter((l) => l.explorationFriendly),
        ...PREP_LANES.filter((l) => !l.explorationFriendly)
      ]
    : PREP_LANES;

  const [activeLane, setActiveLane] = useState<PrepLaneId>(orderedLanes[0].id);
  const [showLaterLanes, setShowLaterLanes] = useState(!isExploration);

  const tracker = profile.prepTracker ?? {};
  const checkedIds = profile.prepChecklistIds ?? [];

  const setStatus = (id: string, status: PrepItemStatus | '') => {
    const next = { ...tracker };
    if (!status) {
      delete next[id];
    } else {
      next[id] = status;
    }
    onUpdate({
      ...profile,
      prepTracker: next,
      updatedAt: new Date().toISOString().slice(0, 10)
    });
  };

  const toggleChecklist = (id: string) => {
    const exists = checkedIds.includes(id);
    const next = exists ? checkedIds.filter((x) => x !== id) : [...checkedIds, id];
    onUpdate({
      ...profile,
      prepChecklistIds: next,
      updatedAt: new Date().toISOString().slice(0, 10)
    });
  };

  const currentLaneMeta = PREP_LANES.find((l) => l.id === activeLane) ?? PREP_LANES[0];
  const entries = PREP_ENTRIES.filter((e) => e.lane === activeLane);
  const visibleLanes = showLaterLanes
    ? orderedLanes
    : orderedLanes.filter((l) => l.explorationFriendly);

  const savedCount = Object.values(tracker).filter((v) => v === 'saved').length;
  const doingCount = Object.values(tracker).filter((v) => v === 'doing').length;
  const doneCount = Object.values(tracker).filter((v) => v === 'done').length;

  return (
    <div className="stack-md">
      <div className="panel stack-sm">
        <div className="panel-header" style={{ marginBottom: 2 }}>
          <div className="row-wrap">
            <Layers size={18} style={{ color: 'var(--navy)' }} />
            <h2 className="panel-title">Prep Centre</h2>
          </div>
          <div className="row-wrap" style={{ gap: 6 }}>
            <span className="badge badge-neutral">{savedCount} saved</span>
            <span className="badge badge-amber">{doingCount} doing</span>
            <span className="badge badge-teal">{doneCount} done</span>
          </div>
        </div>
        <p style={{ fontSize: 13, color: 'var(--ink-muted)', margin: 0 }}>
          Nine calm preparation lanes linking directly to official university and organiser directories (plus one external Future Skills context lane). Items needing live cycle confirmation are flagged honestly.
        </p>

        <div className="row-wrap" style={{ gap: 6, marginTop: 4 }}>
          {visibleLanes.map((lane) => (
            <button
              key={lane.id}
              type="button"
              className={`btn btn-sm ${activeLane === lane.id ? 'btn-primary' : ''}`}
              onClick={() => setActiveLane(lane.id)}
            >
              {lane.title}
            </button>
          ))}
          {isExploration && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setShowLaterLanes((v) => !v)}
            >
              {showLaterLanes ? 'Hide later-stage lanes' : 'Show later-stage lanes (optional)'}
            </button>
          )}
        </div>
      </div>

      <div className="panel stack-sm">
        <div className="panel-header" style={{ marginBottom: 2 }}>
          <div>
            <h3 className="panel-title">{currentLaneMeta.title}</h3>
            <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', margin: '2px 0 0' }}>
              {currentLaneMeta.summary}
            </p>
          </div>
        </div>

        {activeLane === 'research' && (
          <div className="stack-sm">
            <div className="notice notice-amber" style={{ fontSize: 12.5 }}>
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Honest research &amp; publishing rules:</strong>
                <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
                  {RESEARCH_HARD_RULES.map((rule) => (
                    <li key={rule}>{rule}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: 10 }}>
              <strong style={{ fontSize: 13 }}>One-page independent write-up template</strong>
              <p style={{ fontSize: 12, color: 'var(--ink-muted)', margin: '2px 0 6px' }}>
                Use these five headings in your Evidence Journal when documenting a small independent project:
              </p>
              <ol style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: 'var(--ink-muted)' }}>
                {RESEARCH_WRITEUP_TEMPLATE.fields.map((f) => (
                  <li key={f.key}><strong>{f.label}</strong></li>
                ))}
              </ol>
            </div>
          </div>
        )}

        {activeLane === 'tests' && (
          <div className="stack-sm">
            {ADMISSION_TESTS.map((test) => {
              const status = tracker[test.id] ?? '';
              return (
                <div
                  key={test.id}
                  style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: 12 }}
                >
                  <div className="row-wrap" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1, minWidth: 220 }}>
                      <div className="row-wrap" style={{ gap: 6 }}>
                        <strong style={{ fontSize: 14 }}>{test.name}</strong>
                        <span className="badge badge-neutral">{test.provider}</span>
                        <span className="badge badge-amber">Verify current cycle page</span>
                      </div>
                      <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', margin: '4px 0' }}>
                        {test.format} · Typical sitting: {test.sittingWindow}
                      </p>
                      <div style={{ fontSize: 12, color: 'var(--ink-soft)' }}>
                        Courses: {test.usedBy}
                      </div>
                    </div>
                    <div className="row-wrap" style={{ gap: 6 }}>
                      <select
                        aria-label={`Status for ${test.name}`}
                        className="input"
                        style={{ width: 105, fontSize: 12 }}
                        value={status}
                        onChange={(e) => setStatus(test.id, e.target.value as PrepItemStatus | '')}
                      >
                        <option value="">Track…</option>
                        {STATUS_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                      </select>
                      {!isExploration && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => onNavigate('application')}
                        >
                          Practice &amp; error log
                        </button>
                      )}
                      <a
                        href={test.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm"
                      >
                        Official <ExternalLink size={12} />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeLane === 'mechanics' && (
          <div className="stack-sm">
            {MECHANICS_CHECKLIST.map((item) => {
              const checked = checkedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`checklist-row ${checked ? 'done' : ''}`}
                  onClick={() => toggleChecklist(item.id)}
                  style={{ width: '100%', textAlign: 'left', background: 'var(--bg)' }}
                >
                  {checked ? (
                    <CheckSquare size={17} style={{ color: 'var(--teal)', flexShrink: 0 }} />
                  ) : (
                    <Square size={17} style={{ color: 'var(--ink-soft)', flexShrink: 0 }} />
                  )}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 11.5, color: 'var(--ink-soft)', fontWeight: 600 }}>
                      {item.section}
                    </div>
                    <div className="ck-text" style={{ fontSize: 13 }}>{item.text}</div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {activeLane === 'future' && (
          <div className="stack-sm">
            <div className="notice notice-navy" style={{ fontSize: 12.5 }}>
              <div>
                <strong>External labour-market context — not an Oxford or Cambridge admissions requirement.</strong>{' '}
                Source: {WEF_SOURCE.publisher}, <em>{WEF_SOURCE.title}</em> ({WEF_SOURCE.published}).{' '}
                <a
                  href={WEF_SOURCE.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 3 }}
                >
                  Official source <ExternalLink size={12} />
                </a>
              </div>
            </div>

            <details style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '8px 12px' }}>
              <summary style={{ cursor: 'pointer', fontSize: 12.5, fontWeight: 600 }}>
                Scope &amp; limits of this report
              </summary>
              <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', margin: '6px 0 0' }}>
                {WEF_SOURCE.scopeNote} Survey window: {WEF_SOURCE.surveyWindow}.
                {isExploration
                  ? ' Employer hiring-difficulty figures (such as AI literacy and AI/automation/data application each cited by 33% of employers, p. 49) are kept here as background context rather than goals for younger learners.'
                  : ' Figures are snapshots from large employers and should never be used to drop a required subject or predict offer chances.'}
              </p>
            </details>

            <div className="stack-sm">
              {FUTURE_SKILL_CLUSTERS.map((cluster) => {
                const trackerId = `skill-${cluster.id}`;
                const status = tracker[trackerId] ?? '';
                return (
                  <div
                    key={cluster.id}
                    style={{
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-sm)',
                      padding: 12,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8
                    }}
                  >
                    <div className="row-wrap" style={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <div style={{ flex: 1, minWidth: 200 }}>
                        <div className="row-wrap" style={{ gap: 6, marginBottom: 4 }}>
                          <strong style={{ fontSize: 14 }}>{cluster.label}</strong>
                          <span className="badge badge-neutral">{cluster.zhLabel}</span>
                        </div>
                        {isExploration ? (
                          <p style={{ fontSize: 12.5, color: 'var(--teal)', fontWeight: 600, margin: '0 0 4px' }}>
                            {cluster.explorationNote}
                          </p>
                        ) : (
                          <div className="badge badge-teal" style={{ marginBottom: 6, whiteSpace: 'normal', lineHeight: 1.35 }}>
                            {cluster.headlineFigure}
                          </div>
                        )}
                      </div>
                      <select
                        aria-label={`Status for ${cluster.label}`}
                        className="input"
                        style={{ width: 105, fontSize: 12 }}
                        value={status}
                        onChange={(e) => setStatus(trackerId, e.target.value as PrepItemStatus | '')}
                      >
                        <option value="">Track…</option>
                        {STATUS_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                      </select>
                    </div>

                    <p style={{ fontSize: 13, color: 'var(--ink)', margin: 0 }}>{cluster.whyItMatters}</p>
                    <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', margin: 0 }}>
                      <strong>What this does not mean:</strong> {cluster.doesNotMean}
                    </p>

                    <div style={{ fontSize: 12.5 }}>
                      <strong>Try this:</strong>
                      <ul style={{ margin: '4px 0 0', paddingLeft: 18, color: 'var(--ink-muted)' }}>
                        {cluster.tryThis.map((tip) => (
                          <li key={tip}>{tip}</li>
                        ))}
                      </ul>
                    </div>

                    <div
                      style={{
                        background: 'var(--bg-canvas)',
                        border: '1px solid var(--border)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '8px 10px',
                        fontSize: 12.5
                      }}
                    >
                      <strong>Evidence prompt:</strong>{' '}
                      {isExploration ? cluster.explorationPrompt : cluster.evidencePrompt}
                    </div>

                    <div className="row-wrap" style={{ justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                      <div className="row-wrap" style={{ gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-primary"
                          onClick={() => onNavigate('roadmap')}
                        >
                          Open Evidence Journal
                        </button>
                        {cluster.oaipLinks
                          .filter((link) => link.tab !== 'roadmap')
                          .map((link) => (
                            <button
                              key={`${cluster.id}-${link.label}`}
                              type="button"
                              className="btn btn-sm"
                              onClick={() => onNavigate(link.tab)}
                            >
                              Open {link.label}
                            </button>
                          ))}
                      </div>
                      <span style={{ fontSize: 11.5, color: 'var(--ink-soft)' }}>
                        Refs: {cluster.reportRefs.join(' · ')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="notice" style={{ fontSize: 12.5 }}>
              <div>
                <strong>{WHOLE_PICTURE_CALLOUT.title}:</strong> {WHOLE_PICTURE_CALLOUT.text}{' '}
                <span style={{ color: 'var(--ink-soft)' }}>
                  ({WHOLE_PICTURE_CALLOUT.reportRefs.join(' · ')})
                </span>
              </div>
            </div>
          </div>
        )}

        {activeLane !== 'tests' && activeLane !== 'mechanics' && activeLane !== 'future' && (
          <div className="stack-sm">
            {entries.map((entry) => {
              const status = tracker[entry.id] ?? '';
              return (
                <div
                  key={entry.id}
                  style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: 12 }}
                >
                  <div className="row-wrap" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1, minWidth: 220 }}>
                      <div className="row-wrap" style={{ gap: 6 }}>
                        <strong style={{ fontSize: 14 }}>{entry.title}</strong>
                        <span className="badge badge-neutral">{entry.organiser}</span>
                        <span
                          className={`badge ${
                            entry.verificationStatus === 'Official directory link'
                              ? 'badge-teal'
                              : 'badge-amber'
                          }`}
                        >
                          {entry.verificationStatus}
                        </span>
                      </div>
                      <p style={{ fontSize: 12.5, color: 'var(--ink-muted)', margin: '4px 0' }}>
                        {entry.description}
                      </p>
                      <div style={{ fontSize: 12, color: 'var(--ink-soft)' }}>
                        {entry.subjectArea} · {entry.eligibility} · {entry.typicalWindow} · Cost: {entry.costNote}
                      </div>
                      {entry.chinaNote && (
                        <div style={{ fontSize: 12, color: 'var(--navy)', marginTop: 3 }}>
                          International note: {entry.chinaNote}
                        </div>
                      )}
                    </div>
                    <div className="row-wrap" style={{ gap: 6 }}>
                      <select
                        aria-label={`Status for ${entry.title}`}
                        className="input"
                        style={{ width: 105, fontSize: 12 }}
                        value={status}
                        onChange={(e) => setStatus(entry.id, e.target.value as PrepItemStatus | '')}
                      >
                        <option value="">Track…</option>
                        {STATUS_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                      </select>
                      <a
                        href={entry.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm"
                      >
                        Official <ExternalLink size={12} />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
