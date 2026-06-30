# HireFlow — Full-Stack Authentication App

A modern career platform with JWT-based authentication, built with vanilla HTML/CSS/JS on the frontend and Node.js + Express + MongoDB on the backend.

---

## Project Structure

```
project-root/
├── frontend/
│   ├── index.html          # Landing page
│   ├── login.html          # Login page
│   ├── signup.html         # Signup page
│   ├── dashboard.html      # Protected dashboard
│   ├── css/
│   │   ├── style.css       # Global styles & variables
│   │   └── auth.css        # Auth-page specific styles
│   └── js/
│       ├── app.js          # Shared utilities + dashboard logic
│       ├── login.js        # Login page logic
│       └── signup.js       # Signup page logic
│
└── backend/
    ├── server.js           # Express app entry point
    ├── config/
    │   └── db.js           # MongoDB connection
    ├── controllers/
    │   └── authController.js
    ├── models/
    │   └── User.js
    ├── routes/
    │   └── authRoutes.js
    ├── middleware/
    │   └── authMiddleware.js
    ├── package.json
    └── .env                # Your environment variables (not committed)
```

---

## Prerequisites

- **Node.js** v18+ — https://nodejs.org
- **MongoDB** — Local install or free Atlas cluster: https://www.mongodb.com/atlas

---

## Installation

### 1. Clone / download the project

```bash
cd project-root
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Copy the example env file and fill in your values:

```bash
cp .env.example .env
```

Edit `.env`:

```env
MONGO_URI=mongodb://localhost:27017/hireflow
JWT_SECRET=replace_with_a_long_random_string
GOOGLE_CLIENT_ID=your_google_oauth_client_id.apps.googleusercontent.com
PORT=5000
NODE_ENV=development
```

> **MongoDB Atlas**: Replace `MONGO_URI` with your Atlas connection string, e.g.
> `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/hireflow`

### 3. Start the backend

```bash
# Development (auto-restart on file changes)
npm run dev

# Production
npm start
```

You should see:

```
✅  MongoDB connected: localhost
🚀  Server running on http://localhost:5000
```

### 4. Serve the frontend

**Option A — VS Code Live Server** (recommended for development)

- Install the "Live Server" extension in VS Code
- Right-click `frontend/index.html` → **Open with Live Server**
- Default: http://127.0.0.1:5500

**Option B — Python simple server**

```bash
cd frontend
python3 -m http.server 3000
# Open http://localhost:3000
```

**Option C — Open directly in browser**
Double-click `frontend/index.html`. Note: the `null` origin is allowed in CORS config for this use case.

---

## API Endpoints

| Method | Endpoint                  | Auth       | Description                                             |
| ------ | ------------------------- | ---------- | ------------------------------------------------------- |
| POST   | `/api/auth/signup`        | None       | Create new account                                      |
| POST   | `/api/auth/login`         | None       | Login, returns JWT                                      |
| POST   | `/api/auth/google`        | None       | Verify a Google ID token and create or sign in the user |
| GET    | `/api/auth/google-client` | None       | Return the public Google client id for the frontend     |
| GET    | `/api/auth/profile`       | Bearer JWT | Get current user profile                                |

### Example: Signup

```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","email":"jane@example.com","password":"securepass123"}'
```

### Example: Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jane@example.com","password":"securepass123"}'
```

### Example: Profile (protected)

```bash
curl http://localhost:5000/api/auth/profile \
  -H "Authorization: Bearer <your_jwt_token>"
```

---

## Security Features

- **bcryptjs** — Passwords hashed with salt rounds=12, never stored in plaintext
- **JWT** — Signed tokens, 7-day expiry
- **Helmet** — Sets security-related HTTP headers
- **CORS** — Restricts allowed origins
- **express-validator** — Input sanitization and validation on all routes
- **select: false** — Password field excluded from all Mongoose queries by default

---

## Color Palette

| Name           | Hex       |
| -------------- | --------- |
| Background     | `#F8F8F8` |
| Primary (lime) | `#C7F02D` |
| Dark Button    | `#001A1A` |
| Text           | `#111111` |
| Secondary Text | `#666666` |
| Border         | `#DDDDDD` |

---

## Extending the App

- **OAuth (Google)** — Add `passport-google-oauth20` and configure callback routes
- **Email verification** — Add `nodemailer` + a `verified` field on the User model
- **Password reset** — Add a `resetToken` + `resetTokenExpiry` on User model
- **Rate limiting** — Add `express-rate-limit` to auth routes
- **Refresh tokens** — Issue short-lived access tokens + long-lived refresh tokens

---

## License

MIT
