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
smu-course-planner/
├── client/          React + Vite frontend
│   └── src/
│       ├── data/
│       │   ├── curriculum.js  Degree structure, fixed modules, choice slots, tracks
│       │   └── catalogue.js   Generated from the course CSV (do not edit by hand)
│       ├── hooks/   usePlanner custom hook
│       └── components/
├── data/            Course catalogue CSV (source for catalogue.js)
├── scripts/         build-catalogue.mjs regenerates catalogue.js
└── server/          Express + SQLite backend
    └── routes/      REST API routes
```

### Updating the course catalogue

```bash
node scripts/build-catalogue.mjs path/to/new-course-index.csv
```

The script expects the columns `Code, Subject, Title, Grading, Requisites_YN, IS_Related_Attr`.

## Features

- 36 CU degree structure: SMU Core (12), IS Major Core (12), Track Electives (4), IS Major Electives (2), Free Electives (6)
- Track selection: Product Development, Financial Technology, Smart-City, Business Analytics (unverified, see below)
- Catalogue search over all 1,145 undergraduate courses for open picks (IS electives, free electives, open SMU Core slots)
- A course can be placed only once in the plan
- Assign courses to semesters (Y1S1 through Y4S2, including special terms)
- Record grades and completion status; P / NP grades are excluded from GPA
- Automatic GPA computation (SMU 4.3 scale), per-semester and cumulative
- Export / Import plan as JSON
- Persistent storage via SQLite

## Notes

> **Important**: Curriculum data is taken from the IS major curriculum screenshots and the SMU undergraduate course catalogue export dated 2026-12-05. Always verify against OASIS and BOSS before planning your academic path. Requirements change each year.

### Known gaps in the data

- **Business Analytics track**: rules were not captured in the screenshots. The course pool comes from catalogue track tags and the 4-course count is assumed.
- **IS Project Experience**: the block contents were cut off. The five candidate modules (IS 480, 481, 483, 484, 485) are all offered.
- **Attribute-based SMU Core slots** (Technology, Science & Society; Cultures of the Modern World; Community Service; Internship): open picks, since the catalogue export has no attribute column.
- **Global Exposure**: listed with no CU in the curriculum, so it is not counted.
- **Graduation requirements** (Singapore & Asia Studies, Digital Tech / Data Analytics, Sustainability) are not tracked. The catalogue export omits those attributes.
- **Existing saved plans**: course codes carried over from the earlier version may map to different courses now (for example IS 215). Export your plan or Reset before using the new version.

## License

MIT
