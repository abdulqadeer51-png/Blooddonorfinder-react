import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Droplet,
  Eye,
  Heart,
  MapPin,
  Search,
  SlidersHorizontal,
  User,
  Users,
  Zap,
} from 'lucide-react';
import { BannerWaves, EcgLine, GlowingDropHandsIllustration } from '../components/Artwork';
import { BloodGroupSelector } from '../components/UiAtoms';

export default function FindDonorPage({
  theme,
  donors,
  userCity,
  onBack,
  onSelectDonor,
}) {
  const [selectedGroup, setSelectedGroup] = useState('A+');
  const [cityQuery, setCityQuery] = useState('');
  const [activeQuick, setActiveQuick] = useState('A+');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const filteredDonors = useMemo(() => {
    return donors.filter((donor) => {
      if (onlyAvailable && !donor.available) return false;
      if (selectedGroup && donor.bloodGroup !== selectedGroup) return false;
      if (cityQuery.trim()) {
        const q = cityQuery.trim().toLowerCase();
        const matchCity = donor.city.toLowerCase().includes(q);
        const matchArea = (donor.area || '').toLowerCase().includes(q);
        const matchName = donor.fullName.toLowerCase().includes(q);
        if (!matchCity && !matchArea && !matchName) return false;
      }
      return true;
    });
  }, [donors, selectedGroup, cityQuery, onlyAvailable]);

  const handleQuickFilter = (type) => {
    setActiveQuick(type);
    if (type === 'A+') {
      setSelectedGroup('A+');
      setCityQuery('');
    } else if (type === 'O+') {
      setSelectedGroup('O+');
      setCityQuery('');
    } else if (type === 'All') {
      setSelectedGroup('');
      setCityQuery('');
    } else if (type === 'Near Me') {
      setSelectedGroup('');
      setCityQuery(userCity || 'Peshawar');
    }
  };

  const handleSearchClick = (e) => {
    e.preventDefault();
    const el = document.getElementById('donor-results-section');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
          <h1 className="page-title">Find Blood Donor</h1>
        </div>
        <button
          type="button"
          className="icon-circle-btn"
          onClick={() => setOnlyAvailable((v) => !v)}
          title={onlyAvailable ? 'Showing available only' : 'Show available only'}
          aria-pressed={onlyAvailable}
          style={
            onlyAvailable
              ? { borderColor: '#FF2A3D', color: '#FF2A3D', background: 'rgba(255,42,61,0.14)' }
              : undefined
          }
        >
          <SlidersHorizontal size={18} />
        </button>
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12 }}>
            <div className="gloss-icon-badge round">
              <Search size={24} strokeWidth={2.5} />
            </div>
            <h2 className="hero-heading" style={{ marginBottom: 0, fontSize: 'clamp(24px, 3vw, 36px)' }}>
              Find a Life Saver
            </h2>
          </div>
          <p className="hero-sub">
            Search verified blood donors by group and city in seconds.
          </p>
        </div>
        <div className="hero-art-right">
          <GlowingDropHandsIllustration
            size={215}
            variant="cupped"
            idSuffix={`find-${theme}`}
          />
        </div>
      </section>

      {/* Filter Criteria + Quick Search */}
      <div className="two-col-desktop">
        <form className="glass-card form-card" onSubmit={handleSearchClick}>
          <div className="card-section-header">
            <div className="gloss-icon-badge">
              <SlidersHorizontal size={22} />
            </div>
            <div>
              <h2 className="card-section-title">Filter Criteria</h2>
              <p className="card-section-sub">Select your search criteria</p>
            </div>
          </div>

          <div className="divider-line" />

          <div style={{ marginBottom: 22 }}>
            <div className="label-with-icon">
              <Droplet size={18} className="red-icon" fill="currentColor" />
              <span>Select Blood Group</span>
            </div>
            <BloodGroupSelector
              value={selectedGroup}
              onChange={(val) => {
                setSelectedGroup(val);
                setActiveQuick(val || 'All');
              }}
              allowClear
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <label htmlFor="city-search-input" className="label-with-icon">
              <MapPin size={18} className="red-icon" />
              <span>City or Area</span>
            </label>
            <div className="input-group">
              <span className="input-icon">
                <Building2 size={18} />
              </span>
              <input
                id="city-search-input"
                type="text"
                className="styled-input"
                placeholder="e.g. Peshawar, Saddar"
                value={cityQuery}
                onChange={(e) => {
                  setCityQuery(e.target.value);
                  setActiveQuick('');
                }}
              />
            </div>
          </div>

          <button type="submit" className="btn-primary-gloss full">
            <Search size={19} strokeWidth={2.5} />
            <span>Search Donors</span>
            <ArrowRight size={19} />
          </button>
        </form>

        {/* Right Side Panel: Quick Search + Tips */}
        <div className="page-stack" style={{ gap: 18 }}>
          <div className="glass-card form-card">
            <div className="label-with-icon" style={{ marginBottom: 14 }}>
              <Zap size={18} className="red-icon" fill="currentColor" />
              <span>Quick Search</span>
            </div>
            <div className="quick-search-row" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
              <button
                type="button"
                className={`quick-pill-btn ${activeQuick === 'A+' ? 'active' : ''}`}
                onClick={() => handleQuickFilter('A+')}
              >
                <Droplet size={16} className="red-icon" fill="currentColor" />
                A+
              </button>
              <button
                type="button"
                className={`quick-pill-btn ${activeQuick === 'O+' ? 'active' : ''}`}
                onClick={() => handleQuickFilter('O+')}
              >
                <Heart size={16} className="red-icon" />
                O+
              </button>
              <button
                type="button"
                className={`quick-pill-btn ${activeQuick === 'All' ? 'active' : ''}`}
                onClick={() => handleQuickFilter('All')}
              >
                <Users size={16} className="red-icon" />
                All
              </button>
              <button
                type="button"
                className={`quick-pill-btn ${activeQuick === 'Near Me' ? 'active' : ''}`}
                onClick={() => handleQuickFilter('Near Me')}
              >
                <MapPin size={16} className="red-icon" />
                Near Me
              </button>
            </div>
          </div>

          <div className="glass-card form-card">
            <h3 className="card-section-title" style={{ marginBottom: 10 }}>
              Active Filters
            </h3>
            <div className="info-grid-2" style={{ marginBottom: 14 }}>
              <div className="info-tile">
                <div className="info-tile-label">Blood Group</div>
                <div className="info-tile-value">{selectedGroup || 'All Groups'}</div>
              </div>
              <div className="info-tile">
                <div className="info-tile-label">Location</div>
                <div className="info-tile-value">{cityQuery.trim() || 'Any City'}</div>
              </div>
            </div>
            <label className="toggle-card-row" style={{ cursor: 'pointer', fontSize: 13.5, fontWeight: 600 }}>
              <span style={{ color: 'var(--text-secondary)' }}>Only show available donors</span>
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                style={{ width: 18, height: 18, accentColor: '#E60019' }}
              />
            </label>
          </div>
        </div>
      </div>

      {/* Matching Donors Results */}
      <section id="donor-results-section">
        <div className="section-header">
          <div className="section-title-bar">
            <span className="section-accent-bar" aria-hidden="true" />
            <h2 className="section-title">
              Matching Donors ({filteredDonors.length})
            </h2>
          </div>
          {(selectedGroup || cityQuery || onlyAvailable) && (
            <button
              type="button"
              className="btn-outline-red"
              onClick={() => {
                setSelectedGroup('');
                setCityQuery('');
                setOnlyAvailable(false);
                setActiveQuick('All');
              }}
            >
              Reset Filters
            </button>
          )}
        </div>

        {filteredDonors.length === 0 ? (
          <div className="glass-card empty-state-box">
            <Search size={42} className="red-icon" />
            <h3 className="empty-state-title">No Matching Donors Found</h3>
            <p className="empty-state-sub">
              Try selecting another blood group or clearing the city filter to see all registered donors.
            </p>
            <button
              type="button"
              className="btn-primary-gloss"
              onClick={() => handleQuickFilter('All')}
            >
              Show All Donors
            </button>
          </div>
        ) : (
          <div className="donors-grid">
            {filteredDonors.map((donor) => (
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
                        <span>
                          {donor.area ? `${donor.area}, ${donor.city}` : donor.city}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="blood-pill">{donor.bloodGroup}</span>
                </div>

                <span className={`avail-badge ${donor.available ? '' : 'unavailable'}`}>
                  <span className="dot" aria-hidden="true" />
                  {donor.available ? 'Available' : 'Unavailable'}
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
    </div>
  );
}
