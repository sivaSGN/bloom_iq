import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, BookOpen, FileText, MessageSquare, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function HomePage() {
  const { user } = useAuth();
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="landing-page">
      <header className="landing-top">
        <div className="brand">
          <span className="brand-name">BloomIQ</span>
        </div>
        <div style={{ display: 'flex', gap: '9px' }}>
          <Link className="btn btn-plain" to="/sign-in">
            Sign in
          </Link>
          <Link className="btn btn-primary" to="/sign-up">
            Create faculty account <ArrowRight size={16} />
          </Link>
        </div>
      </header>

      <div className="landing-hero">
        <section className="hero">
          <div className="hero-copy">
            <div className="hero-kicker">BLOOMIQ · FACULTY ACADEMIC WORKSPACE</div>
            <h2 className="hero-title">Generate Bloom&apos;s-aligned exam papers.</h2>
            <p className="hero-text">
              Upload course PDFs, chat with Kai, generate Bloom&apos;s Taxonomy questions, review
              for academic approval, and assemble validated examination papers.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-primary" to="/sign-in">
                Open workspace <ArrowRight size={16} />
              </Link>
              <Link className="btn btn-plain" to="/sign-up">
                Register faculty account
              </Link>
            </div>
          </div>
        </section>

        <div className="action-grid">
          <Link className="action-card" to="/sign-in">
            <span className="action-icon"><BookOpen size={18} /></span>
            <span className="action-title">Courses &amp; Materials</span>
            <span className="action-desc">Organize courses, units, and indexed PDF syllabi.</span>
            <span className="action-arrow"><ArrowRight size={16} /></span>
          </Link>
          <Link className="action-card" to="/sign-in">
            <span className="action-icon"><Sparkles size={18} /></span>
            <span className="action-title">Bloom&apos;s Generation</span>
            <span className="action-desc">AI-assisted questions grounded in your course PDFs.</span>
            <span className="action-arrow"><ArrowRight size={16} /></span>
          </Link>
          <Link className="action-card" to="/sign-in">
            <span className="action-icon"><MessageSquare size={18} /></span>
            <span className="action-title">Kai Assistant</span>
            <span className="action-desc">Ask questions across uploaded materials with citations.</span>
            <span className="action-arrow"><ArrowRight size={16} /></span>
          </Link>
          <Link className="action-card" to="/sign-in">
            <span className="action-icon"><FileText size={18} /></span>
            <span className="action-title">Examination Papers</span>
            <span className="action-desc">Assemble, validate, and export printable question papers.</span>
            <span className="action-arrow"><ArrowRight size={16} /></span>
          </Link>
        </div>
      </div>

      <footer className="landing-foot">
        <span>BloomIQ</span>
        <span>Faculty Question Paper Platform</span>
      </footer>
    </div>
  );
}
