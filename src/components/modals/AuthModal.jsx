import { useState } from 'react';
import { Lock, Mail, User, X } from 'lucide-react';
import { BloodDropLogo } from '../common';

export default function AuthModal({
  open,
  onClose,
  onEmailSignIn,
  onEmailSignUp,
  onGoogleSignIn,
  onResetPassword,
}) {
  const [mode, setMode] = useState('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    if (mode === 'signup' && !fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    setLoading(true);
    try {
      if (mode === 'login') {
        await onEmailSignIn(email, password);
      } else {
        await onEmailSignUp({ fullName, email, password });
      }
      setPassword('');
    } catch (err) {
      setError(err?.friendlyMessage || err?.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setInfo('');
    setLoading(true);
    try {
      await onGoogleSignIn();
    } catch (err) {
      setError(err?.friendlyMessage || err?.message || 'Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async () => {
    setError('');
    setInfo('');
    if (!email.trim()) {
      setError('Enter your email address first to reset your password.');
      return;
    }
    setLoading(true);
    try {
      await onResetPassword(email);
      setInfo('Password reset link sent to your email.');
    } catch (err) {
      setError(err?.friendlyMessage || err?.message || 'Could not send reset email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        style={{ textAlign: 'center', position: 'relative' }}
        onClick={(e) => e.stopPropagation()}
      >
        {onClose && (
          <button
            type="button"
            className="icon-circle-btn"
            onClick={onClose}
            aria-label="Close"
            style={{ position: 'absolute', top: 18, right: 18, width: 36, height: 36 }}
          >
            <X size={16} />
          </button>
        )}

        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
          <BloodDropLogo size={46} showCross idSuffix="auth" />
        </div>
        <h2 className="modal-title" style={{ marginBottom: 2 }}>
          {mode === 'login' ? 'Welcome Back' : 'Join the Network'}
        </h2>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 14 }}>
          Sign in with your Firebase account to sync with the Blood Donor Finder app.
        </p>

        {error && <div className="alert-banner error">{error}</div>}
        {info && <div className="alert-banner success">{info}</div>}

        <form className="input-stack" onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <div className="input-group">
              <span className="input-icon">
                <User size={18} />
              </span>
              <input
                type="text"
                className="styled-input"
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={loading}
              />
            </div>
          )}
          <div className="input-group">
            <span className="input-icon">
              <Mail size={18} />
            </span>
            <input
              type="email"
              className="styled-input"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              autoComplete="email"
            />
          </div>
          <div className="input-group">
            <span className="input-icon">
              <Lock size={18} />
            </span>
            <input
              type="password"
              className="styled-input"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
          </div>

          {mode === 'login' && (
            <div style={{ textAlign: 'right', marginTop: -4 }}>
              <button
                type="button"
                onClick={handleForgot}
                disabled={loading}
                className="text-link-btn"
              >
                Forgot password?
              </button>
            </div>
          )}

          <button type="submit" className="btn-primary-gloss full" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="or-divider">
          <span />
          OR
          <span />
        </div>

        <button
          type="button"
          className="btn-outline-red full"
          onClick={handleGoogle}
          disabled={loading}
        >
          Continue with Google
        </button>

        <button
          type="button"
          className="text-link-btn"
          style={{ marginTop: 14, fontSize: 13.5 }}
          onClick={() => {
            setError('');
            setInfo('');
            setMode((m) => (m === 'login' ? 'signup' : 'login'));
          }}
        >
          {mode === 'login'
            ? "Don't have an account? Sign Up"
            : 'Already have an account? Sign In'}
        </button>
      </div>
    </div>
  );
}
