# Backend Structure Document

This document explains the backend setup for the Project Planner application in everyday language. It covers the architecture, database, APIs, hosting, infrastructure, security, monitoring, and overall summary.

## Backend Architecture

• **Framework and Language**: We use Next.js API Routes running on Node.js with TypeScript.  
• **Design Patterns**:
  - **Modular Separation**: Code is organized into folders like `app` (for API routes), `db` (for database schemas), `lib` (for shared utilities), and `components` (for UI).  
  - **Service Layer**: Business logic (e.g., project progress calculations) lives in separate service modules, keeping API handlers simple.  
  - **Repository Pattern** via Drizzle ORM: Encapsulates database access and queries in a type-safe way.
• **Scalability**:
  - Deploying to Vercel means our backend runs as serverless functions that auto-scale with traffic.  
  - Stateless API routes let us add instances horizontally without sharing in-memory sessions.  
• **Maintainability**:
  - TypeScript and Drizzle ORM catch common bugs at compile time.  
  - Clear folder structure and naming conventions make it easy to add features like time-tracking or reporting.
• **Performance**:
  - Server-side rendering for critical pages and API caching strategies (via HTTP headers) keep response times low.  
  - Database indexes on foreign keys and commonly filtered columns speed up queries.

## Database Management

• **Technology**: PostgreSQL (relational SQL database)  
• **ORM**: Drizzle ORM (type-safe interface to define schemas and run queries)  
• **Migrations**: Managed by `drizzle-kit` CLI to evolve the database schema safely alongside code changes.  
• **Data Modeling**:
  - Entities: Users, Projects, Tasks, Teams, and membership/join tables.  
  - Relationships: One user can own many projects; a project can have many tasks; tasks can be assigned to users; teams group users and can be linked to projects.  
• **Data Access**:
  - CRUD operations for each entity happen through Drizzle queries inside service modules.  
  - Input validation with a library like Zod (optional) prevents malformed data from reaching the database.

## Database Schema

Below is a human-friendly view of our main tables followed by the SQL definitions for each.

### Human-Readable Schema

1. **users** (provided by Better Auth)
   • id (UUID)
   • email (string, unique)
   • passwordHash (string)
   • createdAt, updatedAt (timestamps)

2. **projects**
   • id (UUID)
   • name (string)
   • description (text)
   • ownerId (UUID, references users)
   • createdAt, updatedAt (timestamps)

3. **tasks**
   • id (UUID)
   • title (string)
   • description (text)
   • status (enum: "todo", "in_progress", "done")
   • dueDate (date)
   • projectId (UUID, references projects)
   • assigneeId (UUID, references users)
   • createdAt, updatedAt (timestamps)

4. **teams**
   • id (UUID)
   • name (string)
   • createdBy (UUID, references users)
   • createdAt, updatedAt (timestamps)

5. **team_members**
   • teamId (UUID, references teams)
   • userId (UUID, references users)
   • role (enum: "admin", "member")

### SQL Definitions (PostgreSQL)

```sql
-- Users table (provided by auth system) --
-- projects table
CREATE TABLE projects (
  id UUID PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  owner_id UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- tasks table
CREATE TABLE tasks (
  id UUID PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'todo',
  due_date DATE,
  project_id UUID NOT NULL REFERENCES projects(id),
  assignee_id UUID REFERENCES users(id),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- teams table
CREATE TABLE teams (
  id UUID PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  created_by UUID NOT NULL REFERENCES users(id),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- team_members junction table
CREATE TABLE team_members (
  team_id UUID NOT NULL REFERENCES teams(id),
  user_id UUID NOT NULL REFERENCES users(id),
  role VARCHAR(20) NOT NULL DEFAULT 'member',
  PRIMARY KEY (team_id, user_id)
);
```  

## API Design and Endpoints

We follow a RESTful style using Next.js API Routes under `app/api`:

• **Projects**:
  - `GET /api/projects` — List all projects for the current user.  
  - `GET /api/projects/:id` — Get details of one project.  
  - `POST /api/projects` — Create a new project.  
  - `PUT /api/projects/:id` — Update project details.  
  - `DELETE /api/projects/:id` — Delete a project.  

