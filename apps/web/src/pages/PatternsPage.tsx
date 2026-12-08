import React, { useEffect, useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { Course, ExamPattern } from '../types';

export function PatternsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [patterns, setPatterns] = useState<ExamPattern[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [showForm, setShowForm] = useState(false);

  const [courseId, setCourseId] = useState('');
  const [name, setName] = useState('');
  const [duration, setDuration] = useState('3 Hours');
  const [partACount, setPartACount] = useState('5');
  const [partBCount, setPartBCount] = useState('5');
  const [partCCount, setPartCCount] = useState('3');
  const [instructions, setInstructions] = useState('');

  const isReviewer = user?.role === 'MC' || user?.role === 'PC' || user?.role === 'ADMIN';

  async function loadAll() {
    try {
      const [pRes, cRes] = await Promise.all([
        apiFetch<{ patterns: ExamPattern[] }>('/patterns'),
        apiFetch<{ courses: Course[] }>('/courses')
      ]);
      setPatterns(pRes.patterns);
      setCourses(cRes.courses);
      if (!courseId && cRes.courses.length > 0) setCourseId(cRes.courses[0].id);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load patterns');
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const sections = [
      { label: 'Part A', count: Number(partACount), marksEach: 2 },
      { label: 'Part B', count: Number(partBCount), marksEach: 8 },
      { label: 'Part C', count: Number(partCCount), marksEach: 16 }
    ].filter((s) => s.count > 0);

    try {
      await apiFetch('/patterns', {
        method: 'POST',
        body: JSON.stringify({
          courseId,
          name,
          duration,
          instructions: instructions.trim() || undefined,
          sections
        })
      });
      showToast('Pattern created and submitted for approval');
      setName('');
      setShowForm(false);
      loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create pattern');
    }
  }

  async function handleReview(id: string, status: 'APPROVED' | 'REJECTED') {
    try {
      await apiFetch(`/patterns/${id}/review`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      showToast(`Pattern ${status.toLowerCase()}`);
      loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Review failed');
    }
  }

  return (
    <>
      <div className="page-eyebrow">QUESTION WORKFLOW</div>
      <div className="page-title-row">
        <div>
          <h1 className="page-title">Exam Patterns</h1>
          <p className="page-subtitle">Define marks distribution templates and approve blueprints.</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => setShowForm((s) => !s)}>
          <Plus size={16} /> {showForm ? 'Close' : 'Create Pattern'}
        </button>
      </div>

      {showForm && (
        <section className="content-panel" style={{ maxWidth: 960, marginBottom: 24 }}>
          <form onSubmit={handleCreate}>
            <div className="field-grid">
              <label className="field">
                Course
                <select
                  className="input-select"
                  required
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                >
                  <option value="">Select course</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} — {c.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                Pattern Name
                <input
                  required
                  placeholder="End-Semester Pattern (100M)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>

              <label className="field">
                Duration
                <input
                  required
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                />
              </label>

              <label className="field">
                Part A (2-mark questions)
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={partACount}
                  onChange={(e) => setPartACount(e.target.value)}
                />
              </label>

              <label className="field">
                Part B (8-mark questions)
                <input
                  type="number"
                  min={0}
                  max={15}
                  value={partBCount}
                  onChange={(e) => setPartBCount(e.target.value)}
                />
              </label>

              <label className="field">
                Part C (16-mark questions)
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={partCCount}
                  onChange={(e) => setPartCCount(e.target.value)}
                />
              </label>

              <label className="field full">
                Pattern Instructions
                <textarea
                  placeholder="Answer all questions…"
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                />
              </label>
            </div>
            <div className="form-actions">
              <button className="btn btn-primary" type="submit">
                Save Pattern
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="content-panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Pattern</th>
                <th>Course</th>
                <th>Sections</th>
                <th>Total Marks</th>
                <th>Status</th>
                {isReviewer && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {patterns.length === 0 ? (
                <tr>
                  <td colSpan={isReviewer ? 6 : 5} className="table-empty">
                    No patterns created yet.
                  </td>
                </tr>
              ) : (
                patterns.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{p.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{p.duration}</div>
                    </td>
                    <td>{p.course.code}</td>
                    <td>
                      {p.sections
                        .map((s) => `${s.label}: ${s.count}×${s.marksEach}M`)
                        .join(' · ')}
                    </td>
                    <td>{p.totalMarks}</td>
                    <td>
                      <span
                        className={`badge ${
                          p.status === 'APPROVED'
                            ? 'badge-success'
                            : p.status === 'REJECTED'
                            ? 'badge-danger'
                            : 'badge-warning'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    {isReviewer && (
                      <td style={{ display: 'flex', gap: 8 }}>
                        <button
                          type="button"
                          className="btn btn-soft btn-small"
                          onClick={() => handleReview(p.id, 'APPROVED')}
                        >
                          <Check size={14} /> Approve
                        </button>
                        <button
                          type="button"
                          className="btn btn-plain btn-small"
                          onClick={() => handleReview(p.id, 'REJECTED')}
                        >
                          <X size={14} /> Reject
                        </button>
                      </td>
                    )}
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
