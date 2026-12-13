import { useEffect, useState } from 'react';
import { Check, Send, X } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { Question, WorkflowStage } from '../types';

const STAGES: WorkflowStage[] = ['PENDING_MC', 'PENDING_PC', 'APPROVED', 'REJECTED', 'DRAFT'];

export function ReviewQuestionsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [stageFilter, setStageFilter] = useState<WorkflowStage>(
    user?.role === 'PC' ? 'PENDING_PC' : 'PENDING_MC'
  );
  const [loading, setLoading] = useState(true);
  const [feedbackById, setFeedbackById] = useState<Record<string, string>>({});

  async function loadQuestions() {
    setLoading(true);
    try {
      const res = await apiFetch<{ questions: Question[] }>(
        `/reviews/queue?stage=${stageFilter}`
      );
      setQuestions(res.questions);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load review queue');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadQuestions();
  }, [stageFilter]);

  async function handleDecision(
    id: string,
    decision: 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'REVISION_REQUESTED'
  ) {
    try {
      await apiFetch(`/reviews/${id}`, {
        method: 'POST',
        body: JSON.stringify({
          decision,
          feedback: feedbackById[id]?.trim() || undefined
        })
      });
      setFeedbackById((prev) => ({ ...prev, [id]: '' }));
      showToast(`Review decision recorded: ${decision}`);
      loadQuestions();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Review update failed');
    }
  }

  const canActOnStage = (stage: WorkflowStage) => {
    if (!user) return false;
    if (user.role === 'ADMIN') return stage !== 'APPROVED';
    if (stage === 'DRAFT' || stage === 'REJECTED') return user.role === 'CC';
    if (stage === 'PENDING_MC') return user.role === 'MC';
    if (stage === 'PENDING_PC') return user.role === 'PC';
    return false;
  };

  return (
    <>
      <div className="page-eyebrow">CC → MC → PC WORKFLOW</div>
      <div className="page-title-row">
        <div>
          <h1 className="page-title">Review &amp; Approve Questions</h1>
          <p className="page-subtitle">
            Multi-stage academic approval: Course Coordinator → Module Coordinator → Program
            Coordinator.
          </p>
        </div>
      </div>

      <section className="content-panel">
        <div className="data-toolbar">
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {STAGES.map((st) => (
              <button
                key={st}
                type="button"
                className={`btn btn-small ${stageFilter === st ? 'btn-primary' : 'btn-plain'}`}
                onClick={() => setStageFilter(st)}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Question &amp; Review History</th>
                <th>Course / Unit</th>
                <th>Marks</th>
                <th>Bloom Level</th>
                <th>Stage</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="table-empty">Loading review queue…</td>
                </tr>
              ) : questions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="table-empty">No questions in this workflow stage.</td>
                </tr>
              ) : (
                questions.map((q) => (
                  <tr key={q.id}>
                    <td style={{ maxWidth: 460 }}>
                      <div style={{ fontWeight: 600 }}>{q.text}</div>
                      {q.answerKey && (
                        <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>
                          Key: {q.answerKey}
                        </div>
                      )}
                      {q.reviews && q.reviews.length > 0 && (
                        <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)', marginTop: 6 }}>
                          Latest: {q.reviews[0].stage} · {q.reviews[0].decision} by{' '}
                          {q.reviews[0].reviewer.name}
                          {q.reviews[0].feedback ? ` — "${q.reviews[0].feedback}"` : ''}
                        </div>
                      )}
                      {canActOnStage(q.workflowStage) && (
                        <input
                          type="text"
                          placeholder="Optional review feedback…"
                          value={feedbackById[q.id] || ''}
                          onChange={(e) =>
                            setFeedbackById((prev) => ({ ...prev, [q.id]: e.target.value }))
                          }
                          style={{
                            marginTop: 8,
                            width: '100%',
                            padding: '6px 10px',
                            fontSize: 12.5,
                            border: '1px solid var(--border)',
                            borderRadius: 8,
                            background: 'var(--surface-input)'
                          }}
                        />
                      )}
                    </td>
                    <td>
                      {q.course.code}
                      {q.unit ? ` · U${q.unit.unitNumber}` : ''}
                    </td>
                    <td>{q.marks}</td>
                    <td>
                      <span className="badge badge-lav">{q.bloomLevel}</span>
                    </td>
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
                    <td style={{ display: 'flex', gap: 8 }}>
                      {canActOnStage(q.workflowStage) &&
                        (q.workflowStage === 'DRAFT' || q.workflowStage === 'REJECTED' ? (
                          <button
                            type="button"
                            className="btn btn-soft btn-small"
                            onClick={() => handleDecision(q.id, 'SUBMITTED')}
                          >
                            <Send size={14} /> Submit to MC
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="btn btn-soft btn-small"
                              onClick={() => handleDecision(q.id, 'APPROVED')}
                            >
                              <Check size={14} /> Approve
                            </button>
                            <button
                              type="button"
                              className="btn btn-plain btn-small"
                              onClick={() => handleDecision(q.id, 'REJECTED')}
                            >
                              <X size={14} /> Reject
                            </button>
                          </>
                        ))}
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
