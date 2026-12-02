import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus, AlertCircle } from 'lucide-react';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get('redirect') || '/';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [studentId, setStudentId] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name || name.trim().length < 2) {
      setError('Please provide your full legal or campus name.');
      return;
    }
    if (!email || !email.includes('@')) {
      setError('Please provide a valid email address (preferably your @ucu.ac.ug student email).');
      return;
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters long for account security.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter them carefully.');
      return;
    }

    setLoading(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        student_id: studentId.trim() || null,
        phone: phone.trim() || null,
        password,
        confirmPassword
      });
      navigate(redirectTarget);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '580px', padding: '1.5rem 1rem' }}>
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
            <UserPlus size={28} />
          </div>
          <h1 style={{ fontSize: '1.75rem', color: 'var(--primary)', marginBottom: '0.25rem' }}>
            Register Student Account
          </h1>
          <p style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>
            Join the Uganda Christian University Lost and Found network.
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
            <label htmlFor="reg_name" className="form-label">
              Full Legal Name <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <input
              id="reg_name"
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Okello Kenneth"
              autoComplete="name"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg_email" className="form-label">
              Student Email Address <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <input
              id="reg_email"
              type="email"
              inputMode="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="okello@ucu.ac.ug"
              autoComplete="email"
              required
            />
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="reg_student_id" className="form-label">
                Student ID Number
              </label>
              <input
                id="reg_student_id"
                type="text"
                className="form-input"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="e.g. S23B14/042"
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg_phone" className="form-label">
                Mobile / WhatsApp
              </label>
              <input
                id="reg_phone"
                type="tel"
                inputMode="tel"
                className="form-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+256772123456"
                autoComplete="tel"
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label htmlFor="reg_password" className="form-label">
                Password <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <input
                id="reg_password"
                type="password"
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                autoComplete="new-password"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg_confirm" className="form-label">
                Confirm Password <span style={{ color: 'var(--danger)' }}>*</span>
              </label>
              <input
                id="reg_confirm"
                type="password"
                className="form-input"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm password"
                autoComplete="new-password"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.75rem', padding: '0.75rem' }}
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Complete Registration'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', color: 'var(--text-light)' }}>
          Already have an account?{' '}
          <Link to={redirectTarget !== '/' ? `/login?redirect=${encodeURIComponent(redirectTarget)}` : '/login'} style={{ color: 'var(--primary)', fontWeight: 600 }}>
            Sign in here
          </Link>
        </div>

      </div>
    </div>
  );
}
