# Project Requirements Document (PRD)

## 1. Project Overview

This project is a web-based project planner application built on top of a Next.js full-stack template. It provides authenticated users with their own private workspace to create, organize, and track projects and tasks. By handling core boilerplate—user authentication, database integration, theming, and UI components—it lets developers focus quickly on the unique features of a project management tool.

The purpose of this planner is to offer a modern, responsive interface (with dark mode included) where individuals or teams can manage multiple projects, assign tasks, set deadlines, and monitor progress. Key objectives are: secure user login, reliable data storage (projects, tasks, users), intuitive dashboards, and a modular codebase that scales to future enhancements like real-time collaboration or reporting.

## 2. In-Scope vs. Out-of-Scope

**In-Scope (v1):**
- User authentication (sign up / sign in) via Better Auth library
- PostgreSQL database with Drizzle ORM for schema definitions and CRUD operations
- Protected dashboard displaying a list of user’s projects
- Project CRUD: create, read (list & detail), update, delete
- Task CRUD within each project (status enum, due date, assignment)
- Responsive UI built with Next.js App Router, Tailwind CSS, and shadcn/ui components
- Dark mode toggle and basic theming
- Docker setup for local development and Vercel deployment readiness
- Input validation using Zod in API routes

**Out-of-Scope (Phase 1):**
- Real-time updates or WebSockets for live collaboration
- File attachments or comment threads on tasks
- Advanced reporting dashboards or analytics charts
- Role-based access control beyond per-user isolation
- Mobile-native apps (iOS / Android)
- Third-party integrations (e.g., Slack, Jira)

## 3. User Flow

A new user visits the landing page and clicks “Sign Up.” They provide an email and password, which Better Auth processes securely. Upon successful registration, they’re redirected to the protected dashboard, which checks the session on the server (getSession) and renders via App Router. They see a sidebar with navigation links and a main area showing their current projects (initially empty).

From the dashboard, the user clicks “New Project,” fills in a modal form (name, description, due date), and submits. The front end calls the `/api/projects` endpoint (Create). The list of projects refreshes to include the newly created item, displayed as a card. Clicking a project card navigates to its detail page (`/projects/[projectId]`), where the user sees a task list. They can add, edit, or delete tasks via dialogs. All actions trigger secure API routes that use Zod to validate input, Drizzle ORM to update the database, and then refresh the UI.

## 4. Core Features

- **Authentication Module**: Sign up, sign in, session handling, protected routes
- **Project Management**: CRUD operations for projects (name, description, due date)
- **Task Management**: CRUD for tasks (status enum, due date, assignee)
- **Dashboard & Sidebar**: Main page listing projects; sidebar with navigation links
- **API Layer**: Next.js API routes under `app/api/projects` and `app/api/tasks`, secured by session checks
- **Data Modeling**: Drizzle ORM schemas for `projects`, `tasks`, and linking to `users`
- **UI Components**: Reusable cards, tables, dialogs, forms from shadcn/ui
- **Validation**: Zod schemas for request body validation in API routes
- **Theming**: Tailwind CSS v4 with dark mode support
- **Dev & Deployment**: Docker Compose setup, environment variable management, Vercel deployment config

## 5. Tech Stack & Tools

- **Frontend:** Next.js (App Router), React, TypeScript
- **UI & Styling:** shadcn/ui library, Tailwind CSS v4
- **Authentication:** Better Auth library integrated with Next.js middleware
- **Backend & Database:** PostgreSQL, Drizzle ORM (type-safe schema definitions & queries)
- **Validation:** Zod for runtime input validation
- **Containerization:** Docker & Docker Compose
- **Hosting:** Vercel (production), local Docker for development
- **IDE / Plugins:** VS Code with TypeScript, ESLint, Prettier; optional Cursor or Windsurf for AI-assisted coding
- **Optional AI Models:** (None required in v1)

## 6. Non-Functional Requirements

- **Performance:** API response times under 200ms for typical CRUD requests; initial page load under 1 second on moderate connection
- **Security:** Encrypted sessions, secure password storage, CSRF protection on forms, validation on both client & server
- **Scalability:** Database indexing on keys (user_id, project_id) to handle growing data volumes
- **Usability:** Responsive design across desktop/tablet; clear error messages and form validation feedback
- **Reliability:** 99.9% uptime on deployed environment; error monitoring with logs
- **Compliance:** GDPR-friendly user data handling; option to delete user data

## 7. Constraints & Assumptions

- The hosting environment supports Docker and PostgreSQL (via services like Heroku, DigitalOcean, or Vercel Postgres)
- Better Auth library remains compatible with Next.js App Router
- Drizzle ORM’s migrations via drizzle-kit work in CI/CD pipelines
- Users will have modern browsers that support ES6+ and CSS variables (for dark mode)
- No external real-time or third-party services are required in Phase 1

## 8. Known Issues & Potential Pitfalls

- **Schema Evolution:** Drizzle migrations can fail on destructive changes; mitigate by planning schemas and using non-destructive migrations where possible.
- **API Rate Limits:** Although low in v1, future scaling may hit database connection or Vercel function limits; plan caching and pooling strategies early.
- **Data Consistency:** Race conditions when two tasks are created/updated simultaneously; resolve by database transactions or optimistic locking.
- **Validation Gaps:** Incomplete Zod schemas may allow bad data; enforce schema coverage for every endpoint.
- **Onboarding Complexity:** Docker setup can intimidate new contributors; provide an easy `npm run dev` fallback with local SQLite for demo purposes.

---

This PRD should guide the AI model to generate subsequent technical documents—Tech Stack Details, Frontend Guidelines, Backend Structure, App Flow, File Structure, and IDE Integration rules—without ambiguity.