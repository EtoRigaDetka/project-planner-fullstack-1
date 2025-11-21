# Frontend Guideline Document

This document provides a clear, step-by-step overview of the frontend setup for the **project-planner-fullstack-1** application. It covers architecture, design principles, styling, components, state, routing, performance, testing, and wraps up with a summary of how everything ties together.

## 1. Frontend Architecture

### Overview
- **Framework**: Next.js (App Router) with **TypeScript** for type safety.
- **UI Library**: `shadcn/ui` for prebuilt, accessible components (cards, tables, dialogs, forms).
- **Styling**: Tailwind CSS v4 (utility-first, JIT-compiled).
- **Authentication**: Better Auth library integrated via Next.js middleware.
- **Data Fetching**: Next.js Server Components for fetching protected data on the server.
- **Environment & Deployment**: Containerized with Docker for local dev, optimized for Vercel deployment.

### How It Supports Key Goals
- **Scalability**: Modular folders (`app/`, `components/`, `lib/`) let you add pages or features without breaking existing code.
- **Maintainability**: TypeScript and a clear, component-based approach reduce bugs and make refactoring safer.
- **Performance**: Server Components handle data fetching before sending HTML, reducing client load. Next.js auto-splits code so users only download what they need.

## 2. Design Principles

### Key Principles
1. **Usability**: Interfaces are intuitive—buttons and menus behave consistently.
2. **Accessibility**: All components follow ARIA best practices, ensure keyboard navigation, and maintain clear color contrast.
3. **Responsiveness**: Layouts adapt to any screen size using Tailwind’s responsive utilities.

### Applying These Principles
- Every form input has a clear label, error message, and focus outline.
- Color choices meet WCAG contrast ratios for readability.
- The sidebar collapses on narrow screens, and major sections stack vertically on mobile.

## 3. Styling and Theming

### Styling Approach
- **Tailwind CSS v4**: Utility-first classes (e.g., `flex`, `p-4`, `text-gray-700`) make styling predictable and fast.
- **No extra pre-processor**—all styling lives in Tailwind’s config or inline classes.

### Theming
- **Light & Dark Mode**: Toggled via a root `class` (`light` or `dark`) on the `<html>` element. Tailwind’s `dark:` variant applies alternate styles.

### Visual Style
- **Overall Look**: Modern, flat design with subtle shadows for depth (think clean dashboards rather than skeuomorphic details).
- **Glassmorphism Touch**: Optional semi-transparent cards (`bg-white/60` with `backdrop-blur-sm`) to highlight selected items.

### Color Palette
| Role         | Light Mode      | Dark Mode       |
|--------------|-----------------|-----------------|
| Primary      | #2563EB (blue)  | #3B82F6         |
| Secondary    | #10B981 (green) | #34D399         |
| Accent       | #8B5CF6 (purple)| #A78BFA         |
| Background   | #F9FAFB (light)| #1F2937 (dark)  |
| Surface/Card | #FFFFFF         | #111827         |
| Text Primary | #111827         | #F3F4F6         |

### Typography
- **Font Family**: `Inter, system-ui, sans-serif` for clean readability.
- **Headings**: Bold weights (`font-semibold`) and larger sizes.
- **Body Text**: Regular weight, `text-base` (1rem).

## 4. Component Structure

### Directory Layout
```
src/
├─ app/                  # Next.js pages & layouts
│  ├─ (auth)/           # Login, register pages
│  └─ (dashboard)/      # Protected user area
├─ components/           # Reusable UI parts
│  ├─ ui/                # shadcn/ui-based overrides
│  ├─ ProjectCard.tsx    # Displays a single project summary
│  └─ TaskList.tsx       # Lists tasks for a project
└─ lib/                  # Helper utilities (auth, API clients)
```

### Benefits of Component-Based Architecture
- **Reusability**: Build once, use everywhere (e.g., `<Dialog>` for any modal).
- **Isolation**: Each component has its own styles and logic, reducing side effects.
- **Maintainability**: Changes in one component don’t ripple unexpectedly through the app.

## 5. State Management

### Approach
- **Server State**: Fetched directly in Next.js Server Components when possible.
- **Client State**: For local UI interactions, use React’s `useState`, `useReducer`, or Context API.
- **User Session**: Managed by Better Auth via `getSession()` (server) and `useSession()` (client).

### Sharing & Syncing State
- Wrap the dashboard in a `SessionProvider` so any child component can check if a user is signed in.
- Fetch data on each page load or use built-in Next.js caching for repeated calls.

## 6. Routing and Navigation

### Routing
- **Next.js App Router**: Folder-based routing under `app/`.
- **Dynamic Routes**: e.g., `app/(dashboard)/projects/[projectId]/page.tsx` to show a single project.
- **Protected Routes**: Server Components check `getSession()`—if no valid user, redirect to `/login`.

### Navigation
- **Sidebar Component**: Lists main sections (My Projects, Tasks, Team, Settings). Collapsible on mobile.
- **Linking**: Use `next/link` for client-side route transitions and fast page changes.

## 7. Performance Optimization

### Strategies
1. **Server Components**: Offload data fetching to the server to reduce client JavaScript.
2. **Code Splitting**: Next.js auto-splits your code so each page only loads what it needs.
3. **Lazy Loading**: Dynamically import heavy components (e.g., a calendar or charts) only when needed.
4. **Asset Optimization**: Use Next.js `<Image>` for automatic image resizing and modern formats.
5. **Tailwind JIT**: Generates only the CSS classes you use, keeping bundle size small.

### Impact on UX
- Faster initial page loads.
- Reduced CPU/memory usage on the client.
- Smooth interactions, even on slower devices.

## 8. Testing and Quality Assurance

### Testing Layers
1. **Unit Tests**: Jest + React Testing Library for components and utility functions (e.g., date helpers).
2. **Integration Tests**: Test how multiple components work together (e.g., form submission flows).
3. **End-to-End Tests**: Cypress or Playwright to simulate user scenarios—logging in, creating a project, completing a task.

### Additional QA Measures
- **Linting & Formatting**: ESLint + Prettier enforced on commit.
- **Type Checking**: `tsc --noEmit` in CI to catch type errors.
- **Accessibility Audits**: Use Lighthouse or axe-core CI integration to flag issues early.

## 9. Conclusion and Frontend Summary

This guideline lays out a clear path for building and growing the frontend of your project planner:
- A **scalable architecture** based on Next.js, TypeScript, and a component library.
- **Design principles** that prioritize usability, accessibility, and responsiveness.
- A **modern, flat styling approach** with dark mode, backed by a consistent color palette and font choices.
- **Component-based structure** for easy reuse and maintenance.
- **State management** that balances server and client needs.
- **Smooth routing** with protected, dynamic pages.
- **Performance best practices** like server components, code splitting, and lazy loading.
- **Robust testing** at every level to keep the application reliable.

Together, these guidelines ensure that anyone—technical or non-technical—can understand the frontend setup of the project planner and contribute confidently to its future improvements.