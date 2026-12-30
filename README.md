# Blood Donor Finder — Production Monorepo

Cleanly separated **Frontend (React + Vite)** and **Backend (Node.js + Express + Firebase Admin SDK + Security Rules)** architecture matching the Blood Donor Finder Flutter app.

## Project Structure

```text
blooddonorfinder/
├── frontend/                     # React + Vite SPA
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/           # Artwork, BloodGroupSelector, GlossySwitch, Toast
│   │   │   ├── donors/           # DonorCard & loading skeleton
│   │   │   ├── layout/           # Navbar, MobileBottomNav, Footer
│   │   │   └── modals/           # Auth, DonorDetail, EditProfile, Preview, Notifications
│   │   ├── constants/            # Shared app constants
│   │   ├── pages/                # Home, FindDonor, Donate, MyPosts, Profile
│   │   ├── services/             # Firebase SDK config, donorService, optional apiClient
│   │   └── utils/                # Date formatting & 6-month donation cooldown logic
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── backend/                      # Node.js + Express REST API + Firebase Rules
│   ├── src/
│   │   ├── config/               # Firebase Admin SDK initializer
│   │   ├── controllers/          # Donor & profile business logic (6-month cooldown enforced)
│   │   ├── middleware/           # Firebase ID Token auth & global error handlers
│   │   ├── routes/               # Express route definitions
│   │   ├── utils/                # Cooldown calculation helpers
│   │   ├── app.js                # Express app (Helmet, CORS, routes)
│   │   └── server.js             # HTTP entry point
│   ├── firestore.rules           # Production Firestore security rules
│   ├── firestore.indexes.json    # Firestore composite indexes
│   ├── storage.rules             # Firebase Storage security rules (avatars)
│   ├── .env.example
│   └── package.json
│
├── package.json                  # Root workspace runner scripts
└── vercel.json                   # Deploys frontend/dist cleanly on Vercel
```

## Key Features

- **Dual Theme UI:** Glossy crimson Dark Mode and soft blush Light Mode persisted in `localStorage`.
- **Shared Firestore Schema with Flutter App:**
  - `donors/{id}` → `{ area, available, blood, city, createdAt, name, photoUrl, sharePhone, userId }`
  - `donorContacts/{id}` → `{ phone, userId }`
  - `users/{uid}` → `{ uid, name, email, phone, city, photoUrl, createdAt, updatedAt }`
- **Donor Profile Photos:** Shown on donor cards, previews, and detail modals with automatic sync.
- **6-Month Donation Cooldown:** Enforced on both `frontend/` UI and `backend/` REST API.
- **Production Auth:** Email/Password, Google Sign-In, Password Reset, and Firebase Admin ID Token verification middleware.

## Backend API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/health` | Public | Service health check |
| `GET` | `/api/donors` | Public | List donors (`?blood=`, `?city=`, `?available=`) |
| `GET` | `/api/donors/:id/contact` | Bearer Token | Get phone (only if `sharePhone` or owner) |
| `POST` | `/api/donors` | Bearer Token | Publish donor (enforces 6-month cooldown) |
| `PATCH` | `/api/donors/:id/availability` | Owner | Toggle donor availability |
| `DELETE` | `/api/donors/:id` | Owner | Delete donor & matching contact doc |
| `GET` | `/api/profile/me` | Bearer Token | Fetch current user profile |
| `PUT` | `/api/profile/me` | Bearer Token | Update current user profile |

## Local Development

```bash
# Install dependencies
npm run install:frontend
npm run install:backend

# Run frontend (http://localhost:5173)
npm run dev:frontend

# Run backend API (http://localhost:5000)
# First copy backend/.env.example -> backend/.env and add your Service Account keys
npm run dev:backend
```

## Build & Lint

```bash
npm run lint
npm run build
npm run check:backend
```

## Deployment

- **Frontend (Vercel):** Already configured via `vercel.json` (`frontend/dist`).
- **Backend (Render / Railway / Cloud Run):** Deploy `backend/` with `backend/.env` variables configured, then optionally set `VITE_API_BASE_URL` in `frontend/.env`.
