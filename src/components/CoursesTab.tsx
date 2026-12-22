import React, { useMemo, useState } from 'react';
import { Calendar, Download, ExternalLink, Search } from 'lucide-react';
import { StudentProfile } from '../types';
import { ADMISSION_TESTS, COURSE_RULES, LAST_VERIFIED_DATE } from '../data/officialRules';
import { getCourseKitSummary } from '../data/courseKits';
import { buildICS, generateEntryYearDeadlines } from '../utils/deadlineEngine';

interface CoursesTabProps {
  profile: StudentProfile;
  onSelectCourse: (courseId: string) => void;
}

export const CoursesTab: React.FC<CoursesTabProps> = ({ profile, onSelectCourse }) => {
  const [view, setView] = useState<'courses' | 'deadlines' | 'tests'>('courses');
  const [uniFilter, setUniFilter] = useState<'All' | 'Oxford' | 'Cambridge'>('All');
  const [familyFilter, setFamilyFilter] = useState<string>('All');
  const [query, setQuery] = useState('');

  const subjectFamilies = useMemo(() => {
    const unique = Array.from(new Set(COURSE_RULES.map((c) => c.subjectFamily))).sort();
    return ['All', ...unique];
  }, []);

  const filtered = COURSE_RULES.filter((c) => {
    const matchesUni = uniFilter === 'All' || c.university === uniFilter;
    const matchesFam = familyFilter === 'All' || c.subjectFamily === familyFilter;
    const q = query.toLowerCase();
    const matchesQ =
      !q ||
      c.title.toLowerCase().includes(q) ||
      c.subjectFamily.toLowerCase().includes(q) ||
      c.admissionsTest.toLowerCase().includes(q);
    return matchesUni && matchesFam && matchesQ;
  });

  const dlData = useMemo(() => generateEntryYearDeadlines(profile), [profile]);

  const downloadCalendar = () => {
    const courseName = dlData.course
      ? `${dlData.course.university} ${dlData.course.title}`
      : 'Oxbridge application';
    const ics = buildICS(profile.name, courseName, dlData.deadlines);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `oaip-deadlines-${profile.entryYear}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const oxfordCount = COURSE_RULES.filter((c) => c.university === 'Oxford').length;
  const cambridgeCount = COURSE_RULES.filter((c) => c.university === 'Cambridge').length;

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">Courses, Eligibility &amp; Entry-Year Deadlines</h1>
          <p className="page-subtitle">
            Expanded catalogue covering {COURSE_RULES.length} Oxford ({oxfordCount}) and Cambridge ({cambridgeCount}) undergraduate routes, joint degrees, and foundation pathways. Baseline verified {LAST_VERIFIED_DATE}.
          </p>
        </div>
      </div>

      <div className="subtabs">
        <button className={`subtab ${view === 'courses' ? 'active' : ''}`} onClick={() => setView('courses')}>
          Course Catalogue ({COURSE_RULES.length})
        </button>
        <button className={`subtab ${view === 'deadlines' ? 'active' : ''}`} onClick={() => setView('deadlines')}>
          <Calendar size={13} style={{ display: 'inline', marginRight: 4 }} />
          {profile.entryYear} Deadlines ({dlData.deadlines.length})
        </button>
        <button className={`subtab ${view === 'tests' ? 'active' : ''}`} onClick={() => setView('tests')}>
          Admissions Tests ({ADMISSION_TESTS.length})
        </button>
      </div>

      {view === 'courses' && (
        <div className="panel">
          <div className="row-wrap" style={{ justifyContent: 'space-between', marginBottom: 14 }}>
            <div className="row-wrap" style={{ flex: 1 }}>
              <div style={{ position: 'relative', flex: '1 1 200px', maxWidth: 280 }}>
                <Search
                  size={15}
                  style={{ position: 'absolute', left: 10, top: 10, color: 'var(--ink-soft)' }}
                />
                <input
                  className="input"
                  style={{ paddingLeft: 32 }}
                  placeholder="Search course or test..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <select
                className="select"
                style={{ width: 'auto' }}
                value={uniFilter}
                onChange={(e) => setUniFilter(e.target.value as 'All' | 'Oxford' | 'Cambridge')}
                aria-label="Filter by university"
              >
                <option value="All">Both universities</option>
                <option value="Oxford">Oxford ({oxfordCount})</option>
                <option value="Cambridge">Cambridge ({cambridgeCount})</option>
              </select>
              <select
                className="select"
                style={{ width: 'auto', maxWidth: 240 }}
                value={familyFilter}
                onChange={(e) => setFamilyFilter(e.target.value)}
                aria-label="Filter by subject family"
              >
                {subjectFamilies.map((fam) => (
                  <option key={fam} value={fam}>
                    {fam === 'All' ? 'All subject families' : fam}
                  </option>
                ))}
              </select>
            </div>
            <span className="badge badge-navy">Showing {filtered.length} of {COURSE_RULES.length}</span>
          </div>

          <div className="table-wrap">
            <table className="oaip-table">
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Typical Grades</th>
                  <th>Required / Recommended</th>
                  <th>Test &amp; Written Work</th>
                  <th>China / Verification</th>
                  <th>Target</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => {
                  const isTarget = profile.chosenCourseId === c.id;
                  return (
                    <tr key={c.id} style={{ background: isTarget ? 'var(--navy-soft)' : undefined }}>
                      <td>
                        <div style={{ fontWeight: 600 }}>
                          {c.university} — {c.title}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--ink-soft)' }}>
                          {c.degree} · {c.duration} · {c.subjectFamily}
                        </div>
                        <div style={{ marginTop: 3 }}>
                          <span
                            className={`badge ${
                              getCourseKitSummary(c).depth === 'Flagship'
                                ? 'badge-teal'
                                : 'badge-neutral'
                            }`}
                            style={{ fontSize: 10.5 }}
                          >
                            {getCourseKitSummary(c).label}
                          </span>
                        </div>
                        <a href={c.officialUrl} target="_blank" rel="noreferrer" style={{ fontSize: 12 }}>
                          Official page <ExternalLink size={11} />
                        </a>
                      </td>
                      <td style={{ fontSize: 12.5 }}>
                        <div><strong>A Level:</strong> {c.typicalALevel}</div>
                        <div><strong>IB:</strong> {c.typicalIB}</div>
                      </td>
                      <td style={{ fontSize: 12.5 }}>
                        <div>
                          <strong>Required:</strong>{' '}
                          {c.requiredSubjects.length > 0 ? c.requiredSubjects.join(', ') : 'None specified'}
                        </div>
                        <div style={{ color: 'var(--ink-muted)' }}>
                          <strong>Helpful:</strong>{' '}
                          {c.recommendedSubjects.length > 0 ? c.recommendedSubjects.join(', ') : '—'}
                        </div>
                      </td>
                      <td style={{ fontSize: 12.5 }}>
                        <div style={{ fontWeight: 600 }}>{c.admissionsTest}</div>
                        <div style={{ color: 'var(--ink-muted)' }}>Written work: {c.writtenWork}</div>
                      </td>
                      <td style={{ fontSize: 12 }}>
                        <span
                          className={`badge ${
                            c.verificationStatus === 'Verified (2026–27 baseline)'
                              ? 'badge-teal'
                              : 'badge-amber'
                          }`}
                          style={{ marginBottom: 4 }}
                        >
                          {c.verificationStatus}
                        </span>
                        <div style={{ color: 'var(--ink-muted)' }}>{c.chinaNote}</div>
                      </td>
                      <td>
                        <button
                          className={`btn btn-sm ${isTarget ? 'btn-teal' : 'btn-primary'}`}
                          onClick={() => onSelectCourse(c.id)}
                        >
                          {isTarget ? 'Selected' : 'Set target'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {view === 'deadlines' && (
        <div className="panel stack-md">
          <div className="panel-header" style={{ marginBottom: 0 }}>
            <div>
              <h2 className="panel-title">
                Personalised {profile.entryYear} Entry Timeline (Applying {dlData.applicationYear})
              </h2>
              <p className="field-hint" style={{ marginTop: 4 }}>
                Generated for <strong>{profile.name.split(' (')[0]}</strong> ·{' '}
                {dlData.course ? `${dlData.course.university} ${dlData.course.title}` : 'Select a target course'}
                {profile.isChinaPathway ? ' · China pathway active' : ''}
              </p>
            </div>
            <button className="btn btn-primary btn-sm" onClick={downloadCalendar}>
              <Download size={14} /> Export .ics calendar
            </button>
          </div>

          {dlData.isHistorical2027 ? (
            <div className="notice notice-amber">
              <span>
                <strong>2027 entry note:</strong> The 15 October 2026 UCAS deadline has passed. Dates below reflect the verified 2026/27 baseline for reference or post-submission tracking.
              </span>
            </div>
          ) : (
            <div className="notice notice-navy">
              <span>
                <strong>Cycle verification:</strong> Exact booking days for the {dlData.applicationYear} application cycle will be confirmed when UCAS and UAT-UK open. Always verify each linked source page before booking.
              </span>
            </div>
          )}

          <div className="stack-sm">
            {dlData.deadlines.map((dl) => (
              <div
                key={dl.id}
                style={{
                  padding: '12px 14px',
                  border: `1px solid ${dl.isChinaSpecific ? '#EED4A2' : 'var(--border)'}`,
                  borderRadius: 'var(--radius-sm)',
                  background: dl.isChinaSpecific ? 'var(--amber-soft)' : 'var(--bg-canvas)'
                }}
              >
                <div className="row-wrap" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{dl.phase}</div>
                  <div className="row-wrap">
                    <span
                      className={`badge ${
                        dl.category === 'Test registration'
                          ? 'badge-burgundy'
                          : dl.category === 'Mandatory'
                            ? 'badge-navy'
                            : dl.category === 'Access / Bursary'
                              ? 'badge-amber'
                              : 'badge-teal'
                      }`}
                    >
                      {dl.category}
                    </span>
                    <span className="badge badge-neutral">{dl.displayDate}</span>
                  </div>
                </div>
                <p style={{ fontSize: 13, color: 'var(--ink-muted)', marginBottom: 4 }}>{dl.detail}</p>
                <div className="row-wrap" style={{ justifyContent: 'space-between', fontSize: 12 }}>
                  <span style={{ color: 'var(--ink-soft)' }}>{dl.confidence}</span>
                  <a href={dl.sourceUrl} target="_blank" rel="noreferrer">
                    Official source <ExternalLink size={11} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {view === 'tests' && (
        <div className="grid-2">
          {ADMISSION_TESTS.map((t) => (
            <div className="panel stack-sm" key={t.id}>
              <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                <h2 className="panel-title">{t.name}</h2>
                <span className="badge badge-teal">{t.status}</span>
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--ink-soft)' }}>
                Provider: {t.provider} · Used by: {t.usedBy}
              </div>
              <p style={{ fontSize: 13.5 }}><strong>Applicable courses:</strong> {t.courses}</p>
              <p style={{ fontSize: 13.5 }}><strong>Format:</strong> {t.format}</p>
              <p style={{ fontSize: 13.5 }}><strong>Registration:</strong> {t.registrationWindow}</p>
              <p style={{ fontSize: 13.5 }}><strong>Sitting window:</strong> {t.sittingWindow}</p>
              <div className="notice notice-amber" style={{ fontSize: 12.5 }}>
                <span><strong>International / China note:</strong> {t.chinaNote}</span>
              </div>
              <a href={t.officialUrl} target="_blank" rel="noreferrer" style={{ fontSize: 13 }}>
                Official provider guidance <ExternalLink size={12} />
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
