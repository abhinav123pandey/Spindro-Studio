# ⚡ Spindro — Bi-Directional API & UI Studio

An interactive, dual-themed prototyping studio built to eliminate the integration bottleneck between frontend and backend developers. Instead of waiting for the other side to finish, either team can upload a project `.zip` and immediately test against a live, AI-generated counterpart.

---

## 🌟 Key Features

- **Dual Adaptive Theme:** Dynamic switching between **Dark Mode** (Emerald + Amber frosted glass) and **Light Mode** (Pink + Amber + Cyan frosted glass) with a continuous radial studio grid.
- **Mode 1 — Frontend ZIP → Live Mock Backend:**
  - Upload any React/Vite frontend `.zip` — client-side `JSZip` strips `node_modules/`, `.git/`, and `dist/` before upload.
  - Gemini AI extracts API contracts and generates realistic dummy resources.
  - Dynamic multi-tenant Express router (`/mock/:slug/:resource`) serves live CRUD & mock auth (`/register`, `/login`, `/me`, `/logout`) backed by MongoDB with a **24-hour TTL index**.
- **Mode 2 — Backend ZIP → Same-Origin Live UI Preview:**
  - Upload a Node/Express backend `.zip` and pick a visual theme.
  - Gemini analyzes routes, controllers, and models to generate a ready-to-use React + Tailwind dashboard wired directly to your local backend (`http://localhost:<port>`).
  - Runs client-side inside the browser with zero server-side code execution overhead.
- **Account, Quota & SaaS Flow:**
  - JWT Authentication via `httpOnly` cookies + Google OAuth support.
  - Per-user **20 MB cumulative storage quota** synced with MongoDB, with live usage stats in the Navbar and Profile dashboard.
  - Dedicated **Usage Statistics**, **Plans**, and **Demo Checkout (Billing)** screens.
- **Smooth Micro-Interactions:** Powered by Framer Motion (`layoutId` sliding tabs, animated quota gauges, and crisp glassmorphic transitions).

---

## 🛠️ Tech Stack & Libraries

- **Frontend:** React.js (Vite), Tailwind CSS, Framer Motion, Lucide React, JSZip, Sandpack Code Editor
- **Backend:** Node.js, Express.js, MongoDB (Mongoose), JWT (`httpOnly` cookies), Bcrypt, Multer, Adm-Zip
- **AI Engine:** Google Gemini (`@google/genai`) with multi-model fallback and timeout protection
- **State & Context:** React Context API (`AuthContext`, `ThemeContext`, `ToastContext`)

---

## 📂 Project Directory Structure

```text
Spindro/
├── backend/
│   ├── config/          # MongoDB connection
│   ├── controllers/     # Auth, Mock Engine, UI Preview handlers
│   ├── middlewares/     # JWT auth & in-memory ZIP upload
│   ├── models/          # User & MockProject (24h TTL)
│   ├── routes/          # API route definitions
│   ├── services/        # Gemini AI & ZIP extraction services
│   ├── app.js           # Express setup & CORS
│   └── server.js        # Server entry point
├── frontend/
│   ├── index.html       # App title & entry HTML
│   └── src/
│       ├── components/  # Navbar, MockStudio, UiPreviewStudio
│       ├── context/     # Auth, Theme, Toast contexts
│       ├── pages/       # Landing, Auth, Profile, Usage, Plans, Billing
│       ├── utils/       # API wrapper & client-side ZIP cleaner
│       ├── App.jsx      # Route configuration & ProtectedRoute
│       └── index.css    # Tailwind directives & Option A theme tokens
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- MongoDB Atlas or local MongoDB instance
- Google Gemini API key

### 1. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file inside `backend/`:
```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
CLIENT_URL=http://localhost:5173
```
Run the backend:
```bash
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 🗺️ Roadmap (v2)
- Prompt-based iterative tweaks for generated UI & mock data without re-uploading ZIPs
- Expanded backend route/file extraction cap for larger multi-model backends
- Better support for nested sub-routes and WebSocket/Socket.IO detection hints

## 📄 License
MIT