import { Bell } from 'lucide-react';

export default function NotificationsDropdown({ open, notifications, onMarkAllRead, onClose }) {
  if (!open) return null;

  return (
    <div className="notif-dropdown">
      <div className="modal-header" style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Bell size={18} className="red-icon" />
          <h3 style={{ fontSize: 16, fontWeight: 800 }}>Notifications</h3>
        </div>
        <button type="button" onClick={onMarkAllRead} className="text-link-btn">
          Mark all read
        </button>
      </div>
      {notifications.map((item) => (
        <div
          key={item.id}
          className={`notif-item ${item.unread ? 'unread' : ''}`}
        >
          <span className={`notif-status-dot ${item.unread ? 'unread' : ''}`} />
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 800, marginBottom: 2 }}>{item.title}</div>
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 4 }}>
              {item.message}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{item.time}</div>
          </div>
        </div>
      ))}
      <button
        type="button"
        className="btn-outline-red full"
        style={{ marginTop: 10, padding: '8px 14px', fontSize: 12.5 }}
        onClick={onClose}
      >
        Close
      </button>
    </div>
  );
}
