import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Compass,
  Database,
  Download,
  FileText,
  Globe,
  GraduationCap,
  HelpCircle,
  Languages,
  LayoutDashboard,
  Menu,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
  Upload,
  User,
  Users,
  X
} from 'lucide-react';
import { AppMode, OAIPState, StudentProfile } from './types';
import { INITIAL_SYNTHETIC_PROFILES } from './data/curriculum';
import { LAST_VERIFIED_DATE } from './data/officialRules';
import { validateBackupPayload } from './utils/backupValidation';
import { isExplorationBlockedTab, resolveProfileAgeBand } from './utils/ageBand';
import { OverviewTab } from './components/OverviewTab';
import { ProfileTab } from './components/ProfileTab';
import { CoursesTab } from './components/CoursesTab';
import { RoadmapTab } from './components/RoadmapTab';
import { ApplicationTab } from './components/ApplicationTab';
import { PlaybooksTab } from './components/PlaybooksTab';
import { EnrichmentGlobalTab } from './components/EnrichmentGlobalTab';
import { EvidenceTab } from './components/EvidenceTab';
import { WorkshopsTab } from './components/WorkshopsTab';
import { PrepCentreTab } from './components/PrepCentreTab';
import { HelpModal } from './components/HelpModal';

const STORAGE_KEY = 'oaip_workspace_v1';

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice?: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

function createDefaultState(): OAIPState {
  return {
    version: '1.0',
    mode: 'student',
    activeProfileId: INITIAL_SYNTHETIC_PROFILES[0].id,
    profiles: INITIAL_SYNTHETIC_PROFILES,
    educatorName: 'Adviser / Coach',
    lastSavedAt: new Date().toISOString()
  };
}

function loadState(): OAIPState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed: unknown = JSON.parse(raw);
    const result = validateBackupPayload(parsed);
    if (!result.ok) {
      return createDefaultState();
    }
    return result.state;
  } catch {
    return createDefaultState();
  }
}

