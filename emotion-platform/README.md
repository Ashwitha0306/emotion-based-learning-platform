# 🧠 EduSense — Smart Emotion-Based Learning Platform

A full-stack MERN + Python FastAPI platform that detects student emotions via webcam and adapts learning content in real-time.

---

## 🗂️ Project Structure

```
emotion-platform/
├── client/                  # React + Vite + TypeScript frontend
│   ├── src/
│   │   ├── pages/           # LandingPage, Login, Register, Dashboard, Learning, Admin
│   │   ├── components/      # Navbar, layout components
│   │   ├── hooks/           # useEmotionDetection
│   │   ├── context/         # AuthContext (JWT)
│   │   ├── lib/             # axios API client
│   │   └── types/           # TypeScript types
│   ├── index.html
│   ├── tailwind.config.js
│   └── vite.config.ts
│
├── server/                  # Node.js + Express + TypeScript backend
│   ├── src/
│   │   ├── models/          # User, Course, Lesson, EmotionLog, Session
│   │   ├── routes/          # auth, users, courses, emotion, dashboard
│   │   ├── middleware/       # auth (JWT), errorHandler
│   │   └── config/          # db.ts (MongoDB + seed data)
│   └── .env
│
└── ai-service/              # Python FastAPI emotion detection
    ├── main.py              # /predict-emotion endpoint
    └── requirements.txt
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js 18+
- Python 3.9+
- MongoDB (local or Atlas)

---

## 📦 Installation

### 1. Install Server dependencies
```bash
cd emotion-platform/server
npm install
```

### 2. Install Client dependencies
```bash
cd emotion-platform/client
npm install
```

### 3. Install Python AI service dependencies
```bash
cd emotion-platform/ai-service
pip install fastapi uvicorn python-multipart opencv-python-headless numpy pillow

# For REAL emotion detection (optional, heavier):
pip install deepface tf-keras
```

---

## ⚙️ Configuration

### Server `.env` (already created at `server/.env`)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/emotion-platform
JWT_SECRET=your-super-secret-jwt-key-change-in-production-min-32-chars
JWT_EXPIRES_IN=7d
NODE_ENV=development
AI_SERVICE_URL=http://localhost:8000
CLIENT_URL=http://localhost:5173
```

---

## 🚀 Running the Platform

Open **3 terminal windows**:

### Terminal 1 — Backend Server
```bash
cd emotion-platform/server
npm run dev
# Runs on http://localhost:5000
# MongoDB auto-seeds 6 sample courses
```

### Terminal 2 — Frontend Client
```bash
cd emotion-platform/client
npm run dev
# Runs on http://localhost:5173
```

### Terminal 3 — AI Service
```bash
cd emotion-platform/ai-service
python main.py
# Runs on http://localhost:8000
# Works with or without DeepFace installed
```

---

## 🔑 Demo Credentials

Register via the UI, or use these after your first registration:

| Role    | Email                   | Password    |
|---------|-------------------------|-------------|
| Student | student@edusense.com   | student123  |
| Admin   | admin@edusense.com     | admin123    |

> **Note:** These are filled automatically via "Demo Student" / "Demo Admin" buttons on the login page. You need to register them first via `/register`.

---

## 🌐 API Endpoints

### Auth
```
POST   /api/auth/register    — Register user
POST   /api/auth/login       — Login (returns JWT)
GET    /api/auth/me          — Get current user
```

### Courses
```
GET    /api/courses          — List all courses (with filters)
GET    /api/courses/:id      — Get single course
POST   /api/courses          — Create course (admin only)
```

### Emotion
```
POST   /api/emotion/log           — Log detected emotion
GET    /api/emotion/history       — Emotion history (last N days)
GET    /api/emotion/stats         — Emotion stats for dashboard
POST   /api/emotion/session/start — Start learning session
POST   /api/emotion/session/end   — End learning session
```

### Dashboard
```
GET    /api/dashboard/student  — Student dashboard data
GET    /api/dashboard/admin    — Admin dashboard data (admin only)
```

