import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GoogleLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  // ======================
  // EMAIL LOGIN
  // ======================
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await login(form);

      toast.success('Welcome back!');

      navigate('/dashboard', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  // ======================
  // GOOGLE LOGIN (FIXED SAFE VERSION)
  // ======================
  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const res = await fetch('http://localhost:5000/api/v1/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: credentialResponse.credential,
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json?.message || 'Google login failed');
      }

      const payload = json?.data || json;

      const token = payload?.token;
      const user = payload?.user;

      if (!token || !user) {
        throw new Error('Invalid server response');
      }

      // IMPORTANT: use SAME storage format as email login
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      toast.success('Logged in with Google');

      // force full sync redirect (avoids React timing bugs)
      window.location.href = '/dashboard';

    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Google login failed');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">

        <div className="auth-logo">
          <h1>Task<em>Flow</em></h1>
          <p>Sign in to your account</p>
        </div>

        {/* GOOGLE LOGIN */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => toast.error('Google Login Failed')}
          />
        </div>

        <div style={{
          textAlign: 'center',
          margin: '10px 0',
          fontSize: '0.8rem',
          color: '#888'
        }}>
          OR
        </div>

        {/* EMAIL LOGIN */}
        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              className="form-input"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="form-input"
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>

        </form>

        <p style={{
          marginTop: 20,
          textAlign: 'center',
          fontSize: '0.875rem',
          color: 'var(--text-2)'
        }}>
          No account? <Link to="/register">Create one</Link>
        </p>

      </div>
    </div>
  );
};

export default LoginPage;