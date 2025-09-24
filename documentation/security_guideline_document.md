# Security Guidelines for `career-path-ai`

## 1. Overview

This document defines mandatory security practices for the `career-path-ai` repository—a Next.js application with AI-powered career planning and chat endpoints. It covers design principles, configuration, coding patterns, and operational controls to ensure a robust, secure, and compliant system by design.

## 2. Core Security Principles

- **Security by Design:** Integrate security at every stage of development—from planning and coding to testing and deployment.
- **Least Privilege:** Grant minimal permissions to services, containers, and users (e.g., database roles, Vercel environment scopes).
- **Defense in Depth:** Layer controls (network, host, application, data) so that a single control failure does not compromise the system.
- **Fail Securely:** Do not reveal stack traces or sensitive details in error responses. Provide generic error messages to users and log full details server-side.
- **Secure Defaults & Simplicity:** Adopt secure settings out of the box (e.g., `secure` and `httpOnly` cookies) and avoid unnecessary complexity.

## 3. Authentication & Access Control

- **User Authentication:**
  - Integrate a proven library (e.g., NextAuth.js) for email/password login, OAuth providers, and optional MFA.
  - Enforce strong password policies (min. 12 characters, mix of letters, numbers, symbols).
  - Use Argon2 or bcrypt with unique salts for hashing passwords.
- **Session Management:**
  - Store sessions in secure, HTTP-only, SameSite=strict cookies over TLS.
  - Configure both idle and absolute session timeouts.
  - Implement logout to properly revoke session tokens and rotate session identifiers.
- **Role-Based Access Control (RBAC):**
  - Define clear roles (e.g., `user`, `admin`) and permissions.
  - Perform server-side authorization checks on all API routes (`/api/career-plan`, `/api/chat`).
  - Validate JWTs (if used) for signature, `exp`, `aud`, and `iss` claims.
- **Brute-Force & Enumeration Protection:**
  - Rate-limit authentication endpoints.
  - Introduce exponential backoff or account lockout on repeated failures.

## 4. Input Validation & Processing

- **Server-Side Validation:**
  - Use a schema validation library (e.g., Zod, Joi) for every API route payload.
  - Sanitize and strictly type all inputs before using them in AI prompts, database queries, or filesystem operations.
- **Prevent Injection:**
  - Parameterize database queries with an ORM (e.g., Prisma).
  - Escape or encode any dynamic values inserted into HTML, JSON, or shell commands.
- **File Uploads:**
  - If implemented, restrict file types, enforce max size limits, and store uploads outside of the webroot.
  - Scan uploaded files for malware.
- **Template & Prompt Safety:**
  - Do not interpolate raw user input into prompts or templates—escape or whitelist acceptable tokens.

## 5. Data Protection & Privacy

- **Data in Transit:**
  - Enforce HTTPS (TLS ≥1.2) for all client, API, and AI-service communications.
  - HSTS header (`Strict-Transport-Security`) with a long max-age.
- **Data at Rest:**
  - Encrypt PII or sensitive configuration data in the database (e.g., AES-256).
  - Do not store AI-service API keys or other secrets in plaintext—use a secrets manager (AWS Secrets Manager, HashiCorp Vault).
- **Logging & Error Handling:**
  - Mask or truncate PII in logs.
  - Log errors with a correlation ID but never expose internal details to the user.
- **Privacy Compliance:**
  - Provide mechanisms to redact or delete user data on request (GDPR/CCPA).

## 6. API & Service Security

- **Endpoint Protection:**
  - Authenticate and authorize every route under `/api/`.
  - Use correct HTTP methods (GET for reads, POST/PUT/DELETE for state changes).
- **Rate Limiting & Throttling:**
  - Implement middleware (e.g., `express-rate-limit`, custom Next.js middleware) to limit AI queries per user/IP.
- **CORS Policy:**
  - Restrict `Access-Control-Allow-Origin` to trusted domains.
  - Only allow required methods and headers.
- **API Versioning:**
  - Version endpoints (e.g., `/api/v1/career-plan`) to manage breaking changes securely.
- **Minimal Response Surface:**
  - Return only necessary fields in JSON responses; never expose internal IDs or configuration details.

## 7. Web Application Security Hygiene

- **Security Headers:**
  - `Content-Security-Policy` to lock down sources of scripts, styles, and media.
  - `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: same-origin`.
- **CSRF Protection:**
  - Use CSRF tokens or same-site cookies for state-changing operations.
- **Secure Cookies:**
  - Set `Secure`, `HttpOnly`, and `SameSite=strict` on auth cookies.
- **Avoid Sensitive Client Storage:**
  - Do not store tokens or PII in `localStorage` or `sessionStorage`.
- **Third-Party Integrity:**
  - Apply Subresource Integrity (SRI) for any CDN resources.

## 8. Infrastructure & Configuration Management

- **Container Hardening (`.devcontainer`, Dockerfile):**
  - Build containers as non-root users.
  - Limit installed packages to only what’s necessary.
  - Apply firewall rules (via `init-firewall.sh`) to restrict inbound/outbound traffic.
- **Secrets Management:**
  - Load secrets into the runtime via environment variables injected by the CI/CD or secrets manager—not in source code.
- **Server Hardening:**
  - Disable debug/verbose modes in production.
  - Close unused ports and disable unnecessary services.
- **TLS Configuration:**
  - Use modern cipher suites and disable SSLv3, TLS 1.0/1.1.

## 9. Dependency Management

- **Lockfiles & SCA:**
  - Commit `package-lock.json` or `yarn.lock` to ensure reproducible builds.
  - Integrate SCA tools (e.g., GitHub Dependabot, Snyk) to detect vulnerable packages.
- **Minimal Footprint:**
  - Audit dependencies; remove unused or security-risky libraries.
- **Regular Updates:**
  - Schedule periodic dependency upgrades and test for regressions.

## 10. DevOps & CI/CD Security

- **Pipeline Protection:**
  - Limit pipeline credentials with least-privilege service accounts.
  - Scan IaC (Infrastructure as Code) for insecure configurations.
- **Automated Testing:**
  - Include security tests (static analysis, vulnerability scans, linting) in CI.
- **Deployment Controls:**
  - Require code reviews and approvals for production deployments.
  - Use immutable, versioned artifacts.

## 11. Conclusion

Compliance with these guidelines is mandatory for all contributions to `career-path-ai`. Adhering to secure coding and deployment practices will minimize risks, protect user data, and ensure a trustworthy career planning platform. Any deviations or uncertainties should be flagged for security review prior to merging or deployment.