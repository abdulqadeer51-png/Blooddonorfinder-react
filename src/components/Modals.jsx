import { useEffect, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Droplet,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { BloodDropLogo } from './Artwork';
import { fetchDonorPhone } from '../services/donorService';

export function DonorDetailModal({ donor, currentUserId, onClose }) {
  if (!donor) return null;
  return (
    <DonorDetailContent
      key={donor.id}
      donor={donor}
      currentUserId={currentUserId}
      onClose={onClose}
    />
  );
}

function DonorDetailContent({ donor, currentUserId, onClose }) {
  const isOwner = Boolean(currentUserId && donor.ownerId === currentUserId);
  const canReadContact = donor.sharePhone || isOwner;
  const [phone, setPhone] = useState(donor.phone || '');
  const [loadingPhone, setLoadingPhone] = useState(!donor.phone && canReadContact);
  const [phoneError, setPhoneError] = useState('');

  useEffect(() => {
    if (donor.phone || !canReadContact) return;
    let active = true;
    fetchDonorPhone(donor.id)
      .then((value) => {
        if (!active) return;
        setPhone(value || '');
      })
      .catch((err) => {
        if (!active) return;
        setPhoneError(
          err?.code === 'permission-denied'
            ? 'Sign in or check rules to view phone.'
            : 'Phone number unavailable.'
        );
      })
      .finally(() => {
        if (active) setLoadingPhone(false);
      });
    return () => {
      active = false;
    };
  }, [donor.id, donor.phone, canReadContact]);

  const [imgFailed, setImgFailed] = useState(false);
  const showPhoto = Boolean(donor.photoUrl && !imgFailed);
  const cleanPhone = (phone || '').replace(/[^\d+]/g, '');
  const hasPhone = Boolean(cleanPhone);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Donor Details</h2>
          <button type="button" className="icon-circle-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
          {showPhoto ? (
            <div className="detail-photo-avatar">
              <img
                src={donor.photoUrl}
                alt={donor.fullName}
                onError={() => setImgFailed(true)}
              />
              <span className="detail-photo-blood">{donor.bloodGroup}</span>
            </div>
          ) : (
            <div className="big-blood-orb">{donor.bloodGroup}</div>
          )}
          <div>
            <h3 style={{ fontSize: 21, fontWeight: 800, marginBottom: 4 }}>{donor.fullName}</h3>
            <div className="donor-location" style={{ marginBottom: 8 }}>
              <MapPin size={14} className="red-icon" />
              <span>{donor.area ? `${donor.area}, ${donor.city}` : donor.city}</span>
            </div>
            <span className={`avail-badge ${donor.available ? '' : 'unavailable'}`}>
              <span className="dot" />
              {donor.available ? 'Available to donate' : 'Currently unavailable'}
            </span>
          </div>
        </div>

        <div className="info-grid-2">
          <div className="info-tile">
            <div className="info-tile-label">Blood Group</div>
            <div className="info-tile-value" style={{ color: 'var(--text-red)' }}>
              {donor.bloodGroup}
            </div>
          </div>
          <div className="info-tile">
            <div className="info-tile-label">Phone Privacy</div>
            <div className="info-tile-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {donor.sharePhone ? (
                <>
                  <ShieldCheck size={15} color="#22C55E" />
                  Public
                </>
              ) : (
                <>
                  <Lock size={14} className="red-icon" />
                  Private
                </>
              )}
            </div>
          </div>
          <div className="info-tile">
            <div className="info-tile-label">Mobile Number</div>
            <div className="info-tile-value">
              {!canReadContact
                ? 'Hidden by donor'
                : loadingPhone
                  ? 'Loading...'
                  : phone || phoneError || 'Not added'}
            </div>
          </div>
          <div className="info-tile">
            <div className="info-tile-label">Posted On</div>
            <div className="info-tile-value">{donor.postedAt}</div>
          </div>
        </div>

        {hasPhone && canReadContact ? (
          <div className="input-stack">
            <a href={`tel:${cleanPhone}`} className="btn-primary-gloss full">
              <Phone size={18} />
              <span>Call Donor</span>
            </a>
            <a
              href={`https://wa.me/${cleanPhone.replace(/\+/g, '')}?text=${encodeURIComponent(
                `Assalam o Alaikum ${donor.fullName}, I found your ${donor.bloodGroup} blood donor listing on Blood Donor Finder.`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="btn-outline-red full"
            >
              <MessageCircle size={18} />
              <span>Send WhatsApp Message</span>
            </a>
          </div>
        ) : (
          <div
            style={{
              padding: '13px 16px',
              borderRadius: 14,
              background: 'var(--bg-input)',
              border: '1px solid var(--border-card)',
              color: 'var(--text-secondary)',
              fontSize: 13.5,
              fontWeight: 600,
              textAlign: 'center',
            }}
          >
            {!canReadContact
              ? 'This donor has chosen to keep their phone number private.'
              : loadingPhone
                ? 'Fetching donor contact from Firestore...'
                : phoneError || 'No contact phone number was saved for this listing.'}
          </div>
        )}
      </div>
    </div>
  );
}

export function PreviewListingModal({ draft, onClose, onConfirmPublish }) {
  if (!draft) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Listing Preview</h2>
          <button type="button" className="icon-circle-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="glass-card post-card" style={{ marginBottom: 20 }}>
          <div className="post-card-top">
            <div className="post-card-main">
              <div className="big-blood-orb">{draft.bloodGroup}</div>
              <div>
                <h3 className="donor-name" style={{ fontSize: 18 }}>
                  {draft.fullName}
                </h3>
                <div className="donor-location" style={{ marginBottom: 8 }}>
                  <MapPin size={14} className="red-icon" />
                  <span>{draft.area ? `${draft.area}, ${draft.city}` : draft.city}</span>
                </div>
                <span className={`avail-badge ${draft.available ? '' : 'unavailable'}`}>
                  <span className="dot" />
                  {draft.available ? 'Available to donate' : 'Paused'}
                </span>
              </div>
            </div>
          </div>
          <div className="post-card-footer">
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13.5, fontWeight: 700 }}>
              {draft.sharePhone ? (
                <>
                  <Phone size={15} className="red-icon" />
                  {draft.phone}
                </>
              ) : (
                <>
                  <Lock size={15} className="red-icon" />
                  Phone Private
                </>
              )}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13.5, fontWeight: 700 }}>
              <Droplet size={15} className="red-icon" fill="currentColor" />
              {draft.bloodGroup}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button type="button" className="btn-outline-red full" onClick={onClose}>
            Keep Editing
          </button>
          <button
            type="button"
            className="btn-primary-gloss full"
            onClick={() => {
              onConfirmPublish(draft);
              onClose();
            }}
          >
            Publish Now
          </button>
        </div>
      </div>
    </div>
  );
}

export function EditProfileModal({ open, user, onClose, onSave }) {
  if (!open) return null;
  return <EditProfileForm user={user} onClose={onClose} onSave={onSave} />;
}

function EditProfileForm({ user, onClose, onSave }) {
  const [fullName, setFullName] = useState(user.fullName);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone || '');
  const [city, setCity] = useState(user.city || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...user,
      fullName: fullName.trim() || user.fullName,
      email: email.trim() || user.email,
      phone: phone.trim(),
      city: city.trim() || 'Peshawar',
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Edit Profile</h2>
          <button type="button" className="icon-circle-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form className="input-stack" onSubmit={handleSubmit}>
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
            />
          </div>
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
            />
          </div>
          <div className="input-group">
            <span className="input-icon">
              <Phone size={18} />
            </span>
            <input
              type="tel"
              className="styled-input"
              placeholder="Mobile Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div className="input-group">
            <span className="input-icon">
              <MapPin size={18} />
            </span>
            <input
              type="text"
              className="styled-input"
              placeholder="City"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-primary-gloss full" style={{ marginTop: 8 }}>
            <CheckCircle2 size={18} />
            <span>Save Changes</span>
          </button>
        </form>
      </div>
    </div>
  );
}

export function AuthModal({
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

        {error && (
          <div
            style={{
              marginBottom: 14,
              padding: '10px 14px',
              borderRadius: 12,
              background: 'var(--bg-danger-soft)',
              border: '1px solid rgba(255,42,61,0.5)',
              color: 'var(--text-red-soft)',
              fontSize: 13,
              fontWeight: 700,
              textAlign: 'left',
            }}
          >
            {error}
          </div>
        )}

        {info && (
          <div
            style={{
              marginBottom: 14,
              padding: '10px 14px',
              borderRadius: 12,
              background: 'var(--badge-avail-bg)',
              border: '1px solid var(--badge-avail-border)',
              color: 'var(--badge-avail-text)',
              fontSize: 13,
              fontWeight: 700,
              textAlign: 'left',
            }}
          >
            {info}
          </div>
        )}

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
                style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-red-soft)' }}
              >
                Forgot password?
              </button>
            </div>
          )}

          <button
            type="submit"
            className="btn-primary-gloss full"
            style={{ marginTop: 4, opacity: loading ? 0.72 : 1 }}
            disabled={loading}
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            margin: '12px 0',
            color: 'var(--text-muted)',
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          <span style={{ flex: 1, height: 1, background: 'var(--border-divider)' }} />
          OR
          <span style={{ flex: 1, height: 1, background: 'var(--border-divider)' }} />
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
          style={{
            marginTop: 14,
            fontSize: 13.5,
            fontWeight: 700,
            color: 'var(--text-red-soft)',
          }}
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

export function NotificationsDropdown({ open, notifications, onMarkAllRead, onClose }) {
  if (!open) return null;

  return (
    <div className="notif-dropdown">
      <div className="modal-header" style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Bell size={18} className="red-icon" />
          <h3 style={{ fontSize: 16, fontWeight: 800 }}>Notifications</h3>
        </div>
        <button
          type="button"
          onClick={onMarkAllRead}
          style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-red-soft)' }}
        >
          Mark all read
        </button>
      </div>
      {notifications.map((item) => (
        <div
          key={item.id}
          className="notif-item"
          style={
            item.unread
              ? { borderColor: 'rgba(255,42,61,0.45)', background: 'var(--bg-danger-soft)' }
              : undefined
          }
        >
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: '50%',
              background: item.unread ? '#FF2A3D' : 'var(--text-muted)',
              marginTop: 6,
              flexShrink: 0,
            }}
          />
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 800, marginBottom: 2 }}>{item.title}</div>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 4 }}>
              {item.message}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{item.time}</div>
          </div>
        </div>
      ))}
      <button
        type="button"
        className="btn-outline-red full"
        style={{ marginTop: 10, padding: '8px 14px', fontSize: 12.5 }}
        onClick={onClose}
      >
        Close
      </button>
    </div>
  );
}
