# ShikshaMitra — MERN Stack Learning Management System

**ShikshaMitra** is a modern, responsive, role-based Learning Management System built with **React.js + Vite**, **Tailwind CSS**, **Node.js + Express.js**, **MongoDB**, and **JWT Authentication**.

## Folder Structure

```text
ShikshaMitraPortal/
├── server/                 # Node.js + Express + MongoDB + JWT API
│   ├── config/             # MongoDB connection
│   ├── controllers/        # Auth, Course, Assignment, Dashboard controllers
│   ├── middleware/         # JWT protect & role authorize guards
│   ├── models/             # User, Course, Enrollment, Assignment, Submission
│   ├── routes/             # REST endpoints
│   ├── seed.js             # Demo data seeder
│   └── server.js           # Express server entry point
└── client/                 # React + Vite + Tailwind CSS frontend
    └── src/
        ├── components/     # Reusable UI primitives, layout, and CourseCard
        ├── context/        # AuthProvider & AuthContext
        ├── hooks/          # useAuth hook
        ├── pages/          # Landing, Login/Register, Student, Teacher & Shared pages
        └── services/       # Axios API client with JWT interceptor
```

## Running Locally

1. **Seed & start the backend** (`http://localhost:5000`):
   ```bash
   cd server
   npm run seed
   npm run dev
   ```
2. **Start the frontend** (`http://localhost:5173`):
   ```bash
   cd client
   npm run dev
   ```

## Seeded Demo Credentials

- **Teacher**: `teacher@shikshamitra.edu` / `Password123`
- **Student**: `student@shikshamitra.edu` / `Password123`
