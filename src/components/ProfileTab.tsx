import React, { useState } from 'react';
import { Info, Plus, Trash2, UserPlus } from 'lucide-react';
import {
  AppMode,
  BudgetLevel,
  QualificationSystem,
  SchoolType,
  StudentProfile,
  SubjectGrade,
  University
} from '../types';
import { COURSE_RULES } from '../data/officialRules';
import { GLOBAL_QUALIFICATIONS, QUALIFICATION_REGIONS } from '../data/qualifications';
import { evaluateProfile } from '../utils/engine';
import { resolveAgeBand } from '../utils/ageBand';

interface ProfileTabProps {
  mode: AppMode;
  profile: StudentProfile;
  onUpdate: (updated: StudentProfile) => void;
  onCreateProfile: () => void;
  onDeleteProfile: (id: string) => void;
  canDelete: boolean;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({
  mode,
  profile,
  onUpdate,
  onCreateProfile,
  onDeleteProfile,
  canDelete
}) => {
  const [newSubj, setNewSubj] = useState('');
  const [newLevel, setNewLevel] = useState('A Level');
  const [newGrade, setNewGrade] = useState('');
  const result = evaluateProfile(profile);

  const patch = (partial: Partial<StudentProfile>) => {
    onUpdate({
      ...profile,
      ...partial,
      updatedAt: new Date().toISOString().slice(0, 10)
    });
  };

  const addSubject = () => {
    if (!newSubj.trim()) return;
    const item: SubjectGrade = {
      subject: newSubj.trim(),
      level: newLevel.trim() || 'Core',
      predictedOrAchieved: newGrade.trim() || 'TBD',
      status: 'Predicted'
    };
    patch({ subjects: [...profile.subjects, item] });
    setNewSubj('');
    setNewGrade('');
  };

  const removeSubject = (idx: number) => {
    patch({ subjects: profile.subjects.filter((_, i) => i !== idx) });
  };

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {mode === 'educator' ? 'Student Intake & Profile Editor' : 'My Profile & Goals'}
          </h1>
          <p className="page-subtitle">
            Every change recalculates your eligibility check, test warnings, and recommended pathway immediately. All data stays strictly in your browser’s local storage.
          </p>
        </div>
        <div className="row-wrap">
          <button className="btn btn-primary" onClick={onCreateProfile}>
            <UserPlus size={15} /> New student
          </button>
          {canDelete && (
            <button
              className="btn btn-danger"
              onClick={() => {
                if (window.confirm(`Remove "${profile.name}" from this local workspace?`)) {
                  onDeleteProfile(profile.id);
                }
              }}
            >
              <Trash2 size={15} /> Delete
            </button>
          )}
        </div>
      </div>

      <div className="grid-2">
        <div className="panel stack-sm">
          <h2 className="panel-title">Personal &amp; background details</h2>
          <div className="field">
            <label htmlFor="p-name">Full name or nickname</label>
            <input
              id="p-name"
              className="input"
              value={profile.name}
              onChange={(e) => patch({ name: e.target.value, isSyntheticSample: false })}
            />
          </div>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="p-age">Age</label>
              <input id="p-age" className="input" value={profile.age} onChange={(e) => patch({ age: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="p-stage">School stage / year</label>
              <input
                id="p-stage"
                className="input"
                placeholder="e.g. Year 12, Grade 11, IB DP1"
                value={profile.schoolStage}
                onChange={(e) => patch({ schoolStage: e.target.value })}
              />
            </div>
          </div>
          {(() => {
            const band = resolveAgeBand(profile.age, profile.schoolStage);
            const isExploration = band.band === 'exploration';
            const sourceNote =
              band.source === 'age'
                ? `Read from age ${band.parsedAge}`
                : band.source === 'schoolStage'
                  ? 'Read from the school stage (age left blank)'
                  : 'Default — add an age or school stage to personalise';
            return (
              <div className={`notice ${isExploration ? 'notice-teal' : 'notice-navy'}`} role="status" aria-live="polite">
                <Info size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>
                    {isExploration
                      ? `Exploration mode (under 14) — ${profile.name.split(' (')[0]}'s workspace`
                      : 'Full workspace (14+)'}
                  </strong>
                  <div style={{ fontSize: 12.5, marginTop: 2 }}>{sourceNote} · set automatically from the profile, no manual toggle.</div>
                  <div style={{ fontSize: 12.5, marginTop: 2 }}>
                    {isExploration
                      ? 'In Student mode the Overview leads with the 4–6 years before entry stage, and UCAS drafting, timed drills and interview playbooks stay tucked away. Educators always see the full console.'
                      : 'Every student tab — including UCAS drafting, timed drills and interview playbooks — is available.'}
                  </div>
                </div>
              </div>
            );
          })()}
          <div className="grid-2">
            <div className="field">
              <label htmlFor="p-loc">Location (City, Country)</label>
              <input
                id="p-loc"
                className="input"
                value={profile.location}
                onChange={(e) => {
                  const val = e.target.value;
                  patch({
                    location: val,
                    isChinaPathway: /china|shanghai|beijing|chengdu|shenzhen|guangzhou|hangzhou|hong kong|macau/i.test(val) || profile.isChinaPathway
                  });
                }}
              />
            </div>
            <div className="field">
              <label htmlFor="p-entry">Intended entry year</label>
              <select
                id="p-entry"
                className="select"
                value={profile.entryYear}
                onChange={(e) => patch({ entryYear: e.target.value as StudentProfile['entryYear'] })}
              >
                <option value="2027">2027 entry (applied Oct 2026 / late check)</option>
                <option value="2028">2028 entry (apply Oct 2027)</option>
                <option value="2029">2029 entry (apply Oct 2028)</option>
                <option value="2030+">2030+ entry (early exploration)</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label htmlFor="p-school">School type / context</label>
            <select
              id="p-school"
              className="select"
              value={profile.schoolType}
              onChange={(e) => patch({ schoolType: e.target.value as SchoolType })}
            >
              <option>UK State School</option>
              <option>UK Independent School</option>
              <option>Mainland China Bilingual / International School</option>
              <option>Mainland China National School</option>
              <option>International School (Outside China)</option>
              <option>Home-educated / Independent Candidate</option>
            </select>
          </div>
          <label className="row-wrap" style={{ fontSize: 13.5, cursor: 'pointer', marginTop: 4 }}>
            <input
              type="checkbox"
              checked={profile.isChinaPathway}
              onChange={(e) => patch({ isChinaPathway: e.target.checked })}
            />
            <span>Enable China pathway guidance (Gaokao, earlier ESAT sitting dates, bilingual glossary)</span>
          </label>
        </div>

        <div className="panel stack-sm">
          <h2 className="panel-title">Academic goals &amp; capacity</h2>
          <div className="field">
            <label htmlFor="p-qual">Qualification system</label>
            <select
              id="p-qual"
              className="select"
              value={profile.qualificationSystem}
              onChange={(e) => patch({ qualificationSystem: e.target.value as QualificationSystem })}
            >
              {QUALIFICATION_REGIONS.map((region) => (
                <optgroup key={region} label={region}>
                  {GLOBAL_QUALIFICATIONS.filter((q) => q.region === region).map((q) => (
                    <option key={q.system} value={q.system}>
                      {q.system}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="p-uni">Target university</label>
              <select
                id="p-uni"
                className="select"
                value={profile.targetUniversity}
                onChange={(e) => patch({ targetUniversity: e.target.value as University })}
              >
                <option value="Oxford">Oxford</option>
                <option value="Cambridge">Cambridge</option>
                <option value="Both">Undecided (comparing both)</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="p-course">Chosen course</label>
              <select
                id="p-course"
                className="select"
                value={profile.chosenCourseId}
                onChange={(e) => patch({ chosenCourseId: e.target.value })}
              >
                {COURSE_RULES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.university} — {c.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="p-prof">Current academic confidence</label>
              <select
                id="p-prof"
                className="select"
                value={profile.proficiencyLevel}
                onChange={(e) => patch({ proficiencyLevel: e.target.value as StudentProfile['proficiencyLevel'] })}
              >
                <option>Exploring</option>
                <option>Developing foundations</option>
                <option>Progressing steadily</option>
                <option>Strong academic baseline</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="p-win">Timeline window</label>
              <select
                id="p-win"
                className="select"
                value={profile.timelineWindow}
                onChange={(e) => patch({ timelineWindow: e.target.value as StudentProfile['timelineWindow'] })}
              >
                <option>3 months (Urgent)</option>
                <option>6 months</option>
                <option>12 months</option>
                <option>18 months</option>
                <option>24 months</option>
                <option>36+ months</option>
              </select>
            </div>
          </div>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="p-hrs">Weekly prep hours available</label>
              <input
                id="p-hrs"
                type="number"
                min={1}
                max={30}
                className="input"
                value={profile.weeklyHoursAvailable}
                onChange={(e) => patch({ weeklyHoursAvailable: Math.max(1, Number(e.target.value) || 1) })}
              />
            </div>
            <div className="field">
              <label htmlFor="p-budget">Budget / resource access</label>
              <select
                id="p-budget"
                className="select"
                value={profile.budgetLevel}
                onChange={(e) => patch({ budgetLevel: e.target.value as BudgetLevel })}
              >
                <option>Free / Zero-cost only</option>
                <option>Low budget</option>
                <option>Moderate budget</option>
                <option>Flexible</option>
              </select>
            </div>
          </div>
          <div className="grid-2">
            <div className="field">
              <label htmlFor="p-eng">English proficiency</label>
              <input
                id="p-eng"
                className="input"
                placeholder="e.g. Fluent, IELTS 7.0"
                value={profile.englishProficiency}
                onChange={(e) => patch({ englishProficiency: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="p-well">Wellbeing check</label>
              <select
                id="p-well"
                className="select"
                value={profile.wellbeingCheck}
                onChange={(e) => patch({ wellbeingCheck: e.target.value as StudentProfile['wellbeingCheck'] })}
              >
                <option>Balanced</option>
                <option>Slightly stretched</option>
                <option>Overloaded — reduce pace</option>
                <option>Not yet checked</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-header">
          <h2 className="panel-title">Current &amp; planned subjects</h2>
          <span
            className={`badge ${
              result.status === 'Confirmed baseline'
                ? 'badge-teal'
                : result.status === 'At risk — action needed'
                  ? 'badge-burgundy'
                  : 'badge-amber'
            }`}
          >
            {result.status}
          </span>
        </div>
        <div className="table-wrap" style={{ marginBottom: 14 }}>
          <table className="oaip-table">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Qualification / Level</th>
                <th>Predicted / Achieved</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {profile.subjects.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ color: 'var(--ink-soft)' }}>
                    No subjects added yet. Add your school subjects below to run the eligibility checker.
                  </td>
                </tr>
              ) : (
                profile.subjects.map((s, idx) => (
                  <tr key={`${s.subject}-${idx}`}>
                    <td style={{ fontWeight: 500 }}>{s.subject}</td>
                    <td>{s.level}</td>
                    <td>{s.predictedOrAchieved}</td>
                    <td>
                      <button className="btn btn-sm btn-danger" onClick={() => removeSubject(idx)}>
                        Remove
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="grid-4" style={{ alignItems: 'end' }}>
          <div className="field">
            <label htmlFor="ns-name">Add subject</label>
            <input
              id="ns-name"
              className="input"
              placeholder="e.g. Further Mathematics"
              value={newSubj}
              onChange={(e) => setNewSubj(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="ns-lvl">Level</label>
            <input
              id="ns-lvl"
              className="input"
              value={newLevel}
              onChange={(e) => setNewLevel(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="ns-grd">Grade / score</label>
            <input
              id="ns-grd"
              className="input"
              placeholder="e.g. A*, 7, 92%"
              value={newGrade}
              onChange={(e) => setNewGrade(e.target.value)}
            />
          </div>
          <button className="btn btn-teal" onClick={addSubject}>
            <Plus size={15} /> Add subject
          </button>
        </div>
      </div>

      <div className="grid-2">
        <div className="panel stack-sm">
          <h2 className="panel-title">Optional context &amp; access notes</h2>
          <p className="field-hint">
            Do not enter passport numbers, medical diagnoses, or sensitive identifiers. Share only what helps plan realistic support and reasonable adjustments.
          </p>
          <div className="field">
            <label htmlFor="p-ctx">School / personal context</label>
            <textarea
              id="p-ctx"
              className="textarea"
              value={profile.contextualNotes}
              onChange={(e) => patch({ contextualNotes: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="p-acc">Accessibility / reasonable adjustment needs</label>
            <textarea
              id="p-acc"
              className="textarea"
              value={profile.accessibilityNotes}
              onChange={(e) => patch({ accessibilityNotes: e.target.value })}
            />
          </div>
        </div>

        <div className="panel stack-sm">
          <h2 className="panel-title">Educator override &amp; verification notes</h2>
          <p className="field-hint">
            Human judgement always overrides automated rules when policies change or a student’s context is nuanced.
          </p>
          <textarea
            className="textarea"
            style={{ minHeight: 168 }}
            placeholder="Record follow-up checks, school reference notes, or alternative options discussed..."
            value={profile.educatorOverrideNotes}
            onChange={(e) => patch({ educatorOverrideNotes: e.target.value })}
          />
        </div>
      </div>
    </div>
  );
};
