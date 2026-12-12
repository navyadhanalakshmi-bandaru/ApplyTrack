# ApplyTrack – Smart Job Application Tracker

A full-stack MERN web application that lets job seekers record job applications, log interview rounds, update statuses and see their progress on a dashboard.

![Dashboard](screenshots/03-dashboard.png)

## Problem Statement
Job seekers apply to many companies across portals, emails and referrals. Details end up in scattered spreadsheets, bookmarks and messages, so follow-ups are missed and interview preparation suffers.

## Proposed Solution
ApplyTrack gives each user a private account to store applications, move them through a status pipeline (Applied → Interview → Selected / Rejected), keep interview notes and view statistics.

## Key Features
- Register and log in with JWT authentication and bcrypt-hashed passwords
- Add, edit, view and delete job applications
- Search by company, role or location, filter by status, sort by application date
- Interview rounds with dates and notes
- Dashboard with status counts, charts and recent applications
- Profile page to update name, email and password
- Responsive UI with loading states, notifications, empty states and delete confirmation
- Client and server validation with centralized error handling

## Technology Stack
| Layer | Tools |
|---|---|
| Frontend | React 18, Vite, React Router 6, Axios, Recharts, Lucide React, react-hot-toast, CSS |
| Backend | Node.js, Express 4, express-validator, helmet, cors, dotenv |
| Database | MongoDB Atlas with Mongoose |
| Auth | JSON Web Tokens, bcryptjs |
| Testing | Jest, Supertest, mongodb-memory-server |

## Project Architecture
```
ApplyTrack/
├── client/                 React app (Vite)
│   └── src/
│       ├── components/     Reusable UI
│       ├── context/        Authentication state
│       ├── hooks/          Custom hooks
│       ├── layouts/        Dashboard layout
│       ├── pages/          Application pages
│       ├── services/       Axios API calls
│       └── utils/          Constants, formatters, validators
├── server/
│   ├── config/             MongoDB connection
│   ├── controllers/        Request handling logic
│   ├── middleware/         Auth, validation, error handling
│   ├── models/             User and Application schemas
│   ├── routes/             API routes
│   ├── utils/              Helper functions
│   ├── tests/              API tests
│   ├── app.js              Express app
│   └── server.js           Server entry point
├── docs/
└── screenshots/
```

**Request flow**
1. A React page calls a function in `services/`. An Axios interceptor adds the JWT.
2. Express passes the request through the route, login check, validation and controller.
3. The controller reads or writes MongoDB through a Mongoose model, filtering by the logged-in user's ID.
4. Errors are handled in one place and returned as JSON.
5. React updates the screen or shows a notification.

## Database Structure
**User:** `name`, `email` (unique), `password` (hashed), `createdAt`, `updatedAt`

**Application:** `userId`, `companyName`, `jobRole`, `jobDescription`, `jobType`, `location`, `salary`, `applicationDate`, `status`, `jobUrl`, `notes`, `interviews[]`, `createdAt`, `updatedAt`

One user has many applications. Interview rounds are embedded inside each application. Indexes on `userId` with `applicationDate` and `status` speed up listing and filtering.

## API Endpoints
Details: [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md)

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | /api/auth/register | No | Create account |
| POST | /api/auth/login | No | Log in |
| GET | /api/auth/me | Yes | Current user |
| POST | /api/applications | Yes | Create application |
| GET | /api/applications | Yes | List, search, filter and sort |
| GET | /api/applications/:id | Yes | Get one application |
| PUT | /api/applications/:id | Yes | Update application |
| DELETE | /api/applications/:id | Yes | Delete application |
| GET | /api/dashboard/stats | Yes | Dashboard statistics |
| GET | /api/users/profile | Yes | Get profile |
| PUT | /api/users/profile | Yes | Update profile |

## Setup and Installation (Windows PowerShell)

**Requirements:** Node.js 18 or newer, Git and a MongoDB Atlas account (or local MongoDB).

```powershell
git clone https://github.com/navyadhanalakshmi-bandaru/ApplyTrack.git
cd ApplyTrack
npm install --prefix server
npm install --prefix client
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```

**MongoDB Atlas**
1. Create a free cluster.
2. Add a database user under Database Access.
3. Allow your IP address under Network Access.
4. Copy the connection string and add `applytrack` as the database name.

**Edit `server/.env`**
```
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/applytrack?retryWrites=true&w=majority
JWT_SECRET=<long random string>
```

Generate a secret with:
```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## Running the Application
Terminal 1 (backend):
```powershell
npm run dev --prefix server
```
Terminal 2 (frontend):
```powershell
npm run dev --prefix client
```
Open http://localhost:5173.

## Testing
```powershell
npm test --prefix server
```
The 21 Jest and Supertest tests cover authentication, application CRUD, search and filtering, invalid data, unauthorized access, isolation between users and dashboard statistics. All 21 pass on Windows 11. Tests use an in-memory database, and the first run needs internet to download it.

## Screenshots
| | |
|---|---|
| ![Landing](screenshots/01-landing.png) | ![Login](screenshots/02-login.png) |
| ![Dashboard](screenshots/03-dashboard.png) | ![Applications](screenshots/04-applications.png) |
| ![Add](screenshots/05-add-application.png) | ![Details](screenshots/06-application-details.png) |
| ![Profile](screenshots/07-profile.png) | ![Mobile](screenshots/08-mobile-dashboard.png) |

## AI DEVELOPMENT EXPERIENCE – CODE0

I used the Code0 VS Code extension ([Marketplace link](https://marketplace.visualstudio.com/items?itemName=frigga.code0), installs as "CodeZero AI IDE") with a free OpenRouter model.

| # | Development activity | How Code0 assisted | What I independently verified | Final outcome |
|---|---|---|---|---|
| 1 | Understanding how "Add application" saves data | Traced the flow from the React form to the MongoDB model | Checked the status values and the `onSubmit` function against the code | Understood the flow. Code0 needed the folder path and file names first |
| 2 | Reviewing user data security | Explained the JWT middleware, the ownership check and the related test | Checked `findOwned` and ran the 21 tests | All tests passed, including the cross-user access test |
| 3 | Debugging a failing API test | Read the related files but looped for over 15 minutes, misread one test result and did not find the cause | Used `git diff` to find a renamed parameter in `findOwned`, restored the file and reran the tests | Fixed the 500 errors; all 21 tests passed |

**Reflection:** Code0 was useful for explaining code when I gave it exact files. Some details were wrong and it failed to solve the debugging task, so I learned to check its answers against the code and test results.

## Known Limitations
- No email verification or password reset.
- The JWT is stored in `localStorage`; an httpOnly cookie would be safer.
- No rate limiting on login.
- No pagination on the applications list.
- Interview rounds can be added and removed but not edited.
- No automated frontend tests.

## Future Enhancements
Pagination, follow-up reminders, Kanban board, CSV export, resume uploads, password reset, rate limiting, frontend tests and deployment.