import React from 'react';
import { ArrowRight, CalendarCheck2, CheckSquare, Clock, RotateCcw, Square } from 'lucide-react';
import { StudentProfile } from '../types';
import { getOrCreateCurrentSession, updateTaskInSessions } from '../utils/sundaySession';
import { buildRealityCheck } from '../utils/realityCheck';

interface SundaySessionCardProps {
  profile: StudentProfile;
  onUpdate: (updated: StudentProfile) => void;
  onNavigate: (tab: string) => void;
}

export const SundaySessionCard: React.FC<SundaySessionCardProps> = ({
  profile,
  onUpdate,
  onNavigate
}) => {
  const session = getOrCreateCurrentSession(profile);
  const reality = buildRealityCheck(profile);
  const doneCount = session.tasks.filter((t) => t.status === 'done').length;

  const act = (taskId: string, action: 'done' | 'defer' | 'reopen') => {
    const nextSessions = updateTaskInSessions(profile.weeklySessions ?? [], session, taskId, action);
    onUpdate({
      ...profile,
      weeklySessions: nextSessions,
      updatedAt: new Date().toISOString().slice(0, 10)
    });
  };

  return (
    <div className="stack-sm">
      <div className="panel stack-sm">
        <div className="panel-header" style={{ marginBottom: 4 }}>
          <div className="row-wrap">
            <CalendarCheck2 size={17} style={{ color: 'var(--navy)' }} />
            <h2 className="panel-title">Sunday Session · Week {session.weekKey}</h2>
          </div>
          <span className="badge badge-neutral">
            {doneCount}/{session.tasks.length} done
          </span>
        </div>
        <p style={{ fontSize: 13, color: 'var(--ink-muted)', marginTop: -4 }}>
          A calm 10-minute weekly plan: three concrete tasks picked from your readiness gaps, deadlines and mastery queue.
        </p>

        <div className="stack-sm">
          {session.tasks.map((task) => {
            const isDone = task.status === 'done';
            const isDeferred = task.status === 'deferred';
            return (
              <div
                key={task.id}
                className={`checklist-row ${isDone ? 'done' : ''}`}
                style={{ alignItems: 'flex-start', cursor: 'default' }}
              >
                <button
                  type="button"
                  aria-label={isDone ? `Mark "${task.title}" open` : `Mark "${task.title}" done`}
                  onClick={() => act(task.id, isDone ? 'reopen' : 'done')}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    marginTop: 2,
                    flexShrink: 0
                  }}
                >
                  {isDone ? (
                    <CheckSquare size={17} style={{ color: 'var(--teal)' }} />
                  ) : (
                    <Square size={17} style={{ color: 'var(--ink-soft)' }} />
                  )}
                </button>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="ck-text" style={{ fontSize: 13.5, fontWeight: 600 }}>
                    {task.title}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-muted)', marginTop: 2 }}>
                    {task.reason}
                  </div>
                  <div className="row-wrap" style={{ marginTop: 6, gap: 6 }}>
                    {task.deferredCount >= 2 && !isDone && (
                      <span className="badge badge-burgundy">Moved twice — shrink or ask for help</span>
                    )}
                    {isDeferred && task.deferredCount < 2 && (
                      <span className="badge badge-amber">Deferred to next week</span>
                    )}
                    {task.targetTab && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => onNavigate(task.targetTab!)}
                      >
                        Open <ArrowRight size={13} />
                      </button>
                    )}
                    {!isDone && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => act(task.id, isDeferred ? 'reopen' : 'defer')}
                      >
                        <RotateCcw size={13} /> {isDeferred ? 'Bring back' : 'Defer'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {reality.hasEnoughData && (
        <div className="panel stack-sm">
          <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
            <div className="row-wrap">
              <Clock size={16} style={{ color: 'var(--navy)' }} />
              <h3 style={{ fontSize: 14.5, margin: 0 }}>Reality check (last 4 weeks)</h3>
            </div>
            <span className="badge badge-neutral">
              {reality.estimatedLoggedHoursPerWeek} / {reality.plannedHoursPerWeek} hrs/wk
            </span>
          </div>
          <p style={{ fontSize: 13, color: 'var(--ink-muted)', margin: 0 }}>{reality.summary}</p>
          {reality.repeatedlyDeferred.length > 0 && (
            <div className="notice notice-amber" style={{ fontSize: 12.5 }}>
              <div>
                <strong>Avoidance radar:</strong> moved twice without finishing —{' '}
                {reality.repeatedlyDeferred.join(' · ')}. Try shrinking the first step to 15 minutes.
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
