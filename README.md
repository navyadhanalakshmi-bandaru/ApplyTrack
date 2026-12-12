# ApplyTrack – Smart Job Application Tracker

A full-stack MERN web application that lets job seekers record every application, log interview rounds, update statuses and see their progress on a dashboard.

![Dashboard](screenshots/03-dashboard.png)

## Problem Statement
Job seekers apply to dozens of companies across portals, emails and referrals. Details end up in scattered spreadsheets, bookmarks and chat messages, so follow-ups are missed and interview preparation suffers.

## Proposed Solution
ApplyTrack gives each user a private account with one place to store applications, move them through a status pipeline (Applied → Interview → Selected / Rejected), keep per-round interview notes, and view statistics and trends.

## Key Features
- Register / log in with JWT authentication and bcrypt-hashed passwords
- Add, edit, view and delete job applications
- Search (company, role, location), filter by status, sort by application date
- Interview rounds with dates and notes on each application
- Dashboard: counts per status, status donut chart, applications-per-month chart, recent applications
- Profile page: update name, email and password; log out
- Responsive SaaS-style UI with loading states, toast notifications, empty states and a delete confirmation dialog
- Validation on both client and server, centralized error handling

## Technology Stack
| Layer | Tools |
|-------|-------|
| Frontend | React 18, Vite, React Router 6, Axios, Recharts, Lucide React, react-hot-toast, plain CSS |
| Backend | Node.js, Express 4, express-validator, helmet, cors, dotenv |
| Database | MongoDB with Mongoose |
| Auth | JSON Web Tokens, bcryptjs |
| Testing | Jest, Supertest, mongodb-memory-server |

## Project Architecture
```
ApplyTrack/
├── client/                  React app (Vite)
│   └── src/
│       ├── assets/          logo
│       ├── components/      reusable UI (StatusBadge, ApplicationForm, ConfirmDialog, ...)
│       ├── context/         AuthContext (logged-in user + login/logout)
│       ├── hooks/           useDebounce
│       ├── layouts/         DashboardLayout (sidebar)
│       ├── pages/           Landing, Login, Register, Dashboard, Applications, ...
│       ├── services/        axios instance + API call functions
│       ├── utils/           constants, formatters, validators
│       ├── App.jsx          routes
│       └── main.jsx         entry point
├── server/
│   ├── config/db.js         MongoDB connection
│   ├── controllers/         request handling logic
│   ├── middleware/          auth (JWT), validation, error handler
│   ├── models/              User, Application (Mongoose)
│   ├── routes/              URL → controller mapping
│   ├── utils/               ApiError, asyncHandler, generateToken
│   ├── tests/               Jest + Supertest
│   ├── app.js               Express app (used by server and tests)
│   └── server.js            connects to DB and starts listening
├── docs/API_DOCUMENTATION.md
├── screenshots/
└── README.md
```

**How the pieces work together**
1. A React page calls a function in `services/` (Axios). An interceptor adds the JWT from `localStorage` to every request.
2. Express receives the request: `route → validation rules → protect (JWT check) → controller`.
3. The controller uses a Mongoose model to read or write MongoDB, always filtering by `userId = req.user._id`, so users only see their own data.
4. Errors thrown anywhere reach `errorHandler`, which returns a consistent JSON error and status code.
5. React updates its state and shows the result or a toast message.

## Database Structure
**User** – `name`, `email` (unique, lowercase, validated), `password` (bcrypt hash, never returned), `createdAt`, `updatedAt`

**Application** – `userId` (ref → User), `companyName*`, `jobRole*`, `jobDescription`, `jobType`, `location`, `salary`, `applicationDate`, `status`, `jobUrl`, `notes`, `interviews[]` (embedded: `round`, `date`, `notes`), `createdAt`, `updatedAt`

Indexes: `User.email` (unique); `Application { userId, applicationDate: -1 }` for the list and `{ userId, status }` for filters. One user has many applications (one-to-many via `userId`). Interview rounds are embedded because they never exist outside their application.

