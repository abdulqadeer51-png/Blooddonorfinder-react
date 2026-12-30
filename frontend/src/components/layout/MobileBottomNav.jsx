import { NAV_ITEMS } from '../../constants/appConstants';

export default function MobileBottomNav({ activeTab, onNavigate }) {
  return (
    <nav className="bottom-nav" aria-label="Mobile navigation">
      {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          className={`bottom-nav-btn ${activeTab === id ? 'active' : ''}`}
          onClick={() => onNavigate(id)}
        >
          <Icon size={21} strokeWidth={activeTab === id ? 2.5 : 1.9} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
