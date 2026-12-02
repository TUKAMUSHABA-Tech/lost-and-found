import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, Sparkles, AlertCircle, Lock, Mail } from 'lucide-react';

export default function LoginPage() {
  const { login, quickLoginAs } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get('redirect') || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please provide both your university email address and password.');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      navigate(redirectTarget);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleQuick = async (personaEmail) => {
    setError('');
    setLoading(true);
    try {
      await quickLoginAs(personaEmail);
      navigate(redirectTarget);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '520px', padding: '1.5rem 1rem' }}>
      <div className="card">
        
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div style={{
            width: '54px',
            height: '54px',
            borderRadius: '12px',
            backgroundColor: 'var(--primary-light)',
            color: 'var(--primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 0.75rem'
          }}>
            <LogIn size={28} />
          </div>
          <h1 style={{ fontSize: '1.75rem', color: 'var(--primary)', marginBottom: '0.25rem' }}>
            Sign In to UCU Portal
          </h1>
          <p style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>
            Access your lost &amp; found reports, claims, and campus notifications.
          </p>
        </div>

        {error && (
          <div className="alert alert-danger" role="alert">
            <AlertCircle size={18} />
            <div>{error}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="login_email" className="form-label">
              University Email Address <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }} />
              <input
                id="login_email"
                type="email"
                className="form-input"
                style={{ paddingLeft: '2.5rem' }}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="okello@ucu.ac.ug"
                required
                autoComplete="email"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="login_password" className="form-label">
              Password <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }} />
              <input
                id="login_password"
                type="password"
                className="form-input"
                style={{ paddingLeft: '2.5rem' }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                autoComplete="current-password"
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.5rem', padding: '0.75rem' }}
            disabled={loading}
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        {/* Quick Demo Logins for Examiners */}
        <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-light)', marginBottom: '0.75rem', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
            <Sparkles size={14} color="#d97706" /> 1-CLICK EXAM SCENARIO DEMO ACCOUNTS
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={() => handleQuick('okello@ucu.ac.ug')}
              className="btn btn-outline btn-sm"
              style={{ fontSize: '0.8rem', textAlign: 'left', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', padding: '0.5rem' }}
            >
              <strong>🔑 Okello Kenneth</strong>
              <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Student (Lost Keys)</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuick('namusoke@ucu.ac.ug')}
              className="btn btn-outline btn-sm"
              style={{ fontSize: '0.8rem', textAlign: 'left', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', padding: '0.5rem' }}
            >
              <strong>📸 Namusoke Grace</strong>
              <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Student (Found Keys)</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuick('admin@ucu.ac.ug')}
              className="btn btn-outline btn-sm"
              style={{ fontSize: '0.8rem', textAlign: 'left', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', padding: '0.5rem', borderColor: '#b91c1c' }}
            >
              <strong style={{ color: '#b91c1c' }}>🛡️ Administrator</strong>
              <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Reviews Claims</span>
            </button>

            <button
              type="button"
              onClick={() => handleQuick('mbabazi@ucu.ac.ug')}
              className="btn btn-outline btn-sm"
              style={{ fontSize: '0.8rem', textAlign: 'left', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', padding: '0.5rem' }}
            >
              <strong>🎒 Brian Mbabazi</strong>
              <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Student (Charger)</span>
            </button>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', color: 'var(--text-light)' }}>
          Don't have an account yet?{' '}
          <Link to={redirectTarget !== '/' ? `/register?redirect=${encodeURIComponent(redirectTarget)}` : '/register'} style={{ color: 'var(--primary)', fontWeight: 600 }}>
            Register as a Student
          </Link>
        </div>

      </div>
    </div>
  );
}
