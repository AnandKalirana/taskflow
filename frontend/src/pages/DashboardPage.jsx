import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../hooks/useTasks';

const StatCard = ({ label, value, color }) => (
  <div className="stat-card">
    <div className="stat-label">{label}</div>
    <div className="stat-value" style={{ color }}>{value ?? '—'}</div>
  </div>
);

const DashboardPage = () => {
  const { user } = useAuth();
  const { tasks, stats, fetchTasks, fetchStats } = useTasks();

  useEffect(() => {
    fetchTasks({ limit: 5, page: 1 });
    fetchStats();
  }, [fetchTasks, fetchStats]);

  const statusColor = {
    pending: 'var(--yellow)',
    in_progress: 'var(--accent)',
    completed: 'var(--green)',
  };

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Welcome, {user?.name?.split(' ')[0]} 👋</div>
          <div className="page-subtitle">Here's what's happening with your tasks.</div>
        </div>
        <Link to="/tasks">
          <button className="btn btn-primary">+ New Task</button>
        </Link>
      </div>

      <div className="stats-row">
        <StatCard label="Total Tasks" value={stats?.total} color="var(--text)" />
        <StatCard label="Pending" value={stats?.pending} color="var(--yellow)" />
        <StatCard label="In Progress" value={stats?.in_progress} color="var(--accent)" />
        <StatCard label="Completed" value={stats?.completed} color="var(--green)" />
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <span style={{ fontWeight: 600, fontSize: '0.9375rem' }}>Recent Tasks</span>
          <Link to="/tasks" style={{ fontSize: '0.8125rem' }}>View all →</Link>
        </div>

        {tasks.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: '2rem' }}>✦</div>
            <p>No tasks yet. <Link to="/tasks">Create your first task</Link></p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t.id}>
                  <td className="text-truncate">{t.title}</td>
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
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
};

export default DashboardPage;