# Security Guidelines for Project Planner Application

This document outlines security best practices and requirements tailored to the **project-planner-fullstack-1** codebase. It integrates core security principles—security by design, least privilege, defense in depth—across all layers: authentication, data handling, APIs, infrastructure, and dependencies. Follow these guidelines to build a robust, trustworthy project planner.

---

## 1. Security by Design & Secure Defaults

- Embed security considerations from day one. Every new feature, data model, API route, or UI component should include threat modeling and risk assessment.
- Configure all components with secure settings out of the box:
  - Next.js must enforce HTTPS only and disable verbose error reporting in production.
  - Docker images should run as non-root users, drop unnecessary capabilities, and use minimal base images.
  - Default database permissions must be read/write only to necessary schemas.

## 2. Authentication & Access Control

### 2.1 Authentication
- Continue using **better-auth** for sign-up/sign-in. Enforce:
  - Strong password policy (minimum length 12, complexity requirements).
  - Unique salt per password and hashing with Argon2 or bcrypt.
  - Account lockout after configurable failed attempts.
  - Optional MFA (TOTP or SMS-based) for privileged roles.

### 2.2 Session Management
- Use secure, HTTP-only, `SameSite=Strict` cookies for session tokens.
- Enforce:
  - Idle timeout (e.g., 15 minutes) and absolute timeout (e.g., 8 hours).
  - Secure cookie attributes (`Secure`, `HttpOnly`, `SameSite`).
  - Logout endpoint that invalidates server-side session.

### 2.3 Authorization (RBAC)
- Define roles: `Admin`, `ProjectOwner`, `Member`, `Viewer`.
- Implement server-side checks in every API route:
  - Verify `session.user.id` matches resource owner or has appropriate role.
  - Deny-by-default: All new routes must explicitly grant access.
- Future: Support project-level invites and dynamic permissions.

## 3. Input Handling & Processing

### 3.1 Prevent Injection
- Use Drizzle ORM prepared statements for all SQL queries—avoid string concatenation.
- Sanitize any raw SQL fragments and validate against allow-lists.

### 3.2 Server-Side Validation
- Adopt Zod (or Joi) schemas in both API handlers and Next.js forms:
  - Validate `name`, `description`, `dueDate`, `status`, etc.
  - Enforce strict type checking (no additional properties).
- Return generic error messages; avoid internal stack traces.

### 3.3 XSS & Template Injection
- Use React’s built-in escaping for JSX. Any insertion of HTML must pass through a sanitizer (e.g., DOMPurify).
- Enforce a strict Content Security Policy (CSP) via Next.js `headers()`:
  ```js
  Content-Security-Policy: "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:;"
  ```

### 3.4 File Uploads (Future)
- Store outside the webroot or in object storage (S3/R2) with presigned URLs.
- Validate MIME types, file size, and scan for malware.
- Strip metadata from uploaded files.

## 4. Data Protection & Privacy

### 4.1 In Transit & At Rest Encryption
- Enforce TLS 1.2+ on all endpoints (enforce via Vercel/NGINX config).
- Encrypt at rest using PostgreSQL’s built-in TDE or disk-level encryption.

### 4.2 Secrets Management
- Store API keys, DB credentials, and JWT secrets in a vault (e.g., AWS Secrets Manager).
- Never commit `.env` or secrets to source control—use `.env.example` only.

### 4.3 PII Handling
- Classify user data (email, name) as PII. Mask or redact where not strictly needed.
- Implement GDPR-compliant deletion flows ("right to be forgotten").

## 5. API & Service Security

### 5.1 HTTPS & Rate Limiting
- All API routes under `app/api/` must serve only over HTTPS.
- Implement serverless rate limiting (e.g., Next.js middleware + Redis) to throttle per-user and IP.

### 5.2 CORS
- Restrict CORS to approved origins (`https://yourdomain.com`).
- Avoid wildcard (`*`) origins.

### 5.3 API Design
- Use RESTful routes with correct HTTP verbs:
  - GET for reads, POST for creates, PUT/PATCH for updates, DELETE for removal.
- Version your API (e.g., `/api/v1/projects`).
- Return minimal fields: avoid overexposing internal IDs or metadata.

## 6. Web Application Security Hygiene

- **CSRF Protection:** Use anti-CSRF tokens (Synchronizer Token Pattern) on state-changing requests. Next.js API routes can leverage `csrf` middleware.
- **Secure Headers:** Configure in Next.js:
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
- **Cookies:** Set `HttpOnly`, `Secure`, and `SameSite=Strict`.
- **Subresource Integrity (SRI):** Add `integrity` attributes for any CDN-loaded scripts.

## 7. Infrastructure & Configuration Management

- **Server Hardening:**
  - Disable SSH password logins; use key-based authentication.
  - Turn off unnecessary services and ports.
- **TLS Configuration:** Use only strong cipher suites. Disable TLS 1.0/1.1.
- **File Permissions:** Limit access to application files; use `chmod 640` or stricter.
- **Disable Debug in Prod:** Ensure `NODE_ENV=production` and remove source maps.

## 8. Dependency Management

- Maintain a `package-lock.json` or `yarn.lock` for deterministic installs.
- Periodically run SCA tools (e.g., Snyk, npm audit) to detect CVEs.
- Update dependencies to latest patch versions; remove unused packages.
- Vet new libraries for community adoption and security track record.

## 9. DevOps & CI/CD Security

- **Automated Scans:** Integrate linting (`ESLint`), formatting (`Prettier`), and security scanners in CI.
- **Secrets in CI:** Use your CI provider’s secret store; do not echo or expose secret values in logs.
- **Branch Protections:** Require PR reviews, passing tests, and security scans before merge.
- **Incremental Rollout:** Use feature flags or canary deploys to reduce blast radius.

## 10. Future Enhancements & Review Process

- Schedule regular **security reviews** and **penetration tests**.
- Implement a bug bounty or responsible disclosure policy.
- Consider real-time monitoring and alerting (SIEM, Sentry, Datadog).

---

Adhering to these guidelines will ensure your project planner application remains resilient against common threats and aligned with industry best practices. Always review changes for security implications and keep this document updated as the application evolves.