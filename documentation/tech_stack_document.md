# Tech Stack Document for Project Planner Application

This document explains, in everyday language, the technology choices behind your project planning tool. It shows how each piece fits together to create a reliable, fast, and user-friendly application.

## 1. Frontend Technologies

These are the tools and libraries that shape what you see and interact with in the browser:

- **Next.js (App Router)**
  - A modern React framework that makes pages load quickly and keeps the interface responsive. It lets us fetch and prepare data on the server before sending it to the browser, which speeds up the user experience.
- **TypeScript**
  - A superset of JavaScript that adds type checks. This helps catch mistakes early during development, so features work as expected and are less likely to break.
- **shadcn/ui**
  - A collection of ready-made UI components (cards, tables, dialogs, forms). It speeds up building a consistent, polished interface without starting from scratch.
- **Tailwind CSS v4**
  - A utility-first styling toolkit that lets us write styles directly in HTML-like code. It ensures consistent design and accelerates layout work, so your planner looks great and adjusts easily to different screen sizes.
- **Dark Mode Support**
  - Built-in theming that switches between light and dark color schemes, giving users a comfortable viewing option for long planning sessions.

How it enhances the experience:
- Fast page transitions and data loading keep interactions snappy.
- Reusable UI pieces ensure a consistent look and feel throughout the app.
- TypeScript reduces bugs, making the interface more reliable.

## 2. Backend Technologies

These tools handle data storage, business logic, and user management behind the scenes:

- **Next.js API Routes**
  - Server-side endpoints where the application handles Create, Read, Update, and Delete (CRUD) operations for projects and tasks.
- **TypeScript**
  - Applies type safety on the server too, ensuring that the data going into and coming out of the database matches expected shapes.
- **Better Auth**
  - A secure user authentication library that manages sign-up, sign-in, and session handling. It ensures only authorized users can access their private project data.
- **PostgreSQL**
  - A reliable, scalable relational database. It stores all core data—projects, tasks, users, and any future tables like comments or attachments—with strong consistency guarantees.
- **Drizzle ORM**
  - A TypeScript-friendly layer between the code and the database. It turns database tables into typed objects, so queries feel like working with JavaScript objects rather than raw SQL.
- **Zod (Input Validation)**
  - A library to validate incoming data (for example, project names or task details) before it even reaches the database, reducing errors from bad input.

How these work together:
- When a user creates or edits a project, the frontend calls a Next.js API route.
- The API route uses Zod to check the data, Better Auth to confirm the user’s identity, and Drizzle ORM to update PostgreSQL.
- TypeScript ties it all together, preventing mismatches between front and back.

## 3. Infrastructure and Deployment

This section covers where and how the app runs, from your computer to production:

- **Version Control: Git & GitHub**
  - All code lives in a Git repository on GitHub, making collaboration and version tracking straightforward.
- **Containerization: Docker**
  - Packages the application and database together in isolated containers. This ensures every developer (and the production server) runs the app in the same environment.
- **Database Migrations: Drizzle-Kit**
  - A CLI tool that safely applies database schema changes over time, keeping the local and production databases in sync.
- **Hosting Platform: Vercel**
  - A cloud platform optimized for Next.js. It handles global content delivery, automatic HTTPS, and easy environment variable management.
- **CI/CD Pipeline: GitHub Actions**
  - Automated workflows that run tests, build the app, and deploy to Vercel when changes are pushed, ensuring quick and reliable releases.

Benefits:
- Consistent development environments prevent "it works on my machine" problems.
- Automated deployments and tests give confidence that new features and fixes go live smoothly.
- Scalability and global distribution make the app fast for users everywhere.

## 4. Third-Party Integrations

External services that extend functionality without reinventing the wheel:

- **Better Auth**  
  Manages user sign-up, sign-in, session tokens, and secure password storage.

Future integrations you might consider:
- **Real-Time Updates (Pusher or WebSockets)**  
  For live collaboration, so changes by one team member appear instantly for others.
- **File Storage (AWS S3 or Cloudflare R2)**  
  To allow users to upload attachments or images to tasks.
- **Analytics (e.g., Google Analytics, Vercel Analytics)**  
  To track usage patterns and improve the product based on real data.

## 5. Security and Performance Considerations

Key measures to keep data safe and the app running smoothly:

- **Authentication & Authorization**
  - Better Auth ensures only logged-in users access their data.
  - Future role-based permissions can restrict certain features to project admins or members.
- **Data Protection**
  - HTTPS everywhere (handled by Vercel) to encrypt data in transit.
  - Environment variables for secrets (API keys, database credentials) kept out of source code.
- **Input Validation**
  - Zod checks prevent malformed or harmful data from reaching the database.
- **ORM Safety**
  - Drizzle ORM generates parameterized SQL queries, minimizing risk of SQL injection.
- **Performance Optimizations**
  - Server Components in Next.js reduce client-side bundle size.
  - Lazy loading and code splitting ensure only necessary code is sent to the browser.
  - Tailwind’s utility classes reduce unused CSS, keeping stylesheets lean.
  - Caching strategies (e.g., Next.js `revalidate` feature) can speed up frequently accessed pages.

## 6. Conclusion and Overall Tech Stack Summary

In building your project planner, we chose technologies that:

- Prioritize **speed** and **responsiveness** (Next.js, server components)
- Ensure a **consistent, polished UI** (shadcn/ui, Tailwind CSS, dark mode)
- Keep data **safe** and **reliable** (Better Auth, PostgreSQL, Drizzle ORM, Zod)
- Simplify **development**, **testing**, and **deployment** (TypeScript, Docker, GitHub Actions, Vercel)

Unique strengths of this stack:
- **Full TypeScript coverage** from front to back, catching errors early.
- **Modular, component-based UI** that allows rapid feature building and consistent branding.
- **Containerized development** means the whole team works in the same environment.

Together, these choices give you a solid foundation to build, extend, and scale your project planner with confidence.