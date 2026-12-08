import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Database,
  FileText,
  Files,
  GraduationCap,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  Sparkles,
  Upload,
  Users
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { Role } from '../../types';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  roles?: Role[];
}

interface NavGroup {
  caption: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    caption: 'Overview',
    items: [{ to: '/dashboard', label: 'Dashboard', icon: <Home size={18} /> }]
  },
  {
    caption: 'Academic Management',
    items: [
      { to: '/courses', label: 'Courses & Units', icon: <BookOpen size={18} /> },
      { to: '/materials', label: 'Course Materials', icon: <Upload size={18} /> },
      { to: '/questions/bank', label: 'Question Bank', icon: <Database size={18} /> }
    ]
  },
  {
    caption: 'Question & Paper Workflow',
    items: [
      { to: '/questions/generate', label: 'Generate Questions', icon: <Sparkles size={18} /> },
      {
        to: '/questions/review',
        label: 'Review & Approve',
        icon: <CheckCircle2 size={18} />,
        roles: ['CC', 'MC', 'PC', 'ADMIN']
      },
      { to: '/patterns', label: 'Exam Patterns', icon: <ClipboardList size={18} /> },
      { to: '/papers/generate', label: 'Generate Paper', icon: <FileText size={18} /> },
      { to: '/papers', label: 'Question Papers', icon: <Files size={18} /> }
    ]
  },
  {
    caption: 'AI Assistance',
    items: [{ to: '/kai', label: 'Kai — AI Assistant', icon: <MessageSquare size={18} /> }]
  },
  {
    caption: 'Administration',
    items: [
      {
        to: '/admin/users',
        label: 'User Management',
        icon: <Users size={18} />,
        roles: ['ADMIN']
      }
    ]
  }
];

const ROLE_LABELS: Record<Role, string> = {
  FACULTY: 'Faculty',
  CC: 'Course Coordinator',
  MC: 'Module Coordinator',
  PC: 'Program Coordinator',
  ADMIN: 'Administrator'
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    document.body.classList.toggle('sidebar-collapsed', collapsed);
    return () => document.body.classList.remove('sidebar-collapsed');
  }, [collapsed]);

  const handleLogout = () => {
    logout();
    navigate('/sign-in');
  };

  return (
    <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`} id="sidebar" aria-label="Workspace sidebar">
        <div className="sidebar-head">
          <div className="brand">
            <span className="brand-name">BloomIQ</span>
          </div>
          <button
            className="sidebar-collapse"
            type="button"
            title="Collapse navigation"
            onClick={() => setCollapsed((c) => !c)}
          >
            <Menu size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {NAV_GROUPS.map((group) => {
            const visibleItems = group.items.filter(
              (item) => !item.roles || (user && item.roles.includes(user.role))
            );
            if (!visibleItems.length) return null;
            return (
              <section key={group.caption} className="nav-section">
                <div className="nav-caption">{group.caption}</div>
                {visibleItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  >
                    <span className="nav-ico">{item.icon}</span>
                    <span className="nav-label">{item.label}</span>
                  </NavLink>
                ))}
              </section>
            );
          })}
        </nav>

        <div className="sidebar-foot">
          <button
            type="button"
            className="btn btn-plain btn-small"
            data-action="logout"
            onClick={handleLogout}
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      <button
        type="button"
        className={`sidebar-backdrop ${mobileOpen ? 'active' : ''}`}
        aria-label="Close navigation"
        onClick={() => setMobileOpen(false)}
      />

      <div className="main-column">
        <header className="topbar">
          <button
            type="button"
            className="mobile-menu"
            aria-label="Open navigation"
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={20} />
          </button>

          <div className="topbar-spacer" />

          <div className="session-pill">
            <span className="session-symbol">
              <GraduationCap size={17} />
            </span>
            <span className="session-copy">
              <span className="session-label">{user?.name}</span>
              <span className="session-role">{user ? ROLE_LABELS[user.role] : ''}</span>
            </span>
          </div>
        </header>

        <main className="page-main" id="main-content">
          {children}
        </main>
      </div>
    </div>
  );
}
