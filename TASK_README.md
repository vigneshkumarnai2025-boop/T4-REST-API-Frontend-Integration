# T4: Full REST API Integration with Validation, Modals & Error Handling

**Project:** Megthiran Internship Management Portal (`26T-M2-FSWD-P01`)  
**Snapshot:** Complete cumulative codebase as of Phase **T4**

## What This Task Delivers
- Adds `portalApi.js`, formatters, navigation config, and reusable form/dialog components (`Select`, `Textarea`, `Modal`, `ConfirmModal`, `Pagination`).
- Complete Intern pages: `InternDashboard`, `MyApplicationPage`, `MyMentorPage`, `MyTasksPage` (with submit/resubmit modal).
- Complete Admin pages: `AdminDashboard`, `ApplicationsPage` (review + mentor allocation), `MentorsPage` (CRUD), `TasksPage` (CRUD), `SubmissionsPage` (review & grading).
- Includes client + server field validation, loading spinners, empty states, and normalized error banners.

## How to Run
```powershell
# Terminal 1 (Backend)
cd server
Copy-Item .env.example .env   # set MONGO_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run seed:admin
npm run seed:mentors
npm run dev

# Terminal 2 (Frontend)
cd client
npm install
npm run dev
```
