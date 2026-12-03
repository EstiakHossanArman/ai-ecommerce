# MANDATORY TECHNOLOGY-STACK CONFIRMATION BEFORE NEW PROJECT SETUP

> **Do not initialize or scaffold a new frontend project until the user has selected and explicitly confirmed the technology stack.**

## Required First Interaction for a New Project

When the task requires creating a brand-new frontend project and no existing project stack has already been established:

1. Before running setup commands, installing dependencies, creating project files, or generating the application scaffold, ask the user which stack they want.
2. Present the choices clearly:
   - **React + TypeScript** (recommended for a standard React application)
   - **Next.js + TypeScript**
   - **React + JavaScript**
   - **Next.js + JavaScript**
   - **Other** (ask the user to specify their preferred framework/language)
3. Briefly explain that React and Next.js are framework choices, while TypeScript and JavaScript are programming-language choices.
4. Wait for the user's explicit selection and confirmation.
5. Do not start project setup or implementation until the user confirms the selected stack.
6. Once confirmed, use that exact stack consistently for project initialization, dependencies, folder structure, routing, build configuration, and implementation. Do not silently substitute another framework or language.
7. If the user asks to change the selected stack later, explain any relevant impact and obtain confirmation before making the change.

## Existing Project Exception

If a frontend repository already exists and its framework/language are evident from its configuration and source files, do not ask the user to choose a new stack. Preserve and use the existing stack unless the user explicitly requests a migration. A framework/language migration also requires explicit user confirmation before work begins.

## Required Interaction Example

Ask:

"Before I set up the frontend project, which technology stack would you like to use?

1. React + TypeScript
2. Next.js + TypeScript
3. React + JavaScript
4. Next.js + JavaScript
5. Other (please specify)

I will wait for your confirmation before initializing the project or writing code."

**This confirmation gate takes priority over any instruction that says to begin implementation immediately.**

---

# FRONTEND WORK MENU & TOKEN-EFFICIENT READING RULES

> **Start here before doing any work. Do not read this entire Markdown file at once.** Use this menu to identify the current task, then read only the relevant instruction section from its heading through the end of that section. Follow those instructions while completing the task.

## 1. First Steps — Read This Menu First

1. Identify the user's requested task and determine whether a frontend project already exists in the repository.
2. Select the section or sections below that match the current task.
3. Find each selected heading and read from that heading **up to, but not including, the next heading at the same level**. Read multiple sections only when the task requires them.
4. If a selected section explicitly refers to another section, read only the referenced section or the specific relevant part of it.
5. If a new requirement or dependency becomes relevant during implementation, read the corresponding instruction section at that time.
6. Never read the entire `.md` file in one pass. Do not preload unrelated sections or code examples into the working context.
7. Do not rely on hard-coded line numbers because line numbers can change. Locate sections by their headings or this menu, then read the current content from the selected heading to the next heading at the same level.
8. At the beginning of a task, read this menu and the core sections **A. Main Objective**, **B. Frontend Repository Inspection**, and **K. Agent Execution Rules**. Then read only the additional sections required by the task. Inspect repository configuration, routes, APIs, and components only as needed.

## 2. Task-to-Section Index

| Task                                                              | Read these sections                                                             |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Start a new project or understand an existing project             | A, B, E, K; then sections 1–4 as applicable                                     |
| Build UI from a prototype, screenshot, or Figma design            | A, B, C, D, E, K; then 8, 10, and 16                                            |
| Create a new admin module or feature                              | A, B, C, E, K; then 10, 11, and section 12 or 13 as applicable                  |
| Implement a list, table, search, filter, or pagination            | C, D, E; then 5, 11, 16, and 17                                                 |
| Build a modal form or create/edit form                            | C, E; then 12, 14, 15, and 16                                                   |
| Build a full-page create/edit form                                | C, E; then 13, 14, 15, and 16                                                   |
| Integrate APIs or use RTK Query                                   | E, F, G; then 5 and 6 as applicable                                             |
| Implement login, authentication, permissions, or protected routes | E, F, G; then 6 and 7                                                           |
| Update layout, sidebar, breadcrumbs, or navigation                | D, E; then 7, 8, and 16                                                         |
| Create or update a shared component, hook, or utility             | E; then 9, 16, and 17                                                           |
| Update styling, buttons, badges, toasts, or loaders               | D, E; then 14 and 16                                                            |
| Fix a bug or update an existing feature                           | A, B, E, K; plus only the sections relevant to the bug and affected source code |
| Run tests or verify build/release readiness                       | G, H, I, J, K; plus relevant project scripts and configuration                  |
| Perform frontend deployment-related work                          | E, H, J; then 2 and 19                                                          |

> **Section mapping note:** Use the actual section headings in this document. If a numbered reference does not match the current document structure, locate the relevant topic by heading instead of guessing.

## 3. Source-Code Reading Rules — Read Only What the Task Requires

- First identify the relevant feature entry point, route, component, hook, API endpoint, type, and style files.
- Read the relevant parts of the files that will be changed. Read the complete relevant function or component when needed to understand its behavior and boundaries.
- Before editing a function or component, read from its declaration through its closing boundary. Never modify code based only on a few isolated lines from the middle.
- If the implementation depends on imports, callers, child components, shared hooks, utilities, or API contracts, inspect only the relevant declarations and usages.
- For large files, use search or code navigation to locate the required symbol. Do not dump or read unrelated code.
- After making changes, review the affected code again and run the relevant lint, type-check, tests, and build commands.
- Never implement based on assumptions when the relevant instruction or source code has not been inspected.

## 4. Mandatory Workflow

**Menu → Relevant instructions → Relevant source code → Implementation → Verification.**

Read only the instructions and source code necessary to complete the current task correctly. Save tokens by avoiding unrelated content, not by skipping essential context. Do not read the entire file or project unnecessarily.

---

# MASTER FRONTEND EXECUTION INSTRUCTION — Prototype to Complete Frontend

> **This instruction is mandatory for the AI coding agent.** Whenever a prototype, screenshot, Figma link, UI reference, requirement, or existing frontend codebase is provided, turn it into a production-ready frontend. The scope is **frontend only**. Do not create or modify backend implementation, databases, server-side APIs, migrations, or backend configuration. The backend team will provide the backend and API contract.

## A. Main Objective

1. Implement the reference UI as faithfully as possible: layout, spacing, sizing, typography, colors, borders, shadows, icons, assets, states, tables, forms, modals, navigation, and responsive behavior.
2. Do not implement only the visible portion of a screenshot. Complete the frontend user flow for every understood screen/module: list, search, filter, sort, pagination, view, create, edit, delete confirmation, validation, loading, empty, error, and success states, where applicable.
3. Do not leave any button, link, dropdown, tab, filter, or action inert or fake. Complete frontend interactions. For backend/API-dependent actions, never show fake success when the backend team has not provided the API. Clearly document the integration blocker and keep the service layer ready for integration once the API contract is available.
4. If a frontend project already exists, understand its repository and architecture first. Do not unnecessarily create a new scaffold, change frameworks, replace dependencies, restructure folders, or rewrite working features.
5. For a new frontend project, follow this guide's RTU Admin conventions unless the user specifies a different stack.
6. Do not repeatedly ask the user for minor instructions. Make reasonable decisions based on the reference and existing code, and complete the work. Ask a question only when an essential business or UI decision is missing.
7. Do not present assumptions as requirements. Use consistent defaults for missing visual details and document them when necessary.
8. Do not stop at a plan, sample code, static mockup, or TODO list. Implement, verify, and document the frontend.

## B. Frontend Repository Inspection Before Starting

Before editing any files:

1. Inspect the root directory, package files, README, environment examples, scripts, build configuration, routes, layouts, components, API clients, state management, types, styles, assets, and tests.
2. Identify the existing coding style, dependency versions, naming conventions, design tokens, routing, authentication state, permission handling, API response conventions, and error handling.
3. Inventory every prototype screen, state, navigation path, form field, table column, action, and responsive layout.
4. Compare the reference with the existing implementation and identify missing or incorrect parts. Do not replace working code unnecessarily.
5. Create a concise internal checklist and start implementation directly. Do not stop after providing a plan unless the user specifically asks for one.

## C. Build Complete Frontend Features from Prototypes

For each screen/module:

- Analyze the reference's visible content and interactions, and list all screens and states.
- Determine the page purpose, data fields, frontend validation, actions, and navigation.
- Implement the required list/detail/create/edit/delete UI and flows.
- Follow the API documentation, endpoints, request/response types, and authentication contract provided by the backend team. If API details are unavailable, do not invent endpoints. Prepare a typed service/API layer with a clear integration boundary and document the missing contract.
- Development-only mock data may be used before API integration, but keep mock and real API implementations separate. Do not leave mock data or fake success enabled in production builds or production flows.
- Implement loading/skeleton, empty, validation error, server error, network error, unauthorized, forbidden, and success states.
- Correctly handle refresh, direct URL access, browser back/forward, page reload, and session expiry on the frontend.
- Implement create/edit forms, default values, reset behavior, field-level validation, API validation-error mapping, submit loading, and duplicate-submission prevention.
- Show a confirmation dialog before destructive actions. Hiding a button must not be treated as a substitute for backend permission checks.
- If the API supports pagination/filtering/sorting, send the corresponding server-side parameters. Do not describe client-side behavior as server-side when the backend contract does not support it.
- Ensure responsive layouts for desktop, tablet, and mobile viewports.
- Accessibility: use semantic HTML, labels, keyboard navigation, focus states, appropriate dialog focus behavior, alt text, and sufficient contrast.

## D. UI Fidelity and Design Consistency

1. Follow the reference's visual hierarchy, alignment, spacing, dimensions, typography, colors, icon style, border radius, shadows, and states.
2. Create states that are not shown in the screenshot using the same design language.
3. Do not unnecessarily rename or translate the reference's text, labels, menu names, field names, or table headings.
4. Reuse the existing design system/shared components when available; do not create duplicate components.
5. Create reusable components for shared patterns, such as page headers, data tables, filter bars, form fields, confirmation dialogs, status badges, loaders, empty states, and error states.
6. Before claiming pixel-perfect fidelity, compare the output with the reference across different viewports. If screenshot-comparison tools are unavailable, perform a visual inspection and match it as closely as possible.
7. Use logos, icons, images, and assets included with the prototype/reference. Do not invent unrelated branding without permission.

