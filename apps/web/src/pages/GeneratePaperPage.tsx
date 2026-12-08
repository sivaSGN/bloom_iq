import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useToast } from '../context/ToastContext';
import type { Course, ExamPattern, QuestionPaper } from '../types';

export function GeneratePaperPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [patterns, setPatterns] = useState<ExamPattern[]>([]);
  const [courseId, setCourseId] = useState('');
  const [patternId, setPatternId] = useState('');
  const [title, setTitle] = useState('');
  const [examName, setExamName] = useState('End-Semester Examination');
  const [semester, setSemester] = useState('Semester V');
  const [academicYear, setAcademicYear] = useState('2026-2027');
  const [headerText, setHeaderText] = useState('');
  const [instructions, setInstructions] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      apiFetch<{ courses: Course[] }>('/courses'),
      apiFetch<{ patterns: ExamPattern[] }>('/patterns')
    ])
      .then(([cRes, pRes]) => {
        setCourses(cRes.courses);
        setPatterns(pRes.patterns);
        if (cRes.courses.length > 0) setCourseId(cRes.courses[0].id);
      })
      .catch((err) => showToast(err instanceof Error ? err.message : 'Failed to load data'));
  }, []);

  const coursePatterns = patterns.filter((p) => p.courseId === courseId);

  useEffect(() => {
    if (coursePatterns.length > 0 && !coursePatterns.some((p) => p.id === patternId)) {
      setPatternId(coursePatterns[0].id);
    } else if (coursePatterns.length === 0) {
      setPatternId('');
    }
  }, [courseId, patterns]);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!courseId || !patternId) {
      showToast('Select a course and an exam pattern.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<{ paper: QuestionPaper }>('/papers/generate', {
        method: 'POST',
        body: JSON.stringify({
          courseId,
          patternId,
          title,
          examName,
          semester,
          academicYear,
          headerText: headerText.trim() || undefined,
          instructions: instructions.trim() || undefined
        })
      });
      showToast('Question paper assembled');
      navigate(`/papers/${res.paper.id}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Paper generation failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="page-eyebrow">EXAMINATION CONTROL</div>
      <div className="page-title-row">
        <div>
          <h1 className="page-title">Generate Paper</h1>
          <p className="page-subtitle">
            Assemble a question paper from approved questions matching your selected exam pattern.
          </p>
        </div>
      </div>

      <section className="content-panel" style={{ maxWidth: 980 }}>
        <form onSubmit={handleGenerate}>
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
              Exam Pattern
              <select
                className="input-select"
                required
                value={patternId}
                onChange={(e) => setPatternId(e.target.value)}
              >
                <option value="">Select pattern</option>
                {coursePatterns.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.totalMarks}M · {p.status})
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              Paper Title
              <input
                required
                placeholder="CS301 End-Sem Set A"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>

            <label className="field">
              Examination Name
              <input
                required
                value={examName}
                onChange={(e) => setExamName(e.target.value)}
              />
            </label>

            <label className="field">
              Semester
              <input
                required
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
              />
            </label>

            <label className="field">
              Academic Year
              <input
                required
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
              />
            </label>

            <label className="field full">
              Header Layout Text (optional)
              <input
                placeholder="Department of Computer Science · B.Tech Degree Examination"
                value={headerText}
                onChange={(e) => setHeaderText(e.target.value)}
              />
            </label>

            <label className="field full">
              Examination Instructions
              <textarea
                placeholder="Answer all questions. Assume missing data suitably."
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
              />
            </label>
          </div>

          <div className="form-actions">
            <button className="btn btn-primary" type="submit" disabled={submitting}>
              {submitting ? 'Assembling Paper…' : 'Assemble Question Paper'} <ArrowRight size={16} />
            </button>
          </div>
        </form>
      </section>
    </>
  );
}
