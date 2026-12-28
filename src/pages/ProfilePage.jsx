import { useRef } from 'react';
import {
  ArrowLeft,
  Camera,
  ChevronRight,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Moon,
  Pencil,
  Phone,
  Settings,
  ShieldCheck,
  Sun,
  User,
} from 'lucide-react';
import { BannerWaves, BloodDropLogo, EcgLine, GlowingDropHandsIllustration } from '../components/Artwork';
import { GlossySwitch } from '../components/UiAtoms';

export default function ProfilePage({
  theme,
  user,
  isSignedIn = true,
  onToggleTheme,
  onBack,
  onEditProfile,
  onUploadPhoto,
  onLogout,
  onSignInClick,
  onGoDonate,
}) {
  const fileRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onUploadPhoto(file);
    e.target.value = '';
  };

  return (
    <div className="page-stack page-enter">
      {/* Page Header */}
      <div className="page-header-row">
        <div className="page-header-left">
          <button
            type="button"
            className="icon-circle-btn"
            onClick={onBack}
            aria-label="Back to home"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="page-title">My Profile</h1>
        </div>
        <button
          type="button"
          className="icon-circle-btn"
          onClick={onEditProfile}
          aria-label="Edit profile settings"
        >
          <Settings size={19} />
        </button>
      </div>

      {/* Main Profile Grid */}
      <div className="profile-layout">
        {/* Profile Hero Card */}
        <section className="profile-hero-card">
          <div style={{ position: 'absolute', top: 22, left: 22, opacity: 0.72 }} aria-hidden="true">
            <BloodDropLogo size={54} showCross idSuffix={`prof-drop-${theme}`} />
          </div>
          <EcgLine
            className="profile-ecg-bg"
            stroke={theme === 'dark' ? '#FF4759' : '#E00018'}
            opacity={0.7}
          />

          <div className="profile-avatar-outer">
            <div className="profile-avatar-inner">
              {user.photoUrl ? (
                <img src={user.photoUrl} alt={user.fullName} />
              ) : (
                <User size={58} fill="currentColor" strokeWidth={1.4} />
              )}
            </div>
            <button
              type="button"
              className="profile-cam-btn"
              onClick={() => fileRef.current?.click()}
              aria-label="Change profile picture"
              title="Upload photo"
            >
              <Camera size={16} />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleFileChange}
            />
          </div>

          <h2 className="profile-name">{user.fullName}</h2>
          <div className="profile-email">
            <Mail size={15} />
            <span>{user.email}</span>
          </div>
          <button type="button" className="profile-edit-btn" onClick={onEditProfile}>
            <Pencil size={15} />
            <span>Edit Profile</span>
          </button>
        </section>

        {/* Right Details Stack */}
        <div className="profile-right-stack">
          {/* Personal Details Card */}
          <section className="glass-card form-card">
            <div className="card-section-header" style={{ marginBottom: 8 }}>
              <div className="gloss-icon-badge round">
                <User size={22} fill="currentColor" />
              </div>
              <div>
                <h2 className="card-section-title">Personal Details</h2>
                <p className="card-section-sub">Your personal information</p>
              </div>
            </div>

            <div className="detail-row">
              <div className="detail-row-left">
                <span className="detail-row-icon">
                  <User size={18} />
                </span>
                <div>
                  <div className="detail-row-label">Full Name</div>
                </div>
              </div>
              <span className="detail-row-value">{user.fullName}</span>
            </div>

            <div className="detail-row">
              <div className="detail-row-left">
                <span className="detail-row-icon">
                  <Phone size={18} />
                </span>
                <div>
                  <div className="detail-row-label">Mobile Number</div>
                </div>
              </div>
              <span className="detail-row-value">
                {user.phone?.trim() ? user.phone : 'Not added yet'}
              </span>
            </div>

            <div className="detail-row">
              <div className="detail-row-left">
                <span className="detail-row-icon">
                  <MapPin size={18} />
                </span>
                <div>
                  <div className="detail-row-label">City</div>
                </div>
              </div>
              <span className="detail-row-value">{user.city || 'Not set'}</span>
            </div>
          </section>

          {/* Preferences & Security Card */}
          <section className="glass-card form-card">
            <div className="card-section-header" style={{ marginBottom: 8 }}>
              <div className="gloss-icon-badge round">
                <ShieldCheck size={22} />
              </div>
              <div>
                <h2 className="card-section-title">Preferences &amp; Security</h2>
                <p className="card-section-sub">Manage your app settings</p>
              </div>
            </div>

            <div className="detail-row">
              <div className="detail-row-left">
                <span className="detail-row-icon">
                  {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
                </span>
                <div>
                  <div className="detail-row-label">Dark Mode</div>
                  <div className="detail-row-sub">Switch between light and dark themes</div>
                </div>
              </div>
              <GlossySwitch
                checked={theme === 'dark'}
                onChange={onToggleTheme}
                label="Toggle dark mode"
              />
            </div>

            <button
              type="button"
              className="detail-row action-row-btn"
              onClick={isSignedIn ? onLogout : onSignInClick}
            >
              <div className="detail-row-left">
                <span className="detail-row-icon">
                  {isSignedIn ? <LogOut size={18} /> : <LogIn size={18} />}
                </span>
                <div>
                  <div className="detail-row-label">{isSignedIn ? 'Logout' : 'Sign In'}</div>
                  <div className="detail-row-sub">
                    {isSignedIn
                      ? 'Securely sign out of your account'
                      : 'Sign in with your Firebase account'}
                  </div>
                </div>
              </div>
              <ChevronRight size={20} color="var(--text-muted)" />
            </button>
          </section>

          {/* Be a Lifesaver Banner */}
          <section
            className="hero-banner hero-cta-banner"
            style={{ minHeight: 132, cursor: 'pointer' }}
            onClick={onGoDonate}
          >
            <BannerWaves theme={theme} />
            <div className="hero-art-left" style={{ transform: 'scale(0.84) translateY(8px)' }}>
              <GlowingDropHandsIllustration
                size={168}
                variant="single"
                idSuffix={`lifesaver-${theme}`}
              />
            </div>
            <div className="hero-banner-content align-right" style={{ padding: '22px 30px' }}>
              <h3 className="hero-heading" style={{ fontSize: 24, marginBottom: 4 }}>
                Be a Lifesaver
              </h3>
              <p className="hero-sub">Donate Blood, Save Lives ❤️</p>
            </div>
          </section>

          {/* Full-width Logout Button matching first screenshot */}
          <button
            type="button"
            className="btn-primary-gloss full"
            onClick={isSignedIn ? onLogout : onSignInClick}
          >
            {isSignedIn ? <LogOut size={18} /> : <LogIn size={18} />}
            <span>{isSignedIn ? 'Logout' : 'Sign In with Firebase'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