export default function App() {
  const [state, setState] = useState<OAIPState>(() => loadState());
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [backupError, setBackupError] = useState<string | null>(null);
  const [pendingBackup, setPendingBackup] = useState<{ state: OAIPState; summary: string; fileName: string } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const isDesktop = typeof __DESKTOP__ !== 'undefined' && __DESKTOP__;
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const backupCardRef = useRef<HTMLDivElement | null>(null);
  const backupOpenerRef = useRef<HTMLElement | null>(null);

  const lang = state.language === 'zh' ? 'zh' : 'en';
  const isZh = lang === 'zh';

  useEffect(() => {
    if (!backupOpen) return;
    backupOpenerRef.current = document.activeElement as HTMLElement | null;
    const focusable = backupCardRef.current?.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    focusable?.[0]?.focus();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeBackupModal();
        return;
      }
      if (e.key === 'Tab' && focusable && focusable.length > 0) {
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
      backupOpenerRef.current?.focus();
    };
  }, [backupOpen]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage full or unavailable
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3200);
  };

  // One-click PWA install: the browser fires beforeinstallprompt when the app
  // is installable (Chrome/Edge). The desktop build never registers a service
  // worker and is already installed, so the button stays hidden there.
  useEffect(() => {
    if (typeof window === 'undefined' || isDesktop) return;
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const onInstalled = () => setInstallPrompt(null);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, [isDesktop]);

  const installApp = () => {
    if (!installPrompt) return;
    void installPrompt.prompt().then(() => setInstallPrompt(null)).catch(() => setInstallPrompt(null));
  };

  const activeProfile =
    state.profiles.find((p) => p.id === state.activeProfileId) ?? state.profiles[0];

  // Age band is derived automatically from the active profile: under 14 (or
  // Years 7–9 when age is blank) gets Exploration mode with application-only
  // tools collapsed; 14+ keeps the full workspace. Educators always see everything.
  const ageBand = resolveProfileAgeBand(activeProfile);
  const explorationMode = state.mode === 'student' && ageBand === 'exploration';
  const visibleTab = explorationMode && isExplorationBlockedTab(activeTab) ? 'overview' : activeTab;

  useEffect(() => {
    if (explorationMode && isExplorationBlockedTab(activeTab)) {
      setActiveTab('overview');
    }
  }, [explorationMode, activeTab]);

  const updateActiveProfile = (updated: StudentProfile) => {
    setState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) => (p.id === updated.id ? updated : p)),
      lastSavedAt: new Date().toISOString()
    }));
  };

  const createNewProfile = () => {
    const id = `stu-${Date.now()}`;
    const blank: StudentProfile = {
      id,
      isSyntheticSample: false,
      name: 'New Student',
      age: '',
      schoolStage: '',
      entryYear: '2028',
      location: '',
      isChinaPathway: false,
      schoolType: 'UK State School',
      qualificationSystem: 'A Levels',
      subjects: [],
      englishProficiency: '',
      targetUniversity: 'Oxford',
      chosenCourseId: 'ox-maths',
      alternativeCourseIds: [],
      proficiencyLevel: 'Exploring',
      timelineWindow: '12 months',
      weeklyHoursAvailable: 5,
      budgetLevel: 'Free / Zero-cost only',
      contextualNotes: '',
      accessibilityNotes: '',
      wellbeingCheck: 'Not yet checked',
      educatorOverrideNotes: '',
      completedChecklistIds: [],
      evidenceJournal: [],
      testErrorLog: [],
      interviewObservations: [],
      personalStatement: {
        q1: '',
        q2: '',
        q3: '',
        aiUseDeclarationConfirmed: false,
        lastUpdated: new Date().toISOString().slice(0, 10)
      },
      updatedAt: new Date().toISOString().slice(0, 10)
    };
    setState((prev) => ({
      ...prev,
      profiles: [blank, ...prev.profiles],
      activeProfileId: id,
      lastSavedAt: new Date().toISOString()
    }));
    setActiveTab('profile');
    showToast('Created new local student profile.');
  };

  const deleteProfile = (id: string) => {
    setState((prev) => {
      const remaining = prev.profiles.filter((p) => p.id !== id);
      if (remaining.length === 0) return prev;
      return {
        ...prev,
        profiles: remaining,
        activeProfileId: remaining[0].id,
        lastSavedAt: new Date().toISOString()
      };
    });
    showToast('Removed student profile from local storage.');
  };

  const setMode = (mode: AppMode) => {
    setState((prev) => ({ ...prev, mode }));
    setActiveTab('overview');
  };

  const exportBackup = () => {
    const nowIso = new Date().toISOString();
    const nextState: OAIPState = { ...state, lastBackupAt: nowIso };
    setState(nextState);
    const blob = new Blob([JSON.stringify(nextState, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `oaip-backup-${nowIso.slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported JSON backup to your device.');
  };

  const daysSinceBackup = (() => {
    if (!state.lastBackupAt) return null;
    const ms = Date.now() - Date.parse(state.lastBackupAt);
    if (!Number.isFinite(ms) || ms < 0) return null;
    return Math.floor(ms / (1000 * 60 * 60 * 24));
  })();
  const backupOverdue = daysSinceBackup === null || daysSinceBackup >= 14;

  const importBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBackupError(null);
    setPendingBackup(null);
    const reader = new FileReader();
    reader.onerror = () => {
      setBackupError('Could not read that file. Please try again with a valid OAIP .json backup.');
    };
    reader.onload = () => {
      try {
        const parsed: unknown = JSON.parse(String(reader.result));
        const result = validateBackupPayload(parsed);
        if (!result.ok) {
          setBackupError(result.error);
          return;
        }
        setPendingBackup({ state: result.state, summary: result.summary, fileName: file.name });
      } catch {
        setBackupError('Invalid JSON file. No existing data was changed.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const confirmRestoreBackup = () => {
    if (!pendingBackup) return;
    setState(pendingBackup.state);
    const count = pendingBackup.state.profiles.length;
    setPendingBackup(null);
    setBackupError(null);
    setBackupOpen(false);
    showToast(`Restored ${count} profile(s) from backup.`);
  };

  const closeBackupModal = () => {
    setBackupOpen(false);
    setBackupError(null);
    setPendingBackup(null);
  };

  const resetToSamples = () => {
    if (!window.confirm('Reset local workspace back to the 5 synthetic sample profiles? Export a backup first if you have your own data.')) {
      return;
    }
    setState(createDefaultState());
    setBackupOpen(false);
    setActiveTab('overview');
    showToast('Workspace reset to synthetic sample profiles.');
  };

  const studentNav = isZh
    ? [
        { id: 'overview', label: '我的总览', icon: LayoutDashboard },
        { id: 'profile', label: '档案与目标', icon: User },
        { id: 'courses', label: '课程与资格', icon: Compass },
        { id: 'prep', label: '备考与探索中心', icon: GraduationCap },
        { id: 'roadmap', label: '路线图与日志', icon: BookOpen },
        { id: 'application', label: 'UCAS 与笔试', icon: FileText },
        { id: 'playbooks', label: '面试与题库', icon: MessageSquare },
        { id: 'enrichment', label: '拓展与双语词汇', icon: Globe }
      ]
    : [
        { id: 'overview', label: 'My Overview', icon: LayoutDashboard },
        { id: 'profile', label: 'Profile & Goals', icon: User },
        { id: 'courses', label: 'Courses & Eligibility', icon: Compass },
        { id: 'prep', label: 'Prep Centre', icon: GraduationCap },
        { id: 'roadmap', label: 'Roadmap & Journal', icon: BookOpen },
        { id: 'application', label: 'UCAS & Test Prep', icon: FileText },
        { id: 'playbooks', label: 'Interviews & Playbooks', icon: MessageSquare },
        { id: 'enrichment', label: 'Enrichment & Global', icon: Globe }
      ];

  const educatorNav = isZh
    ? [
        { id: 'overview', label: '学生队列看板', icon: Users },
        { id: 'profile', label: '档案与顾问备注', icon: User },
        { id: 'courses', label: '官方规则与考试', icon: Compass },
        { id: 'evidence', label: '论据与专家库', icon: Database },
        { id: 'workshops', label: '工作坊与工作纸', icon: Briefcase },
        { id: 'playbooks', label: '题库与评分量表', icon: MessageSquare },
        { id: 'enrichment', label: '拓展与中国路径', icon: Globe }
      ]
    : [
        { id: 'overview', label: 'Cohort Dashboard', icon: Users },
        { id: 'profile', label: 'Student Intake & Notes', icon: User },
        { id: 'courses', label: 'Official Rules & Tests', icon: Compass },
        { id: 'evidence', label: 'Claims & Experts', icon: Database },
        { id: 'workshops', label: 'Workshops & Policies', icon: Briefcase },
        { id: 'playbooks', label: 'Playbooks & Rubrics', icon: MessageSquare },
        { id: 'enrichment', label: 'Enrichment & China', icon: Globe }
      ];

  const studentNavItems = explorationMode
    ? studentNav.filter((item) => !isExplorationBlockedTab(item.id))
    : studentNav;
  const navItems = state.mode === 'student' ? studentNavItems : educatorNav;

  const handleNav = (id: string) => {
    setActiveTab(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="oaip-shell">
      <a className="skip-link" href="#main-content">
        {isZh ? '跳至主要内容' : 'Skip to main content'}
      </a>
      <header className="oaip-topbar">
        <div className="topbar-left">
          <button
            className="mobile-menu-btn"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div className="brand-mark">
            <div className="brand-crest">OA</div>
            <div>
              <div className="brand-title">OAIP</div>
              <div className="brand-sub">Oxbridge Admissions Intelligence · 2027/28</div>
            </div>
          </div>
        </div>

        <div className="topbar-center">
          <div className="mode-switch" role="tablist" aria-label={isZh ? '工作区模式' : 'Workspace mode'}>
            <button
              role="tab"
              aria-selected={state.mode === 'student'}
              className={`mode-btn ${state.mode === 'student' ? 'active' : ''}`}
              onClick={() => setMode('student')}
            >
              <GraduationCap size={15} /> {isZh ? '学生' : 'Student'}
            </button>
            <button
              role="tab"
              aria-selected={state.mode === 'educator'}
              className={`mode-btn ${state.mode === 'educator' ? 'active' : ''}`}
              onClick={() => setMode('educator')}
            >
              <Users size={15} /> {isZh ? '教师 / 顾问' : 'Educator / Coach'}
            </button>
          </div>
        </div>

        <div className="topbar-right">
          <select
            aria-label="Select active student profile"
            className="profile-select"
            value={activeProfile.id}
            onChange={(e) =>
              setState((prev) => ({ ...prev, activeProfileId: e.target.value }))
            }
          >
            {state.profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <button
            className="local-btn"
            onClick={() => setState((prev) => ({ ...prev, language: isZh ? 'en' : 'zh' }))}
            aria-label={isZh ? 'Switch navigation to English' : '切换导航为简体中文'}
            title={isZh ? 'Switch navigation labels to English' : 'Switch navigation labels to Simplified Chinese'}
          >
            <Languages size={15} style={{ color: 'var(--navy)' }} />
            <span>{isZh ? 'EN' : '中文'}</span>
          </button>
          {installPrompt && (
            <button
              className="local-btn"
              onClick={installApp}
              aria-label={isZh ? '安装 OAIP 应用' : 'Install OAIP app'}
              title={isZh ? '一键安装 OAIP 到本设备' : 'One-click install OAIP to this device'}
            >
              <Download size={15} style={{ color: 'var(--teal)' }} />
              <span>{isZh ? '安装应用' : 'Install app'}</span>
            </button>
          )}
          <button
            className="local-btn"
            onClick={() => setHelpOpen(true)}
            aria-label={isZh ? '帮助与关于 OAIP' : 'Help and About OAIP'}
            title={isZh ? '快速指南、证据等级与评分量表' : 'Quick start, evidence grades & rubric'}
          >
            <HelpCircle size={15} style={{ color: 'var(--navy)' }} />
            <span>{isZh ? '帮助' : 'Help'}</span>
          </button>
          <button
            className="local-btn"
            onClick={() => setBackupOpen(true)}
            aria-label={backupOverdue ? 'Saved locally — backup reminder' : 'Saved locally — backup up to date'}
            title={
              state.lastBackupAt
                ? `Last backup exported ${state.lastBackupAt.slice(0, 10)}`
                : 'No backup exported yet'
            }
          >
            <ShieldCheck size={15} style={{ color: backupOverdue ? 'var(--amber)' : 'var(--teal)' }} />
            <span>{backupOverdue ? (isZh ? '建议备份' : 'Backup due') : (isZh ? '本地已存' : 'Saved locally')}</span>
          </button>
        </div>
      </header>

      <div className="oaip-body">
        <div
          className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
          onClick={() => setMobileOpen(false)}
        />
        <aside className={`oaip-sidebar ${mobileOpen ? 'open' : ''}`}>
          <div>
            <div className="sidebar-section-label">
              {state.mode === 'student' ? 'Student workspace' : 'Educator & coach console'}
            </div>
            <nav className="nav-list">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                    onClick={() => handleNav(item.id)}
                  >
                    <Icon size={17} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="sidebar-footer">
            <div style={{ fontWeight: 600, color: 'var(--ink)', marginBottom: 4 }}>
              Private &amp; local-first
            </div>
            <div>
              Profiles, drafts, and notes stay in this browser’s local storage. Use <strong>Saved locally</strong> to export a JSON backup.
            </div>
            <div style={{ marginTop: 8, fontSize: 11, color: 'var(--ink-soft)' }}>
              Rules baseline: {LAST_VERIFIED_DATE}
            </div>
          </div>
        </aside>

        <main id="main-content" className="oaip-main">
          {toast && (
            <div className="notice notice-teal no-print" role="status" aria-live="polite" style={{ marginBottom: 16 }}>
              <ShieldCheck size={16} />
              <span>{toast}</span>
            </div>
          )}

          {visibleTab === 'overview' && (
            <OverviewTab
              mode={state.mode}
              profile={activeProfile}
              profiles={state.profiles}
              onSelectProfile={(id) => setState((prev) => ({ ...prev, activeProfileId: id }))}
              onUpdateProfile={updateActiveProfile}
              onCreateProfile={createNewProfile}
              onNavigate={handleNav}
            />
          )}

          {visibleTab === 'profile' && (
            <ProfileTab
              mode={state.mode}
              profile={activeProfile}
              onUpdate={updateActiveProfile}
              onCreateProfile={createNewProfile}
              onDeleteProfile={deleteProfile}
              canDelete={state.profiles.length > 1}
            />
          )}

          {visibleTab === 'courses' && (
            <CoursesTab
              profile={activeProfile}
              onSelectCourse={(courseId) => {
                updateActiveProfile({ ...activeProfile, chosenCourseId: courseId });
                showToast('Target course updated and eligibility recalculated.');
              }}
            />
          )}

          {visibleTab === 'prep' && (
            <PrepCentreTab
              profile={activeProfile}
              onUpdate={updateActiveProfile}
              onNavigate={handleNav}
            />
          )}

          {visibleTab === 'roadmap' && (
            <RoadmapTab profile={activeProfile} onUpdate={updateActiveProfile} />
          )}

          {visibleTab === 'application' && (
            <ApplicationTab profile={activeProfile} onUpdate={updateActiveProfile} />
          )}

          {visibleTab === 'playbooks' && (
            <PlaybooksTab profile={activeProfile} onUpdate={updateActiveProfile} />
          )}

          {visibleTab === 'enrichment' && <EnrichmentGlobalTab />}

          {visibleTab === 'evidence' && <EvidenceTab />}

          {visibleTab === 'workshops' && <WorkshopsTab />}
        </main>
      </div>

      {backupOpen && (
        <div className="modal-backdrop" onClick={closeBackupModal}>
          <div
            ref={backupCardRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="oaip-backup-title"
            className="modal-card stack-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
              <h2 id="oaip-backup-title" className="panel-title">Local storage &amp; backup</h2>
              <button className="btn btn-sm" onClick={closeBackupModal} aria-label="Close backup dialog">
                <X size={15} />
              </button>
            </div>
            <p style={{ fontSize: 13.5, color: 'var(--ink-muted)' }}>
              All {state.profiles.length} student profile(s), evidence journals, test error logs, interview observations, and UCAS drafts are automatically saved locally inside this browser. Export a JSON backup regularly so your work is never lost if you clear browser data or change computers.
            </p>
            <div className="notice notice-navy" style={{ fontSize: 13 }}>
              <ShieldCheck size={16} style={{ flexShrink: 0 }} />
              <span>Zero cloud upload: no profile data is transmitted to external servers by OAIP.</span>
            </div>

            <div className={`notice ${backupOverdue ? 'notice-amber' : 'notice-teal'}`} style={{ fontSize: 13 }}>
              <span>
                <strong>Last backup:</strong>{' '}
                {state.lastBackupAt
                  ? `${state.lastBackupAt.slice(0, 10)}${daysSinceBackup !== null ? ` (${daysSinceBackup === 0 ? 'today' : `${daysSinceBackup} day(s) ago`})` : ''}`
                  : 'Never exported yet.'}{' '}
                {backupOverdue
                  ? 'Export a fresh .json copy so clearing browser storage cannot erase your work.'
                  : 'Your backup is up to date.'}
              </span>
            </div>

            {backupError && (
              <div className="notice notice-burgundy" style={{ fontSize: 13 }} role="alert">
                <span><strong>Backup rejected:</strong> {backupError}</span>
              </div>
            )}

            {pendingBackup && (
              <div className="notice notice-amber stack-sm" style={{ fontSize: 13 }}>
                <div>
                  <strong>Ready to restore {pendingBackup.fileName}:</strong> {pendingBackup.summary}
                </div>
                <div style={{ color: 'var(--ink-muted)' }}>
                  Restoring will replace the {state.profiles.length} profile(s) currently saved in this browser.
                </div>
                <div className="row-wrap">
                  <button className="btn btn-primary btn-sm" onClick={confirmRestoreBackup}>
                    Confirm restore
                  </button>
                  <button className="btn btn-sm" onClick={() => setPendingBackup(null)}>
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="stack-sm">
              <button className="btn btn-primary" onClick={exportBackup}>
                <Download size={16} /> Export full backup (.json)
              </button>
              <button className="btn" onClick={() => fileInputRef.current?.click()}>
                <Upload size={16} /> Restore from backup (.json)
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                style={{ display: 'none' }}
                onChange={importBackup}
              />
              <button className="btn btn-danger" onClick={resetToSamples}>
                <RotateCcw size={15} /> Reset to synthetic sample profiles
              </button>
            </div>
          </div>
        </div>
      )}

      <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} language={lang} />
    </div>
  );
}
