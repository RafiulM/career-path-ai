# Frontend Guideline Document

This document lays out how the frontend of the `career-path-ai` application is built, styled, organized, and tested. It is written in plain language so that anyone—technical or not—can understand the setup and the guiding principles.

## 1. Frontend Architecture

**Frameworks and Libraries**
- Next.js 13+ (App Router) for both server-side and client-side rendering.
- React 18 for building UI components.
- Next.js API Routes under `src/app/api` for backend endpoints (career plan, chat).
- Vercel is the intended deployment platform.
- Docker (via a `.devcontainer`) for a consistent local development environment.

**How This Supports Scalability, Maintainability, and Performance**
- File-based routing and layout features in Next.js keep directory structure predictable as the app grows.
- Co-locating page code with API routes simplifies maintenance: everything related to a feature lives under the same folder.
- Server-side rendering (SSR) and static-site generation (SSG) options help optimize load times and SEO.
- Containerization ensures every team member works in an identical environment, reducing "it works on my machine" issues.

## 2. Design Principles

**Key Principles**
- Usability: Simple, clear forms and buttons let users move through career planning without confusion.
- Accessibility: Semantic HTML, ARIA labels, and keyboard navigation meet WCAG 2.1 standards.
- Responsiveness: Mobile-first design with flexible grids ensures the interface works on phones, tablets, and desktops.
- Consistency: Uniform spacing, typography, and color usage help users focus on content without distraction.

**Applying These Principles**
- All interactive elements (buttons, inputs) have visible focus states and sufficient color contrast.
- Navigation menus collapse into a hamburger menu on small screens.
- Form validation messages appear near the relevant input fields.
- Icons and images include alt text to assist screen readers.

## 3. Styling and Theming

**Styling Approach**
- CSS Modules for scoped, component-level styles (`Component.module.css`).
- BEM (Block Element Modifier) naming inside modules to keep class names clear and maintainable.
- Tailwind CSS is **not** used—styles live alongside each component.

**Theming**
- Central theme file (`src/styles/theme.css`) defines CSS variables for colors, spacing, and typography.
- Components reference these variables to ensure a unified look & feel.
- Light and dark modes toggled via a root `.theme-light` or `.theme-dark` class on `<html>`.

**Visual Style**
- Modern flat design: clean surfaces, subtle shadows, and simple icons.
- Glassmorphism for key panels (semi-transparent backgrounds with blur) to give a lightweight, high-tech feel.

**Color Palette**
- Primary: #4A90E2 (blue)
- Secondary: #50E3C2 (teal)
- Accent: #F5A623 (orange)
- Neutral Light: #F7F8FA
- Neutral Dark: #4A4A4A
- Success: #7ED321 (green)
- Error: #D0021B (red)

**Typography**
- Google Font: "Inter" for body text—legible at small sizes.
- Google Font: "Poppins" for headings—modern and friendly.
- System-fallback font stack for performance: `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`.

## 4. Component Structure

**Organization**
- All components live under `src/components/`.
- Use an “atomic” style folder structure:
  - `atoms/` (buttons, inputs, labels)
  - `molecules/` (form rows, cards, chat message bubbles)
  - `organisms/` (chat window, career plan overview)
  - `layouts/` (header, footer, main layout)

**Reusability and Maintainability**
- Each component has its own folder:
  - `ComponentName/`
    - `index.tsx` (the implementation)
    - `ComponentName.module.css` (styles)
    - `types.ts` (props interfaces)
    - `README.md` (short description and usage)
- This isolation makes it easy to find, update, or reuse components across the app.

## 5. State Management

**Approach**
- Local UI state: React’s `useState` and `useReducer` hooks inside components.
- Global state for theme and user session: React Context in `src/context/`.
- Server-state (data fetched from API routes): SWR (stale-while-revalidate) for caching, auto-revalidation, and built-in loading states.

**Sharing State Across Components**
- A `ThemeContext` provides current mode (light/dark) and a toggle function.
- A `SessionContext` holds user session info (if authentication is added later).
- SWR hooks (`useSWR`) fetch career plans and chat histories and share data across components without prop-drilling.

## 6. Routing and Navigation

**File-based Routing**
- Next.js App Router automatically treats folders under `src/app/` as routes.
- `src/app/layout.tsx` defines global structure (header, footer).
- `src/app/page.tsx` is the home page.
- Nested folders (e.g., `src/app/career-plan/page.tsx`) become sub-pages.

**Navigation Flow**
- A top navigation bar (in the layout) links to Home, Career Plan, and Chat sections.
- Breadcrumbs are shown on sub-pages to help users understand their location.
- Client-side transitions use Next.js’s `<Link>` component for fast, app-like navigation.

## 7. Performance Optimization

**Strategies**
- Dynamic imports (`next/dynamic`) for heavy components (e.g., chat window) to reduce initial bundle size.
- Image optimization with Next.js’s `<Image>` component (automatic resizing, lazy loading).
- Code splitting by page and component—only the code needed for the current view is loaded.
- CSS Modules and minimal global CSS to keep style sheets small.
- Caching and data fetching with SWR to prevent unnecessary API calls.

**Benefits**
- Faster first-paint and interactive times.
- Reduced data usage for users on mobile networks.
- Improved Core Web Vitals scores.

## 8. Testing and Quality Assurance

**Unit Testing**
- Jest for running tests.
- React Testing Library for testing component behavior in a way close to how users interact.

**Integration & E2E Testing**
- MSW (Mock Service Worker) to mock API routes in integration tests.
- Cypress for end-to-end tests, simulating real user flows (filling forms, chatting, viewing results).

**Linting & Formatting**
- ESLint with a shared config (including React and Next.js rules).
- Prettier for consistent code formatting.
- `husky` and `lint-staged` to run linting and tests before commits.

**Continuous Integration**
- GitHub Actions pipeline runs linting, unit tests, and integration tests on every pull request.

## 9. Conclusion and Overall Frontend Summary

The frontend of `career-path-ai` is built on a solid Next.js foundation, with clear folder structure, scoped styling, and a component-based approach that promotes reuse and clarity. Design decisions—such as flat glassmorphic visuals, mobile-first responsiveness, and strong accessibility practices—ensure the app is дружелюбный, inclusive, and performs well. State management via React Context and SWR keeps data flows predictable, while testing with Jest, React Testing Library, MSW, and Cypress guarantees code quality and reliable user experiences.

This setup aligns perfectly with the project’s goals: to provide fast, interactive, and AI-powered career guidance in a way that’s easy for users to navigate and for developers to maintain.