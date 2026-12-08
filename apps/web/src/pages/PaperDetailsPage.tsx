import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Check, Printer } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { PaperStatus, QuestionPaper } from '../types';

export function PaperDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [paper, setPaper] = useState<QuestionPaper | null>(null);
  const [loading, setLoading] = useState(true);

  const isReviewer = user?.role === 'PC' || user?.role === 'ADMIN';

  async function loadPaper() {
    if (!id) return;
    setLoading(true);
    try {
      const res = await apiFetch<{ paper: QuestionPaper }>(`/papers/${id}`);
      setPaper(res.paper);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load paper');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPaper();
  }, [id]);

  async function handleStatus(status: PaperStatus) {
    if (!paper) return;
    try {
      await apiFetch(`/papers/${paper.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      showToast(`Paper marked as ${status}`);
      loadPaper();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Status update failed');
    }
  }

  if (loading) {
    return <div className="content-panel">Loading paper…</div>;
  }

  if (!paper) {
    return <div className="content-panel">Question paper not found.</div>;
  }

  const sections = Array.from(new Set((paper.items || []).map((i) => i.sectionLabel)));

  return (
    <>
      <div className="no-print">
        <div className="page-eyebrow">EXAMINATION CONTROL</div>
        <div className="page-title-row">
          <div>
            <h1 className="page-title">{paper.title}</h1>
            <p className="page-subtitle">
              {paper.course.code} — {paper.course.name} · {paper.semester} ({paper.academicYear})
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn btn-plain" onClick={() => window.print()}>
              <Printer size={16} /> Print / Save PDF
            </button>
            {isReviewer && paper.status !== 'APPROVED' && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleStatus('APPROVED')}
              >
                <Check size={16} /> Approve Paper
              </button>
            )}
          </div>
        </div>
      </div>

      {paper.validation && (
        <section className="content-panel no-print" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h2 className="panel-title">Pattern &amp; Bloom&apos;s Validation</h2>
            <span className={`badge ${paper.validation.passed ? 'badge-success' : 'badge-warning'}`}>
              {paper.validation.passed ? 'ALL CHECKS PASSED' : 'PARTIAL COVERAGE'}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 10 }}>
            <span className="badge">
              Marks: {paper.validation.actualTotalMarks} / {paper.validation.expectedTotalMarks}
            </span>
            {Object.entries(paper.validation.bloomDistribution).map(([lvl, pts]) => (
              <span key={lvl} className="badge badge-lav">
                {lvl}: {pts}M
              </span>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {paper.validation.sectionChecks.map((sec) => (
              <span key={sec.label} className={`badge ${sec.passed ? 'badge-success' : 'badge-warning'}`}>
                {sec.label}: {sec.actualCount}/{sec.expectedCount} Qs ({sec.actualMarks}/{sec.expectedMarks}M)
              </span>
            ))}
          </div>
        </section>
      )}

      <section className="content-panel" style={{ padding: 32 }}>
        <div style={{ textAlign: 'center', borderBottom: '1px solid var(--border)', paddingBottom: 18, marginBottom: 22 }}>
          {paper.headerText && (
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--muted)' }}>
              {paper.headerText}
            </div>
          )}
          <h2 style={{ margin: '6px 0 4px', fontSize: 22 }}>{paper.examName}</h2>
          <div style={{ fontWeight: 600 }}>
            {paper.course.code}: {paper.course.name} · {paper.semester} ({paper.academicYear})
          </div>
          <div style={{ marginTop: 6, fontSize: 13, color: 'var(--ink-secondary)' }}>
            Duration: {paper.pattern?.duration || '3 Hours'} · Maximum Marks: {paper.totalMarks}
          </div>
          {paper.instructions && (
            <div style={{ marginTop: 10, fontSize: 13, fontStyle: 'italic' }}>
              {paper.instructions}
            </div>
          )}
        </div>

        {sections.map((section) => (
          <div key={section} style={{ marginBottom: 24 }}>
            <h3 style={{ borderBottom: '1px solid var(--border-soft)', paddingBottom: 6 }}>
              {section}
            </h3>
            <div style={{ display: 'grid', gap: 14, marginTop: 12 }}>
              {(paper.items || [])
                .filter((i) => i.sectionLabel === section)
                .map((item) => (
                  <div
                    key={item.id}
                    style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}
                  >
                    <div>
                      <span style={{ fontWeight: 700, marginRight: 8 }}>Q{item.orderIndex}.</span>
                      <span>{item.question.text}</span>
                      <span
                        className="no-print"
                        style={{ marginLeft: 8, fontSize: 11.5, color: 'var(--muted)' }}
                      >
                        [{item.question.bloomLevel}]
                      </span>
                    </div>
                    <div style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>[{item.marks}M]</div>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
