# SMU IS Degree Planner

A full-stack web application for planning your SMU Bachelor of Science (Information Systems) degree. Track modules, grades, CUs, and GPA across all eight semesters.

## Tech Stack

- **Frontend**: React 18 + Vite + Tailwind CSS v3
- **Backend**: Node.js + Express 4
- **Database**: SQLite via better-sqlite3

## Quick Start

### Prerequisites
- Node.js 18+ and npm 8+

### Install dependencies
```bash
npm install
```
This installs dependencies for the root workspace, client, and server.

### Run in development
```bash
npm run dev
```
This concurrently starts:
- Vite dev server at http://localhost:5173 (frontend)
- Express API server at http://localhost:3001 (backend)

### Build for production
```bash
npm run build
npm start
```

## Project Structure

```
smu-is-planner-app/
├── client/          React + Vite frontend
│   └── src/
│       ├── data/    Static curriculum data (modules, slots, baskets)
│       ├── hooks/   usePlanner custom hook
│       └── components/
└── server/          Express + SQLite backend
    └── routes/      REST API routes
```

## Features

- View and track IS Core, IS Elective, SMU Core, and Free Elective modules
- Assign modules to semesters (Y1S1 through Y4S2)
- Record grades and completion status
- Automatic GPA computation (SMU 4.3 scale)
- Per-semester and cumulative GPA display
- Basket A / Basket B IS Core pre-fill plans
- IS Elective track filtering (BA, FinTech, Product Dev, DCS, Smart-City)
- SMU Core slot module selection
- Add custom/free elective modules
- Export / Import plan as JSON
- Persistent storage via SQLite

## Notes

> **Important**: Module lists and curriculum requirements were accurate as of AY2025/2026. Always verify against the official SMU IS undergraduate handbook and BOSS system before planning your actual academic path. Curriculum requirements change each academic year.

## License

MIT