## API Endpoints
Full request/response details: [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md)

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | /api/auth/register | – | Create account |
| POST | /api/auth/login | – | Log in |
| GET | /api/auth/me | ✔ | Current user |
| POST | /api/applications | ✔ | Create application |
| GET | /api/applications | ✔ | List (search, status, sort) |
| GET | /api/applications/:id | ✔ | Get one |
| PUT | /api/applications/:id | ✔ | Update |
| DELETE | /api/applications/:id | ✔ | Delete |
| GET | /api/dashboard/stats | ✔ | Dashboard statistics |
| GET | /api/users/profile | ✔ | Get profile |
| PUT | /api/users/profile | ✔ | Update profile |

## Installation & Running on Windows 11 (PowerShell + VS Code)

### 0. Prerequisites
- **Node.js 18 or newer (LTS)** – https://nodejs.org . Check with `node -v` and `npm -v`.
- **VS Code** – https://code.visualstudio.com
- A MongoDB database (Atlas recommended – step 3).

### 1. Extract and open
Right-click `ApplyTrack_MERN_Project.zip` → **Extract All…**, then:
```powershell
cd $HOME\Downloads\ApplyTrack_MERN_Project\ApplyTrack   # adjust to where you extracted it
code .
```
(If `code` is not recognised, open VS Code → File → Open Folder.) Open the terminal with **Ctrl + `**.

### 2. Install dependencies
```powershell
npm install --prefix server
npm install --prefix client
```
If PowerShell blocks scripts ("running scripts is disabled"), run once: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

### 3. Configure MongoDB
**Option A – MongoDB Atlas (recommended, free)**
1. Create an account at https://www.mongodb.com/cloud/atlas and create a free **M0** cluster.
2. **Database Access → Add New Database User** → username + password (avoid `@ : /` characters in the password).
3. **Network Access → Add IP Address → Allow access from anywhere** (fine for development).
4. **Database → Connect → Drivers** and copy the connection string, e.g. `mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/`.
5. Insert the database name before the `?`: `mongodb+srv://myuser:mypass@cluster0.xxxxx.mongodb.net/applytrack?retryWrites=true&w=majority`

