# Blood Donor Finder (React + Firebase)

A responsive React web app matching the **Blood Donor Finder** Flutter UI with full **Dark & Light Mode** support and live **Firebase** sync (Auth, Firestore, and Storage).

## Features

- **Dual Theme UI:** Glossy crimson Dark Mode and soft blush Light Mode persisted in `localStorage`.
- **Real-time Donor Directory:** Live Firestore sync with `donors` and privacy-protected `donorContacts` collections matching the Flutter app schema.
- **Donor Photos:** Profile pictures uploaded via Firebase Storage appear on donor listing cards, detail modals, and auto-sync to existing posts.
- **6-Month Donation Cooldown:** Prevents a registered donor from publishing another post within 6 calendar months, with a live countdown banner on the Donate and My Posts pages.
- **Search & Quick Filters:** Filter by blood group (`A+` through `O-`), city/area, and availability status.
- **Firebase Auth:** Email/Password Sign In & Sign Up, Google Sign-In, password reset, and automatic session persistence.

## Project Structure

```text
src/
├── components/
│   ├── common/      # Shared UI atoms (Artwork, BloodGroupSelector, GlossySwitch, Toast)
│   ├── donors/      # DonorCard & loading skeleton
│   ├── layout/      # Navbar, MobileBottomNav, Footer
│   └── modals/      # AuthModal, DonorDetailModal, EditProfileModal, PreviewListingModal, NotificationsDropdown
├── constants/       # App-wide constants (blood groups, nav items, defaults)
├── pages/           # HomePage, FindDonorPage, DonatePage, MyPostsPage, ProfilePage
├── services/        # Firebase config, Firestore/Auth/Storage services, error mapper
├── utils/           # Date formatting & 6-month donation cooldown helpers
├── App.jsx
├── index.css
└── main.jsx
```

## Firestore Schema (Shared with Flutter App)

- **`donors/{id}`:** `{ area, available, blood, city, createdAt, name, photoUrl, sharePhone, userId }`
- **`donorContacts/{id}`:** `{ phone, userId }` *(same document ID as `donors`)*
- **`users/{uid}`:** `{ uid, name, email, phone, city, photoUrl, createdAt, updatedAt }`

## Getting Started

```bash
npm install
npm run dev
```

Build and lint:

```bash
npm run lint
npm run build
```

For custom environments, copy `.env.example` to `.env.local` and supply your `VITE_FIREBASE_*` keys.
