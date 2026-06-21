# Ayush Singh — Portfolio Website (with Admin Backend)

A **data-dashboard style** portfolio with a small **Node/Express + MongoDB backend** and a password-protected **admin panel** to add/edit projects and update technical skills — no redeploy needed.

It runs in **two modes**:
- **Full mode** (with backend): projects & skills are stored in MongoDB and managed from `/admin.html`.
- **Static mode** (no backend): if the API isn't reachable, the public page falls back to built-in defaults, so you can still host just the `public/` folder anywhere.

## Structure
```
portfolio/
├── public/                  # the website (served by the backend, or host standalone)
│   ├── index.html           # public portfolio page
│   ├── admin.html           # admin panel (login + manage content)
│   ├── styles.css / admin.css
│   ├── script.js            # fetches projects/skills (with offline fallback)
│   ├── admin.js             # admin CRUD logic
│   └── Ayush_Singh_Resume.docx
└── server/                  # Express API
    └── src/
        ├── index.js         # API + serves public/
        ├── models/ (Project.js, Skill.js)
        ├── routes/ (projects.js, skills.js, auth.js)
        ├── middleware/auth.js
        └── seed.js          # loads your initial projects & skills
```

## Prerequisites
- Node.js 18+
- MongoDB (local `mongodb://127.0.0.1:27017` or a free MongoDB Atlas URI)

## How to Run (full mode)
```bash
cd server
cp .env.example .env          # Windows: copy .env.example .env
#  -> open .env and set ADMIN_TOKEN to your own password
npm install
npm run seed                  # loads your initial projects + skills (one-time)
npm run dev                   # starts everything
```
Then open:
- **Site:**  http://localhost:5000
- **Admin:** http://localhost:5000/admin.html

## Using the Admin Panel
1. Go to `/admin.html` and log in with the `ADMIN_TOKEN` you set in `.env`.
2. **Projects:** add a title, description, link, tags, and categories (`sql, python, bi, ai`). Edit or delete any existing project.
3. **Skills:** add/edit skill groups (e.g. "SQL & Databases" → "MySQL, PostgreSQL, ...").
4. Refresh the public site — changes appear instantly (it reads from the API).

> Categories control the filter chips on the site: use any of `sql`, `python`, `bi`, `ai`.

## Static-only Hosting (no backend)
Just deploy the `public/` folder to GitHub Pages / Netlify / Vercel. Without the API it shows the built-in default projects/skills (editable in `public/script.js`).

## API
| Method | Route | Auth | Purpose |
|--------|-------|------|---------|
| GET | `/api/projects` | public | list projects |
| POST/PUT/DELETE | `/api/projects[/:id]` | admin | manage projects |
| GET | `/api/skills` | public | list skills |
| POST/PUT/DELETE | `/api/skills[/:id]` | admin | manage skills |
| POST | `/api/auth/login` | – | verify admin password |

Admin requests send the password in the `x-admin-token` header.

## Notes
- Replace `public/Ayush_Singh_Resume.docx` and (recommended) link a **PDF** for the web.
- `npm test`-style integration check lives in `server/test_e2e.mjs` (uses an in-memory MongoDB; dev only).