## E. Frontend Implementation Standards

- Follow the RTU Admin style guide in the remainder of this file as the primary frontend blueprint. If it conflicts with the existing repository architecture or package versions, prioritize the established project conventions.
- Maintain strict TypeScript typing. Avoid unnecessary `any`, duplicated types, dead code, and unused imports.
- Use the existing API/service/state layer instead of scattering API calls across components.
- Keep reusable components, hooks, helpers, types, and validation schemas within appropriate module boundaries.
- Follow the project's existing form-validation pattern (especially react-hook-form + Zod). Display backend validation errors at the relevant fields.
- Handle authentication tokens/sessions according to the contract defined by the backend team. Never hardcode secrets or credentials in source code.
- Implement frontend route and action guards based on roles/permissions, but remember that actual authorization must be enforced by the backend. Follow the permission contract provided by the backend team.
- Keep the API base URL and environment-specific frontend settings in environment configuration. Do not commit `.env` secrets; update `.env.example`.
- Handle date/time, timezone, currency, number, and locale formatting according to project requirements.
- Use an error boundary and centralized API/error handling.
- Do not include debug logging, test credentials, or sensitive data in the production bundle.
- Decisions about storing sensitive tokens in browser storage must align with the backend/security architecture. Do not introduce an insecure storage pattern on your own.

## F. API Integration Boundary with the Backend Team

**Backend work is outside this scope. The backend team will provide backend code, the database, API endpoints, and server-side security.** The frontend agent is responsible for:

1. Collecting the API documentation/contract from the backend team and implementing the frontend integration.
2. Creating/updating TypeScript types for request/response interfaces, field types, nullable behavior, pagination, sorting, filtering, uploads, and error responses.
3. Integrating endpoints through the existing API client/RTK Query layer; do not create duplicate implementations of the same endpoint.
4. If the API contract is unclear or missing, do not invent endpoints, payloads, or response shapes and claim final integration. List the required questions/contract gaps concisely and proceed as far as possible with integration-ready code.
5. If the backend is unavailable, you may use isolated development mocks/MSW or the project's existing mock strategy. Clearly mark mock mode as development-only and keep it easy to replace with real API integration.
6. If a backend bug or missing endpoint cannot be resolved from the frontend, report it as a blocker. Do not modify the backend repository.
7. Do not implement/modify backend security, databases, migrations, server validation, or server-side authorization. The frontend may include UI guards and client-side validation, but these are not substitutes for backend security.

## G. Frontend Security and Reliability

- Validate and safely render user input. Avoid unsafe HTML injection; use project-approved sanitization for rich text when applicable.
- Do not expose tokens, passwords, secrets, or sensitive personal data in console logs or client-side source code.
- Handle unauthorized/forbidden responses, expired sessions, network failures, timeouts, and API errors gracefully.
- Implement API request cancellation, duplicate-submission prevention, and appropriate retry behavior. Do not blindly retry non-idempotent mutations.
- In file-upload UI, enforce file type/size constraints according to the backend contract and show clear error messages. Server-side validation is the backend team's responsibility.
- Do not show stack traces, internal endpoint details, or sensitive data in user-facing error messages.

## H. Testing and Quality Gates

Use the commands/scripts available in the project to:

1. Install/restore dependencies, if authorized and possible.
2. Run frontend lint.
3. Run the TypeScript type-check.
4. Run the frontend production build.
5. Run unit/component tests.
6. If possible, test important API queries/mutations using mocks or a test environment.
7. Test login/session state, permission-based UI, list, search, filter, pagination, create, edit, delete confirmation, and validation flows.
8. Check the browser console for new errors.
9. Test responsive layout, keyboard navigation, direct route access, and page reload.

If a check fails, fix the root cause and run it again. If API integration tests cannot run because the backend or credentials are unavailable, report that clearly; never claim a test passed if it was not run.

## I. Frontend Completion Criteria

The frontend can be considered complete only when:

- All requested/prototype screens have been implemented;
- Navigation and frontend user flows work;
- Every visible control performs a real frontend action;
- Integration follows the API contract provided by the backend team, or a missing contract is clearly documented as a blocker;
- Form validation, loading, empty, error, and success states are implemented;
- Authentication/session handling and permission-based UI follow the contract;
- Responsive layouts have been verified;
- Lint, type-check, build, and available tests have been run, with results documented;
- Setup/run instructions and `.env.example` have been updated;
- No fake data, fake success, dead buttons, or unknown critical TODOs remain in production flows.

## J. Documentation and Final Handover

Update the frontend project as needed:

- `README.md`: prerequisites, installation, environment configuration, run, build, and test instructions;
- `.env.example`: frontend environment-variable names and safe placeholders;
- API integration note: endpoints/contracts used, authentication expectations, and dependencies still required from the backend team;
- A concise implementation summary and known limitations.

In the final response, briefly state:

1. Which screens/modules/components/flows were created or updated;
2. Which API contracts were integrated and which are still pending from the backend team;
3. Which lint/type-check/build/test commands were run and their pass/fail results;
4. How to run the frontend;
5. Which blockers are waiting for backend-team input or credentials.

**Do not create or modify backend code, databases, or migrations. Do not claim incomplete frontend/API integration is complete.**

## K. Agent Execution Rule

- Do not provide only a plan. Inspect first, then implement, verify, and document the frontend.
- Treat every prototype/reference as an implementation source; do not omit features based on guesswork.
- In existing projects, read the relevant files and make small, coherent changes.
- Do not create duplicate components, routes, API clients, or types.
- For unclear visual details, choose a consistent option close to the reference; avoid unnecessary questions.
- If the backend API/contract is unavailable, continue the remaining frontend work and document the exact blocker.
- Obtain explicit approval before destructive frontend changes or production deployment.
- In the final response, report only work actually completed and verification actually performed.

---

# RTU Admin — Project Style Guide (Blueprint)

This guide can be used to build a new Admin Panel project that follows the same style.
It covers the libraries used, folder structure, API layer, authentication/permissions,
layout, **how to build List (Table) pages**, and **how to build Forms (Modal and Full-page)**,
form-field styling, naming conventions, and the checklist for creating a new module.

> All code snippets are taken from this project's actual code (`src/app/taxonomy/*`, `src/app/polls/*`, etc.).

---

## Table of Contents

