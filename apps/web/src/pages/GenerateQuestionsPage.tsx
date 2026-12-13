import React, { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useToast } from '../context/ToastContext';
import { CustomSelect } from '../components/ui/CustomSelect';
import type { BloomLevel, Course, Question, QuestionType } from '../types';

const BLOOM_LEVELS: BloomLevel[] = [
  'REMEMBER',
  'UNDERSTAND',
  'APPLY',
  'ANALYZE',
  'EVALUATE',
  'CREATE'
];

export function GenerateQuestionsPage() {
  const { showToast } = useToast();
  const [courses, setCourses] = useState<Course[]>([]);
  const [courseId, setCourseId] = useState('');
  const [unitId, setUnitId] = useState('');
  const [marks, setMarks] = useState('8');
  const [questionType, setQuestionType] = useState<QuestionType>('DIRECT');
  const [bloomLevel, setBloomLevel] = useState<BloomLevel>('ANALYZE');
  const [count, setCount] = useState('3');
  const [instructions, setInstructions] = useState('');
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState<Question[]>([]);

  useEffect(() => {
    apiFetch<{ courses: Course[] }>('/courses')
      .then((res) => {
        setCourses(res.courses);
        if (res.courses.length > 0) setCourseId(res.courses[0].id);
      })
      .catch((err) => showToast(err instanceof Error ? err.message : 'Failed to load courses'));
  }, []);

  const selectedCourse = courses.find((c) => c.id === courseId);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!courseId) {
      showToast('Select a course first.');
      return;
    }
    setGenerating(true);
    try {
      const res = await apiFetch<{ questions: Question[] }>('/questions/generate', {
        method: 'POST',
        body: JSON.stringify({
          courseId,
          unitId: unitId || undefined,
          marks: Number(marks),
          questionType,
          bloomLevel,
          count: Number(count),
          instructions: instructions.trim() || undefined
        })
      });
      setGenerated(res.questions);
      showToast(`Generated ${res.questions.length} questions and queued for review`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Question generation failed');
    } finally {
      setGenerating(false);
    }
  }

  return (
    <>
      <div className="page-eyebrow">QUESTION WORKFLOW</div>
      <div className="page-title-row">
        <div>
          <h1 className="page-title">Generate Questions</h1>
          <p className="page-subtitle">
            Generate Bloom&apos;s Taxonomy questions grounded in your indexed course materials.
          </p>
        </div>
      </div>

      <section className="content-panel" style={{ maxWidth: 980, marginBottom: 24 }}>
        <form onSubmit={handleGenerate}>
          <div className="field-grid">
            <label className="field">
              Course
              <CustomSelect
                required
                value={courseId}
                onChange={(val) => {
                  setCourseId(val);
                  setUnitId('');
                }}
                placeholder="Select course"
                options={courses.map((c) => ({
                  value: c.id,
                  label: `${c.code} — ${c.name}`
                }))}
              />
            </label>

            <label className="field">
              Unit
              <CustomSelect
                value={unitId}
                onChange={setUnitId}
                placeholder="All course materials"
                options={[
                  { value: '', label: 'All course materials' },
                  ...(selectedCourse?.units.map((u) => ({
                    value: u.id,
                    label: `Unit ${u.unitNumber}: ${u.title}`
                  })) || [])
                ]}
              />
            </label>

            <label className="field">
              Marks
              <CustomSelect
                value={marks}
                onChange={setMarks}
                options={[
                  { value: '2', label: '2 marks (Short Answer)' },
                  { value: '4', label: '4 marks (Brief Explanation)' },
                  { value: '8', label: '8 marks (Analytical)' },
                  { value: '10', label: '10 marks (Problem Solving)' },
                  { value: '16', label: '16 marks (Essay / Case Study)' }
                ]}
              />
            </label>

            <label className="field">
              Question Type
              <CustomSelect
                value={questionType}
                onChange={(val) => setQuestionType(val as QuestionType)}
                options={[
                  { value: 'DIRECT', label: 'Direct' },
                  { value: 'PROBLEM_BASED', label: 'Problem-based' },
                  { value: 'SCENARIO_BASED', label: 'Scenario-based' }
                ]}
              />
            </label>

            <label className="field">
              Bloom&apos;s Taxonomy Level
              <CustomSelect
                value={bloomLevel}
                onChange={(val) => setBloomLevel(val as BloomLevel)}
                options={BLOOM_LEVELS.map((lvl) => ({ value: lvl, label: lvl }))}
              />
            </label>

            <label className="field">
              Number of Questions
              <input
                type="number"
                min={1}
                max={15}
                required
                value={count}
                onChange={(e) => setCount(e.target.value)}
              />
            </label>

            <label className="field full">
              Additional Instructions (optional)
              <textarea
                placeholder="Focus on real-world case studies, SQL queries, or proofs…"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
              />
            </label>
          </div>

          <div className="form-actions">
            <button className="btn btn-primary" type="submit" disabled={generating}>
              <Sparkles size={16} /> {generating ? 'Generating…' : 'Generate Questions'}
            </button>
          </div>
        </form>
      </section>

      {generated.length > 0 && (
        <section className="content-panel">
          <h2 className="panel-title" style={{ marginBottom: 14 }}>
            Generated Questions (Queued for Review)
          </h2>
          <div style={{ display: 'grid', gap: 12 }}>
            {generated.map((q, idx) => (
              <div
                key={q.id}
                style={{
                  padding: 16,
                  borderRadius: 12,
                  border: '1px solid var(--border)',
                  background: 'var(--surface-soft)'
                }}
              >
                <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                  <span className="badge badge-lav">{q.bloomLevel}</span>
                  <span className="badge">{q.marks} Marks</span>
                  <span className="badge">{q.questionType}</span>
                  <span className="badge badge-warning">{q.workflowStage}</span>
                </div>
                <div style={{ fontWeight: 600 }}>
                  {idx + 1}. {q.text}
                </div>
                {q.answerKey && (
                  <div style={{ marginTop: 8, fontSize: 13, color: 'var(--ink-secondary)' }}>
                    <strong>Answer Key:</strong> {q.answerKey}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
