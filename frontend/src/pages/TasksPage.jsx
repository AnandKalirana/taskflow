import { useEffect, useState, useCallback } from 'react';
import { useTasks } from '../hooks/useTasks';
import TaskModal from '../components/common/TaskModal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import toast from 'react-hot-toast';

const TasksPage = () => {
  const { tasks, pagination, loading, fetchTasks, createTask, updateTask, deleteTask } = useTasks();

  const [query, setQuery] = useState({ page: 1, limit: 10, status: '', priority: '', search: '' });
  const [modal, setModal] = useState({ open: false, task: null });
  const [confirm, setConfirm] = useState({ open: false, id: null });

  const load = useCallback(() => {
    const params = Object.fromEntries(Object.entries(query).filter(([, v]) => v !== ''));
    fetchTasks(params);
  }, [query, fetchTasks]);

  useEffect(() => { load(); }, [load]);

  const handleSearchChange = (e) => {
    setQuery((p) => ({ ...p, search: e.target.value, page: 1 }));
  };

  const handleFilterChange = (e) => {
    setQuery((p) => ({ ...p, [e.target.name]: e.target.value, page: 1 }));
  };

  const handleSave = async (data) => {
    if (modal.task) {
      await updateTask(modal.task.id, data);
    } else {
      await createTask(data);
    }
    load();
  };

  const handleDelete = async () => {
    try {
      await deleteTask(confirm.id);
      setConfirm({ open: false, id: null });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Tasks</div>
          <div className="page-subtitle">Manage all your tasks</div>
        </div>
        <button className="btn btn-primary" onClick={() => setModal({ open: true, task: null })}>
          + New Task
        </button>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="search-input-wrap">
            <span className="search-icon">⌕</span>
            <input
              className="form-input"
              placeholder="Search tasks…"
              value={query.search}
              onChange={handleSearchChange}
            />
          </div>

          <select className="form-select" name="status" value={query.status} onChange={handleFilterChange} style={{ width: 140 }}>
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          <select className="form-select" name="priority" value={query.priority} onChange={handleFilterChange} style={{ width: 130 }}>
            <option value="">All priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center' }}>
            <span className="spinner" style={{ width: 24, height: 24 }} />
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: '2rem' }}>✦</div>
            <p>No tasks found. Try adjusting filters or create a new task.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Description</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Created</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t.id}>
                  <td style={{ fontWeight: 500 }} className="text-truncate">{t.title}</td>
                  <td style={{ color: 'var(--text-2)' }} className="text-truncate">
                    {t.description || <span style={{ color: 'var(--text-3)' }}>—</span>}
                  </td>
                  <td>
                    <span className={`badge badge-${t.status}`}>
                      {t.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge-${t.priority}`}>{t.priority}</span>
                  </td>
                  <td style={{ color: 'var(--text-2)', fontFamily: 'var(--mono)', fontSize: '0.8rem' }}>
                    {new Date(t.created_at).toLocaleDateString()}
                  </td>
                  <td>
                    <div className="flex-gap" style={{ justifyContent: 'flex-end' }}>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => setModal({ open: true, task: t })}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => setConfirm({ open: true, id: t.id })}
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
              Page {pagination.page} of {pagination.totalPages} — {pagination.total} total
            </span>
            <div className="pagination-btns">
              <button
                className="btn btn-ghost btn-sm"
                disabled={!pagination.hasPrev}
                onClick={() => setQuery((p) => ({ ...p, page: p.page - 1 }))}
              >
                ← Prev
              </button>
              <button
                className="btn btn-ghost btn-sm"
                disabled={!pagination.hasNext}
                onClick={() => setQuery((p) => ({ ...p, page: p.page + 1 }))}
              >
                Next →
              </button>
            </div>
          </div>
        )}
      </div>

      {modal.open && (
        <TaskModal
          task={modal.task}
          onClose={() => setModal({ open: false, task: null })}
          onSave={handleSave}
        />
      )}

      {confirm.open && (
        <ConfirmDialog
          message="Are you sure you want to delete this task? This action cannot be undone."
          onConfirm={handleDelete}
          onCancel={() => setConfirm({ open: false, id: null })}
        />
      )}
    </>
  );
};

export default TasksPage;