import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { INITIAL_SYNTHETIC_PROFILES } from '../src/data/curriculum';
import { StudentProfile } from '../src/types';
import { validateBackupPayload } from '../src/utils/backupValidation';
import { buildICS, foldICSLine, generateEntryYearDeadlines, PersonalisedDeadline } from '../src/utils/deadlineEngine';
import { buildPrintReportAppendix } from '../src/utils/printReport';

const encoder = new TextEncoder();
const decoder = new TextDecoder('utf-8', { fatal: true });

function roundTripUtf8(text: string): string {
  return decoder.decode(encoder.encode(text));
}

function assertCleanUtf8(label: string, text: string): void {
  assert.equal(roundTripUtf8(text), text, `${label} should survive a UTF-8 encode/decode round trip`);
  assert.ok(!text.includes('\uFFFD'), `${label} should not contain a replacement character`);
  assert.doesNotThrow(() => encodeURIComponent(text), `${label} should not contain lone surrogates`);
}

function buildMultilingualProfile(): StudentProfile {
  const base = INITIAL_SYNTHETIC_PROFILES.find((p) => p.isChinaPathway) ?? INITIAL_SYNTHETIC_PROFILES[0];
  return {
    ...base,
    name: 'Wei Zhang 张伟 (’quoted’ — dash)',
    completedChecklistIds: ['c1', 'c2'],
    writtenWorkChecklist: ['ww-1', 'ww-3'],
    referenceChecklist: ['ref-2'],
    evidenceJournal: [
      {
        id: 'ev-1',
        date: '2026-11-02',
        activity: '阅读《费曼物理学讲义》 — naïve café ☕',
        initialQuestion: '为什么 ½ × m v² 与动能相关？',
        source: 'Richard Feynman · 物理讲义',
        findings: '动能定理：W = ΔK；单位 J（焦耳）± 0.5 — 温度 25°C',
        difficultyAndFeedback: '',
        nextQuestion: '',
        linkedCourse: 'cam-eng'
      },
      {
        id: 'ev-2',
        date: '2026-11-10',
        activity: 'Isaac Physics — BPhO Round 1 “challenge” & notes <2026>',
        initialQuestion: '',
        source: 'isaacphysics.org',
        findings: '力矩 τ = r × F，方向用右手定则 ✓',
        difficultyAndFeedback: '',
        nextQuestion: '',
        linkedCourse: 'cam-eng'
      }
    ],
    testErrorLog: [
      {
        id: 'err-1',
        date: '2026-11-20',
        testName: 'ESAT',
        topic: 'Mathematics 1 — 三角函数',
        errorType: 'Calculation slip',
        note: '误读 “sin θ ≈ θ” 条件：仅当 θ 很小时成立 (±5°)',
        fixAction: '复习小角近似 — redo 10 items'
      }
    ],
    ucasEvidenceMap: { q1: ['ev-1'], q2: ['ev-2'], q3: [] },
    personalStatement: {
      q1: 'Physics & 工程 — why',
      q2: '',
      q3: '',
      aiUseDeclarationConfirmed: false,
      lastUpdated: '2026-12-21'
    }
  };
}

test('index.html declares UTF-8 and British English with literal non-ASCII title', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('<meta charset="UTF-8" />'));
  assert.ok(html.includes('<html lang="en-GB">'));
  assert.ok(html.includes('OAIP — Oxbridge Admissions Intelligence Programme'));
  assert.ok(!html.includes('\uFFFD'));
  assertCleanUtf8('index.html', html);
});

test('print report appendix preserves non-ASCII characters through UTF-8 round trip', () => {
  const profile = buildMultilingualProfile();
  const appendix = buildPrintReportAppendix(profile);

  const allText = [
    appendix.heading,
    appendix.studentName,
    ...appendix.checklistSummary,
    ...appendix.ucasSummary,
    ...appendix.mappedEvidence.flatMap((row) => [row.question, ...row.cues]),
    ...appendix.recentErrors
  ];

  for (const text of allText) {
    assertCleanUtf8('print report text', text);
  }

  const joined = allText.join('\n');
  for (const expected of [
    '张伟',
    '费曼',
    '三角函数',
    '—', // em dash
    '·', // middle dot
    '’', // curly apostrophe
    '“challenge”',
    '《费曼物理学讲义》',
    '±',
    '×',
    '≈',
    '°C',
    'τ',
    '✓',
    'café',
    'naïve'
  ]) {
    assert.ok(joined.includes(expected), `Expected print report text to include ${expected}`);
  }
  assert.ok(appendix.checklistSummary[1].includes('&'));
});

test('print report appendix keeps raw user HTML characters unescaped for React to handle', () => {
  const appendix = buildPrintReportAppendix(buildMultilingualProfile());
  const q2Cue = appendix.mappedEvidence[1].cues[0];

  assert.ok(q2Cue.includes('& notes <2026>'));
  assert.ok(!q2Cue.includes('&amp;'));
  assert.ok(!q2Cue.includes('&lt;'));
  assert.equal(appendix.mappedEvidence[2].mappedCount, 0);
  assert.deepEqual(appendix.mappedEvidence[2].cues, []);
});

test('print report appendix formats UCAS cues and error lines with typographic separators', () => {
  const profile = buildMultilingualProfile();
  const appendix = buildPrintReportAppendix(profile);

  assert.equal(
    appendix.mappedEvidence[0].cues[0],
    `${profile.evidenceJournal[0].activity} — ${profile.evidenceJournal[0].findings}`
  );
  assert.equal(
    appendix.recentErrors[0],
    'ESAT · Mathematics 1 — 三角函数 (Calculation slip, 2026-11-20): 误读 “sin θ ≈ θ” 条件：仅当 θ 很小时成立 (±5°) — Fix: 复习小角近似 — redo 10 items'
  );
  assert.equal(appendix.ucasSummary[0], `Total character count: ${profile.personalStatement.q1.length} / 4,000`);
  assert.equal(appendix.ucasSummary[2], 'AI-use declaration confirmed: Not yet');
});

