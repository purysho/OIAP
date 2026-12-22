import React, { useState } from 'react';
import { ExternalLink, Globe, Info, Search } from 'lucide-react';
import { BILINGUAL_GLOSSARY, ENRICHMENT_CATALOGUE } from '../data/curriculum';
import {
  CAMBRIDGE_INTL_URL,
  GLOBAL_QUALIFICATIONS,
  OXFORD_INTL_URL,
  QUALIFICATION_REGIONS,
  QualificationRegion
} from '../data/qualifications';

export const EnrichmentGlobalTab: React.FC = () => {
  const [view, setView] = useState<'enrichment' | 'qualifications' | 'china'>('enrichment');
  const [query, setQuery] = useState('');
  const [chinaOnly, setChinaOnly] = useState(false);
  const [qualQuery, setQualQuery] = useState('');
  const [qualRegion, setQualRegion] = useState<'All' | QualificationRegion>('All');

  const items = ENRICHMENT_CATALOGUE.filter((item) => {
    const q = query.toLowerCase();
    const matchQ =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.subjects.some((s) => s.toLowerCase().includes(q));
    const matchChina = !chinaOnly || item.chinaAccessible !== 'Check local access';
    return matchQ && matchChina;
  });

  const filteredQuals = GLOBAL_QUALIFICATIONS.filter((item) => {
    const q = qualQuery.toLowerCase();
    const matchRegion = qualRegion === 'All' || item.region === qualRegion;
    const matchQ =
      !q ||
      item.system.toLowerCase().includes(q) ||
      item.countries.toLowerCase().includes(q) ||
      item.guidance.toLowerCase().includes(q);
    return matchRegion && matchQ;
  });

  const statusBadgeClass = (s: string) => {
    if (s === 'Generally accepted') return 'badge-teal';
    if (s === 'Not accepted alone') return 'badge-burgundy';
    return 'badge-amber';
  };

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">Enrichment, Global Qualifications &amp; Glossary</h1>
          <p className="page-subtitle">
            High-value free supercurricular resources, {GLOBAL_QUALIFICATIONS.length} global qualification systems across {QUALIFICATION_REGIONS.length} regions, and the bilingual English/Chinese glossary.
          </p>
        </div>
      </div>

      <div className="subtabs" role="tablist" aria-label="Enrichment and global sections">
        <button role="tab" aria-selected={view === 'enrichment'} className={`subtab ${view === 'enrichment' ? 'active' : ''}`} onClick={() => setView('enrichment')}>
          Free Enrichment ({ENRICHMENT_CATALOGUE.length})
        </button>
        <button role="tab" aria-selected={view === 'qualifications'} className={`subtab ${view === 'qualifications' ? 'active' : ''}`} onClick={() => setView('qualifications')}>
          <Globe size={13} style={{ display: 'inline', marginRight: 4 }} />
          Global Qualifications ({GLOBAL_QUALIFICATIONS.length})
        </button>
        <button role="tab" aria-selected={view === 'china'} className={`subtab ${view === 'china' ? 'active' : ''}`} onClick={() => setView('china')}>
          China Pathway &amp; Bilingual Glossary
        </button>
      </div>

      {view === 'enrichment' && (
        <div className="panel stack-md">
          <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
            <div style={{ position: 'relative' }}>
              <Search size={15} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--ink-soft)' }} />
              <input
                className="input"
                style={{ paddingLeft: 32, minWidth: 260 }}
                placeholder="Filter by subject or resource..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <label className="row-wrap" style={{ cursor: 'pointer', fontSize: 13 }}>
              <input type="checkbox" checked={chinaOnly} onChange={(e) => setChinaOnly(e.target.checked)} />
              <span>Show only confirmed China-accessible / offline items</span>
            </label>
          </div>

          <div className="grid-2">
            {items.map((item) => (
              <div
                key={item.id}
                style={{
                  padding: 15,
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-canvas)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8
                }}
              >
                <div className="row-wrap" style={{ justifyContent: 'space-between' }}>
                  <span className="badge badge-teal">{item.cost}</span>
                  <span className={`badge ${item.chinaAccessible === 'Accessible' ? 'badge-navy' : 'badge-neutral'}`}>
                    {item.chinaAccessible}
                  </span>
                </div>
                <h3 style={{ fontSize: 16 }}>{item.title}</h3>
                <div style={{ fontSize: 12, color: 'var(--ink-soft)' }}>
                  {item.type} · {item.stage} · {item.subjects.join(', ')}
                </div>
                <p style={{ fontSize: 13.5 }}>{item.description}</p>
                <p style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
                  <strong>Reflection prompt:</strong> {item.reflectionPrompt}
                </p>
                <a href={item.url} target="_blank" rel="noreferrer" style={{ fontSize: 13, marginTop: 'auto' }}>
                  Open resource <ExternalLink size={12} />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {view === 'qualifications' && (
        <div className="panel stack-md">
          <div className="notice notice-navy" style={{ fontSize: 13 }}>
            <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              <strong>Verification standard:</strong> Only baseline UK, IB, and Gaokao entries carry the 2026–27 baseline flag. All other international qualifications are honestly labelled <em>Verify current cycle page</em>—never rely on unofficial grade conversions.{' '}
              <a href={OXFORD_INTL_URL} target="_blank" rel="noreferrer">Oxford official page <ExternalLink size={11} /></a>{' · '}
              <a href={CAMBRIDGE_INTL_URL} target="_blank" rel="noreferrer">Cambridge official page <ExternalLink size={11} /></a>
            </span>
          </div>

          <div className="row-wrap" style={{ justifyContent: 'space-between', gap: 10 }}>
            <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: 340 }}>
              <Search size={15} style={{ position: 'absolute', left: 10, top: 10, color: 'var(--ink-soft)' }} />
              <input
                className="input"
                style={{ paddingLeft: 32, width: '100%' }}
                placeholder="Search country or qualification..."
                aria-label="Search global qualifications"
                value={qualQuery}
                onChange={(e) => setQualQuery(e.target.value)}
              />
            </div>
            <select
              className="select"
              style={{ width: 'auto', minWidth: 190 }}
              aria-label="Filter qualifications by region"
              value={qualRegion}
              onChange={(e) => setQualRegion(e.target.value as 'All' | QualificationRegion)}
            >
              <option value="All">All regions ({GLOBAL_QUALIFICATIONS.length})</option>
              {QUALIFICATION_REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r} ({GLOBAL_QUALIFICATIONS.filter((q) => q.region === r).length})
                </option>
              ))}
            </select>
          </div>

          <div className="table-wrap">
            <table className="oaip-table">
              <thead>
                <tr>
                  <th scope="col">Qualification / Region</th>
                  <th scope="col">Oxford</th>
                  <th scope="col">Cambridge</th>
                  <th scope="col">Guidance &amp; Verification</th>
                </tr>
              </thead>
              <tbody>
                {filteredQuals.map((item) => (
                  <tr key={item.system}>
                    <td style={{ minWidth: 180 }}>
                      <div style={{ fontWeight: 600 }}>{item.system}</div>
                      <div style={{ fontSize: 12, color: 'var(--ink-soft)' }}>
                        {item.region} · {item.countries}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${statusBadgeClass(item.oxfordStatus)}`}>
                        {item.oxfordStatus}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${statusBadgeClass(item.cambridgeStatus)}`}>
                        {item.cambridgeStatus}
                      </span>
                    </td>
                    <td style={{ fontSize: 12.5, minWidth: 220 }}>
                      <div>{item.guidance}</div>
                      <div style={{ color: 'var(--ink-muted)', marginTop: 3 }}>{item.additionalCheck}</div>
                      <div className="row-wrap" style={{ marginTop: 5, gap: 8 }}>
                        <span className={`badge ${item.verificationStatus === 'Verified (2026–27 baseline)' ? 'badge-teal' : 'badge-neutral'}`}>
                          {item.verificationStatus}
                        </span>
                        <a href={item.oxfordUrl} target="_blank" rel="noreferrer" style={{ fontSize: 12 }}>
                          Oxford <ExternalLink size={10} />
                        </a>
                        <a href={item.cambridgeUrl} target="_blank" rel="noreferrer" style={{ fontSize: 12 }}>
                          Cambridge <ExternalLink size={10} />
                        </a>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredQuals.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ textAlign: 'center', color: 'var(--ink-muted)', padding: 18 }}>
                      No qualifications match “{qualQuery}”. Select <strong>Other International Qualification</strong> in your profile and check the official links above.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {view === 'china' && (
        <div className="stack-md">
          <div className="grid-2">
            <div className="panel stack-sm">
              <h2 className="panel-title">Dedicated Mainland China pathway notes</h2>
              <p style={{ fontSize: 13.5 }}>
                <strong>1. Qualification rules differ sharply:</strong> Oxford does <em>not</em> accept the Gaokao alone. Cambridge accepts Gaokao only at selected colleges (top 1–3% or 90%+ in 3 core subjects) alongside recommended ASTs or international qualifications (A Levels, IB, or 5+ APs at 5).
              </p>
              <p style={{ fontSize: 13.5 }}>
                <strong>2. Test sitting dates:</strong> Check UAT-UK sitting windows for China, Hong Kong, and Macau carefully—Cambridge’s official ESAT page specifies earlier dates in October (12–13 Oct in the 2026 cycle).
              </p>
              <p style={{ fontSize: 13.5 }}>
                <strong>3. English language:</strong> Target clear academic reasoning rather than accent imitation. Cambridge requires IELTS 7.5 overall (no band below 7.0) for admission and recommends ~6.5 readiness at interview stage.
              </p>
              <p style={{ fontSize: 13.5 }}>
                <strong>4. Family guidance:</strong> Accumulating paid certificates, essay competitions, or summer schools does not replace genuine independent thinking on core academic concepts.
              </p>
            </div>

            <div className="panel stack-sm">
              <h2 className="panel-title">International logistics checklist</h2>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, display: 'flex', flexDirection: 'column', gap: 6 }}>
                <li>Verify fee status and immigration rules separately using <a href="https://www.ukcisa.org.uk/" target="_blank" rel="noreferrer">UKCISA</a> and <a href="https://www.gov.uk/student-visa" target="_blank" rel="noreferrer">UK Gov Student Visa</a>.</li>
                <li>Confirm translations and official transcripts for written work and school qualifications.</li>
                <li>Test video, microphone, lighting, and local timezone conversion ahead of online interviews.</li>
                <li>For Medicine, confirm UK international place caps before applying.</li>
                <li>Offer-holders must meet English language conditions by 31 July.</li>
              </ul>
            </div>
          </div>

          <div className="panel">
            <h2 className="panel-title" style={{ marginBottom: 12 }}>
              Bilingual admissions glossary (English / 简体中文)
            </h2>
            <div className="table-wrap">
              <table className="oaip-table">
                <thead>
                  <tr>
                    <th>Official English term</th>
                    <th>简体中文对照</th>
                    <th>Plain-language explanation</th>
                  </tr>
                </thead>
                <tbody>
                  {BILINGUAL_GLOSSARY.map((term) => (
                    <tr key={term.en}>
                      <td style={{ fontWeight: 600 }}>{term.en}</td>
                      <td style={{ fontWeight: 500, color: 'var(--navy)' }}>{term.zh}</td>
                      <td>{term.explanation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
