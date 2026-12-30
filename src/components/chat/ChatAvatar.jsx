import { useState } from 'react';

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'BD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function ChatAvatar({ name, photoUrl, size = 48 }) {
  const [imgFailed, setImgFailed] = useState(false);
  const showPhoto = Boolean(photoUrl && !imgFailed);

  return (
    <div
      className={`chat-avatar ${showPhoto ? 'has-photo' : ''}`}
      style={{ width: size, height: size, fontSize: Math.max(13, Math.round(size * 0.34)) }}
    >
      {showPhoto ? (
        <img
          src={photoUrl}
          alt={name || 'User'}
          onError={() => setImgFailed(true)}
          loading="lazy"
        />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  );
}
