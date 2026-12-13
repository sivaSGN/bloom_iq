import { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import { useToast } from '../context/ToastContext';
import { CustomSelect } from '../components/ui/CustomSelect';
import type { Role, User } from '../types';

export function UsersPage() {
  const { showToast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadUsers() {
    setLoading(true);
    try {
      const res = await apiFetch<{ users: User[] }>('/users');
      setUsers(res.users);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function handleRoleChange(id: string, role: Role) {
    try {
      await apiFetch(`/users/${id}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role })
      });
      showToast('User role updated');
      loadUsers();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Role update failed');
    }
  }

  async function handleToggleActive(id: string, active: boolean) {
    try {
      await apiFetch(`/users/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ active })
      });
      showToast(active ? 'User activated' : 'User deactivated');
      loadUsers();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Status update failed');
    }
  }

  return (
    <>
      <div className="page-eyebrow">ADMINISTRATION</div>
      <div className="page-title-row">
        <div>
          <h1 className="page-title">User Management</h1>
          <p className="page-subtitle">Assign Faculty, CC, MC, PC, and Administrator roles.</p>
        </div>
      </div>

      <section className="content-panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Role</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="table-empty">Loading users…</td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 600 }}>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.department || '—'}</td>
                    <td>
                      <CustomSelect
                        compact
                        value={u.role}
                        ariaLabel={`Role for ${u.name}`}
                        style={{ minWidth: 190 }}
                        onChange={(val) => handleRoleChange(u.id, val as Role)}
                        options={[
                          { value: 'FACULTY', label: 'FACULTY' },
                          { value: 'CC', label: 'CC (Course Coordinator)' },
                          { value: 'MC', label: 'MC (Module Coordinator)' },
                          { value: 'PC', label: 'PC (Program Coordinator)' },
                          { value: 'ADMIN', label: 'ADMIN' }
                        ]}
                      />
                    </td>
                    <td>
                      <span className={`badge ${u.active ? 'badge-success' : 'badge-danger'}`}>
                        {u.active ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-plain btn-small"
                        onClick={() => handleToggleActive(u.id, !u.active)}
                      >
                        {u.active ? 'Disable' : 'Enable'}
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