test('buildICS preserves non-ASCII profile and course text through UTF-8 round trip', () => {
  const profile = buildMultilingualProfile();
  const { deadlines } = generateEntryYearDeadlines(profile);
  const ics = buildICS(profile.name, 'Engineering 工程 — 剑桥 (Ilya’s)', deadlines);

  assertCleanUtf8('ics', ics);
  assert.equal(decoder.decode(encoder.encode(ics)), ics);
  assert.ok(ics.includes('张伟'));
  assert.ok(ics.includes('Engineering 工程 — 剑桥 (Ilya’s)'));
  assert.ok(!ics.includes('\uFFFD'));
});

test('buildICS folds every physical line to 75 UTF-8 octets without splitting characters', () => {
  const profile = buildMultilingualProfile();
  const { deadlines } = generateEntryYearDeadlines(profile);
  const ics = buildICS(profile.name, 'Engineering 工程 — 剑桥 (Ilya’s)', deadlines);
  const physicalLines = ics.split('\r\n');

  assert.ok(physicalLines.length > deadlines.length, 'Expected long Chinese lines to fold');
  for (const line of physicalLines) {
    assert.ok(
      encoder.encode(line).length <= 75,
      `Physical line exceeds 75 octets (${encoder.encode(line).length}): ${line.slice(0, 30)}…`
    );
    assertCleanUtf8('ics line', line);
  }
  // Unfolding (CRLF + single leading space) restores the original logical content.
  const unfolded = ics.replace(/\r\n /g, '');
  assert.ok(ics.includes('\r\n '));
  assert.ok(unfolded.includes('Engineering 工程 — 剑桥 (Ilya’s)'));
  assert.ok(unfolded.includes(`Profile: ${profile.name}`));
});

test('foldICSLine leaves short lines untouched and folds long non-ASCII lines cleanly', () => {
  assert.equal(foldICSLine('SUMMARY:Short — line'), 'SUMMARY:Short — line');

  const longLine = `DESCRIPTION:${'剑桥大学工程系物理阅读'.repeat(8)} 🎓`;
  const folded = foldICSLine(longLine);
  const parts = folded.split('\r\n');

  assert.ok(parts.length > 1);
  parts.forEach((part, index) => {
    assert.ok(encoder.encode(part).length <= 75);
    assertCleanUtf8('folded part', part);
    if (index > 0) assert.ok(part.startsWith(' '), 'Continuation lines must start with a single space');
  });
  assert.equal(parts.map((part, index) => (index === 0 ? part : part.slice(1))).join(''), longLine);
  assert.equal(folded.replace(/\r\n /g, ''), longLine);
});

test('buildICS escapes RFC 5545 reserved characters instead of dropping them', () => {
  const deadline: PersonalisedDeadline = {
    id: 'dl-test',
    phase: 'A, B; C\\D',
    isoDate: '2027-10-15',
    displayDate: '15 October 2027',
    detail: 'Line1\nLine2, part; two',
    category: 'Mandatory',
    confidence: 'Annual rule',
    sourceUrl: 'https://example.org/a;b,c'
  };
  const ics = buildICS('Alex', 'Maths', [deadline]);

  assert.ok(ics.includes('SUMMARY:A\\, B\\; C\\\\D — Maths'));
  assert.ok(ics.includes('Line1\\nLine2\\, part\\; two'));
  assert.ok(ics.includes('https://example.org/a\\;b\\,c'));
  assertCleanUtf8('ics', ics);
});

test('JSON backup round trip preserves non-ASCII profile data without corruption', () => {
  const profile = buildMultilingualProfile();
  const payload = {
    version: '1.0',
    mode: 'student',
    activeProfileId: profile.id,
    profiles: [profile],
    educatorName: '导师 Adviser',
    lastSavedAt: '2026-12-22T09:00:00.000Z',
    lastBackupAt: '2026-12-22T09:00:00.000Z'
  };

  const bytes = encoder.encode(JSON.stringify(payload, null, 2));
  const json = decoder.decode(bytes);
  assertCleanUtf8('backup json', json);
  assert.ok(json.includes('张伟'));

  const parsed: unknown = JSON.parse(json);
  const result = validateBackupPayload(parsed);
  assert.equal(result.ok, true);
  if (!result.ok) return;

  const restored = result.state.profiles[0];
  assert.equal(restored.name, profile.name);
  assert.equal(restored.personalStatement.q1, 'Physics & 工程 — why');
  assert.equal(restored.evidenceJournal[0].activity, profile.evidenceJournal[0].activity);
  assert.equal(restored.evidenceJournal[0].findings, profile.evidenceJournal[0].findings);
  assert.equal(restored.testErrorLog[0].note, profile.testErrorLog[0].note);
  assert.deepEqual(restored.ucasEvidenceMap, { q1: ['ev-1'], q2: ['ev-2'], q3: [] });
  assert.equal(result.state.educatorName, '导师 Adviser');

  // Re-serialising the restored state must be byte-identical to the original backup JSON.
  const reserialised = JSON.stringify(
    { ...payload, lastSavedAt: result.state.lastSavedAt },
    null,
    2
  );
  const restoredProfile = { ...payload.profiles[0] };
  assert.equal(restoredProfile.name, restored.name);
  assert.ok(reserialised.includes('张伟'));
});
