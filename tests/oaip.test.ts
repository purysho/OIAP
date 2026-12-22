import assert from 'node:assert/strict';
import test from 'node:test';
import { INITIAL_SYNTHETIC_PROFILES } from '../src/data/curriculum';
import { validateBackupPayload } from '../src/utils/backupValidation';
import { buildICS, generateEntryYearDeadlines } from '../src/utils/deadlineEngine';
import { evaluateProfile } from '../src/utils/engine';

test('generateEntryYearDeadlines includes China/HK/Macau sitting for China pathway', () => {
  const chinaProfile = INITIAL_SYNTHETIC_PROFILES.find((p) => p.isChinaPathway);
  assert.ok(chinaProfile, 'Expected a China pathway sample profile');

  const data = generateEntryYearDeadlines({ ...chinaProfile, entryYear: '2028' });
  assert.equal(data.isHistorical2027, false);
  assert.equal(data.applicationYear, 2027);
  assert.ok(
    data.deadlines.some((d) => d.isChinaSpecific),
    'Expected at least one China-specific deadline item'
  );
});

test('generateEntryYearDeadlines marks 2027 entry as historical reference', () => {
  const profile = INITIAL_SYNTHETIC_PROFILES[0];
  const data = generateEntryYearDeadlines({ ...profile, entryYear: '2027' });
  assert.equal(data.isHistorical2027, true);
  assert.equal(data.applicationYear, 2026);
});

test('buildICS generates valid iCalendar structure', () => {
  const profile = INITIAL_SYNTHETIC_PROFILES[0];
  const data = generateEntryYearDeadlines(profile);
  const ics = buildICS(profile.name, 'Cambridge Engineering', data.deadlines.slice(0, 2));
  assert.ok(ics.startsWith('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('BEGIN:VEVENT'));
  assert.ok(ics.includes('END:VEVENT'));
  assert.ok(ics.trimEnd().endsWith('END:VCALENDAR'));
});

test('evaluateProfile flags Gaokao-only Oxford pathway for urgent action', () => {
  const gaokao = INITIAL_SYNTHETIC_PROFILES.find(
    (p) => p.qualificationSystem === 'China Gaokao (National Curriculum)'
  );
  assert.ok(gaokao, 'Expected a Gaokao-only sample profile');

  const res = evaluateProfile({ ...gaokao, targetUniversity: 'Oxford', chosenCourseId: 'ox-maths' });
  assert.equal(res.status, 'At risk — action needed');
  assert.ok(res.decisionTrace.some((t) => t.priority === 'Urgent verification'));
});

test('evaluateProfile confirms baseline for matching A-Level Cambridge Engineering profile', () => {
  const mei = INITIAL_SYNTHETIC_PROFILES.find((p) => p.chosenCourseId === 'cam-eng');
  assert.ok(mei, 'Expected Cambridge Engineering sample profile');

  const res = evaluateProfile(mei);
  assert.equal(res.status, 'Confirmed baseline');
});

test('validateBackupPayload accepts valid backup and preserves lastBackupAt', () => {
  const now = '2026-12-22T10:00:00.000Z';
  const payload = {
    version: '1.0',
    mode: 'student',
    activeProfileId: INITIAL_SYNTHETIC_PROFILES[0].id,
    profiles: [INITIAL_SYNTHETIC_PROFILES[0]],
    educatorName: 'Coach Test',
    lastSavedAt: now,
    lastBackupAt: now
  };

  const result = validateBackupPayload(payload);
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.profileCount, 1);
  assert.equal(result.state.lastBackupAt, now);
  assert.deepEqual(result.state.profiles[0].ucasEvidenceMap, { q1: [], q2: [], q3: [] });
  assert.deepEqual(result.state.profiles[0].writtenWorkChecklist, []);
  assert.deepEqual(result.state.profiles[0].referenceChecklist, []);
});

test('validateBackupPayload rejects corrupted or incomplete backups', () => {
  assert.equal(validateBackupPayload(null).ok, false);
  assert.equal(validateBackupPayload({ profiles: [] }).ok, false);
  assert.equal(validateBackupPayload({ profiles: [{ id: '', name: 'No ID' }] }).ok, false);
  assert.equal(validateBackupPayload({ profiles: [{ id: 'p-1' }] }).ok, false);
});
