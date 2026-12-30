import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Droplets,
  Heart,
  Search,
  Users,
  Zap,
} from 'lucide-react';
import {
  BannerWaves,
  BloodBagIllustration,
  EcgLine,
  GlowingDropHandsIllustration,
} from '../components/common';
import { DonorCard, DonorCardSkeleton } from '../components/donors';
import { BLOOD_GROUPS } from '../constants/appConstants';

export default function HomePage({
  theme,
  donors,
  currentUserId = '',
  loading = false,
  onNavigate,
  onSelectDonor,
  onStartChat,
}) {
  const [groupFilter, setGroupFilter] = useState('All');

  const stats = useMemo(() => {
    const availableCount = donors.filter((d) => d.available).length;
    const uniqueGroups = new Set(donors.map((d) => d.bloodGroup)).size;
    return {
      total: donors.length,
      available: availableCount,
      groups: uniqueGroups,
    };
  }, [donors]);

  const displayedDonors = useMemo(() => {
    return donors
      .filter((d) => d.available)
      .filter((d) => groupFilter === 'All' || d.bloodGroup === groupFilter)
      .slice(0, 6);
  }, [donors, groupFilter]);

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

      {/* Live Network Stats Bar */}
      <section className="stats-strip" aria-label="Network statistics">
        <div className="stat-card">
          <div className="stat-icon-wrap">
            <Users size={19} />
          </div>
          <div>
            <div className="stat-value">{loading ? '—' : stats.total}</div>
            <div className="stat-label">Registered Donors</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrap green">
            <Activity size={19} />
          </div>
          <div>
            <div className="stat-value">{loading ? '—' : stats.available}</div>
            <div className="stat-label">Available Now</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrap">
            <Droplets size={19} />
          </div>
          <div>
            <div className="stat-value">{loading ? '—' : stats.groups}</div>
            <div className="stat-label">Blood Groups Active</div>
          </div>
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
              <Search size={28} strokeWidth={2.5} />
            </div>
            <div>
              <div className="quick-action-title">Find Blood Donor</div>
              <div className="quick-action-sub">Search by blood group &amp; city</div>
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
              <Droplets size={28} strokeWidth={2.4} />
            </div>
            <div>
              <div className="quick-action-title">Donate Blood</div>
              <div className="quick-action-sub">Publish your donor listing</div>
            </div>
          </div>
          <span className="round-arrow-btn" aria-hidden="true">
            <ArrowRight size={18} strokeWidth={2.6} />
          </span>
        </button>
      </section>

      {/* Available Donors */}
      <section>
        <div className="section-header" style={{ marginBottom: 14 }}>
          <div className="section-title-bar">
            <span className="section-accent-bar" aria-hidden="true" />
            <div>
              <h2 className="section-title">Available Donors</h2>
              <p className="section-subtitle">Live verified listings synced from Firestore</p>
            </div>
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

        {/* Sleek Blood Group Quick Filter Bar */}
        <div className="home-filter-strip" role="tablist" aria-label="Filter by blood group">
          {['All', ...BLOOD_GROUPS].map((group) => (
            <button
              key={group}
              type="button"
              role="tab"
              aria-selected={groupFilter === group}
              className={`home-filter-pill ${groupFilter === group ? 'active' : ''}`}
              onClick={() => setGroupFilter(group)}
            >
              {group}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="donors-grid">
            <DonorCardSkeleton />
            <DonorCardSkeleton />
            <DonorCardSkeleton />
          </div>
        ) : displayedDonors.length === 0 ? (
          <div className="glass-card empty-state-box" style={{ padding: '40px 20px' }}>
            <Droplets size={36} className="red-icon" />
            <div className="empty-state-title" style={{ fontSize: 19 }}>
              {groupFilter === 'All'
                ? 'No Available Donors Yet'
                : `No ${groupFilter} Donors Available`}
            </div>
            <p className="empty-state-sub">
              {groupFilter === 'All'
                ? 'Be the first lifesaver to publish a blood donor listing.'
                : `Try viewing another blood group or browse all registered donors.`}
            </p>
            {groupFilter !== 'All' ? (
              <button
                type="button"
                className="btn-outline-red"
                onClick={() => setGroupFilter('All')}
              >
                Show All Groups
              </button>
            ) : (
              <button
                type="button"
                className="btn-primary-gloss sm"
                onClick={() => onNavigate('donate')}
              >
                Donate Blood
              </button>
            )}
          </div>
        ) : (
          <div className="donors-grid">
            {displayedDonors.map((donor) => (
              <DonorCard
                key={donor.id}
                donor={donor}
                currentUserId={currentUserId}
                onViewDetails={onSelectDonor}
                onStartChat={onStartChat}
              />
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
