import { useEffect, useState } from 'react';
import { Lock, MapPin, MessageCircle, Phone, ShieldCheck, X } from 'lucide-react';
import { fetchDonorPhone } from '../../services/donorService';

export default function DonorDetailModal({
  donor,
  currentUserId,
  onClose,
  onStartChat,
}) {
  if (!donor) return null;
  return (
    <DonorDetailContent
      key={donor.id}
      donor={donor}
      currentUserId={currentUserId}
      onClose={onClose}
      onStartChat={onStartChat}
    />
  );
}

function DonorDetailContent({ donor, currentUserId, onClose, onStartChat }) {
  const isOwner = Boolean(currentUserId && donor.ownerId === currentUserId);
  const canReadContact = donor.sharePhone || isOwner;
  const [phone, setPhone] = useState(donor.phone || '');
  const [loadingPhone, setLoadingPhone] = useState(!donor.phone && canReadContact);
  const [phoneError, setPhoneError] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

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

        <div className="input-stack">
          {!isOwner && onStartChat && (
            <button
              type="button"
              className="btn-primary-gloss full"
              onClick={() => {
                onClose();
                onStartChat(donor);
              }}
            >
              <MessageCircle size={18} />
              <span>Chat Now</span>
            </button>
          )}

          {hasPhone && canReadContact ? (
            <>
              <a
                href={`tel:${cleanPhone}`}
                className={!isOwner && onStartChat ? 'btn-outline-red full' : 'btn-primary-gloss full'}
              >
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
            </>
          ) : (
            <div className="modal-notice-box">
              {!canReadContact
                ? 'This donor has chosen to keep their phone number private.'
                : loadingPhone
                  ? 'Fetching donor contact from Firestore...'
                  : phoneError || 'No contact phone number was saved for this listing.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
