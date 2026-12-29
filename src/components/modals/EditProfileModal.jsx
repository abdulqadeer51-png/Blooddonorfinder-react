import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, User, X } from 'lucide-react';

export default function EditProfileModal({ open, user, onClose, onSave }) {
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
