import React, { useEffect, useRef } from 'react';
import { BookOpen, HelpCircle, ShieldCheck, X } from 'lucide-react';
import { LAST_VERIFIED_DATE } from '../data/officialRules';

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
  language: 'en' | 'zh';
}

export const HelpModal: React.FC<HelpModalProps> = ({ open, onClose, language }) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const focusable = cardRef.current?.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    focusable?.[0]?.focus();

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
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
      previousFocusRef.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  const isZh = language === 'zh';

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="oaip-help-title"
        className="modal-card stack-md"
        style={{ maxWidth: 680 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
          <div className="row-wrap" style={{ gap: 8 }}>
            <HelpCircle size={18} style={{ color: 'var(--navy)' }} />
            <h2 id="oaip-help-title" className="panel-title">
              {isZh ? '关于 OAIP 与快速上手指南' : 'About OAIP & Quick-Start Guide'}
            </h2>
          </div>
          <button className="btn btn-sm" onClick={onClose} aria-label={isZh ? '关闭帮助窗口' : 'Close help dialog'}>
            <X size={15} />
          </button>
        </div>

        <div className="notice notice-navy" style={{ fontSize: 13 }}>
          <ShieldCheck size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>
            {isZh
              ? '本地优先与学术诚信：所有学生档案、笔记和草稿仅保存在此浏览器中，不上传云端。OAIP 从不代写个人陈述，也不预测录取概率。'
              : 'Local-first & honest by design: all profiles, notes, and drafts stay inside this browser with zero cloud upload. OAIP never ghostwrites statements or predicts offer chances.'}
          </span>
        </div>

        <div className="stack-sm">
          <h3 style={{ fontSize: 15 }}>
            {isZh ? '10 分钟快速开始' : 'Start in 10 minutes'}
          </h3>
          <ol style={{ margin: 0, paddingLeft: 20, fontSize: 13.5, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <li>
              <strong>{isZh ? '选择或创建档案：' : 'Choose or create a profile:'}</strong>{' '}
              {isZh
                ? '在顶部下拉框切换示例档案，或新建学生档案并填写目标课程、选课体系与时间安排。'
                : 'Use the top dropdown to explore a sample case or create your own profile with course, qualifications, and timeline.'}
            </li>
            <li>
              <strong>{isZh ? '核对官方资格与截止日期：' : 'Check official eligibility & deadlines:'}</strong>{' '}
              {isZh
                ? '打开「课程与资格」查看必备科目、考试窗口（含中国大陆/香港/澳门 ESAT 场次）并导出 .ics 日历。'
                : 'Open Courses & Eligibility to verify required subjects, sitting windows (including China/HK/Macau ESAT), and export an .ics calendar.'}
            </li>
            <li>
              <strong>{isZh ? '记录证据、练习与反思：' : 'Log evidence, drills & interviews:'}</strong>{' '}
              {isZh
                ? '在「路线图与日志」记录真实阅读与探究，关联至 UCAS 三问草稿，并用定时题库与错题本持续复盘。'
                : 'Record genuine reading/projects in your Evidence Journal, map them to the 3-question UCAS planner, and track timed drills and interview practice.'}
            </li>
            <li>
              <strong>{isZh ? '年龄分段自动生效：' : 'Age band is automatic:'}</strong>{' '}
              {isZh
                ? '档案年龄未满 14 岁（未填年龄时按 7–9 年级学段判断）时，学生模式默认进入「探索模式」，从「入学前 4–6 年」阶段开始，并收起 UCAS 草稿、计时练习与面试工具；年满 14 岁自动恢复完整工作区。教师 / 顾问控制台始终显示全部内容。'
                : 'Under 14 (or Years 7–9 when age is blank) in Student mode starts in Exploration mode on the 4–6 years before entry stage, with UCAS drafting, timed drills and interview playbooks tucked away; 14+ restores the full workspace. The Educator & Coach Console always shows everything.'}
            </li>
          </ol>
        </div>

        <div className="stack-sm">
          <h3 style={{ fontSize: 15 }}>
            {isZh ? '证据等级 (A–E)' : 'Evidence grades (A–E)'}
          </h3>
          <div className="grid-2" style={{ gap: 8, fontSize: 12.5 }}>
            <div style={{ padding: 8, border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
              <strong>A — Official primary rule</strong>
              <div style={{ color: 'var(--ink-muted)' }}>Oxford, Cambridge, UCAS, or test-provider official pages.</div>
            </div>
            <div style={{ padding: 8, border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
              <strong>B — Peer-reviewed / institutional</strong>
              <div style={{ color: 'var(--ink-muted)' }}>Published admissions research or formal policy guidance.</div>
            </div>
            <div style={{ padding: 8, border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
              <strong>C — Structured practitioner synthesis</strong>
              <div style={{ color: 'var(--ink-muted)' }}>Consistent adviser/educator observation, clearly labelled.</div>
            </div>
            <div style={{ padding: 8, border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
              <strong>D / E — Unverified / pending lead</strong>
              <div style={{ color: 'var(--ink-muted)' }}>Working notes or expert leads awaiting live primary verification.</div>
            </div>
          </div>
        </div>

        <div className="stack-sm">
          <h3 style={{ fontSize: 15 }}>
            <BookOpen size={14} style={{ verticalAlign: -2, marginRight: 6 }} />
            {isZh ? '内部 0–4 模拟面试发展量表' : 'Internal 0–4 developmental interview rubric'}
          </h3>
          <p style={{ fontSize: 13, color: 'var(--ink-muted)', margin: 0 }}>
            <strong>0</strong> Not yet demonstrated · <strong>1</strong> Emerging with substantial support ·{' '}
            <strong>2</strong> Developing with intermittent support · <strong>3</strong> Consistent independent demonstration ·{' '}
            <strong>4</strong> Flexible transfer to novel situations. Never summed into an offer probability.
          </p>
        </div>

        <div className="stack-sm">
          <h3 style={{ fontSize: 15 }}>
            {isZh ? '未来技能（外部背景参考）' : 'Future Skills (external context)'}
          </h3>
          <p style={{ fontSize: 13, color: 'var(--ink-muted)', margin: 0 }}>
            {isZh
              ? '准备中心中的「未来技能与学习习惯」板块引用世界经济论坛《2027 年未来就业报告》（2026 年 12 月，2026 年 5–9 月对 1,500 余家 500 人以上雇主开展的调研）。它仅作为外部劳动力市场背景，不是牛津或剑桥的招生要求，也不预测录取概率或职业结果。'
              : 'The Future Skills & Learning Habits lane in Prep Centre draws on the World Economic Forum Future of Jobs Report 2027 (December 2026; May–September 2026 survey of 1,500+ employers with 500+ employees). It is external labour-market context only — never an Oxford or Cambridge admissions requirement, forecast, or employability score.'}
          </p>
        </div>

        <div className="row-wrap" style={{ justifyContent: 'space-between', fontSize: 12, color: 'var(--ink-soft)' }}>
          <span>Rules baseline: {LAST_VERIFIED_DATE} · 18 expert leads pending live web verification</span>
          <button className="btn btn-primary btn-sm" onClick={onClose}>
            {isZh ? '开始使用' : 'Got it'}
          </button>
        </div>
      </div>
    </div>
  );
};
