import React, { useEffect, useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useToast } from '../context/ToastContext';
import type { Course, Material } from '../types';

export function MaterialsPage() {
  const { showToast } = useToast();
  const [courses, setCourses] = useState<Course[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [courseId, setCourseId] = useState('');
  const [unitId, setUnitId] = useState('');
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  async function loadAll() {
    setLoading(true);
    try {
      const [cRes, mRes] = await Promise.all([
        apiFetch<{ courses: Course[] }>('/courses'),
        apiFetch<{ materials: Material[] }>('/materials')
      ]);
      setCourses(cRes.courses);
      setMaterials(mRes.materials);
      if (!courseId && cRes.courses.length > 0) {
        setCourseId(cRes.courses[0].id);
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load materials');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  const selectedCourse = courses.find((c) => c.id === courseId);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) {
      setFile(null);
      return;
    }
    if (f.type !== 'application/pdf' && !f.name.toLowerCase().endsWith('.pdf')) {
      showToast('Only PDF files are accepted.');
      e.target.value = '';
      setFile(null);
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      showToast('Maximum PDF size is 10 MB.');
      e.target.value = '';
      setFile(null);
      return;
    }
    setFile(f);
  }

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!courseId || !file) {
      showToast('Select a course and a PDF file.');
      return;
    }

    setUploading(true);
    try {
      const form = new FormData();
      form.append('courseId', courseId);
      if (unitId) form.append('unitId', unitId);
      if (title.trim()) form.append('title', title.trim());
      form.append('file', file);

      const res = await apiFetch<{ material: Material; warning?: string }>('/materials', {
        method: 'POST',
        body: form
      });

      if (res.warning) {
        showToast(`Uploaded, but indexing warned: ${res.warning}`);
      } else {
        showToast('Material uploaded and indexed into pgvector');
      }
      setTitle('');
      setFile(null);
      loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this material and its vector chunks?')) return;
    try {
      await apiFetch(`/materials/${id}`, { method: 'DELETE' });
      showToast('Material deleted');
      loadAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed');
    }
  }

  return (
    <>
      <div className="page-eyebrow">ACADEMIC MANAGEMENT</div>
      <div className="page-title-row">
        <div>
          <h1 className="page-title">Course Materials</h1>
          <p className="page-subtitle">
            Upload course PDFs to chunk and index embeddings into PostgreSQL pgvector.
          </p>
        </div>
      </div>

      <section className="content-panel" style={{ maxWidth: 960, marginBottom: 24 }}>
        <form onSubmit={handleUpload}>
          <div className="field-grid">
            <label className="field">
              Course
              <select
                className="input-select"
                required
                value={courseId}
                onChange={(e) => {
                  setCourseId(e.target.value);
                  setUnitId('');
                }}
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
              Unit (optional)
              <select
                className="input-select"
                value={unitId}
                onChange={(e) => setUnitId(e.target.value)}
              >
                <option value="">All units / General syllabus</option>
                {selectedCourse?.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    Unit {u.unitNumber}: {u.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="field full">
              Material Title (optional)
              <input
                type="text"
                placeholder="e.g. Unit 2 Lecture Notes — Normalization"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>

            <label className="field full">
              Course Material (PDF, max 10 MB)
              <input
                id="materialFile"
                type="file"
                accept="application/pdf,.pdf"
                onChange={handleFileChange}
                style={{ padding: 9 }}
              />
            </label>
          </div>

          <div className="callout" style={{ marginTop: 14 }}>
            {file
              ? `${file.name} · ${(file.size / 1024 / 1024).toFixed(2)} MB`
              : 'No PDF selected.'}
          </div>

          <div className="form-actions">
            <button className="btn btn-primary" type="submit" disabled={uploading}>
              <Upload size={16} /> {uploading ? 'Uploading & Indexing…' : 'Upload & Index PDF'}
            </button>
          </div>
        </form>
      </section>

      <section className="content-panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Course</th>
                <th>Unit</th>
                <th>Chunks</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="table-empty">Loading materials…</td>
                </tr>
              ) : materials.length === 0 ? (
                <tr>
                  <td colSpan={6} className="table-empty">No materials uploaded yet.</td>
                </tr>
              ) : (
                materials.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{m.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{m.fileName}</div>
                    </td>
                    <td>{m.course.code}</td>
                    <td>{m.unit ? `Unit ${m.unit.unitNumber}` : 'General'}</td>
                    <td>{m.chunkCount}</td>
                    <td>
                      <span
                        className={`badge ${
                          m.status === 'READY'
                            ? 'badge-success'
                            : m.status === 'FAILED'
                            ? 'badge-danger'
                            : 'badge-warning'
                        }`}
                      >
                        {m.status}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-plain btn-small"
                        onClick={() => handleDelete(m.id)}
                        aria-label={`Delete ${m.title}`}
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
