import { Droplet, Lock, MapPin, Phone, X } from 'lucide-react';

export default function PreviewListingModal({ draft, onClose, onConfirmPublish }) {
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
              {draft.photoUrl ? (
                <div className="detail-photo-avatar">
                  <img src={draft.photoUrl} alt={draft.fullName} />
                  <span className="detail-photo-blood">{draft.bloodGroup}</span>
                </div>
              ) : (
                <div className="big-blood-orb">{draft.bloodGroup}</div>
              )}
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
