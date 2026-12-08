import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export function UnauthorizedPage() {
  return (
    <div className="center-page">
      <div className="content-panel" style={{ maxWidth: 520, textAlign: 'center', padding: 38 }}>
        <div className="brand" style={{ justifyContent: 'center' }}>
          <span className="brand-name">BloomIQ</span>
        </div>
        <div
          style={{
            margin: '28px auto 12px',
            width: 52,
            height: 52,
            borderRadius: 16,
            background: '#f8e7df',
            color: '#8b6553',
            display: 'grid',
            placeItems: 'center'
          }}
        >
          <ShieldAlert size={24} />
        </div>
        <h1 className="page-title" style={{ fontSize: 30 }}>
          Access unavailable
        </h1>
        <p className="page-subtitle" style={{ marginInline: 'auto' }}>
          Your current account role does not have permission to view this page.
        </p>
        <div className="form-actions" style={{ justifyContent: 'center' }}>
          <Link className="btn btn-primary" to="/dashboard">
            Return to Dashboard
          </Link>
          <Link className="btn btn-plain" to="/sign-in">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
