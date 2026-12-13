import { useEffect, useState } from 'react';
import { Search, Trash2 } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useToast } from '../context/ToastContext';
import { CustomSelect } from '../components/ui/CustomSelect';
import type { BloomLevel, Course, Question } from '../types';

export function QuestionBankPage() {
  const { showToast } = useToast();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [courseId, setCourseId] = useState('');
  const [bloomLevel, setBloomLevel] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (courseId) params.set('courseId', courseId);
      if (bloomLevel) params.set('bloomLevel', bloomLevel);
      const [qRes, cRes] = await Promise.all([
        apiFetch<{ questions: Question[] }>(`/questions?${params.toString()}`),
        apiFetch<{ courses: Course[] }>('/courses')
      ]);
      setQuestions(qRes.questions);
      setCourses(cRes.courses);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load question bank');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [courseId, bloomLevel]);

  async function handleDelete(id: string) {
    if (!window.confirm('Delete this question?')) return;
    try {
      await apiFetch(`/questions/${id}`, { method: 'DELETE' });
      showToast('Question deleted');
      loadData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed');
    }
  }

  const filtered = questions.filter((q) =>
    `${q.text} ${q.course.code} ${q.bloomLevel}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="page-eyebrow">ACADEMIC MANAGEMENT</div>
      <div className="page-title-row">
        <div>
          <h1 className="page-title">Question Bank</h1>
          <p className="page-subtitle">Search and filter questions across courses and Bloom&apos;s levels.</p>
        </div>
      </div>

      <section className="content-panel">
        <div className="data-toolbar" style={{ flexWrap: 'wrap', gap: 12 }}>
          <label className="filter-search">
            <Search size={16} />
            <input
              type="search"
              placeholder="Search question text…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <CustomSelect
              value={courseId}
              onChange={setCourseId}
              placeholder="All Courses"
              ariaLabel="Filter by course"
              style={{ minWidth: 180, width: 'auto' }}
              options={[
                { value: '', label: 'All Courses' },
                ...courses.map((c) => ({ value: c.id, label: c.code }))
              ]}
            />

            <CustomSelect
              value={bloomLevel}
              onChange={(val) => setBloomLevel(val as BloomLevel | '')}
              placeholder="All Bloom Levels"
              ariaLabel="Filter by Bloom level"
              style={{ minWidth: 170, width: 'auto' }}
              options={[
                { value: '', label: 'All Bloom Levels' },
                ...(['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE'] as BloomLevel[]).map(
                  (lvl) => ({ value: lvl, label: lvl })
                )
              ]}
            />
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Question</th>
                <th>Course</th>
                <th>Unit</th>
                <th>Marks</th>
                <th>Bloom Level</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="table-empty">Loading questions…</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="table-empty">No questions match your filters.</td>
                </tr>
              ) : (
                filtered.map((q) => (
                  <tr key={q.id}>
                    <td style={{ maxWidth: 420 }}>{q.text}</td>
                    <td>{q.course.code}</td>
                    <td>{q.unit ? `Unit ${q.unit.unitNumber}` : '—'}</td>
                    <td>{q.marks}</td>
                    <td><span className="badge badge-lav">{q.bloomLevel}</span></td>
                    <td>
                      <span
                        className={`badge ${
                          q.workflowStage === 'APPROVED'
                            ? 'badge-success'
                            : q.workflowStage === 'REJECTED'
                            ? 'badge-danger'
                            : 'badge-warning'
                        }`}
                      >
                        {q.workflowStage}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-plain btn-small"
                        onClick={() => handleDelete(q.id)}
                        aria-label="Delete question"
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
