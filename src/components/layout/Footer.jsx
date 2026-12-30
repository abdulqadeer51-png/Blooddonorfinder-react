import { BloodDropLogo } from '../common';

export default function Footer({ onNavigate }) {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-brand">
          <BloodDropLogo size={24} showCross idSuffix="footer-brand" />
          <span>
            <strong>Blood Donor Finder</strong> — Every Drop Counts
          </span>
        </div>
        <div className="footer-links">
          <button type="button" onClick={() => onNavigate('home')}>Home</button>
          <button type="button" onClick={() => onNavigate('find')}>Find Donor</button>
          <button type="button" onClick={() => onNavigate('donate')}>Donate</button>
          <button type="button" onClick={() => onNavigate('chats')}>Chat</button>
          <button type="button" onClick={() => onNavigate('posts')}>My Posts</button>
        </div>
      </div>
    </footer>
  );
}
