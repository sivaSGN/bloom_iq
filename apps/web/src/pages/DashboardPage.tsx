import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ClipboardList,
  Database,
  Eye,
  FileText,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Upload
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';

interface DashboardStatsResponse {
  stats: {
    coursesCount: number;
    materialsCount: number;
    pendingQuestionsCount: number;
    approvedQuestionsCount: number;
    papersCount: number;
  };
  recentCourses: Array<{
    id: string;
    code: string;
    name: string;
    department: string;
    _count: { materials: number; questions: number };
  }>;
  recentPapers: Array<{
    id: string;
    title: string;
    status: string;
    totalMarks: number;
    course: { code: string; name: string };
  }>;
}

export function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<DashboardStatsResponse>('/dashboard/stats')
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const isReviewer = user?.role === 'MC' || user?.role === 'PC' || user?.role === 'ADMIN';

  return (
    <>
      <div className="page-eyebrow">ACADEMIC WORKSPACE</div>
      <div className="page-title-row">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            Courses, materials, Bloom&apos;s Taxonomy questions, reviews and examination papers.
          </p>
        </div>
      </div>

      <section className="hero">
        <div className="hero-copy">
          <div className="hero-kicker">BLOOMIQ · FACULTY WORKSPACE</div>
          <h2 className="hero-title">Manage your academic work.</h2>
          <p className="hero-text">
            Upload course PDFs, generate Bloom&apos;s-aligned questions, review submissions, and
            assemble validated examination papers in one place.
          </p>
          <div className="hero-actions">
            <Link className="btn btn-primary" to="/questions/generate">
              Generate questions <ArrowRight size={16} />
            </Link>
            <Link className="btn btn-plain" to="/courses">
              Explore courses
            </Link>
          </div>
        </div>
      </section>

      <div className="action-grid">
        <Link className="action-card" to="/questions/generate">
          <span className="action-icon"><Sparkles size={18} /></span>
          <span className="action-title">Generate Questions</span>
          <span className="action-desc">
            {loading ? 'Loading…' : 'Set course, unit, marks and Bloom’s level.'}
          </span>
          <span className="action-arrow"><ArrowRight size={16} /></span>
        </Link>

        <Link className="action-card" to="/questions/bank">
          <span className="action-icon"><Database size={18} /></span>
          <span className="action-title">Question Bank</span>
          <span className="action-desc">
            {data ? `${data.stats.approvedQuestionsCount} approved questions ready.` : 'Browse available questions.'}
          </span>
          <span className="action-arrow"><ArrowRight size={16} /></span>
        </Link>

        <Link className="action-card" to={isReviewer ? '/questions/review' : '/materials'}>
          <span className="action-icon">
            {isReviewer ? <ShieldCheck size={18} /> : <Upload size={18} />}
          </span>
          <span className="action-title">
            {isReviewer ? 'Review & Approve' : 'Course Materials'}
          </span>
          <span className="action-desc">
            {isReviewer
              ? `${data?.stats.pendingQuestionsCount ?? 0} questions awaiting review.`
              : `${data?.stats.materialsCount ?? 0} course PDFs indexed.`}
          </span>
          <span className="action-arrow"><ArrowRight size={16} /></span>
        </Link>

        <Link className="action-card" to="/papers/generate">
          <span className="action-icon"><FileText size={18} /></span>
          <span className="action-title">Generate Paper</span>
          <span className="action-desc">
            {data ? `${data.stats.papersCount} papers prepared.` : 'Prepare an examination paper.'}
          </span>
          <span className="action-arrow"><ArrowRight size={16} /></span>
        </Link>
      </div>

      <div className="lower-grid">
        <section className="panel">
          <div className="panel-head">
            <div className="panel-title-wrap">
              <span className="panel-symbol"><BookOpen size={18} /></span>
              <div>
                <h2 className="panel-title">Recent Courses &amp; Papers</h2>
                <p className="panel-desc">Live institution records from PostgreSQL</p>
              </div>
            </div>
            <span className="tag">{data?.stats.coursesCount ?? 0} courses</span>
          </div>

          {!data || (data.recentCourses.length === 0 && data.recentPapers.length === 0) ? (
            <div className="empty-workspace">
              <div className="empty-copy">
                <h3>No courses yet</h3>
                <p>Create your first course in Courses &amp; Units to begin uploading materials.</p>
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 12 }}>
              {data.recentCourses.map((c) => (
                <div
                  key={c.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 14px',
                    borderRadius: 12,
                    border: '1px solid var(--border)',
                    background: 'var(--surface-soft)'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>
                      {c.code} — {c.name}
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--muted)' }}>{c.department}</div>
                  </div>
                  <div className="badge">
                    {c._count.materials} PDFs · {c._count.questions} Qs
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panel-head">
            <div className="panel-title-wrap">
              <span className="panel-symbol" style={{ background: '#f0e6f1' }}>
                <Sparkles size={18} />
              </span>
              <div>
                <h2 className="panel-title">Quick Access</h2>
                <p className="panel-desc">Open a faculty workspace</p>
              </div>
            </div>
          </div>
          <div className="quick-grid">
            <Link className="quick-link" to="/materials">
              <Upload size={16} /><span>Upload Materials</span>
            </Link>
            <Link className="quick-link" to="/questions/generate">
              <Sparkles size={16} /><span>Generate Questions</span>
            </Link>
            <Link className="quick-link" to="/questions/bank">
              <Database size={16} /><span>Question Bank</span>
            </Link>
            <Link className="quick-link" to="/kai">
              <MessageSquare size={16} /><span>Kai Assistant</span>
            </Link>
            <Link className="quick-link" to="/patterns">
              <ClipboardList size={16} /><span>Exam Patterns</span>
            </Link>
            <Link className="quick-link" to="/papers">
              <Eye size={16} /><span>Question Papers</span>
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