• **Tasks**:
  - `GET /api/tasks` — List tasks (filtered by user or project).  
  - `GET /api/tasks/:id` — Task details.  
  - `POST /api/tasks` — Create a task.  
  - `PUT /api/tasks/:id` — Update a task.  
  - `DELETE /api/tasks/:id` — Delete a task.  

• **Teams** (future enhancement):
  - Similar CRUD endpoints under `/api/teams` and `/api/teams/[teamId]/members`.

• **Authentication**: Handled through the Better Auth library with Next.js middleware.  
  - Session endpoints (`/api/auth/...`) manage sign-up, sign-in, and sign-out.  

**How it works**: Frontend calls these endpoints with fetch or a dedicated client helper. Each handler retrieves the user session, validates input, runs service-layer logic, and queries the database via Drizzle. Responses follow a JSON format: `{ success: boolean, data: ..., error?: string }`.

## Hosting Solutions

• **Application Hosting**: Vercel (serverless functions for API routes and static file hosting).
• **Database Hosting**: Any managed PostgreSQL service (for example, Supabase, ElephantSQL, AWS RDS).
• **Local Development**: Docker Compose sets up Postgres locally and runs Next.js in development mode.

**Benefits**:
- **Reliability**: Vercel auto-retries and provides uptime SLAs; managed Postgres services offer backups and failover.  
- **Scalability**: Serverless functions scale to zero when idle and spin up as traffic arrives; the database can be upgraded vertically or horizontally via replicas.  
- **Cost-Effectiveness**: Pay-as-you-go for serverless functions and database usage; local Docker for free development.

## Infrastructure Components

• **Load Balancing**: Handled by Vercel’s edge network, distributing requests globally.  
• **Content Delivery Network (CDN)**: Static assets (JS, CSS, images) are cached at edge locations.  
• **Caching**:
  - HTTP caching headers on GET endpoints.  
  - Optional Redis layer for heavy read operations or rate-limiting.  
• **Containerization**: Docker ensures consistent environments for development, testing, and CI pipelines.  
• **Environment Management**: Environment variables (secrets, database URLs, API keys) stored securely in Vercel and `.env` files locally.

## Security Measures

• **Authentication**: `better-auth` library with secure password hashing and cookie-based sessions.  
• **Authorization**: Every API route checks the user’s session and verifies ownership or membership before acting on data.  
• **Data Encryption**:
  - In transit: HTTPS enforced by Vercel.  
  - At rest: Provided by managed Postgres services.  
• **Input Validation**: Use Zod to validate request payloads against expected shapes.  
• **Secrets Management**: Environment variables never checked into source control.  
• **OWASP Best Practices**: Protection against common web vulnerabilities (CSRF, XSS, SQL injection) by using parameterized queries (Drizzle), sanitizing inputs, and proper headers.

## Monitoring and Maintenance

• **Logging**: Console logs in serverless functions; optional integration with Sentry or LogDNA for error tracking.  
• **Performance Metrics**: Vercel Analytics for build and runtime performance; database monitoring via the provider’s dashboard.  
• **Alerting**: Uptime monitors (e.g., UptimeRobot) and Sentry alerts for uncaught exceptions.  
• **Maintenance**:
  - Regularly apply Drizzle migrations via CI/CD.  
  - Dependency updates and security patching automated with tools like Dependabot.  
  - Scheduled database backups and health checks.

## Conclusion and Overall Backend Summary

The backend for the Project Planner is built on a modern, scalable foundation:

• **Next.js API Routes** and **serverless functions** for easy scaling.  
• **PostgreSQL + Drizzle ORM** for reliable, type-safe data management.  
• **Better Auth** for secure user authentication.  
• **Docker** and **Vercel** for smooth development and deployment.  
• **Infrastructure components** (CDN, load balancing, caching) ensure fast, reliable user experiences.  

This setup aligns with the project goals by providing a robust, maintainable, and high-performance backend that can grow with your needs. If you follow the patterns and tools outlined here, your Project Planner will be secure, fast, and easy to extend with new features.