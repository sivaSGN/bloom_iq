import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Plus, Trash2 } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useToast } from '../context/ToastContext';
import type { QuestionPaper } from '../types';

export function PapersPage() {
  const { showToast } = useToast();
  const [papers, setPapers] = useState<QuestionPaper[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadPapers() {
    setLoading(true);
    try {
      const res = await apiFetch<{ papers: QuestionPaper[] }>('/papers');
      setPapers(res.papers);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load papers');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPapers();
  }, []);

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this question paper?')) return;
    try {
      await apiFetch(`/papers/${id}`, { method: 'DELETE' });
      showToast('Paper deleted');
      loadPapers();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed');
    }
  }

  return (
    <>
      <div className="page-eyebrow">EXAMINATION CONTROL</div>
      <div className="page-title-row">
        <div>
          <h1 className="page-title">Question Papers</h1>
          <p className="page-subtitle">View assembled examination papers, validation checks, and approvals.</p>
        </div>
        <Link className="btn btn-primary" to="/papers/generate">
          <Plus size={16} /> Generate Paper
        </Link>
      </div>

      <section className="content-panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Paper Title</th>
                <th>Course</th>
                <th>Semester</th>
                <th>Marks</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="table-empty">Loading papers…</td>
                </tr>
              ) : papers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="table-empty">No question papers generated yet.</td>
                </tr>
              ) : (
                papers.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600 }}>{p.title}</td>
                    <td>{p.course.code}</td>
                    <td>{p.semester}</td>
                    <td>{p.totalMarks}</td>
                    <td>
                      <span
                        className={`badge ${
                          p.status === 'APPROVED' || p.status === 'PUBLISHED'
                            ? 'badge-success'
                            : p.status === 'VALIDATED'
                            ? 'badge-lav'
                            : 'badge-warning'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td style={{ display: 'flex', gap: 8 }}>
                      <Link className="btn btn-soft btn-small" to={`/papers/${p.id}`}>
                        <Eye size={14} /> Open
                      </Link>
                      <button
                        type="button"
                        className="btn btn-plain btn-small"
                        onClick={() => handleDelete(p.id)}
                        aria-label={`Delete ${p.title}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
