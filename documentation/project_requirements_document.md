# Project Requirements Document for `career-path-ai`

## 1. Project Overview

**Paragraph 1:**
`career-path-ai` is a web application designed to help individuals map out and navigate their career journeys using Artificial Intelligence. Built with Next.js, it seamlessly combines a dynamic frontend with serverless backend API routes. Users provide information about their current skills, experience level, and target roles, then receive a personalized, step-by-step career plan. An embedded AI-powered chat interface lets users refine their goals, ask follow-up questions, and explore alternative pathways in real time.

**Paragraph 2:**
The primary purpose is to close the gap between generic career advice and individualized guidance. By leveraging an AI model (for example, OpenAI’s GPT-4 or a similar LLM), the app generates actionable milestones—like recommended certifications, skill-building exercises, and timelines—tailored to each user. The key objectives for version 1.0 are: 1) delivering accurate, relevant career paths in under 2 seconds per request, 2) providing a responsive, easy-to-use chat interface, and 3) ensuring a consistent development and deployment environment via Docker and Vercel. Success will be measured by user satisfaction ratings, request response times, and system stability under typical load.

## 2. In-Scope vs. Out-of-Scope

### In-Scope (Version 1.0)
- **Career Path Generation:** `/api/career-plan` endpoint accepts user inputs and returns a structured career roadmap.
- **AI-Powered Chat:** `/api/chat` endpoint for back-and-forth dialogue to clarify goals and refine plans.
- **Responsive Frontend:** Next.js App Router pages and components (forms, results display, chat window).
- **Containerized Dev Environment:** `.devcontainer` configuration with Dockerfile ensuring consistent local setup.
- **Basic Input Validation & Error Handling:** Client- and server-side checks with user-friendly feedback.
- **Static Asset Management:** Serving logos and SVGs from the `public/` directory.

### Out-of-Scope (Planned for Later Phases)
- **User Authentication & Profiles:** No signup, login, or per-user persistent data storage.
- **Database Integration:** No saving or retrieving historical career plans or chat logs.
- **Export & Sharing:** PDF/CSV export of plans or social sharing features.
- **Multi-language Support:** English-only MVP.
- **Mobile-Specific App or PWA:** No dedicated native or offline-capable mobile application.
- **Admin Dashboard or Analytics:** No internal reporting tools for usage metrics.

## 3. User Flow

**Paragraph 1:**
A first-time visitor lands on the homepage and sees a brief introduction and a form to describe their current position, skills, and target role. After filling out the form and clicking “Generate Plan,” the frontend issues a POST request to `/api/career-plan`. While the AI processes the request, a loading indicator appears. Within two seconds, the user sees a visual roadmap: a step-by-step timeline with recommended courses, projects, and milestones.

**Paragraph 2:**
Below the roadmap, the user can open an embedded chat widget. They type follow-up questions—like “What if I want to switch industries?” or “Can you suggest online resources for UX design?”—which the frontend sends to `/api/chat`. The AI responds within one second, and the chat window updates in real time. Users can iterate on their plan, ask for clarification, or request alternative paths, with each new message preserved until they refresh the page.

## 4. Core Features

- **Career Plan Generation Endpoint** (`/api/career-plan`)
  • Accepts JSON payload (skills, experience, goals)
  • Validates inputs, constructs AI prompt, calls LLM
  • Returns structured roadmap (milestones, durations, resources)
- **Conversational Chat Endpoint** (`/api/chat`)
  • Streams or returns AI responses to user questions
  • Maintains context per session until reload
  • Sanitizes user messages and AI replies
- **Interactive Frontend Components**
  • Dynamic form for career inputs
  • Roadmap visualization (list or timeline component)
  • Chat widget with scrollable history and input field
- **Containerized Dev Environment**
  • Dockerfile and VS Code `.devcontainer` setup
  • Firewall initialization script for local testing
- **Error Handling & Validation**
  • Client-side form checks (required fields, length limits)
  • Server-side error codes and human-readable messages

## 5. Tech Stack & Tools

- **Frontend:** Next.js 13+ (App Router), React (Functional Components, Hooks), TypeScript
- **Backend:** Next.js API Routes (serverless functions), Node.js, TypeScript
- **AI Integration:** OpenAI GPT-4 / GPT-4o (or similar LLM) via REST API
- **Containerization:** Docker (Dockerfile), VS Code Dev Containers
- **Deployment:** Vercel (automatic build & deploy from GitHub)
- **State Management:** React Context or local component state
- **Linting & Formatting:** ESLint, Prettier
- **Version Control:** Git, GitHub repository
- **Potential IDE Plugins:** Cursor for AI-assisted coding, Windsurf for in-editor previews

## 6. Non-Functional Requirements

- **Performance:** API response times ≤ 2 seconds for career-plan, ≤ 1 second for chat under typical loads (up to 50 concurrent users).
- **Security:** All endpoints under HTTPS; sanitize inputs to prevent injection attacks; configure CORS to allow only the application domain.
- **Usability:** Responsive design for desktop and tablet; accessible form labels and ARIA attributes in the chat widget.
- **Reliability:** 99.9% uptime target on Vercel; retry logic for transient AI API failures.
- **Compliance:** No personal data stored; GDPR-friendly by design (no cookies or profiles in MVP).

## 7. Constraints & Assumptions

- **AI Service Availability:** Dependence on external LLM—subject to rate limits and pricing tiers.
- **Ephemeral Sessions:** User data lives in memory only; refreshing the page resets chat context and plan details.
- **No Database:** MVP assumes no need for persistent storage; future phases will introduce a database.
- **Resource Limits:** Vercel’s serverless function execution time and memory caps.
- **Developer Environment:** Consistent Docker container setup; assumes Docker and VS Code installed.

## 8. Known Issues & Potential Pitfalls

- **AI Rate Limits & Costs:** High volume of requests can quickly consume API quota—mitigate with simple caching or prompt batching.
- **Stateless Endpoints:** Users lose context on refresh—future improvement: localStorage or database-backed sessions.
- **Prompt Drift:** Overly generic AI prompts can yield inconsistent plans—recommend maintaining prompt templates in a single utility file.
- **Timeouts & Cold Starts:** Next.js serverless functions on Vercel can have cold starts—consider keep-alive pings or edge functions.
- **CORS Misconfiguration:** Incorrect headers may block API calls—verify domain whitelist in `next.config.js`.
- **Error Transparency:** Generic 500 errors confuse users—ensure clear user-facing error messages and console logs for developers.

---

This document serves as the definitive source of truth for the AI model and all future technical specifications. It should provide enough clarity to generate detailed tech stack documents, frontend and backend guidelines, and code structure outlines without further ambiguity.