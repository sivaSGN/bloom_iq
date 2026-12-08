import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function SignInPage() {
  const { user, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate('/dashboard');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to sign in');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-intro">
        <div className="auth-intro-inner">
          <div className="brand">
            <span className="brand-name">BloomIQ</span>
          </div>
          <div className="page-eyebrow">FACULTY WORKSPACE</div>
          <h1>Welcome to your academic workspace.</h1>
          <p>
            Access courses, upload materials, generate Bloom&apos;s Taxonomy questions, and prepare
            validated examination papers.
          </p>
        </div>
      </section>

      <section className="auth-side">
        <div className="auth-card">
          <div className="brand">
            <span className="brand-name">BloomIQ</span>
          </div>
          <h2>Sign in</h2>
          <p>Enter your faculty account details to continue.</p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="field">
              Email address
              <input
                type="email"
                required
                autoComplete="username"
                placeholder="faculty@institution.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            <label className="field">
              Password
              <input
                type="password"
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>

            <button className="btn btn-primary auth-submit" type="submit" disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign in'} <ArrowRight size={16} />
            </button>
          </form>

          <div className="auth-footer">
            Need an account?{' '}
            <Link to="/sign-up" style={{ color: '#345d42', fontWeight: 700 }}>
              Sign up
            </Link>{' '}
            ·{' '}
            <Link to="/" style={{ color: '#345d42', fontWeight: 700 }}>
              Home
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
