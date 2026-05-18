import { useEffect, useState, useCallback } from 'react';
import { adminService } from '../services/admin.service';
import ConfirmDialog from '../components/common/ConfirmDialog';
import toast from 'react-hot-toast';

const AdminPage = () => {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [confirm, setConfirm] = useState({ open: false, id: null, name: '' });

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await adminService.getUsers({ page, limit: 10 });
      setUsers(data.data);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  const handleRoleChange = async (id, role) => {
    try {
      await adminService.updateRole(id, role);
      toast.success('Role updated');
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role } : u)));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update role');
    }
  };

  const handleDelete = async () => {
    try {
      await adminService.deleteUser(confirm.id);
      toast.success('User deleted');
      setConfirm({ open: false, id: null, name: '' });
      loadUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Admin Panel</div>
          <div className="page-subtitle">Manage all registered users and their roles</div>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center' }}>
            <span className="spinner" style={{ width: 24, height: 24 }} />
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td style={{ fontWeight: 500 }}>{u.name}</td>
                  <td style={{ color: 'var(--text-2)', fontFamily: 'var(--mono)', fontSize: '0.8rem' }}>
                    {u.email}
                  </td>
                  <td>
                    <select
                      className="form-select"
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      style={{ width: 100, padding: '4px 8px', fontSize: '0.8rem' }}
                    >
                      <option value="user">user</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td style={{ color: 'var(--text-2)', fontFamily: 'var(--mono)', fontSize: '0.8rem' }}>
                    {new Date(u.created_at).toLocaleDateString()}
                  </td>
                  <td>
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => setConfirm({ open: true, id: u.id, name: u.name })}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {pagination && (
          <div className="pagination">
            <span className="pagination-info">
              Page {pagination.page} of {pagination.totalPages} — {pagination.total} users
            </span>
            <div className="pagination-btns">
              <button
                className="btn btn-ghost btn-sm"
                disabled={!pagination.hasPrev}
                onClick={() => setPage((p) => p - 1)}
              >
                ← Prev
              </button>
              <button
                className="btn btn-ghost btn-sm"
                disabled={!pagination.hasNext}
                onClick={() => setPage((p) => p + 1)}
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>

      {confirm.open && (
        <ConfirmDialog
          message={`Delete user "${confirm.name}"? All their tasks will also be deleted.`}
          onConfirm={handleDelete}
          onCancel={() => setConfirm({ open: false, id: null, name: '' })}
        />
      )}
    </>
  );
};

export default AdminPage;