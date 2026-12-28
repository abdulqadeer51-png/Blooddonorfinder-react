import {
  ArrowRight,
  Eye,
  Heart,
  MapPin,
  Search,
  User,
  Zap,
  Droplets,
} from 'lucide-react';
import { BannerWaves, BloodBagIllustration, EcgLine, GlowingDropHandsIllustration } from '../components/Artwork';

export default function HomePage({
  theme,
  donors,
  loading = false,
  onNavigate,
  onSelectDonor,
}) {
  const availableDonors = donors.filter((d) => d.available).slice(0, 6);

  return (
    <div className="home-stack page-enter">
      {/* Main Hero Banner */}
      <section className="hero-banner">
        <BannerWaves theme={theme} />
        <EcgLine
          className="hero-ecg-pos"
          stroke={theme === 'dark' ? '#FF3A4D' : '#E00018'}
          opacity={theme === 'dark' ? 0.9 : 0.72}
        />
        <div className="hero-banner-content">
          <div className="hero-pill">
            <Zap size={14} fill="currentColor" />
            <span>Emergency Network</span>
          </div>
          <h1 className="hero-heading">
            Every Drop
            <br />
            Counts <span aria-hidden="true">❤️</span>
          </h1>
          <p className="hero-sub">
            Connect with verified blood donors near you and help save a life today.
          </p>
        </div>
        <div className="hero-art-right">
          <BloodBagIllustration size={235} idSuffix={`home-${theme}`} />
        </div>
      </section>

      {/* Two Quick Action Cards */}
      <section className="quick-actions-grid" aria-label="Quick actions">
        <button
          type="button"
          className="glass-card interactive quick-action-card"
          onClick={() => onNavigate('find')}
        >
          <div className="quick-action-left">
            <div className="quick-action-icon-box">
              <Search size={30} strokeWidth={2.5} />
            </div>
            <div>
              <div className="quick-action-title">Find Blood Donor</div>
              <div className="quick-action-sub">Search by blood group</div>
            </div>
          </div>
          <span className="round-arrow-btn" aria-hidden="true">
            <ArrowRight size={18} strokeWidth={2.6} />
          </span>
        </button>

        <button
          type="button"
          className="glass-card interactive quick-action-card"
          onClick={() => onNavigate('donate')}
        >
          <div className="quick-action-left">
            <div className="quick-action-icon-box soft">
              <Droplets size={30} strokeWidth={2.4} />
            </div>
            <div>
              <div className="quick-action-title">Donate Blood</div>
              <div className="quick-action-sub">Share your details</div>
            </div>
          </div>
          <span className="round-arrow-btn" aria-hidden="true">
            <ArrowRight size={18} strokeWidth={2.6} />
          </span>
        </button>
      </section>

      {/* Available Donors */}
      <section>
        <div className="section-header">
          <div className="section-title-bar">
            <span className="section-accent-bar" aria-hidden="true" />
            <h2 className="section-title">Available Donors</h2>
          </div>
          <button
            type="button"
            className="btn-primary-gloss sm"
            onClick={() => onNavigate('find')}
          >
            <span>View All</span>
            <ArrowRight size={15} />
          </button>
        </div>

        {loading ? (
          <div className="glass-card empty-state-box" style={{ padding: '36px 20px' }}>
            <Droplets size={34} className="red-icon" />
            <div className="empty-state-title" style={{ fontSize: 18 }}>
              Loading Donors...
            </div>
            <p className="empty-state-sub" style={{ marginBottom: 0 }}>
              Syncing live listings from Firebase Firestore.
            </p>
          </div>
        ) : availableDonors.length === 0 ? (
          <div className="glass-card empty-state-box" style={{ padding: '36px 20px' }}>
            <Droplets size={34} className="red-icon" />
            <div className="empty-state-title" style={{ fontSize: 18 }}>
              No Available Donors Yet
            </div>
            <p className="empty-state-sub">
              Be the first to publish a donor listing or check your Firestore collection name.
            </p>
            <button
              type="button"
              className="btn-primary-gloss sm"
              onClick={() => onNavigate('donate')}
            >
              Donate Blood
            </button>
          </div>
        ) : (
          <div className="donors-grid">
            {availableDonors.map((donor) => (
              <article key={donor.id} className="glass-card interactive donor-card">
                <div className="donor-card-top">
                  <div className="donor-card-person">
                    <div className="donor-avatar">
                      <User size={24} fill="currentColor" strokeWidth={1.6} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <h3 className="donor-name">{donor.fullName}</h3>
                      <div className="donor-location">
                        <MapPin size={13} className="red-icon" />
                        <span>{donor.city}</span>
                      </div>
                    </div>
                  </div>
                  <span className="blood-pill">{donor.bloodGroup}</span>
                </div>

                <span className="avail-badge">
                  <span className="dot" aria-hidden="true" />
                  Available
                </span>

                <button
                  type="button"
                  className="btn-outline-red full"
                  onClick={() => onSelectDonor(donor)}
                >
                  <Eye size={16} />
                  <span>View Details</span>
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Be a Hero CTA Banner */}
      <section className="hero-banner hero-cta-banner">
        <BannerWaves theme={theme} />
        <div className="hero-art-left">
          <GlowingDropHandsIllustration
            size={215}
            variant="single"
            idSuffix={`hero-cta-${theme}`}
          />
        </div>
        <div className="hero-banner-content align-right">
          <h2 className="hero-heading">Be a Hero</h2>
          <p className="hero-sub" style={{ marginBottom: 18 }}>
            Donate Blood, Save Lives{' '}
            <Heart
              size={15}
              fill="#FF2A3D"
              color="#FF2A3D"
              style={{ verticalAlign: 'middle', marginLeft: 2 }}
            />
          </p>
          <button
            type="button"
            className="btn-primary-gloss"
            onClick={() => onNavigate('donate')}
          >
            <span>Donate Now</span>
            <ArrowRight size={17} />
          </button>
        </div>
      </section>
    </div>
  );
}