### Users
```
GET    /api/users              — All users (admin only)
GET    /api/users/:id          — Single user
PATCH  /api/users/:id          — Update profile
POST   /api/users/enroll/:courseId — Enroll in course
```

### AI Service
```
GET    http://localhost:8000/health
POST   http://localhost:8000/predict-emotion       (multipart/form-data, field: "file")
POST   http://localhost:8000/predict-emotion-base64 (JSON: {"image": "base64..."})
```

---

## 🧠 Emotion Detection

The AI service has **two modes**:

| Mode | When | How |
|------|------|-----|
| **DeepFace** | If `deepface` is installed | Real facial analysis using pre-trained models |
| **Mock (CV)** | If DeepFace not installed | Uses OpenCV image brightness/contrast heuristics |

The frontend **gracefully falls back** to a weighted random demo mode if the AI service is offline.

---

## 🎭 Adaptive Learning Logic

| Detected Emotion | Platform Response |
|-----------------|-------------------|
| 😕 Confused      | Switch to simplified content + show hints + examples |
| 🎯 Focused       | Switch to advanced content mode |
| 😐 Neutral       | Trigger quiz popup after 2s |
| 😊 Happy         | Show badge reward (🏆) |
| 😠 Angry/Frustrated | Show AI help section button |
| 😢 Sad           | Encouraging message + simpler content |
| 😲 Surprised     | Prompt to explore related topics |
| 😰 Fear          | Reassure + break content into steps |

---

## 🎨 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, TypeScript, Tailwind CSS, Framer Motion |
| Charts | Recharts |
| Backend | Node.js, Express.js, TypeScript |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| AI/ML | Python FastAPI, OpenCV, DeepFace |
| Security | Helmet, CORS, JWT middleware |

---

## 🔐 Security Features

- JWT authentication with 7-day expiry
- bcryptjs password hashing (12 rounds)
- Helmet.js security headers
- CORS restricted to frontend origin
- Input validation with express-validator
- Admin-only route protection
- Passwords never returned in API responses

---

## 📊 Database Collections

| Collection | Purpose |
|-----------|---------|
| `users` | Student/admin accounts |
| `courses` | Course catalog (6 seeded) |
| `lessons` | Lesson content per course |
| `emotionlogs` | Every emotion detection event |
| `sessions` | Learning sessions with duration |

---

## 🏗️ Architecture Diagram

```
Browser (React)
    │
    ├── /api/* ──────────────────► Express Server (5000)
    │                                   │
    │                                   ├── MongoDB (27017)
    │                                   └── JWT Auth
    │
    └── localhost:8000 ──────────► FastAPI AI Service (8000)
                                        │
                                        └── OpenCV + DeepFace
```

---

## 🐛 Troubleshooting

**MongoDB connection fails:**
```bash
# Start MongoDB locally
mongod --dbpath /data/db
# Or use MongoDB Atlas and update MONGODB_URI in .env
```

**Camera not working:**
- Allow camera permissions in browser
- Use HTTPS in production (required for camera API)
- The app works without camera in demo mode

**DeepFace install fails:**
```bash
# Install lighter version without TF
pip install deepface --no-deps
pip install opencv-python-headless numpy pillow
# OR just skip it — mock mode works great for demos
```

**Port already in use:**
```bash
# Kill process on port
lsof -ti:5000 | xargs kill -9
lsof -ti:8000 | xargs kill -9
```

---

## 📱 Pages Overview

| Page | Route | Description |
|------|-------|-------------|
| Landing | `/` | Hero, features, how it works, CTA |
| Login | `/login` | JWT login with demo buttons |
| Register | `/register` | Account creation |
| Dashboard | `/dashboard` | Study stats, emotion charts, progress |
| Courses | `/courses` | Browse & filter all courses |
| Learning | `/learn/:id` | Live emotion detection + adaptive content |
| Admin | `/admin` | User management, platform analytics |
