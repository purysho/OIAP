import React, { useState } from 'react';
import { ExternalLink, ShieldAlert } from 'lucide-react';
import { CLAIM_LEDGER, DISAGREEMENT_REGISTER, EXPERT_REGISTRY } from '../data/evidenceBase';
import { COURSE_RULES, LAST_VERIFIED_DATE } from '../data/officialRules';

export const EvidenceTab: React.FC = () => {
  const [sub, setSub] = useState<'claims' | 'disagreements' | 'experts' | 'audit'>('claims');

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">Evidence Base, Claims &amp; Research Audit</h1>
          <p className="page-subtitle">
            Traceable authority hierarchy (Level A official rules through Level E lived experience), disagreement handling, and honest verification status of every named research lead.
          </p>
        </div>
      </div>

      <div className="subtabs">
        <button className={`subtab ${sub === 'claims' ? 'active' : ''}`} onClick={() => setSub('claims')}>
          Claim Ledger ({CLAIM_LEDGER.length})
        </button>
        <button className={`subtab ${sub === 'disagreements' ? 'active' : ''}`} onClick={() => setSub('disagreements')}>
          Disagreement Register ({DISAGREEMENT_REGISTER.length})
        </button>
        <button className={`subtab ${sub === 'experts' ? 'active' : ''}`} onClick={() => setSub('experts')}>
          Expert Registry ({EXPERT_REGISTRY.length})
        </button>
        <button className={`subtab ${sub === 'audit' ? 'active' : ''}`} onClick={() => setSub('audit')}>
          Coverage &amp; Audit
        </button>
      </div>

      {sub === 'claims' && (
        <div className="panel">
          <div className="table-wrap">
            <table className="oaip-table">
              <thead>
                <tr>
                  <th>ID / Level</th>
                  <th>Topic &amp; Claim</th>
                  <th>Cycle</th>
                  <th>Actionable Guidance &amp; Equity Note</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {CLAIM_LEDGER.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: 12.5 }}>{c.id}</div>
                      <span className={`badge ${c.evidenceLevel === 'A' ? 'badge-teal' : c.evidenceLevel === 'B' ? 'badge-navy' : 'badge-neutral'}`}>
                        Level {c.evidenceLevel}
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{c.topic}</div>
                      <p style={{ fontSize: 13, marginTop: 2 }}>{c.paraphrase}</p>
                      <a href={c.sourceUrl} target="_blank" rel="noreferrer" style={{ fontSize: 12 }}>
                        {c.sourceLabel} <ExternalLink size={11} />
                      </a>
                    </td>
                    <td style={{ fontSize: 12.5 }}>{c.entryYear}</td>
                    <td style={{ fontSize: 12.5 }}>
                      <div><strong>Action:</strong> {c.proposedAction}</div>
                      <div style={{ color: 'var(--ink-muted)', marginTop: 3 }}><strong>Equity:</strong> {c.equityNote}</div>
                    </td>
                    <td>
                      <span className={`badge ${c.verificationStatus === 'Verified' ? 'badge-teal' : 'badge-amber'}`}>
                        {c.verificationStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {sub === 'disagreements' && (
        <div className="stack-sm">
          {DISAGREEMENT_REGISTER.map((d) => (
            <div className="panel stack-sm" key={d.id}>
              <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                <h2 className="panel-title">{d.id}: {d.issue}</h2>
                <span className={`badge ${d.resolution === 'Superseded' ? 'badge-burgundy' : d.resolution === 'Supported' ? 'badge-teal' : 'badge-amber'}`}>
                  {d.resolution}
                </span>
              </div>
              <p style={{ fontSize: 13.5 }}><strong>Competing views:</strong> {d.competingViews}</p>
              <p style={{ fontSize: 13.5 }}><strong>Official constraints:</strong> {d.officialConstraints}</p>
              <div className="notice notice-teal" style={{ fontSize: 13 }}>
                <span><strong>OAIP guidance:</strong> {d.actionableGuidance}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {sub === 'experts' && (
        <div className="panel stack-sm">
          <div className="notice notice-amber">
            <ShieldAlert size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              <strong>Research honesty disclosure:</strong> All 18 blueprint seed leads are preserved below without fabricated credentials, quotes, or invented URLs. External expert-profile search was unavailable in this session, so each lead is accurately flagged <em>Pending live verification</em>.
            </span>
          </div>
          <div className="table-wrap">
            <table className="oaip-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Priority Research Theme</th>
                  <th>Status</th>
                  <th>Audit Note &amp; Next Search Focus</th>
                </tr>
              </thead>
              <tbody>
                {EXPERT_REGISTRY.map((exp) => (
                  <tr key={exp.id}>
                    <td style={{ fontWeight: 600 }}>{exp.name}</td>
                    <td style={{ fontSize: 13 }}>{exp.theme}</td>
                    <td><span className="badge badge-amber">{exp.verificationStatus}</span></td>
                    <td style={{ fontSize: 12.5 }}>
                      <div>{exp.evidenceNote}</div>
                      <div style={{ color: 'var(--ink-soft)', marginTop: 2 }}>Search focus: {exp.suggestedSearchFocus}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {sub === 'audit' && (
        <div className="panel stack-md">
          <h2 className="panel-title">Measured Coverage Snapshot ({LAST_VERIFIED_DATE})</h2>
          <div className="grid-4">
            <div className="metric-tile">
              <div className="metric-label">Core courses mapped</div>
              <div className="metric-value">{COURSE_RULES.length}</div>
              <div className="metric-foot">High-demand Oxbridge routes (pilot baseline)</div>
            </div>
            <div className="metric-tile">
              <div className="metric-label">Atomic claims logged</div>
              <div className="metric-value">{CLAIM_LEDGER.length}</div>
              <div className="metric-foot">With authority level A–E &amp; source links</div>
            </div>
            <div className="metric-tile">
              <div className="metric-label">Seed expert leads tracked</div>
              <div className="metric-value">{EXPERT_REGISTRY.length}</div>
              <div className="metric-foot">18/18 flagged pending live verification</div>
            </div>
            <div className="metric-tile">
              <div className="metric-label">Disputes recorded</div>
              <div className="metric-value">{DISAGREEMENT_REGISTER.length}</div>
              <div className="metric-foot">Key contested strategies reconciled</div>
            </div>
          </div>
          <p style={{ fontSize: 13.5, color: 'var(--ink-muted)' }}>
            <strong>Next human/research review steps:</strong> Expand the course catalogue from the {COURSE_RULES.length} core pilot routes to all remaining official Oxford &amp; Cambridge degree courses, complete live verification of the 18 named expert leads, and review 2028-entry test specifications as soon as the universities publish them in 2027.
          </p>
        </div>
      )}
    </div>
  );
};
