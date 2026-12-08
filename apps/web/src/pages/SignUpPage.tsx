import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function SignUpPage() {
  const { user, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        department: department.trim() || undefined
      });
      showToast('Faculty account created');
      navigate('/dashboard');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to create account');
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
          <div className="page-eyebrow">BLOOMIQ</div>
          <h1>Create your faculty account.</h1>
          <p>Register to upload course materials, generate questions, and assemble exam papers.</p>
        </div>
      </section>

      <section className="auth-side">
        <div className="auth-card">
          <div className="brand">
            <span className="brand-name">BloomIQ</span>
          </div>
          <h2>Create account</h2>
          <p>New accounts are provisioned with Faculty access.</p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="field">
              Full name
              <input
                type="text"
                required
                placeholder="Dr. Priya Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>

            <label className="field">
              Email address
              <input
                type="email"
                required
                placeholder="name@institution.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            <label className="field">
              Department
              <input
                type="text"
                placeholder="Computer Science"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              />
            </label>

            <label className="field">
              Password (min 8 characters)
              <input
                type="password"
                required
                minLength={8}
                placeholder="Create a strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>

            <button className="btn btn-primary auth-submit" type="submit" disabled={submitting}>
              {submitting ? 'Creating account…' : 'Create account'} <ArrowRight size={16} />
            </button>
          </form>

          <div className="auth-footer">
            <Link to="/sign-in" style={{ color: '#345d42', fontWeight: 700 }}>
              Return to sign in
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
