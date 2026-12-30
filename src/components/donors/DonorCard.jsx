import { useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  Eye,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';

function getInitials(name = '') {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'BD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function DonorCard({
  donor,
  currentUserId = '',
  onViewDetails,
  onStartChat,
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const initials = getInitials(donor.fullName);
  const showPhoto = Boolean(donor.photoUrl && !imgFailed);
  const isOwnListing = Boolean(currentUserId && donor.ownerId === currentUserId);
  const locationText = donor.area
    ? `${donor.area}, ${donor.city}`
    : donor.city || 'Location not set';

  return (
    <article className="donor-pro-card">
      <div className="donor-pro-glow" aria-hidden="true" />

      {/* Header: Avatar / Photo + Identity + Blood Group Medallion */}
      <div className="donor-pro-header">
        <div className="donor-pro-identity">
          <div className={`donor-pro-avatar ${showPhoto ? 'has-photo' : ''}`}>
            {showPhoto ? (
              <img
                src={donor.photoUrl}
                alt={donor.fullName}
                className="donor-pro-avatar-img"
                loading="lazy"
                onError={() => setImgFailed(true)}
              />
            ) : (
              <span>{initials}</span>
            )}
            {donor.verified && (
              <span className="donor-verified-dot" title="Verified donor" aria-label="Verified">
                <ShieldCheck size={12} strokeWidth={2.8} />
              </span>
            )}
          </div>

          <div className="donor-pro-info">
            <h3 className="donor-pro-name" title={donor.fullName}>
              {donor.fullName}
            </h3>
            <div className="donor-pro-location" title={locationText}>
              <MapPin size={13} className="red-icon" />
              <span>{locationText}</span>
            </div>
            {donor.postedAt && (
              <div className="donor-pro-date">
                <Calendar size={11.5} />
                <span>{donor.postedAt}</span>
              </div>
            )}
          </div>
        </div>

        <div className="donor-blood-medallion" aria-label={`Blood group ${donor.bloodGroup}`}>
          <span className="donor-blood-value">{donor.bloodGroup}</span>
          <span className="donor-blood-label">GROUP</span>
        </div>
      </div>

      {/* Meta Status Strip */}
      <div className="donor-pro-meta">
        <span className={`donor-status-pill ${donor.available ? 'active' : 'paused'}`}>
          <span className="donor-status-dot" aria-hidden="true" />
          {donor.available ? 'Available Now' : 'Unavailable'}
        </span>

        <span className={`donor-privacy-pill ${donor.sharePhone ? 'public' : 'private'}`}>
          {donor.sharePhone ? <Phone size={12} /> : <Lock size={12} />}
          {donor.sharePhone ? 'Contact Open' : 'Phone Private'}
        </span>
      </div>

      {/* Action Footer */}
      <div className="donor-pro-actions">
        <button
          type="button"
          className="donor-pro-cta"
          onClick={() => onViewDetails(donor)}
        >
          <span className="donor-pro-cta-left">
            <Eye size={15} />
            <span>Details</span>
          </span>
          <ArrowUpRight size={15} className="donor-pro-cta-arrow" />
        </button>

        {!isOwnListing && onStartChat && (
          <button
            type="button"
            className="donor-chat-now-btn"
            onClick={() => onStartChat(donor)}
          >
            <MessageCircle size={15} />
            <span>Chat Now</span>
          </button>
        )}
      </div>
    </article>
  );
}

export function DonorCardSkeleton() {
  return (
    <div className="donor-pro-card skeleton" aria-hidden="true">
      <div className="donor-pro-header">
        <div className="donor-pro-identity">
          <div className="skel-block skel-avatar" />
          <div className="donor-pro-info" style={{ gap: 8, display: 'flex', flexDirection: 'column' }}>
            <div className="skel-block skel-line lg" />
            <div className="skel-block skel-line md" />
            <div className="skel-block skel-line sm" />
          </div>
        </div>
        <div className="skel-block skel-medallion" />
      </div>
      <div className="skel-block skel-meta" />
      <div className="skel-block skel-btn" />
    </div>
  );
}
