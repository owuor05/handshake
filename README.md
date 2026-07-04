# Handshake AI — Full-Stack Authentication App

A modern early-career workspace platform featuring a robust, decoupled JWT-based authentication layer. Built with a responsive vanilla HTML/CSS/JS interface on the frontend and an Express engine backed securely by the Supabase PostgreSQL Cloud Engine on the backend.

---

## Project Structure

```text
project-root/
├── frontend/
│   ├── index.html          # Main landing page (UI Workspace)
│   ├── login.html          # Clean email authentication view
│   ├── signup.html         # Signup window setup
│   ├── dashboard.html      # Protected metrics panel dashboard
│   ├── css/
│   │   └── style.css       # Global design variables & Tailwind styles
│   └── js/
│       └── login.js        # Form parsing & validation script
│
└── backend/
    ├── server.js           # Main Express server execution core
    └── .env                # Core environment secrets (Not committed)


    Prerequisites

    Node.js v18+ — Download Node.js

    Supabase Account — Supabase Developer Portal

Installation & Setup
1. Clone/Download the Workspace Repository
Bash

cd handshake

2. Configure the Backend Service Layer

Navigate to the server directory and install the necessary dependencies:
Bash

cd backend
npm install

Create a .env file directly inside the backend folder:
Ini, TOML

# Server Engine Port
PORT=5000
NODE_ENV=development

# Supabase Database Core Credentials
SUPABASE_URL=[https://zidcnigvdbefnnycocvk.supabase.co](https://zidcnigvdbefnnycocvk.supabase.co)
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_secret_key

# Local Data Signing Secret
JWT_SECRET=your_super_secret_jwt_signing_key_string

    ⚠️ Important Security Note: Because the system communicates directly with your custom database table layout from the backend, make sure to use the service_role secret key found in your Supabase Project Settings -> API console to clear Row Level Security (RLS) check blocks safely.

3. Run the Backend Server Engine

Boot the application locally:
Bash

node server.js

Upon a successful boot, your terminal console will print out:
Plaintext

⚡ Connected securely to Supabase PostgreSQL Cloud Engine
🚀 Clean Auth Server running on http://localhost:5000

4. Serve the Frontend Interface Layout

    VS Code Live Server: Right-click your root index.html file and select Open with Live Server to run it locally on http://localhost:5500.

API Endpoints Matrix
Method	Endpoint	Authorization	Description
POST	/api/auth/login	None	Validates credentials, checks tables, saves users, and signs standard access JWTs.
Application Layout Specifications
Core Brand Color Palette

    Background Canvas: #F8F8F8

    Primary Brand Monogram Accent (Lime): #DFFF3A / #C7F02D

    Dark Interface Buttons: #031417 / #001A1A

    Primary Text Headers: #111111 / #0F1B33

    Secondary Text Captions: #666666

    Interface Borders: #DDDDDD

Security Implementation Highlights

    Bcrypt.js Module: Passwords processed using dynamic salting parameters before committing structural row entries to Supabase tables.

    JSON Web Tokens (JWT): Generates short-lived state session payload signatures for client local application state tracking.

    CORS Middleware Configuration: Fully secured resource request handshakes passing from frontend network layers to backend microservices.

License

Distributed under the MIT License.
```