1. [Tech Stack](#1-tech-stack)
2. [Project Setup and Configuration Files](#2-project-setup-and-configuration-files)
3. [Folder Structure](#3-folder-structure)
4. [Entry Point (main.tsx / App.tsx)](#4-entry-point)
5. [State and API Layer (Redux Toolkit + RTK Query)](#5-state-and-api-layer)
6. [Authentication, Cookies, and Permissions](#6-auth-cookies-and-permissions)
7. [Routing](#7-routing)
8. [Layout, Sidebar, Breadcrumb](#8-layout-sidebar-breadcrumb)
9. [Shared Hooks and Utilities](#9-shared-hooks-and-utilities)
10. [Feature Module Folder Conventions](#10-feature-module-folder-conventions)
11. [How to Build List Pages](#11-how-to-build-list-pages)
12. [How to Build Forms (Modal Forms)](#12-how-to-build-forms-modal-forms)
13. [Full-page Create / Edit Form](#13-full-page-create--edit-form)
14. [Form Field Style Reference](#14-form-field-style-reference)
15. [Zod Schema Patterns](#15-zod-schema-patterns)
16. [UI Style Conventions (Buttons, Badges, Toasts, Loaders)](#16-ui-style-conventions)
17. [Naming Convention](#17-naming-convention)
18. [New Module Checklist](#18-new-module-checklist)
19. [Deploy](#19-deploy)

---

## 1. Tech Stack

| Task             | Library                                                                                                                                               |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Build tool       | **Vite 6** + `@vitejs/plugin-react`                                                                                                                   |
| Language         | **TypeScript** (strict)                                                                                                                               |
| UI Framework     | **React 18**                                                                                                                                          |
| Routing          | **react-router v7** (`BrowserRouter`, `Routes`, `Route`, `Outlet`)                                                                                    |
| State            | **Redux Toolkit** (`@reduxjs/toolkit`, `react-redux`)                                                                                                 |
| API call         | **RTK Query** (`createApi`, `fetchBaseQuery`, `injectEndpoints`)                                                                                      |
| UI Components    | **shadcn/ui** (style: `new-york`, baseColor: `zinc`) — built on Radix UI primitives                                                                   |
| Styling          | **Tailwind CSS 3** + `tailwindcss-animate` + `@tailwindcss/typography` + CSS variables (HSL)                                                          |
| class merge      | `clsx` + `tailwind-merge` (`cn()` helper), `class-variance-authority` (variant)                                                                       |
| Form             | **react-hook-form** + **zod** + `@hookform/resolvers/zod`                                                                                             |
| Table            | **@tanstack/react-table v8** (server-side pagination wrapper)                                                                                         |
| Icons            | **lucide-react** (primary), `@radix-ui/react-icons` (DotsHorizontal, Chevron), `@tabler/icons-react`                                                  |
| Toast            | **react-hot-toast** (primary — `toast.success / error / loading / custom`)                                                                            |
| Date             | **moment** (formatting), `date-fns` + `react-day-picker` (Calendar/DatePicker)                                                                        |
| Loader           | **react-spinners** (`ScaleLoader`)                                                                                                                    |
| Rich text editor | **Tiptap v2** (`@tiptap/react`, starter-kit + extensions)                                                                                             |
| Cookie           | **js-cookie**                                                                                                                                         |
| Chart            | **recharts**                                                                                                                                          |
| Other            | `cmdk` (Command/Autocomplete), `vaul` (Drawer), `framer-motion`, `react-dnd`, `yet-another-react-lightbox`, `html2canvas-pro`, `isomorphic-dompurify` |
| Code quality     | ESLint 9 (flat config) + typescript-eslint, Prettier, Husky + lint-staged                                                                             |
| Font             | Google Fonts — Hind Siliguri, Noto Sans Bengali, Noto Serif Bengali, Tiro Bangla                                                                      |

### Install in a New Project (Core Packages)

```bash
npm create vite@latest my-admin -- --template react-ts
cd my-admin

npm i react-router @reduxjs/toolkit react-redux react-hook-form zod @hookform/resolvers \
  @tanstack/react-table lucide-react @radix-ui/react-icons react-hot-toast moment date-fns \
  react-day-picker react-spinners js-cookie clsx tailwind-merge class-variance-authority \
  tailwindcss-animate @tailwindcss/typography cmdk

npm i -D tailwindcss@3 postcss autoprefixer @types/node @types/js-cookie prettier \
  eslint-config-prettier eslint-plugin-prettier husky lint-staged

npx tailwindcss init -p
npx shadcn@latest init          # style: new-york, baseColor: zinc, css vars: yes
npx shadcn@latest add button input textarea label form select dialog dropdown-menu table \
  badge switch checkbox popover command calendar separator sidebar sheet tooltip skeleton \
  tabs avatar alert-dialog scroll-area
```

---

## 2. Project Setup and Configuration Files

### `vite.config.ts` — `@` alias

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
});
```

### `tsconfig.app.json` (Key Settings)

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "baseUrl": ".",
    "paths": { "@/*": ["./src/*"] },
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
```

### `components.json` (shadcn)

```json
{
  "style": "new-york",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.js",
    "css": "src/assets/css/index.css",
    "baseColor": "zinc",
    "cssVariables": true
  },
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "iconLibrary": "lucide"
}
```

### `tailwind.config.js`

- `darkMode: ['class']`
- `content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}']`
- All colors must come from CSS variables: `border, input, ring, background, foreground, primary, secondary, destructive, muted, accent, popover, card, chart.1-5, sidebar.*` → `hsl(var(--xxx))`
- `borderRadius: { lg: 'var(--radius)', md: 'calc(var(--radius) - 2px)', sm: 'calc(var(--radius) - 4px)' }`
- `fontFamily`: `hind-siliguri`, `noto-sans-bengali`, `noto-serif-bengali`, `tiro-bangla`
- accordion keyframes/animation
- `plugins: [typography, tailwindcssAnimate]`

### `src/assets/css/index.css` — Theme Colors (Light)

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 0 0% 12%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 215 88% 21%; /* dark blue */
    --primary-foreground: 210 40% 98%;
    --secondary: 346 93% 45%; /* red-pink */
    --secondary-foreground: 222.2 47.4% 11.2%;
    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96.1%;
    --accent-foreground: 222.2 47.4% 11.2%;
    --destructive: 0 84.2% 60.2%; /* red — used for Add/Cancel buttons */
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 222.2 84% 4.9%;
    --radius: 0.5rem;

    /* Sidebar — dark sidebar with a red accent */
    --sidebar-background: 220 6% 10%;
    --sidebar-foreground: 0 0% 95%;
    --sidebar-primary: 358 82% 52%;
    --sidebar-primary-foreground: 0 0% 100%;
    --sidebar-accent: 220 8% 24%;
    --sidebar-accent-foreground: 0 0% 100%;
    --sidebar-border: 220 6% 20%;
    --sidebar-ring: 358 82% 52%;
  }
  .dark {
    /* dark variant — values change while variable names remain the same */
  }
}
```

### `.prettierrc`

```json
{
  "semi": true,
  "tabWidth": 2,
  "printWidth": 100,
  "singleQuote": true,
  "trailingComma": "all",
  "jsxBracketSameLine": true,
  "endOfLine": "auto"
}
```

### `eslint.config.js` (Flat Config) — Important Rule

```js
rules: {
  ...reactHooks.configs.recommended.rules,
  'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
  'react-hooks/exhaustive-deps': 'off',
  '@typescript-eslint/no-unused-vars': 'warn',
  '@typescript-eslint/no-explicit-any': 'warn',
  'react-hooks/rules-of-hooks': 'off',   // ⚠ useDropdown / useGenerateSearchParam are called like regular functions
}
```

### Husky + lint-staged (`package.json`)

```json
"scripts": {
  "dev": "vite --host",
  "build": "tsc -b && vite build",
  "start": "node scripts/startPreview.cjs",
  "lint": "eslint .",
  "lint:fix": "eslint --fix",
  "format": "prettier --write './**/*.{js,jsx,ts,tsx,css,md,json}' --config ./.prettierrc",
  "prepare": "husky"
},
"lint-staged": {
  "*.{js,jsx,ts,tsx,json,css,scss,md}": ["eslint --fix", "prettier --write"]
}
```

`.husky/pre-commit` → `npx lint-staged`

### `.env.example`

```env
VITE_APP="RTU Newspaper "
VITE_API_HOST=192.168.0.230
VITE_API_PORT=7023
VITE_API_HTTP="http"
VITE_LANGUAGE=bn
VITE_API_GATEWAY_URL="${VITE_API_HTTP}://${VITE_API_HOST}:${VITE_API_PORT}/api"
VITE_API_ASSETS_URL="${VITE_API_HTTP}://${VITE_API_HOST}:${VITE_API_PORT}/storage"
```

- `VITE_API_GATEWAY_URL` → RTK Query `baseUrl`
- `VITE_API_ASSETS_URL` → image path (`utils/image-path.ts` → `imagePath`)
- `VITE_APP` → suffix of the browser tab title

### At the Top of Each File

Many files start with `/** @format */` on the first line (Prettier pragma). You may also include it in new files.

---

## 3. Folder Structure

```
src/
├── main.tsx                  # React root, Provider, Router, Theme, ErrorBoundary
├── App.tsx                   # auth guard (redirects to /auth/login when no cookie exists), RootRouter, react-hot-toast Toaster
├── error-boundary.tsx
├── vite-env.d.ts
│
├── app/                      # ✅ All feature/page modules go here (similar to the Next.js app directory)
│   ├── store/
│   │   ├── mutation.ts           # CRUD endpoints for all modules (one large file)
│   │   └── dropdown-mutation.ts  # Endpoints used only by dropdowns/selects
│   ├── auth/sign-in/ ...
│   ├── dashboard/
│   ├── taxonomy/
│   │   ├── categories/           # ← Example of the modal-form pattern
│   │   └── tags/
│   ├── polls/                    # ← Example of the full-page create/edit pattern
│   ├── errors/                   # 401, 403, 404, 500, maintenance
│   └── ...
│
├── components/
│   ├── ui/                   # shadcn components (button, input, form, dialog, table, multi-select, ...)
│   ├── data-table/
│   │   └── server/data-table-server-side.tsx   # ✅ Use this table on all List pages
│   ├── layout/               # root.layout, header, topbar, top-nav (breadcrumb), main
│   ├── sidebar/              # app-sidebar, sidebarNavigation
│   ├── editor/               # Tiptap editor
│   ├── autocomplete.tsx      # Single select with search (Popover + Command)
│   ├── file-upload.tsx       # Image/file upload (including avatar mode)
│   ├── dropzone.tsx
│   ├── date-picker.tsx / date-range-picker.tsx
│   ├── loader.tsx            # ScaleLoader
│   ├── PermissionMenu.tsx    # Hides children when the user lacks permission
│   └── ProtectedRoute.tsx    # Route-level permission guard
│
├── hooks/                    # use-curd, use-modal, use-page-data, use-confirm-toast, usePermissions ...
├── store/                    # Redux store, APIHeader (createApi), auth slice, shared slice
├── routers/root.router.tsx   # All routes
├── data/sidebar-data.ts      # Sidebar menu and permissions
├── types/                    # Global types (TResponse, TPagination, TDropdown, ...)
├── enums/                    # EAPI_METHODS, etc.
├── utils/                    # cookies, table-sl, slug, form-data, image-path, per-page-dropdown
├── lib/utils.ts              # cn()
├── context/                  # theme-context, search-context
└── assets/css/               # index.css (theme vars), tiptap css
```

---

## 4. Entry Point

### `src/main.tsx`

```tsx
import { createRoot } from "react-dom/client";
import "./assets/css/index.css";
import App from "./App.tsx";
import { BrowserRouter } from "react-router";
import { ThemeProvider } from "./context/theme-context.tsx";
import { Provider } from "react-redux";
import store from "./store/store.tsx";
import { Toaster } from "./components/ui/toaster.tsx";
import ErrorBoundary from "./error-boundary.tsx";
import GeneralError from "./app/errors/general-error.tsx";

createRoot(document.getElementById("root")!).render(
  <Provider store={store}>
    <BrowserRouter>
      <ErrorBoundary onError={GeneralError}>
        <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
          <App />
          <Toaster />
        </ThemeProvider>
      </ErrorBoundary>
    </BrowserRouter>
  </Provider>,
);
```

### `src/App.tsx` — Global Authentication Guard

```tsx
function App() {
  const { access_token } = useAppSelector(authSelector);
  const location = useLocation();
  const navigate = useNavigate();
  const auth = getAuth();
  const pathname = location.pathname;

  useEffect(() => {
    if (auth?.access_token) return;
    if (
      ![
        "/auth/login",
        "/auth/forgot-password",
        "/auth/set-new-password",
      ].includes(pathname)
    ) {
      removeAuth();
      navigate("/auth/login");
    }
  }, [pathname, auth?.access_token, access_token]);

  return (
    <>
      <RootRouter />
      <Toaster position="top-center" reverseOrder={false} />{" "}
      {/* react-hot-toast */}
    </>
  );
}
```

---

## 5. State and API Layer

### 5.1 Store — `src/store/store.tsx`

```ts
const store = configureStore({
  reducer: {
    [APIHeader.reducerPath]: APIHeader.reducer,
    shareableSlice, // pageData (title + breadcrumb), item, fontSize
    authSlice, // access_token, auth (user), permissions
  },
  devTools: process.env.NODE_ENV != "production",
  middleware: (gDM) => gDM({}).concat([APIHeader.middleware]),
});
setupListeners(store.dispatch);
export type AppDispatch = typeof store.dispatch;
export type RootState = ReturnType<typeof store.getState>;
export default store;
```

`src/store/selector.ts`:

```ts
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
```

### 5.2 Base API — `src/store/APIHeader.tsx`

- `fetchBaseQuery({ baseUrl: import.meta.env.VITE_API_GATEWAY_URL })`
- `prepareHeaders` → reads `access_token` from cookies and sets `authorization: Bearer <token>`
- A wrapper (`baseQueryWithReactAuth`) converts all errors into **the same shape**:

```ts
{
  error: {
    success: (false, code, message, errors);
  }
}
```

- offline → 503 "You're offline..."
- 401 → server message/errors
- 2xx-5xx error → `error.data.message`, `error.data.errors`
- `FETCH_ERROR` → 503 "Failed to fetch! Check server connections"

- `createApi({ baseQuery: baseQueryWithReactAuth, endpoints: () => ({}) })` — an empty API; endpoints are added later using `injectEndpoints`.

As a result, the `.unwrap()` `catch` block always receives `{ message, errors }`:

```ts
catch (error) {
  const { message, errors } = error as TResponse;
  toast.error(message ?? 'Something went wrong!');
}
```

### 5.3 API Response Type — `src/types/type.api-response.ts`

```ts
export type TResponse = {
  code?: number;
  status: boolean; // ✅ Indicates success — always check this field
  message: string;
  data: any;
  errors: any; // Laravel-style: { field: ['msg'] }
};

export type TPagination = {
  current_page: number;
  last_page: number;
  total: number;
  per_page: number;
};
```

The backend (Laravel) returns paginated lists in this format:

```json
{ "status": true, "message": "...", "data": { "current_page": 1, "last_page": 3, "total": 40, "per_page": 15, "data": [ ... ] } }
```

### 5.4 Endpoint Definition Style — `src/app/store/mutation.ts`

> ⚠ **Project-specific convention:** All endpoints, including GET endpoints, are defined with `builder.mutation` (not `query`).
> This allows each component to control when data is fetched (`fetchData(page)` from `useEffect`),
> and store the result in local state (`useCurd`). Cache/tag invalidation is not used.

```ts
import EAPI_METHODS from "@/enums/api-methods";
import APIHeader from "@/store/APIHeader";

const apiTag = APIHeader.enhanceEndpoints({ addTagTypes: ["APP"] });

export const ShareableMutation = apiTag.injectEndpoints({
  endpoints: (builder) => ({
    //* categories
    getCategories: builder.mutation({
      query: (params: string) => ({
        url: `/v1/category?${params}`,
        method: EAPI_METHODS.GET,
      }),
    }),
    addCategories: builder.mutation({
      query: (data) => ({
        url: `/v1/category`,
        method: EAPI_METHODS.POST,
        body: data,
      }),
    }),
    updateCategories: builder.mutation({
      query: (data) => ({
        url: `/v1/category/${data?.id}`,
        method: EAPI_METHODS.PUT,
        body: data,
      }),
    }),
    deleteCategories: builder.mutation({
      query: (id) => ({
        url: `/v1/category/${id}`,
        method: EAPI_METHODS.DELETE,
      }),
    }),
    getCategoryDetails: builder.mutation({
      query: (id) => ({ url: `/v1/category/${id}`, method: EAPI_METHODS.GET }),
    }),

    //* file upload (FormData)
    uploadFile: builder.mutation({
      query: (file) => {
        const formData = new FormData();
        formData.append("file", file);
        return {
          url: "/v1/media-upload",
          method: EAPI_METHODS.POST,
          body: formData,
        };
      },
    }),
  }),
});

export const {
  useGetCategoriesMutation,
  useAddCategoriesMutation,
  useUpdateCategoriesMutation,
  useDeleteCategoriesMutation,
  useUploadFileMutation,
} = ShareableMutation;
```

Rules:

- Add a `//* module name` comment before each module
- Names: `get<Plural>`, `add<Plural>`, `update<Plural>`, `delete<Plural>`, `<module>Details` / `get<Module>Details`
- A list endpoint accepts a **query string** (`page=1&per_page=15&keywords=...`)
- For update endpoints, the `id` is taken from the body and inserted into the URL

### 5.5 Dropdown endpoint — `src/app/store/dropdown-mutation.ts`

```ts
const DROPDOWN_PARAM = "keywords";
const apiTag = APIHeader.enhanceEndpoints({ addTagTypes: ["DROPDOWN"] });

export const DropdownMutation = apiTag.injectEndpoints({
  endpoints: (builder) => ({
    getDropdownUsers: builder.mutation({
      query: (q: string) => ({
        url: `/v1/dropdown/users?${DROPDOWN_PARAM}=${q}`,
        method: EAPI_METHODS.GET,
      }),
    }),
    getDropdownCategories: builder.mutation({
      query: (q: string) => ({
        url: `/v1/dropdown/categories${q}`,
        method: EAPI_METHODS.GET,
      }),
    }),
  }),
});
export const { useGetDropdownUsersMutation, useGetDropdownCategoriesMutation } =
  DropdownMutation;
```

### 5.6 `EAPI_METHODS` — `src/enums/api-methods.ts`

```ts
const enum EAPI_METHODS {
  GET = "GET",
  POST = "POST",
  PUT = "PUT",
  PATCH = "PATCH",
  DELETE = "DELETE",
}
export default EAPI_METHODS;
```

### 5.7 Slices

- `store/auth/action.ts` → `setCredentials`, `logout`; `authSelector`
- `store/shared/action.ts` → `setMetaData` (page title and breadcrumb), `setItem`, `setFontSize`; `shareableSelector`
- Each slice folder contains: `state.ts` (initialState and types), `action.ts` (createSlice), `mutation.ts` (endpoints for that domain)

---

## 6. Authentication, Cookies, and Permissions

### 6.1 Cookie — `src/utils/cookies.ts`

Three cookies are used: `access_token`, `user` (JSON), and `permissions` (JSON).

```ts
setAuth({ data, name, expire }); // expire is in minutes
getAuth(); // → { access_token, user, permissions }
removeAuth();
```

### 6.2 Login Flow (`app/auth/sign-in`)

```ts
const { setAuthInfo, setAuthState } = useAuth();
const [login, { isLoading }] = useLoginMutation();   // store/auth/mutation.ts → POST /v1/auth/login
...
setAuthInfo(authData);   // save to cookies
setAuthState();          // update Redux state
navigate('/');
```

### 6.3 Permission — `src/hooks/usePermissions.ts`

Permission names use the `module.action` format: `tags.index`, `tags.store`, `tags.update`, `tags.destroy`.

```ts
const { hasPermission, hasAllPermissions, hasModuleAccess } = usePermissions();
hasPermission("tags.update"); // check one permission
hasPermission(["tags.update", "tags.destroy"]); // check whether any one permission matches (OR)
hasAllPermissions(["a", "b"]); // check whether all permissions match (AND)
```

### 6.4 UI Permissions — `PermissionMenu`

```tsx
<PermissionMenu permission="polls.store" module="polls">
  <Button
    variant="destructive"
    size="sm"
    onClick={() => navigate("/polls/create")}
  >
    <PlusIcon /> <span>Add Poll</span>
  </Button>
</PermissionMenu>
```

If the user lacks permission, `null` is rendered. `PermissionGate` (in ProtectedRoute.tsx) supports `fallback` and `requireAll`.

### 6.5 Route Permissions — `ProtectedRoute`

```tsx
<ProtectedRoute sidebarPath="/my-articles">   {/* reads permissions from sidebar-data */}
  <Articles />
</ProtectedRoute>
// or
<ProtectedRoute permission="tags.index" module="tags"> ... </ProtectedRoute>
```

If the user lacks permission, redirect to `/forbidden`; if not logged in, redirect to `/auth/login`.

---

## 7. Routing

`src/routers/root.router.tsx`:

```tsx
const Dashboard = lazy(() => import("@/app/dashboard"));
const SignIn = lazy(() => import("@/app/auth/sign-in"));
const NotFoundError = lazy(() => import("@/app/errors/not-found-error"));

export default function RootRouter() {
  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        <Route path="/" element={<RootLayout />}>
          {" "}
          {/* sidebar + topbar layout */}
          <Route index element={<Dashboard />} />
          {/* List + full-page Create/Edit */}
          <Route path="polls">
            <Route index element={<Polls />} />
            <Route path="create" element={<PollCreate />} />
            <Route path=":id/edit" element={<PollEdit />} />
          </Route>
          {/* List + modal form — a single route only */}
          <Route path="taxonomy">
            <Route path="categories" element={<Categories />} />
            <Route path="tags" element={<Tags />} />
          </Route>
        </Route>

        <Route path="/auth/login" element={<SignIn />} />
        <Route path="/forbidden" element={<ForbiddenError />} />
        <Route path="*" element={<NotFoundError />} />
      </Routes>
    </Suspense>
  );
}
```

URL convention: `/<module>`, `/<module>/create`, `/<module>/:id/edit`, `/<module>/:id` (details).

---

## 8. Layout, Sidebar, Breadcrumb

### 8.1 `RootLayout` (`components/layout/root.layout.tsx`)

```tsx
<SidebarProvider defaultOpen={Cookies.get("sidebar:state") !== "false"}>
  <SkipToMain />
  <AppSidebar /> {/* collapsible="icon" variant="floating" */}
  <div
    id="content"
    className="max-w-full w-full ml-auto ... h-svh flex flex-col"
  >
    <TopBar /> {/* title + breadcrumb + profile dropdown */}
    <main className="flex-grow m-2">
      <Outlet />
    </main>
    <Footer />
  </div>
</SidebarProvider>
```

### 8.2 TopBar — Page Title and Breadcrumbs from Redux

```tsx
const { pageData } = useSelector(shareableSelector);
<title>{pageData?.meta?.title} - {import.meta.env.VITE_APP ?? 'RTU News'}</title>
<Header className="rounded-lg shadow-sm ">
  <TopNav links={pageData?.breadcrumb ?? []} />
  <div className="ml-auto flex items-center space-x-4"><ProfileDropdown /></div>
</Header>
```

Call this on each page to set its title and breadcrumb:

```ts
usePageData({
  title: "Edit Poll",
  breadcrumb: [{ label: "Polls", href: "/polls" }, { label: "Edit Poll" }],
});
```

### 8.3 `Main` wrapper

Wrap each page's content with `<Main>` (`px-4 py-2`):

```tsx
import { Main } from "@/components/layout/main";
<Main> ... </Main>;
```

### 8.4 Sidebar Menu — `src/data/sidebar-data.ts`

```ts
export const sidebarMenus: TSidebarMenu[] = [
  {
    title: "Dashboard",
    path: "/",
    icon: PanelsTopLeft,
    permissions: ["dashboard.index"],
  },
  {
    title: "Content Management ",
    path: "/articles",
    icon: ScrollText,
    subItems: [
      {
        title: "Create New Article",
        path: "/my-articles/create",
        permissions: ["articles.store"],
      },
      {
        title: "My Articles",
        path: "/my-articles",
        permissions: ["articles.index"],
      },
    ],
  },
  { title: "Polls", path: "/polls", icon: Vote, permissions: ["polls.index"] },
];
```

- `useFilteredSidebarMenus()` filters menus based on permissions; it also hides a parent when none of its sub-items are accessible.
- `ProtectedRoute sidebarPath="..."` reads permissions from this file, so add an entry here whenever you create a new page.

---

## 9. Shared Hooks and Utilities

| Hook / Utility                                                                    | Purpose                                                                                                               |
| --------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `usePageData({ title, breadcrumb })`                                              | Sets the page title/breadcrumb in Redux (`useLayoutEffect`)                                                           |
| `useCurd<T>()`                                                                    | List state and pagination: `listState, pagination, setListStateWithPaginate, addToList, updateToList, removeFromList` |
| `useModal()`                                                                      | `{ model, onOpen, onClose, onOpenChange }` — controls a Dialog                                                        |
| `useConfirmToast()`                                                               | `showConfirmToast(message, mutationFn, onSuccess, onError)` — delete confirmation (custom toast with Cancel/Confirm)  |
| `useGenerateSearchParam({ defaultValue, paramObject })`                           | Converts an object to a query string (omits empty values and flattens nested objects)                                 |
| `useDropdown({ data, refValue, refLabel, refImage?, refName?, refPublishedAt? })` | Converts API data to `TDropdown[]` (`{ value, label, image? }`)                                                       |
| `usePermissions()`                                                                | Checks permissions                                                                                                    |
| `useAuth()`                                                                       | `setAuthInfo, setAuthState, getAuthInfo, removeAuthInfo`                                                              |
| `useTab(default)`                                                                 | Synchronizes tab state with the URL `?tab=`                                                                           |
| `useHandleItem`                                                                   | Sets Redux `item` and opens a modal                                                                                   |
| `useDebounce`, `useMountFetch`, `useMobile`                                       | General helpers                                                                                                       |
| `tableSL({ current_page, per_page, row_index })`                                  | Table serial number (based on the current page)                                                                       |
| `dPerPage`                                                                        | `[2, 5, 10, 15, 20, 50, 100]` — per-page options                                                                      |
| `imagePath` / `fallbackPath`                                                      | `VITE_API_ASSETS_URL` / `/images/notFound.jpeg`                                                                       |
| `createSlug`, `generateUniqueSlug`                                                | Creates a slug (for Bengali text, generates a random English slug)                                                    |
| `generateFormData(obj)`                                                           | Converts an object to `FormData`                                                                                      |
| `cn(...)`                                                                         | `clsx` + `tailwind-merge`                                                                                             |

> ⚠ Although named hooks, `useDropdown` and `useGenerateSearchParam` are pure functions. They are also called inside async functions/useCallback; therefore, ESLint `rules-of-hooks` is disabled.

---

## 10. Feature Module Folder Conventions

There are two types of modules:

### (A) Modal-Form Modules (Small Forms — Category, Tag, Byline, etc.)

```
src/app/taxonomy/categories/
├── index.tsx                    # List page + Dialog (the form opens in a modal here)
├── components/
│   ├── form.tsx                 # Add/Edit form (same component)
│   └── update-form.tsx          # Separate edit form, if required
├── helper/category.ts           # Initial values, filter types, DEFAULT_PAGE
├── interfaces/category.type.ts  # TCategory (API model), TCategoryForm, TCategoriesFilter
└── schema/schema.ts             # zod schema
```

A flat structure is also acceptable for small modules (Tags):

```
src/app/taxonomy/tags/
├── index.tsx
├── tags.form.tsx
├── tags.type.ts
└── helper/tag.ts
```

### (B) Full-Page Form Modules (Large Forms — Poll, Article, Author, etc.)

```
src/app/polls/
├── index.tsx                    # List page
├── poll-details.tsx             # Details (displayed in a modal)
├── components/poll-form.tsx     # A single form for both Create and Edit
├── create/poll-create.tsx       # Route: /polls/create
├── edit/poll-edit.tsx           # Route: /polls/:id/edit (fetches details and passes them to the form)
├── helper/poll.ts               # initialPoll, DEFAULT_PAGE
├── interfaces/poll.type.ts
└── schema/poll.schema.ts
```

---

## 11. How to Build List Pages

All List pages follow **the same structure**. Sections are separated using `//*` comments:

```
//* page data       → usePageData
//* mutations       → get + delete mutation
//* local state     → useModal, useConfirmToast, items, useCurd
//* filter search   → form state (per_page, keywords, ...) + onSelectionChange
//* api connections → fetchData(page), deleteItem
//* table controller→ columns: ColumnDef<T>[]
useEffect(() => fetchData(1), [form])
return → <Main> Header + DataTableServerSide + Dialog </Main>
```

### 11.1 Complete Template (Based on the Tags Page)

```tsx
/** @format */

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Main } from "@/components/layout/main";
import { ColumnDef } from "@tanstack/react-table";
import { PenBoxIcon, PlusIcon, Trash } from "lucide-react";
import toast from "react-hot-toast";
import { TResponse } from "@/types/type.api-response";
import useCurd from "@/hooks/use-curd";
import usePageData from "@/hooks/use-page-data";
import { DataTableServerSide } from "@/components/data-table/server/data-table-server-side";
import useGenerateSearchParam from "@/hooks/use-generate-search-param";
import tableSL from "@/utils/table-sl";
import moment from "moment";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DotsHorizontalIcon } from "@radix-ui/react-icons";
import useConfirmToast from "@/hooks/use-confirm-toast";
import useModal from "@/hooks/use-modal";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useDeleteTagsMutation,
  useGetTagsMutation,
} from "@/app/store/mutation";
import PermissionMenu from "@/components/PermissionMenu";
import { TTag, TTagsFilterSearch } from "./tags.type";
import { initialTag } from "./helper/tag";
import TagsForm from "./tags.form";

export default function Tags() {
  //* page data
  usePageData({ title: "Tags", breadcrumb: [{ label: "Tags" }] });

  //* mutations
  const [getTags, get_req] = useGetTagsMutation();
  const [deleteTags, delete_req] = useDeleteTagsMutation();

  //* local state
  const { model, onOpen, onClose, onOpenChange } = useModal();
  const { showConfirmToast } = useConfirmToast();
  const [items, setItems] = useState<TTag | null>(null);
  const { listState, pagination, setListStateWithPaginate } = useCurd<TTag>();

  //* filter search
  const [form, setForm] = useState<TTagsFilterSearch>({
    per_page: 15,
    keywords: "",
    start_end: { from_date: undefined, end_date: undefined },
  });

  // The table search box sends 'search' → the API receives 'keywords'
  const onSelectionChange = (
    name: string,
    value: number | string | undefined,
  ) => {
    const fieldName = name === "search" ? "keywords" : name;
    setForm((current) => ({ ...current, [fieldName]: value }));
  };

  //* api connections
  const fetchData = async (page: number) => {
    try {
      const search_param = useGenerateSearchParam({
        defaultValue: `page=${page}`,
        paramObject: {
          ...form,
          start_end: {
            from_date: form?.start_end?.from_date
              ? moment(form.start_end.from_date).format("YYYY-MM-DD")
              : undefined,
            end_date: form?.start_end?.end_date
              ? moment(form.start_end.end_date).format("YYYY-MM-DD")
              : undefined,
          },
        },
      });
      const response = await getTags(search_param).unwrap();
      const { status, data } = response as TResponse;
      if (status) setListStateWithPaginate(data);
    } catch (error) {
      const { message } = error as TResponse;
      toast.error(message ?? "Something went wrong!");
    }
  };

  const deleteItem = (tableItem: TTag) => {
    showConfirmToast(
      "Are you sure you want to delete this tag?",
      () => deleteTags(tableItem?.id).unwrap(),
      () => fetchData(1),
      (error) => toast.error(error?.message ?? "Something went wrong!"),
    );
  };

  //* table controller
  const columns: ColumnDef<TTag>[] = [
    {
      accessorKey: "SL",
      header: "SL",
      cell: ({ row }) => (
        <div className="w-5">
          {tableSL({
            current_page: pagination?.current_page,
            per_page: form?.per_page ?? 15,
            row_index: row.index,
          })}
        </div>
      ),
    },
    {
      accessorKey: "Tag",
      header: "Tag",
      cell: ({ row }) => <span>{row.original.tag}</span>,
    },
    {
      accessorKey: "Created At",
      header: "Created At",
      cell: ({ row }) => (
        <span>{moment(row.original.created_at).format("DD-MM-YYYY")}</span>
      ),
    },
    {
      id: "Action",
      header: "Action ",
      cell: ({ row }) => (
        <PermissionMenu
          permission={["tags.update", "tags.destroy"]}
          module="tags"
        >
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="flex h-8 w-8 p-0 data-[state=open]:bg-muted"
              >
                <DotsHorizontalIcon className="h-4 w-4" />
                <span className="sr-only">Open menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-20">
              <PermissionMenu permission="tags.update" module="tags">
                <DropdownMenuItem
                  onClick={() => {
                    onOpen();
                    setItems(row.original);
                  }}
                >
                  <PenBoxIcon /> Edit
                </DropdownMenuItem>
              </PermissionMenu>
              <PermissionMenu permission="tags.destroy" module="tags">
                <DropdownMenuItem onClick={() => deleteItem(row.original)}>
                  <Trash /> Delete
                </DropdownMenuItem>
              </PermissionMenu>
            </DropdownMenuContent>
          </DropdownMenu>
        </PermissionMenu>
      ),
    },
  ];

  useEffect(() => {
    fetchData(1);
  }, [form]); // Refetch from the first page whenever filters/search/per_page changes

  return (
    <>
      <Main>
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Article Tags</h2>
            <p className="text-muted-foreground">
              Here&apos;s a list of your Article Tags!
            </p>
          </div>
          <PermissionMenu permission="tags.store" module="tags">
            <Button
              variant="destructive"
              size="sm"
              onClick={() => {
                onOpen();
                setItems(initialTag);
              }}
            >
              <PlusIcon />
              <span>Add Tag</span>
            </Button>
          </PermissionMenu>
        </div>

        {/* Data Table */}
        <div className="-mx-4 flex-1 overflow-auto px-4 py-1 lg:flex-row lg:space-x-12 lg:space-y-0">
          <DataTableServerSide
            data={listState}
            columns={columns}
            isLoading={get_req?.isLoading || delete_req?.isLoading}
            searchData={onSelectionChange}
            tableConfig={{
              isSearch: true,
              searchWith: "w-[150px] lg:w-[300px]",
              placeholder: "Search with tag",
            }}
            perPage={onSelectionChange}
            pagination={pagination}
            gotoPage={fetchData}
          />
        </div>
      </Main>

      {/* Add / Edit Modal */}
      <Dialog modal={false} open={model} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[425px] md:max-w-3xl">
          <DialogHeader>
            <DialogTitle>{items?.id ? "Edit Tag" : "Add Tag"}</DialogTitle>
          </DialogHeader>
          <TagsForm
            reFetch={() => fetchData(1)}
            item={items ?? undefined}
            onClose={onClose}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
```

### 11.2 `DataTableServerSide` Props

| Prop                      | Type                                    | Purpose                                                           |
| ------------------------- | --------------------------------------- | ----------------------------------------------------------------- |
| `data`                    | `T[]`                                   | `listState` from `useCurd`                                        |
| `columns`                 | `ColumnDef<T>[]`                        | Table columns                                                     |
| `isLoading`               | `boolean`                               | Displays `ScaleLoader` in the table body (color `#C62300`)        |
| `pagination`              | `TPagination`                           | `pagination` from `useCurd`                                       |
| `gotoPage`                | `(page) => void`                        | Usually `fetchData`                                               |
| `searchData`              | `(name, value) => void`                 | Search input → `('search', value)`                                |
| `perPage`                 | `(name, value) => void`                 | per page select → `('per_page', n)`                               |
| `tableConfig`             | `{ isSearch, searchWith, placeholder }` | Controls whether the search box is shown and its width            |
| `buttons`                 | `JSX.Element`                           | Additional toolbar filters/buttons (for example, a status Select) |
| `buttonsPosition`         | `'left' \| 'right'`                     | Button position                                                   |
| `selectedRows`            | `(rows) => void`                        | row selection                                                     |
| `initialColumnVisibility` | `VisibilityState`                       | Which columns are hidden initially                                |

Table layout: toolbar at the top (search + buttons + column view options + per-page select), followed by
`rounded-md border shadow-md` table, then `Total: N` and `Page [input] of N` + First/Prev/Next/Last buttons.

### 11.3 Column Definition Rules

- The first column is always **SL** (`tableSL`), `<div className="w-5">`
- `accessorKey` is usually the header name (for example, `'Category Name'`); the value comes from `row.original.xxx`
- Date: `moment(value).format('DD-MM-YYYY')`
- Long text: `<div className="capitalize max-w-48 text-wrap">`
- Empty values: `'-'`
- Status → `Badge` (see §16)
- The last column is **Action** (`id: 'Action'`):
  - Multiple actions → `DropdownMenu` with `DotsHorizontalIcon` (as shown above)
  - A single action → a direct icon button:
    ```tsx
    <Button size="icon" className="bg-yellow-500" onClick={...}><PenBoxIcon className="h-4 w-4" /></Button>
    ```
- Wrap every action with `PermissionMenu`

### 11.4 Adding Filters to the Toolbar (Example)

```tsx
<DataTableServerSide
  ...
  buttonsPosition="left"
  buttons={
    <Select
      value={form.status || 'all'}
      onValueChange={(val) => onSelectionChange('status', val === 'all' ? '' : val)}
    >
      <SelectTrigger className="h-9 w-[160px]"><SelectValue placeholder="Filter by status" /></SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All Status</SelectItem>
        <SelectItem value="active">Active</SelectItem>
        <SelectItem value="inactive">Inactive</SelectItem>
      </SelectContent>
    </Select>
  }
/>
```

Adding `status` to the `form` state makes `useEffect` refetch the data; `useGenerateSearchParam` omits empty values.

### 11.5 Details Modal (Similar to Polls)

```tsx
const {
  model: detailsModal,
  onOpen: openDetailsModal,
  onOpenChange: onDetailsModalChange,
} = useModal();
const [selectedId, setSelectedId] = useState<number | null>(null);

<Dialog modal={true} open={detailsModal} onOpenChange={onDetailsModalChange}>
  <DialogContent className="sm:max-w-xl md:max-w-2xl max-h-[85vh] overflow-y-auto">
    <DialogHeader>
      <DialogTitle>Poll Details</DialogTitle>
    </DialogHeader>
    {detailsModal && selectedId && <PollDetails id={selectedId} />}
  </DialogContent>
</Dialog>;
```

---

## 12. How to Build Forms (Modal Forms)

All forms use **react-hook-form + zod + shadcn `<Form>`**. Add and Edit use the same component — Edit mode is determined by `item?.id`.

### 12.1 Structure (Section Comment Style)

```tsx
/* ──────────────── mutations ──────────────── */
/* ──────────────── dropdown state ──────────────── */
/* ──────────────── form schema ──────────────── */
/* ──────────────── set items value ──────────────── */
/* ──────────────── fetch dropdown data ──────────────── */
/* ─────── initial load ─────── */
/* ──────────────── render ──────────────── */
{/* ───────── field name ───────── */}   ← Place this before each field inside JSX
```

### 12.2 Props Convention

```ts
type TFormProps = {
  item?: TTag | null; // or items
  onClose: () => void; // closes the modal
  reFetch: () => void; // or refetch — reloads the list after success
};
```

### 12.3 Complete Template (Based on the Category Form)

```tsx
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { CheckIcon, LoaderCircle, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Autocomplete from "@/components/autocomplete";
import useDropdown from "@/hooks/use-dropdown";
import { TResponse } from "@/types/type.api-response";
import { TDropdown } from "@/types/dropdown.type";
import toast from "react-hot-toast";
import { useCallback, useEffect, useState } from "react";
import {
  useAddCategoriesMutation,
  useUpdateCategoriesMutation,
} from "@/app/store/mutation";
import { useGetDropdownCategoriesMutation } from "@/app/store/dropdown-mutation";
import { TCategoryForm } from "../interfaces/category.type";
import { schema } from "../schema/schema";

export default function CategoryForm({
  onClose,
  items,
  refetch,
}: {
  onClose: () => void;
  items?: TCategoryForm | null;
  refetch?: () => void;
}) {
  /* ──────────────── mutations ──────────────── */
  const [addCategories, insert] = useAddCategoriesMutation();
  const [updateCategories, update] = useUpdateCategoriesMutation();
  const [getDropdownCategories, d_categories] =
    useGetDropdownCategoriesMutation();

  /* ──────────────── dropdown state ──────────────── */
  const [dCategories, setDCategories] = useState<TDropdown[]>([]);

  /* ──────────────── form schema ──────────────── */
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      id: items?.id ?? undefined,
      name: items?.name ?? "",
      parent_id: items?.parent_id ?? undefined,
      description: items?.description ?? "",
    },
  });

  /* ──────────────── set items value ──────────────── */
  useEffect(() => {
    if (items?.id) form.reset({ ...items });
  }, [items, form]);

  const closeForm = () => {
    form.reset();
    onClose();
  };

  const onSubmit = async (data: z.infer<typeof schema>) => {
    try {
      const raw = items?.id
        ? await updateCategories(data).unwrap()
        : await addCategories(data).unwrap();
      const { status, message } = raw as TResponse;
      if (status) {
        toast.success(message);
        closeForm();
        refetch?.();
      } else {
        toast.error(message);
      }
    } catch (error) {
      const { message, errors } = error as TResponse;
      // Display server validation errors on the corresponding fields
      if (errors?.name?.[0])
        form.setError("name", { type: "manual", message: errors.name[0] });
      toast.error(message ?? "Something went wrong!");
    }
  };

  /* ──────────────── fetch dropdown data ──────────────── */
  const fetchCategories = useCallback(async () => {
    try {
      const { status, data } = (await getDropdownCategories(
        "?dropdown=1",
      ).unwrap()) as TResponse;
      if (status)
        setDCategories(useDropdown({ data, refValue: "id", refLabel: "name" }));
    } catch (err) {
      toast.error((err as TResponse)?.message ?? "Failed to load categories");
    }
  }, [getDropdownCategories]);

  /* ─────── initial load ─────── */
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  /* ──────────────── render ──────────────── */
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {/* ───────── parent category ───────── */}
        <FormField
          control={form.control}
          name="parent_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Parent Category</FormLabel>
              <FormControl>
                <Autocomplete
                  label="Categories"
                  className="w-full"
                  name="parent_id"
                  placeholder="Choose a category"
                  isLoading={d_categories.isLoading}
                  selectItems={dCategories}
                  selectedValue={field.value ?? ""}
                  onSelectionChange={(_, v) =>
                    field.onChange(v === "" ? null : v)
                  }
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* ───────── name ───────── */}
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Category Name<span className="text-destructive">*</span>
              </FormLabel>
              <FormControl>
                <Input placeholder="Enter a name for the category" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* ───────── description ───────── */}
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Description<span className="text-destructive">*</span>
              </FormLabel>
              <FormControl>
                <Textarea placeholder="Write a short description." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* ───────── buttons ───────── */}
        <div className="flex justify-end gap-2 pt-4">
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={closeForm}
          >
            <X className="mr-1 h-4 w-4" /> Cancel
          </Button>
          <Button
            type="submit"
            variant="default"
            size="sm"
            disabled={insert.isLoading || update.isLoading}
          >
            {insert.isLoading || update.isLoading ? (
              <>
                <LoaderCircle className="mr-1 h-4 w-4 animate-spin" />
                {items?.id ? "Updating..." : "Adding..."}
              </>
            ) : (
              <>
                <CheckIcon className="mr-1 h-4 w-4" />
                {items?.id ? "Update" : "Add"}
              </>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}
```

### 12.4 Key Rules

1. `useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues })`
2. In `defaultValues`, always use `item?.x ?? ''` (string) / `?? undefined` (number) / `?? null`
3. When Edit data arrives later, call `form.reset({...})` inside `useEffect`
4. `closeForm()` = `form.reset()` + `onClose()`
5. On success: `toast.success(message)` → `closeForm()` → `refetch()`
6. On failure: `toast.error(message)`; when needed, use `form.setError(field, { type: 'manual', message: errors.field[0] })`
7. Add a red asterisk to required field labels: `<span className="text-destructive">*</span>`
8. Field spacing: `<form className="space-y-4">` (`space-y-5` for large forms) or `<div className="flex flex-col gap-4">`
9. Button row: `flex justify-end gap-2 pt-4` — **Cancel = `destructive` + `X` icon**, **Submit = `default` (black) + `CheckIcon`**; both use `size="sm"`
10. Alternative: while submitting, return `<Loader style="h-40" />` in place of the entire form (Tags form)

### 12.5 Dialog Size Conventions

| Form Size            | `DialogContent className`                                                                |
| -------------------- | ---------------------------------------------------------------------------------------- |
| Small (2–3 fields)   | `sm:max-w-md md:max-w-md`                                                                |
| Medium               | `sm:max-w-[425px] md:max-w-3xl`                                                          |
| Details / Long       | `sm:max-w-xl md:max-w-2xl max-h-[85vh] overflow-y-auto`                                  |
| Two-column grid form | Inside: `<section className="gap-4 grid grid-cols-2 max-h-[65vh] overflow-y-auto px-1">` |

---

## 13. Full-page Create / Edit Form

Use a separate page for large forms (many fields, editor, images, dynamic options).

### 13.1 Create Page — `create/poll-create.tsx`

```tsx
/** @format */
import usePageData from "@/hooks/use-page-data";
import { Main } from "@/components/layout/main";
import PollForm from "../components/poll-form";

const PollCreate = () => {
  const title = "Create a New Poll";
  usePageData({
    title,
    breadcrumb: [{ label: "Polls", href: "/polls" }, { label: title }],
  });

  return (
    <Main>
      <h2 className="text-2xl font-bold tracking-tight mb-6">{title}</h2>
      <div>
        <PollForm />
      </div>
    </Main>
  );
};
export default PollCreate;
```

### 13.2 Edit Page — `edit/poll-edit.tsx`

```tsx
const PollEdit = () => {
  const { id } = useParams();
  const [getPollDetails, { isLoading }] = useGetPollDetailsMutation();
  const [details, setDetails] = useState<TPollForm | null>(null);

  const title = "Edit Poll";
  usePageData({
    title,
    breadcrumb: [{ label: "Polls", href: "/polls" }, { label: title }],
  });

  const fetchPollDetails = async () => {
    try {
      const { status, data } = (await getPollDetails(id).unwrap()) as TResponse;
      if (status) setDetails(data);
    } catch (error) {
      toast.error(
        (error as TResponse)?.message ?? "Failed to load poll details",
      );
    }
  };

  useEffect(() => {
    if (id) fetchPollDetails();
  }, [id]);

  return (
    <Main>
      <h2 className="text-2xl font-bold tracking-tight mb-6">{title}</h2>
      {isLoading ? <Loader /> : <PollForm item={details} />}
    </Main>
  );
};
```

### 13.3 Differences Between Full-Page Forms and Modal Forms

- Props: `{ item?: T | null }` only — no `onClose/refetch`
- On success, use `navigate('/polls')`; the Cancel button also uses `navigate('/polls')`
- Use fixed Submit labels: `'Add Poll'` / `'Update Poll'`; show `Loader2 animate-spin` while loading
- Build the payload manually (`Record<string, any>`) and include optional fields only when they have values:
  ```ts
  const payload: Record<string, any> = { title: data.title, status: data.status, ... };
  if (data.article_id) payload.article_id = data.article_id;
  if (item?.id) payload.id = item.id;
  const raw = item?.id ? await updatePoll(payload).unwrap() : await addPoll(payload).unwrap();
  ```
- List page Add button: `onClick={() => navigate('/polls/create')}`; Edit: `navigate(\`/polls/${id}/edit\`)`

---

## 14. Form Field Style Reference

All fields use the same wrapper: `FormField → FormItem → FormLabel → FormControl → (input) → FormMessage`

### Text Input

```tsx
<FormField
  control={form.control}
  name="title"
  render={({ field }) => (
    <FormItem>
      <FormLabel>
        Poll Title<span className="text-destructive">*</span>
      </FormLabel>
      <FormControl>
        <Input placeholder="Enter poll title" {...field} />
      </FormControl>
      <FormMessage />
    </FormItem>
  )}
/>
```

### Disabled Input (Display Only)

```tsx
<Input disabled type="text" placeholder="Category name" {...field} />
```

### Number Input (`undefined` When Empty)

```tsx
<Input
  type="number"
  placeholder="Enter position number"
  {...field}
  value={field.value ?? ""}
  onChange={(e) =>
    field.onChange(e.target.value === "" ? undefined : Number(e.target.value))
  }
/>
```

### Textarea

```tsx
<Textarea placeholder="Write a description" {...field} />
```

### Select (Static Options)

```tsx
<FormItem>
  <FormLabel>
    Status<span className="text-destructive">*</span>
  </FormLabel>
  <Select onValueChange={field.onChange} value={field.value}>
    <FormControl>
      <SelectTrigger>
        <SelectValue placeholder="Select status" />
      </SelectTrigger>
    </FormControl>
    <SelectContent>
      <SelectItem value="active">Active</SelectItem>
      <SelectItem value="inactive">Inactive</SelectItem>
    </SelectContent>
  </Select>
  <FormMessage />
</FormItem>
```

### Autocomplete (Single Select from API, with Search)

```tsx
<Autocomplete
  showImage // optional — display images with options
  label="Article"
  className="w-full"
  name="article_id"
  placeholder="Select article"
  selectItems={articleDropdown} // TDropdown[]
  selectedValue={field.value ?? ""}
  isLoading={get_articles.isLoading}
  onSelectionSearch={(search) => setArticleSearch(search)} // server-side search
  onSelectionChange={(_name, value) =>
    field.onChange(value === "" || value == null ? null : Number(value))
  }
/>
```

Debounced server-side search pattern:

```ts
const debounceRef = useRef<ReturnType<typeof setTimeout>>();
useEffect(() => {
  if (debounceRef.current) clearTimeout(debounceRef.current);
  debounceRef.current = setTimeout(fetchArticles, 500);
  return () => clearTimeout(debounceRef.current);
}, [fetchArticles]); // fetchArticles = useCallback(..., [articleSearch])
```

> In Edit mode, if the selected item is not present in the fetched list, create an option from `item` and push it into the dropdown so its label remains visible.

### MultiSelect (Multiple Selections)

```tsx
<MultiSelect
  isLoading={d_users.isLoading}
  options={dUsers}
  defaultValue={selectedIds}
  onValueChange={(v) => field.onChange(v?.length ? v.join(",") : undefined)}
  serverSideSearch={false}
  placeholder="Select one or more users."
  variant="inverted"
  className="min-h-9"
  showSelectAll={false}
  showCheckboxes={true}
  showClearButton={false}
  showCloseButton={false}
  showInstructions={false}
  enableDragDrop={true}
  allowCreateNew={false}
/>
```

Placeholder displayed until data loads:

```tsx
<div className="flex h-9 w-full items-center gap-2 rounded-md border px-3 text-xs text-muted-foreground">
  <LoaderCircle className="h-4 w-4 animate-spin" /> Loading users...
</div>
```

### Switch (0/1 Value)

```tsx
<FormItem className="flex items-center justify-between rounded-lg border p-3">
  <FormLabel className="text-sm">Show Results</FormLabel>
  <FormControl>
    <Switch
      checked={field.value === 1}
      onCheckedChange={(c) => field.onChange(c ? 1 : 0)}
    />
  </FormControl>
</FormItem>
```

### Date (Native Input)

```tsx
<Input type="date" {...field} /> // value is 'YYYY-MM-DD'; in Edit mode use item.starts_at?.split('T')[0]
```

### Two-Column Row

```tsx
<div className="grid grid-cols-2 gap-4">
  <FormField ... />
  <FormField ... />
</div>
```

### File / Image Upload

```tsx
<FormItem className="flex flex-col items-start justify-start">
  <FormLabel className="text-xs text-muted-foreground">Avatar</FormLabel>
  <FormControl>
    <FileUpload
      onDrop={(value) => field.onChange(value)}
      maxSize={500 * 1024}
      files={field.value}
      defaultValue={avatar ? avatar : ""} // existing image in Edit mode
      onDelete={(value) => setAvatar(value ?? "")}
      isAvatar // circular avatar style
    />
  </FormControl>
  <FormMessage />
</FormItem>
```

### Rich Text (Tiptap)

```tsx
<TiptapEditor
  initialContent={field.value || ``}
  onContentChange={(newContent) => field.onChange(newContent)}
/>
```

### Dynamic list (`useFieldArray`)

```tsx
const { fields, append, remove } = useFieldArray({
  control: form.control,
  name: "options",
});

<div className="space-y-3">
  <div className="flex items-center justify-between">
    <FormLabel className="text-base font-semibold">
      Options<span className="text-destructive">*</span>
    </FormLabel>
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={() => append({ option_text: "", sort_order: fields.length })}
    >
      <PlusIcon className="mr-1 h-4 w-4" /> Add Option
    </Button>
  </div>

  {fields.map((f, index) => (
    <div key={f.id} className="flex items-end gap-2">
      <FormField
        control={form.control}
        name={`options.${index}.option_text`}
        render={({ field }) => (
          <FormItem className="flex-1">
            {index === 0 && (
              <FormLabel className="text-xs">Option Text</FormLabel>
            )}
            <FormControl>
              <Input placeholder={`Option ${index + 1}`} {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      {fields.length > 2 ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="text-destructive hover:text-destructive shrink-0"
          onClick={() => remove(index)}
        >
          <Trash className="h-4 w-4" />
        </Button>
      ) : (
        <div className="w-9" />
      )}
    </div>
  ))}

  {form.formState.errors.options?.message && (
    <p className="text-sm text-destructive">
      {form.formState.errors.options.message}
    </p>
  )}
</div>;
```

---

## 15. Zod Schema Patterns

File: `<module>/schema/schema.ts` or `<module>/schema/<module>.schema.ts`.
For small forms, defining `const formSchema = z.object({...})` inside the component is also acceptable.

```ts
import { z } from "zod";

export const schema = z.object({
  id: z.number().optional(), // for Edit mode
  name: z.string().nonempty({ message: "Category name is required" }),
  slug: z
    .string()
    .nonempty({ message: "Category slug is required" })
    .regex(/^[a-z0-9-]+$/, {
      message: "Slug can only contain lowercase letters, numbers, and hyphens",
    }),
  position: z
    .number()
    .nonnegative({ message: "Position must be a non-negative number" }),
  parent_id: z.number().nullable(),
  workflow_ids: z.string().optional(),
});

// Use a separate schema with fewer fields for Edit mode when needed
export const update_schema = z.object({
  id: z.number().optional(),
  description: z.string().nonempty({ message: "Description is required" }),
});
```

Additional pattern (`poll.schema.ts`):

```ts
article_id: z.coerce.number().nullable().optional(),           // string → number
status: z.enum(['active_homepage', 'active', 'inactive'], { required_error: 'Status is required' }),
show_results: z.preprocess(                                   // true/'1'/1 → 1; otherwise 0
  (v) => (v === true || v === 1 || v === '1' ? 1 : 0),
  z.union([z.literal(0), z.literal(1)]),
),
options: z.array(pollOptionSchema).min(2, { message: 'At least 2 options are required' }),
```

Error messages must be in English, using the format: `"<Field> is required"`.

---

## 16. UI Style Conventions

### Page Header

```tsx
<div className="flex justify-between items-center mb-4">
  <div>
    <h2 className="text-2xl font-bold tracking-tight">Polls</h2>
    <p className="text-muted-foreground">Here&apos;s a list of your Polls!</p>
  </div>
  {/* Add button on the right */}
</div>
```

For Create/Edit pages: `<h2 className="text-2xl font-bold tracking-tight mb-6">{title}</h2>`

### Button Variants (`components/ui/button.tsx` — Customized)

| Variant             | Style                 | Usage                                             |
| ------------------- | --------------------- | ------------------------------------------------- |
| `default`           | `bg-black text-white` | Submit / Update                                   |
| `destructive`       | Red                   | **Add New** button (in the header) and **Cancel** |
| `outline`           | Bordered              | Add Option, pagination                            |
| `ghost`             | Transparent           | Table `...` menu, delete icon                     |
| `secondary`, `link` | —                     | —                                                 |
| `info`              | `bg-blue-400`         | Custom                                            |
| `success`           | `bg-green-400`        | Custom                                            |
| `warning`           | `bg-yellow-400`       | Custom                                            |

Sizes: `default h-9`, `sm h-8 text-xs` (**always use `sm` in forms and headers**), `lg h-10`, `icon h-9 w-9`.
SVG icons inside buttons automatically use `size-4` (`[&_svg]:size-4`).

After adding the shadcn button in a new project, add these variants to `variants.variant`:

```ts
default: 'bg-black text-white shadow hover:bg-black/80',
info: 'bg-blue-400 text-white shadow-sm hover:bg-blue-500',
success: 'bg-green-400 text-white shadow-sm hover:bg-green-500',
warning: 'bg-yellow-400 text-primary shadow-sm hover:bg-yellow-500',
```

### Icons (lucide-react)

| Purpose  | Icon                                        |
| -------- | ------------------------------------------- |
| Add      | `PlusIcon`                                  |
| Edit     | `PenBoxIcon`                                |
| Delete   | `Trash`                                     |
| View     | `Eye`                                       |
| Submit   | `CheckIcon` / `Check`                       |
| Cancel   | `X`                                         |
| Loading  | `LoaderCircle` / `Loader2` + `animate-spin` |
| Export   | `FileSpreadsheet`                           |
| Row menu | `DotsHorizontalIcon` (radix)                |

### Status Badge

```tsx
const getStatusBadge = (status: string) => {
  switch (status) {
    case "active_homepage":
      return (
        <Badge className="bg-green-600 hover:bg-green-700">Homepage</Badge>
      );
    case "active":
      return <Badge className="bg-blue-600 hover:bg-blue-700">Active</Badge>;
    case "inactive":
      return <Badge variant="secondary">Inactive</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};
```

Boolean: `<Badge variant={value ? 'default' : 'outline'}>{value ? 'Yes' : 'No'}</Badge>`

### Toast (react-hot-toast)

```ts
toast.success(message);
toast.error(message ?? "Something went wrong!");
toast.loading("Fetching...", { id: "export" }); // Replace it later with success/error using the same ID
```

Always use `useConfirmToast().showConfirmToast(...)` for delete confirmation (white card, Cancel = gray, Confirm = red).

### Loader

- Full page: `<Loader />` (`h-screen`, `ScaleLoader` color `#052963`)
- Fixed height: `<Loader style="h-40" />`
- Table: `isLoading` on `DataTableServerSide` (color `#C62300`)
- Card/section: `<Skeleton />`

### Date Formats (moment)

- Table: `DD-MM-YYYY`
- Send to API: `YYYY-MM-DD`
- Display with time: `DD MMM YYYY hh:mm A`

### Images

```ts
import { imagePath } from '@/utils/image-path';
<img src={`${imagePath}/${item.image}`} />
```

---

## 17. Naming Convention

| Item                    | Rule                             | Example                                                                            |
| ----------------------- | -------------------------------- | ---------------------------------------------------------------------------------- |
| Folder/file             | kebab-case                       | `poll-form.tsx`, `create-author.tsx`, `use-page-data.tsx`                          |
| Form file (alternative) | `<module>.form.tsx`              | `tags.form.tsx`, `publishNow.form.tsx`                                             |
| Type file               | `<module>.type.ts`               | `category.type.ts`, `tags.type.ts`                                                 |
| Type                    | `T` prefix, PascalCase           | `TCategory`, `TCategoryForm`, `TTagsFilterSearch`, `TTagProps`                     |
| Interface (generic)     | `I` prefix                       | `IResponse<T>`, `IValidation`                                                      |
| Enum                    | `E` prefix, UPPERCASE            | `EAPI_METHODS`                                                                     |
| Initial value           | `initial<Module>`                | `initialPoll`, `initialTag`, `initialCategoryFilter`                               |
| Mutation result name    | snake_case `_req`                | `get_req`, `delete_req`, `list_req`, `post_req`, `put_req` (or `insert`, `update`) |
| Dropdown state          | `d<Plural>`                      | `dCategories`, `dUsers`                                                            |
| Page component          | PascalCase default export        | `export default function Categories()`                                             |
| API endpoint            | `get/add/update/delete<Plural>`  | `useGetTagsMutation`                                                               |
| Permission              | `module.action`                  | `polls.index`, `polls.store`, `polls.update`, `polls.destroy`                      |
| URL                     | kebab-case, plural               | `/featured-articles`, `/polls/:id/edit`                                            |
| Snake_case              | Preserve API field names exactly | `per_page`, `starts_at`, `article_id`                                              |

---

## 18. New Module Checklist

Example: **Products** module (modal form).

1. **Types** — `src/app/products/interfaces/product.type.ts`
   ```ts
   export type TProduct = {
     id: number;
     name: string;
     price: number;
     status: string;
     created_at: string;
   };
   export type TProductForm = {
     id?: number;
     name: string;
     price?: number;
     status: string;
   };
   export type TProductsFilter = {
     keywords?: string;
     status?: string;
     per_page?: number;
   };
   ```
2. **Helper** — `helper/product.ts` → `initialProduct`, `DEFAULT_PAGE = 1`
3. **Schema** — `schema/schema.ts` → `z.object({...})`
4. **API** — Add a `//* products` section to `src/app/store/mutation.ts`: `getProducts`, `addProducts`, `updateProducts`, `deleteProducts` (+ `productDetails`), and export the generated hooks
5. **Dropdown** (if needed) — Add `getDropdownProducts` to `dropdown-mutation.ts`
6. **Form** — `components/form.tsx` (use the §12 template)
7. **List** — `index.tsx` (use the §11 template): `usePageData`, `useCurd`, `useModal`, `DataTableServerSide`, `Dialog`
8. **Route** — `root.router.tsx`:
   ```tsx
   <Route
     path="products"
     element={
       <ProtectedRoute sidebarPath="/products">
         <Products />
       </ProtectedRoute>
     }
   />
   ```
   For large forms, add `create` and `:id/edit` child routes with `create/` and `edit/` folders (§13)
9. **Sidebar** — `data/sidebar-data.ts`:
   ```ts
   { title: 'Products', path: '/products', icon: Package, permissions: ['products.index'] }
   ```
10. **Permissions** — Wrap buttons/actions with `PermissionMenu permission="products.store|update|destroy" module="products"`
11. Verify by running `npm run lint` and `npm run build`

---

## 19. Deploy

- **Build:** `npm run build` (`tsc -b && vite build`) → `dist/`
- **Preview/Production serving:** `npm start` → `scripts/startPreview.cjs` → reads `.env.production` and runs `vite preview --host --mode production --port $PORT` (default 3000)
- **PM2 (Makefile):**
  - `make env` → creates `.env.production` from `.env.example`
  - `make setup` → build + `pm2 start npm --name rtu-admin -- start` + `pm2 save`
  - `make deploy` → build + `pm2 restart rtu-admin`
  - `make nginx-setup` → copies the nginx configuration and reloads nginx
- **Docker:** `Dockerfile` (node:18-alpine, `npm install --force`, `npm run build`, `EXPOSE 3001`, `npm run start`) + `docker-compose.yml` → `make docker-deploy`

---

### Key Points to Remember

- **All APIs = `builder.mutation`**; in a component: `const [getX, get_req] = useGetXMutation()` → `await getX(params).unwrap()` → `if (status)`
- **List = `useCurd` + `DataTableServerSide` + `useEffect(() => fetchData(1), [form])`**
- **Forms = react-hook-form + zod + shadcn `<Form>`**; the same component handles Add/Edit (`item?.id`)
- **Small forms → Dialog; large forms → `/create` and `/:id/edit` pages**
- **Title/breadcrumb → `usePageData`**; content → `<Main>`
- **Permissions → `PermissionMenu` (UI), `ProtectedRoute` (routes), `sidebar-data.ts` (menu)**
- **Toasts → react-hot-toast; delete confirmation → `useConfirmToast`**
- **Add button: red (`destructive`, `sm`); Submit: black (`default`, `sm`); Cancel: red + `X`**
