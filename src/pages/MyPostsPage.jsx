import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Droplet,
  Heart,
  MapPin,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  BannerWaves,
  BloodBagIllustration,
  BloodDropLogo,
  EcgLine,
} from '../components/common';

export default function MyPostsPage({
  theme,
  posts,
  cooldown = { canPost: true, remainingDays: 0, nextEligibleDate: '' },
  onBack,
  onDeletePost,
  onToggleAvailability,
  onCreateNew,
}) {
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
          <h1 className="page-title">My Donation Posts</h1>
        </div>
        <span className="posts-count-pill">
          {posts.length} {posts.length === 1 ? 'Post' : 'Posts'}
        </span>
      </div>

      {/* Hero Banner */}
      <section className="hero-banner" style={{ minHeight: 168 }}>
        <BannerWaves theme={theme} />
        <EcgLine
          className="hero-ecg-pos"
          stroke={theme === 'dark' ? '#FF3A4D' : '#E00018'}
          opacity={theme === 'dark' ? 0.9 : 0.72}
        />
        <div
          className="hero-banner-content"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 22,
            maxWidth: 680,
          }}
        >
          <div style={{ flexShrink: 0 }}>
            <BloodDropLogo size={76} showCross idSuffix={`posts-hdr-${theme}`} />
          </div>
          <div
            style={{
              width: 1.5,
              height: 58,
              background:
                theme === 'dark' ? 'rgba(255,255,255,0.28)' : 'rgba(13,27,62,0.18)',
              flexShrink: 0,
            }}
            aria-hidden="true"
          />
          <div>
            <h2 className="hero-heading" style={{ fontSize: 'clamp(22px, 2.8vw, 32px)', marginBottom: 6 }}>
              Your Donation Posts
            </h2>
            <p className="hero-sub">
              Manage your active blood donation listings
            </p>
          </div>
        </div>
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            marginLeft: 'auto',
            marginRight: 42,
            opacity: 0.75,
          }}
          className="hide-on-mobile"
          aria-hidden="true"
        >
          <Heart size={64} strokeWidth={1.6} color="#FF2A3D" />
        </div>
      </section>

      {/* Post Cards */}
      {posts.length > 0 && (
        <section className="posts-list">
          {posts.map((post) => (
            <article key={post.id} className="glass-card interactive post-card">
              <div className="post-card-top">
                <div className="post-card-main">
                  <div className="big-blood-orb">
                    {post.bloodGroup}
                    <span className="orb-check-badge" aria-hidden="true">
                      <Check size={13} strokeWidth={3.5} />
                    </span>
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <h3 className="donor-name" style={{ fontSize: 18 }}>
                      {post.fullName}
                    </h3>
                    <div className="donor-location" style={{ marginBottom: 10 }}>
                      <MapPin size={14} className="red-icon" />
                      <span>
                        {post.area ? `${post.area}, ${post.city}` : post.city}
                      </span>
                    </div>
                    <button
                      type="button"
                      className={`avail-badge clickable ${post.available ? '' : 'unavailable'}`}
                      onClick={() => onToggleAvailability(post.id)}
                      title="Click to toggle availability"
                    >
                      <span className="dot" aria-hidden="true" />
                      {post.available ? 'Available to donate' : 'Paused'}
                    </button>
                  </div>
                </div>

                <div className="post-meta-date">
                  <Calendar size={16} className="red-icon" />
                  <span>Posted on</span>
                  <strong>{post.postedAt}</strong>
                </div>
              </div>

              <div className="post-card-footer">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, fontWeight: 700 }}>
                  <Droplet size={16} className="red-icon" fill="currentColor" />
                  <span>
                    Blood Group: <strong style={{ color: 'var(--text-primary)' }}>{post.bloodGroup}</strong>
                  </span>
                </div>
                <button
                  type="button"
                  className="btn-delete-pill"
                  onClick={() => onDeletePost(post.id)}
                >
                  <Trash2 size={15} />
                  <span>Delete</span>
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* Empty State or Create New Post Prompt matching Flutter UI */}
      <section className="glass-card empty-state-box">
        <BloodBagIllustration
          size={175}
          idSuffix={`empty-${theme}`}
          floatingHearts
        />
        <h2 className="empty-state-title">
          {posts.length === 0
            ? 'No Donation Posts Yet'
            : !cooldown.canPost
              ? 'Thank You for Donating!'
              : 'Want to Add Another Listing?'}
        </h2>
        <p className="empty-state-sub">
          {posts.length === 0
            ? 'Create a donation post to help someone in need.'
            : !cooldown.canPost
              ? `Next blood donation post will unlock on ${cooldown.nextEligibleDate} (${cooldown.remainingDays} days remaining).`
              : 'Create a new donation post to help more patients across your city.'}
        </p>
        <button
          type="button"
          className="btn-primary-gloss"
          onClick={onCreateNew}
          disabled={!cooldown.canPost && posts.length > 0}
        >
          {!cooldown.canPost && posts.length > 0 ? (
            <>
              <Clock size={18} />
              <span>Available in {cooldown.remainingDays} Days</span>
            </>
          ) : (
            <>
              <Plus size={20} strokeWidth={2.8} />
              <span>Create New Post</span>
            </>
          )}
        </button>
      </section>
    </div>
  );
}
