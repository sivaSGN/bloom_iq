import React, { useEffect, useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useToast } from '../context/ToastContext';
import type { Course } from '../types';

export function CoursesPage() {
  const { showToast } = useToast();
  const [courses, setCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');
  const [semester, setSemester] = useState('');
  const [unitTitle, setUnitTitle] = useState('');
  const [unitModalCourseId, setUnitModalCourseId] = useState<string | null>(null);
  const [unitNumber, setUnitNumber] = useState('1');

  async function loadCourses() {
    setLoading(true);
    try {
      const res = await apiFetch<{ courses: Course[] }>('/courses');
      setCourses(res.courses);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load courses');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCourses();
  }, []);

  async function handleCreateCourse(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch('/courses', {
        method: 'POST',
        body: JSON.stringify({ code, name, department, semester })
      });
      showToast('Course created');
      setCode('');
      setName('');
      setDepartment('');
      setSemester('');
      setShowForm(false);
      loadCourses();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create course');
    }
  }

  async function handleAddUnit(e: React.FormEvent) {
    e.preventDefault();
    if (!unitModalCourseId) return;
    try {
      await apiFetch(`/courses/${unitModalCourseId}/units`, {
        method: 'POST',
        body: JSON.stringify({ unitNumber: Number(unitNumber), title: unitTitle })
      });
      showToast('Unit added');
      setUnitModalCourseId(null);
      setUnitTitle('');
      loadCourses();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to add unit');
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this course and its units?')) return;
    try {
      await apiFetch(`/courses/${id}`, { method: 'DELETE' });
      showToast('Course deleted');
      loadCourses();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed');
    }
  }

  const filtered = courses.filter((c) =>
    `${c.code} ${c.name} ${c.department}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="page-eyebrow">ACADEMIC MANAGEMENT</div>
      <div className="page-title-row">
        <div>
          <h1 className="page-title">Courses &amp; Units</h1>
          <p className="page-subtitle">Manage courses and syllabus units for material indexing.</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => setShowForm((s) => !s)}>
          <Plus size={16} /> {showForm ? 'Close' : 'Add Course'}
        </button>
      </div>

      {showForm && (
        <section className="content-panel" style={{ marginBottom: 20 }}>
          <form onSubmit={handleCreateCourse}>
            <div className="field-grid">
              <label className="field">
                Course Code
                <input
                  required
                  placeholder="CS301"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              </label>
              <label className="field">
                Course Name
                <input
                  required
                  placeholder="Database Management Systems"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <label className="field">
                Department
                <input
                  required
                  placeholder="Computer Science"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                />
              </label>
              <label className="field">
                Semester
                <input
                  placeholder="Semester V"
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                />
              </label>
            </div>
            <div className="form-actions">
              <button className="btn btn-primary" type="submit">
                Save Course
              </button>
            </div>
          </form>
        </section>
      )}

      {unitModalCourseId && (
        <section className="content-panel" style={{ marginBottom: 20 }}>
          <h3 style={{ marginTop: 0 }}>Add Syllabus Unit</h3>
          <form onSubmit={handleAddUnit}>
            <div className="field-grid">
              <label className="field">
                Unit Number
                <input
                  type="number"
                  min={1}
                  max={20}
                  required
                  value={unitNumber}
                  onChange={(e) => setUnitNumber(e.target.value)}
                />
              </label>
              <label className="field">
                Unit Title
                <input
                  required
                  placeholder="Relational Algebra & SQL"
                  value={unitTitle}
                  onChange={(e) => setUnitTitle(e.target.value)}
                />
              </label>
            </div>
            <div className="form-actions">
              <button className="btn btn-primary" type="submit">
                Save Unit
              </button>
              <button
                className="btn btn-plain"
                type="button"
                onClick={() => setUnitModalCourseId(null)}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="content-panel">
        <div className="data-toolbar">
          <label className="filter-search">
            <Search size={16} />
            <input
              type="search"
              placeholder="Search courses…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Course Name</th>
                <th>Department</th>
                <th>Units</th>
                <th>Materials / Qs</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="table-empty">Loading courses…</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="table-empty">No courses found.</td>
                </tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 700 }}>{c.code}</td>
                    <td>{c.name}</td>
                    <td>{c.department}</td>
                    <td>
                      {c.units.length > 0
                        ? c.units.map((u) => `U${u.unitNumber}`).join(', ')
                        : 'No units'}
                    </td>
                    <td>
                      {c._count?.materials ?? 0} PDFs · {c._count?.questions ?? 0} Qs
                    </td>
                    <td style={{ display: 'flex', gap: 8 }}>
                      <button
                        type="button"
                        className="btn btn-soft btn-small"
                        onClick={() => {
                          setUnitModalCourseId(c.id);
                          setUnitNumber(String(c.units.length + 1));
                        }}
                      >
                        <Plus size={14} /> Unit
                      </button>
                      <button
                        type="button"
                        className="btn btn-plain btn-small"
                        onClick={() => handleDelete(c.id)}
                        aria-label={`Delete ${c.code}`}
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
