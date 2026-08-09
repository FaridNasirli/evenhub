# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview
EventHub is a full-stack event ticket booking platform built for QA training. Users can browse events, book tickets, manage bookings, and create events. Each user operates in an isolated sandbox (see business rules below).

## Tech Stack
- **Frontend**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, React Query v5
- **Backend**: Express.js, Prisma ORM, MySQL 8+
- **Auth**: JWT (7-day expiry), bcryptjs
- **Testing**: Playwright E2E (Chromium only)

## Setup
```bash
npm run setup        # Install deps in /backend and /frontend
# Create backend/.env with DATABASE_URL, PORT, NODE_ENV, CORS_ORIGIN
# Create frontend/.env.local with NEXT_PUBLIC_API_URL
npm run db:push       # Push Prisma schema to MySQL (non-interactive)
npm run seed           # Insert 10 sample events (5 categories x 5 Indian cities)
```

## Commands
```bash
npm run dev            # Start frontend (3000) + backend (3001) concurrently
npm run build           # Build Next.js frontend for production
npm run lint             # Lint frontend
npm run migrate           # prisma migrate dev (interactive, creates migration files)
npm run test               # Run all Playwright tests
npm run test:ui             # Playwright UI mode
npm run test:report          # Open last HTML report
npx playwright test tests/<file>.spec.js --reporter=line  # Run a single test file
```
Backend-only: `npm run dev --prefix backend`, `npm run prisma:studio --prefix backend`.

**Important**: `playwright.config.ts` sets `baseURL` to the hosted instance `https://eventhub.rahulshettyacademy.com`, not `localhost:3000`. Tests run against that deployed app by default regardless of whether `npm run dev` is running locally — check `playwright.config.ts` before assuming local changes are what a test run exercises.

## Architecture
Backend follows layered architecture: **Routes → Controllers → Services → Repositories → Database** (`backend/src/{routes,controllers,services,repositories,validators,middleware}`). Keep new backend logic in the matching layer — validation in `validators/`, business rules in `services/`, Prisma calls in `repositories/`.

Frontend: Next.js App Router pages in `frontend/app/`, shared UI in `frontend/components/`, API clients + React Query hooks in `frontend/lib/`. Note `frontend/lib/api/` currently has parallel `.js` and `.ts` implementations for the same modules (e.g. `client.js`/`client.ts`, `events.ts`/`eventsApi.js`) — check which one is actually imported before editing.

Data model (`backend/prisma/schema.prisma`): `User` → `Event[]`, `Booking[]`; `Event.userId` is nullable (null = static/seeded event); `Booking` cascades on delete from both `User` and `Event`.

## Key Business Rules
- Max 6 user-created events (FIFO: oldest auto-deleted on overflow); static/seeded events don't count and are immutable
- Max 9 bookings per user (FIFO: oldest auto-deleted on overflow)
- Booking ref format `[FIRST_LETTER]-[6_RANDOM_ALPHANUMERIC]` — first letter = event title's first character, uppercase
- Seat availability: static events use a fixed `availableSeats` DB field; dynamic events compute it as `totalSeats - sum(that user's booking quantities)`, so different users can book the same event independently
- Refund eligibility is **frontend-only** logic (no backend endpoint): quantity = 1 is eligible, quantity > 1 is not; shown after a 4s spinner
- Cross-user booking access returns 403 "Access Denied"
- Full rule set: `.claude/skills/eventhub-domain/business-rules.md`

## Testing Conventions
- Test files: `tests/<feature-name>.spec.js`
- Follow `.claude/skills/playwright-best-practices/SKILL.md`
- Locator priority: data-testid > role > label/placeholder > ID > CSS class
- No `page.waitForTimeout()` — use `expect().toBeVisible()`
- Tests must be self-contained (login → action → assert)
- Test account: `rahulshetty1@gmail.com` / `Magiclife1!`

## Custom Slash Commands
Defined as skills under `.claude/skills/` (each has `disable-model-invocation: true`, so they only run when invoked explicitly by name):
- `/generate-tests <feature>` — writes and validates Playwright tests against a real browser
- `/review-tests <file>` — reviews test code quality against the Playwright best-practices standard
- `/create-scenarios <area>` — generates functional test scenarios from domain knowledge
- `/test-strategy <scenarios>` — assigns test-pyramid layers (Unit/API/Component/E2E) to scenarios

## Skill Documents (reference knowledge, not slash commands)
- `.claude/skills/eventhub-domain/` — domain overview, plus `business-rules.md`, `api-reference.md`, `ui-selectors.md`, `user-flows.md`
- `.claude/skills/playwright-best-practices/` — Playwright testing standards

## Code Style
- Backend: JavaScript with JSDoc, Express patterns
- Frontend: TypeScript, React hooks, Tailwind utility classes
- Tests: JavaScript with Playwright test runner
- Use meaningful variable names, add step comments in tests
- Keep functions focused and single-responsibility
