import { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  Droplet,
  Eye,
  Heart,
  MapPin,
  Phone,
  Send,
  ShieldAlert,
  User,
} from 'lucide-react';
import { BannerWaves, BloodDropLogo, EcgLine, GlowingDropHandsIllustration } from '../components/Artwork';
import { BloodGroupSelector, GlossySwitch } from '../components/UiAtoms';

export default function DonatePage({
  theme,
  user,
  cooldown = { canPost: true, remainingDays: 0, lastPostDate: '', nextEligibleDate: '' },
  onBack,
  onPublish,
  onPreview,
  onGoMyPosts,
}) {
  const [fullName, setFullName] = useState(user.fullName || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [bloodGroup, setBloodGroup] = useState('A+');
  const [city, setCity] = useState(user.city || '');
  const [area, setArea] = useState('');
  const [available, setAvailable] = useState(true);
  const [sharePhone, setSharePhone] = useState(true);
  const [error, setError] = useState('');

  const buildDraft = () => ({
    fullName: fullName.trim() || 'Anonymous Donor',
    phone: phone.trim() || 'Not provided',
    bloodGroup,
    city: city.trim() || 'Peshawar',
    area: area.trim(),
    photoUrl: user.photoUrl || '',
    available,
    sharePhone,
    verified: true,
    postedAt: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    }),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!cooldown.canPost) {
      setError(
        `You already published a donation post on ${cooldown.lastPostDate}. Next post allowed on ${cooldown.nextEligibleDate}.`
      );
      return;
    }
    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!phone.trim()) {
      setError('Please enter your mobile number.');
      return;
    }
    if (!city.trim()) {
      setError('Please enter your city.');
      return;
    }
    setError('');
    onPublish(buildDraft());
    setArea('');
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
          <h1 className="page-title">Donate Blood</h1>
        </div>
        <div className="icon-circle-btn" aria-hidden="true">
          <BloodDropLogo size={24} showCross={false} idSuffix="donate-hdr" />
        </div>
      </div>

      {/* Hero Banner */}
      <section className="hero-banner">
        <BannerWaves theme={theme} />
        <EcgLine
          className="hero-ecg-pos"
          stroke={theme === 'dark' ? '#FF3A4D' : '#E00018'}
          opacity={theme === 'dark' ? 0.85 : 0.72}
        />
        <div className="hero-banner-content">
          <div className="hero-pill">
            <Heart size={13} fill="currentColor" />
            <span>Be Someone&apos;s Lifesaver</span>
          </div>
          <h2 className="hero-heading" style={{ fontSize: 'clamp(26px, 3.2vw, 38px)' }}>
            Donate Blood,
            <br />
            Save Lives <span aria-hidden="true">❤️</span>
          </h2>
          <p className="hero-sub">
            Register as an active donor and help patients and families in urgent medical need.
          </p>
        </div>
        <div className="hero-art-right">
          <GlowingDropHandsIllustration
            size={215}
            variant="single"
            idSuffix={`donate-${theme}`}
          />
        </div>
      </section>

      {/* 6-Month Donation Cooldown Notice */}
      {!cooldown.canPost && (
        <section className="cooldown-banner" role="alert">
          <div className="cooldown-header">
            <div className="cooldown-icon-box">
              <ShieldAlert size={24} />
            </div>
            <div>
              <h3 className="cooldown-title">6-Month Donation Cooldown Active</h3>
              <p className="cooldown-sub">
                For donor safety, blood donation is only allowed once every 6 months. You can publish your next listing after the cooldown ends.
              </p>
            </div>
          </div>
          <div className="cooldown-stats-row">
            <div className="cooldown-stat-tile">
              <span>Last Post Date</span>
              <strong>{cooldown.lastPostDate}</strong>
            </div>
            <div className="cooldown-stat-tile">
              <span>Next Eligible Date</span>
              <strong>{cooldown.nextEligibleDate}</strong>
            </div>
            <div className="cooldown-stat-tile accent">
              <span>Time Remaining</span>
              <strong>
                <Clock size={14} style={{ verticalAlign: '-2px', marginRight: 5 }} />
                {cooldown.remainingDays} {cooldown.remainingDays === 1 ? 'Day' : 'Days'}
              </strong>
            </div>
          </div>
          {onGoMyPosts && (
            <button type="button" className="btn-outline-red" onClick={onGoMyPosts}>
              View My Active Post
            </button>
          )}
        </section>
      )}

      {/* Form Grid */}
      <form className="page-stack" onSubmit={handleSubmit}>
        <div className="two-col-desktop">
          {/* Left Column */}
          <div className="page-stack" style={{ gap: 20 }}>
            <div className="glass-card form-card">
              <div className="card-section-header">
                {user.photoUrl ? (
                  <img
                    src={user.photoUrl}
                    alt={user.fullName}
                    className="form-avatar-preview"
                  />
                ) : (
                  <div className="gloss-icon-badge round">
                    <User size={22} fill="currentColor" />
                  </div>
                )}
                <div>
                  <h2 className="card-section-title">Personal Details</h2>
                  <p className="card-section-sub">
                    {user.photoUrl
                      ? 'Your profile photo will appear on your listing'
                      : 'Enter your legal name and contact phone number'}
                  </p>
                </div>
              </div>
              <div className="input-stack">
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
              </div>
            </div>

            <div className="glass-card form-card">
              <div className="card-section-header">
                <div className="gloss-icon-badge round">
                  <MapPin size={22} />
                </div>
                <div>
                  <h2 className="card-section-title">Location Information</h2>
                  <p className="card-section-sub">
                    Where recipients and blood banks can reach you
                  </p>
                </div>
              </div>
              <div className="input-stack">
                <div className="input-group">
                  <span className="input-icon">
                    <Building2 size={18} />
                  </span>
                  <input
                    type="text"
                    className="styled-input"
                    placeholder="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
                <div className="input-group">
                  <span className="input-icon">
                    <MapPin size={18} />
                  </span>
                  <input
                    type="text"
                    className="styled-input"
                    placeholder="Area / Locality"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="page-stack" style={{ gap: 20 }}>
            <div className="glass-card form-card">
              <div className="card-section-header">
                <div className="gloss-icon-badge round">
                  <Droplet size={22} fill="currentColor" />
                </div>
                <div>
                  <h2 className="card-section-title">Blood Group</h2>
                  <p className="card-section-sub">
                    Select your verified blood group type
                  </p>
                </div>
              </div>
              <BloodGroupSelector value={bloodGroup} onChange={setBloodGroup} />
            </div>

            <div className="glass-card form-card">
              <div className="toggle-card-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div className="gloss-icon-badge">
                    <Calendar size={20} />
                  </div>
                  <div>
                    <div className="card-section-title" style={{ fontSize: 16 }}>
                      Available to Donate
                    </div>
                    <div className="card-section-sub">
                      {available
                        ? 'Active listing – recipients can view your details.'
                        : 'Hidden – listing is temporarily paused.'}
                    </div>
                  </div>
                </div>
                <GlossySwitch
                  checked={available}
                  onChange={setAvailable}
                  label="Toggle availability to donate"
                />
              </div>

              <div className="divider-line" />

              <div className="toggle-card-row">
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div className="gloss-icon-badge round">
                    <Phone size={19} />
                  </div>
                  <div>
                    <div className="card-section-title" style={{ fontSize: 16 }}>
                      Share Phone Number
                    </div>
                    <div className="card-section-sub">
                      {sharePhone
                        ? 'Public – recipients can call or WhatsApp you.'
                        : 'Private – your phone number stays hidden.'}
                    </div>
                  </div>
                </div>
                <GlossySwitch
                  checked={sharePhone}
                  onChange={setSharePhone}
                  label="Toggle phone number visibility"
                />
              </div>
            </div>

            {error && (
              <div
                style={{
                  padding: '12px 16px',
                  borderRadius: 14,
                  background: 'var(--bg-danger-soft)',
                  border: '1px solid rgba(255,42,61,0.5)',
                  color: 'var(--text-red-soft)',
                  fontSize: 13.5,
                  fontWeight: 700,
                }}
              >
                {error}
              </div>
            )}

            <div className="input-stack">
              <button
                type="submit"
                className="btn-primary-gloss full"
                disabled={!cooldown.canPost}
              >
                {cooldown.canPost ? <Send size={18} /> : <Clock size={18} />}
                <span>
                  {cooldown.canPost
                    ? 'Publish Donor Listing'
                    : `Available in ${cooldown.remainingDays} Days`}
                </span>
              </button>
              <button
                type="button"
                className="btn-outline-red full"
                onClick={() => onPreview(buildDraft())}
              >
                <Eye size={18} />
                <span>Preview My Listing</span>
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
