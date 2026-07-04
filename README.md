# Handshake AI (formerly HireFlow) — Full-Stack Authentication App

A modern early-career workspace platform featuring a robust, decoupled JWT-based authentication layer. Built with a responsive vanilla HTML/CSS/JS interface on the frontend and an Express engine backed securely by the Supabase PostgreSQL Cloud Engine on the backend.

---

## 🛠️ Project Structure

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
```

🏗️ Technical Setup & InstallationPrerequisites
Node.js v18+ — https://nodejs.org/
Supabase Account — https://supabase.com/

1. Clone/Download the Workspace Repository
   cd handshake
2. Configure the Backend Service LayerNavigate to the server directory and install the necessary dependencies:Bashcd backend
   npm install
3. Run the Backend Server EngineBoot the application locally:Bashnode server.js
   Upon a successful boot, your terminal console will print out:Plaintext⚡ Connected securely to Supabase PostgreSQL Cloud Engine
   🚀 Clean Auth Server running on http://localhost:5000
4. Serve the Frontend Interface LayoutVS Code Live Server: Right-click your root index.html file and select Open with Live Server to run it locally on http://localhost:5500.🔄 Project Workflows & AutomationThis workspace utilizes custom lifecycle routines and telemetry setups to streamline builds and cloud orchestration.CI/CD Deployment TelemetryTarget Environment: ProductionActive Branch: mainLive Deployment Workspace: handshake-gray.vercel.appCore Integration GitHub ActionsNode.js Integration Pipeline: Automatically maps framework builds and executes testing environments using uniform npm packages.SLSA Generic Generator Workflow: Secures build pipelines by generating SLSA3 compliance and provenance verification layers for local server deployments.Package Distribution Engine: Handles automated publishing triggers directly mapping to the GitHub Packages library ecosystem.📊 Core Specifications & DesignAPI Endpoints MatrixMethodEndpointAuthorizationDescriptionPOST/api/auth/loginNoneValidates credentials, checks tables, saves users, and signs standard access JWTs.Brand Color Palette ReferenceBackground Canvas: #F8F8F8Primary Brand Monogram Accent (Lime): #DFFF3A / #C7F02DDark Interface Buttons: #031417 / #001A1APrimary Text Headers: #111111 / #0F1B33Secondary Text Captions: #666666Interface Borders: #DDDDDDSecurity Implementation HighlightsBcrypt.js Module: Passwords processed using dynamic salting parameters before committing structural row entries to Supabase tables.JSON Web Tokens (JWT): Generates short-lived state session payload signatures for client local application state tracking.CORS Middleware Configuration: Fully secured resource request handshakes passing from frontend network layers to backend microservices.📄 LicenseDistributed under the MIT License.