**Option B – Local MongoDB**
1. Install **MongoDB Community Server** (https://www.mongodb.com/try/download/community) with "Install as a Service" ticked.
2. Verify the service is running: `Get-Service MongoDB` (Status should be *Running*).
3. Use `MONGO_URI=mongodb://127.0.0.1:27017/applytrack`.

### 4. Create environment files
```powershell
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
notepad server\.env
```
In `server\.env` set `MONGO_URI` to your connection string and set `JWT_SECRET` to a long random value. Generate one with:
```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```
Never commit `.env` files – they are in `.gitignore`.

### 5. Start the backend (Terminal 1)
```powershell
npm run dev --prefix server
```
Expected output: `MongoDB connected: ...` and `Server running on http://localhost:5000`. Check http://localhost:5000/api/health.

### 6. Start the frontend (Terminal 2 – click the **+** in the terminal panel)
```powershell
npm run dev --prefix client
```

### 7. Open the app
Go to **http://localhost:5173**, create an account and add your first application.

### 8. Run the automated tests
```powershell
npm test --prefix server
```
The tests use an in-memory MongoDB, so they never touch your real data. **The first run downloads a MongoDB binary (needs internet, a few minutes).** You can also run everything from the project root, e.g. `npm run test`.

### Environment variables
| File | Variable | Purpose |
|------|----------|---------|
| server/.env | PORT | API port (default 5000) |
| server/.env | MONGO_URI | MongoDB connection string |
| server/.env | JWT_SECRET | Secret used to sign tokens |
| server/.env | JWT_EXPIRES_IN | Token lifetime (default 7d) |
| server/.env | CLIENT_URL | Frontend origin allowed by CORS (default http://localhost:5173) |
| client/.env | VITE_API_URL | Backend base URL (default http://localhost:5000/api) |

### Troubleshooting
- **`MONGO_URI is not defined`** – `server\.env` is missing or in the wrong folder.
- **Atlas `ECONNREFUSED` / timeout** – add your IP in Network Access; re-check username/password.
- **"Cannot reach the server" in the browser** – backend is not running, or `VITE_API_URL` is wrong. Restart the frontend after editing `client\.env`.
- **CORS error** – `CLIENT_URL` in `server\.env` must exactly match the browser address (`http://localhost:5173`).
- **Port already in use** – change `PORT` in `server\.env` and `VITE_API_URL` in `client\.env`.

## Testing
`server/tests` contains 21 Jest + Supertest tests covering: registration (success, duplicate email, invalid data), login (success, wrong password, unknown email), token checks (no/fake token), profile and password update, application create / list / search / filter / sort / get / update (with interview rounds) / delete, invalid and missing ids, unauthorized access, **user-to-user access isolation**, ignoring a client-supplied `userId`, and dashboard stats.

Verified during development of this package: the 21 backend tests pass, the Vite production build succeeds, and the full flow (register → add applications → search → add interview round → dashboard → profile) was exercised in a real browser against a real MongoDB. See the table-of-contents in [screenshots/](screenshots/).

## Screenshots
| | |
|---|---|
| ![Landing](screenshots/01-landing.png) | ![Login](screenshots/02-login.png) |
| ![Dashboard](screenshots/03-dashboard.png) | ![Applications](screenshots/04-applications.png) |
| ![Add](screenshots/05-add-application.png) | ![Details](screenshots/06-application-details.png) |
| ![Profile](screenshots/07-profile.png) | ![Mobile](screenshots/08-mobile-dashboard.png) |

## AI DEVELOPMENT EXPERIENCE – CODE0

> **TEMPLATE – replace every `TODO` with your own real experience before submitting.** Only describe things you actually did with the Code0 VS Code extension ([Marketplace link](https://marketplace.visualstudio.com/items?itemName=frigga.code0)). Reviewers will ask you to explain each of these.

| # | Development activity | How Code0 assisted | What I independently verified | Final outcome |
|---|----------------------|--------------------|-------------------------------|---------------|
| 1 | Understanding the project architecture | TODO: e.g. the exact question you asked Code0 and what it explained about the folder structure / request flow | TODO: e.g. traced one request (`POST /api/applications`) from `services/applicationService.js` → route → controller → model in the code myself | TODO |
| 2 | Developing reusable React components | TODO: e.g. which component you asked it to explain or refactor (`ApplicationForm`, `StatusBadge`) | TODO: e.g. tested the form's validation and the edit/add modes in the browser | TODO |
| 3 | Creating Express REST APIs | TODO: e.g. what you asked about controllers, middleware or validation | TODO: e.g. called each endpoint in Postman/Thunder Client and checked status codes | TODO |
| 4 | Integrating MongoDB models | TODO: e.g. schema, indexes or the stats aggregation | TODO: e.g. inspected documents in Atlas / MongoDB Compass | TODO |
| 5 | Debugging and testing API functionality | TODO: e.g. an actual bug or error message you gave Code0 and what you changed | TODO: e.g. re-ran `npm test --prefix server` | TODO |

**Reflection (TODO):** what Code0 did well, where its suggestions were wrong or needed changes, and what you learned.

## Known Limitations
- No email verification, password reset or refresh tokens; the JWT lives in `localStorage` (simple, but exposed to XSS – an httpOnly cookie would be safer).
- No rate limiting on login attempts.
- No pagination: the applications list loads all of a user's applications.
- Interview rounds can be added and removed but not edited in place.
- Frontend has no automated tests (backend only); the UI was checked manually.
- Search uses a case-insensitive regex, which is fine for personal data volumes but not for very large collections (a text index would scale better).

## Future Enhancements
Pagination, reminders / follow-up dates, Kanban board with drag-and-drop, CSV export, resume or document uploads, password reset by email, rate limiting, frontend tests (Vitest + React Testing Library), Docker setup and deployment (Render / Vercel).

## License
MIT
