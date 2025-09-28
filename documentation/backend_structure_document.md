# Backend Structure Document

## 1. Backend Architecture

**Overview**  
The backend of the `career-path-ai` application is built directly into the Next.js framework using API Routes. This serverless approach means each endpoint runs as an isolated function. The architecture promotes simplicity and allows the same codebase to handle both frontend rendering and backend logic.

**Design Patterns & Frameworks**  
- Next.js App Router (v13+) with file‐based routing for pages and API routes  
- Serverless Function Pattern for each API endpoint  
- Modular separation of concerns: one route per feature (career plan, chat)

**Scalability**  
- Functions automatically scale on demand when deployed to Vercel  
- No dedicated servers to manage—new instances spin up as traffic grows

**Maintainability**  
- Clear folder structure under `src/app/api/` groups related routes  
- Potential for shared utility modules (e.g., an AI service) to keep code DRY  
- TypeScript enforces type safety across request/response payloads

**Performance**  
- Serverless cold starts are minimized by Vercel’s global edge network  
- Static assets and pages are cached at the CDN for fast delivery  
- Lean endpoints only do AI calls and formatting, reducing overhead

---  

## 2. Database Management

**Current State**  
- The application is stateless at present—no persistent database is integrated.  
- Career plans and chat sessions exist only in-memory during a single request/response cycle.

**Future-Proofing & Recommendations**  
- **Relational Database (SQL):** PostgreSQL or MySQL (e.g., PlanetScale)  
- **ORM:** Prisma or Drizzle for schema migrations, type-safe queries, and easy model definitions  
- **Data Management Practices:**  
  - Migrations to evolve schema over time  
  - Connection pooling and retries for reliability  
  - Backups and point-in-time recovery for critical data

---  

## 3. Database Schema (Proposed)

*Since there is currently no database, here is a suggested PostgreSQL schema if persistence is required.*

```sql
-- Users table (for authentication)
CREATE TABLE users (
  id             SERIAL PRIMARY KEY,
  email          TEXT UNIQUE NOT NULL,
  hashed_password TEXT NOT NULL,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- Career plans generated per user
CREATE TABLE career_plans (
  id             SERIAL PRIMARY KEY,
  user_id        INTEGER REFERENCES users(id) ON DELETE CASCADE,
  input_payload  JSONB NOT NULL,
  ai_response    JSONB NOT NULL,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- Chat messages stored per session
CREATE TABLE chat_sessions (
  id             SERIAL PRIMARY KEY,
  user_id        INTEGER REFERENCES users(id) ON DELETE CASCADE,
  session_id     UUID NOT NULL,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE chat_messages (
  id             SERIAL PRIMARY KEY,
  session_id     UUID REFERENCES chat_sessions(session_id) ON DELETE CASCADE,
  sender         TEXT CHECK (sender IN ('user','ai')) NOT NULL,
  message        TEXT NOT NULL,
  timestamp      TIMESTAMPTZ DEFAULT NOW()
);
```  

---  

## 4. API Design and Endpoints

The backend exposes two primary RESTful endpoints under `/api` in the Next.js App Router. All endpoints accept and return JSON.

**1. POST /api/career-plan**  
- **Purpose:** Generate a personalized career path based on user input (skills, goals, experience).  
- **Request Body:**  
  ```json
  {
    "skills": ["JavaScript", "React"],
    "experienceLevel": "mid",
    "desiredRole": "Full-Stack Developer"
  }
  ```  
- **Response Body:**  
  ```json
  {
    "steps": [
      { "milestone": "Learn TypeScript", "resources": [...] },
      { "milestone": "Build a full-stack app with Next.js", "resources": [...] }
    ]
  }
  ```

**2. POST /api/chat**  
- **Purpose:** Handle conversational queries, forward them to the AI, and return AI responses.  
- **Request Body:**  
  ```json
  {
    "sessionId": "uuid-1234",
    "message": "How do I pivot from QA to DevOps?"
  }
  ```  
- **Response Body:**  
  ```json
  {
    "reply": "To move into DevOps, you can start by..."
  }
  ```

**Communication Flow**  
1. Frontend dispatches a `fetch` call to one of the endpoints.  
2. The API Route extracts and validates the request.  
3. Business logic (AI service call, prompt formatting) runs.  
4. The response is formatted and returned to the client.

---  

## 5. Hosting Solutions

**Vercel Serverless Platform**  
- **Serverless Functions:** Each API route deploys as an independent function without managing servers.  
- **Global CDN:** Automatically distributes static assets and page responses close to users.  
- **Zero Configuration:** Deep integration with Next.js, auto-detects API routes and optimizes builds.

**Development Container (Local)**  
- **Docker & VS Code DevContainer:** Ensures a consistent local environment across the team.  
- **Firewall Init Script:** Secures ports during development.

**Benefits**  
- Reliability with automatic rollbacks and atomic deployments  
- Scalability through on-demand function spawning  
- Cost-efficient pay-per-use billing model

---  

## 6. Infrastructure Components

- **Edge Network & CDN:** Leveraged by Vercel to cache static assets and serverless function responses at edge locations.  
- **Docker for Dev:** Provides containerized developer environments, aligning local setups with production configurations.  
- **Potential Caching Layer:** (Future) Redis or in-memory cache for repeated AI responses.  
- **Load Balancing:** Handled by the serverless provider—traffic automatically routes to healthy function instances.

---  

## 7. Security Measures

- **HTTPS Everywhere:** All traffic to API routes and pages is encrypted in transit.  
- **Environment Variables:** Secrets (API keys, database credentials) stored securely outside of code.  
- **Input Validation:** Sanitize and validate request payloads to guard against injection attacks.  
- **Rate Limiting:** (Suggested) Throttle requests to AI endpoints to prevent abuse and manage cost.  
- **Authentication & Authorization:** (Future) Integrate NextAuth.js or similar to protect user-specific data and endpoints.

---  

## 8. Monitoring and Maintenance

- **Vercel Analytics & Logs:** Built-in dashboards for traffic, error rates, and function performance.  
- **Error Tracking:** Plan to integrate Sentry or LogRocket for real-time error alerts.  
- **Uptime Monitoring:** External tools (e.g., Pingdom) can alert on downtime.  
- **Dependency Management:** Configure Dependabot or Renovate to keep third-party libraries up to date.  
- **Regular Reviews:** Schedule quarterly audits of security, performance, and cost metrics.

---  

## 9. Conclusion and Overall Backend Summary

The `career-path-ai` backend is a clean, serverless implementation leveraging Next.js API Routes. It scales automatically with traffic, minimizes operational overhead, and integrates seamlessly with the frontend. While currently stateless and focused on AI-driven responses, the architecture can easily grow to include a relational database, authentication, caching, and robust monitoring. This setup aligns with the project goals by delivering fast, reliable career planning features powered by AI, all within a maintainable and cost-effective framework.