# WorkNest AI

An AI-powered local service marketplace connecting customers with verified local professionals across 29 service categories (electricians, plumbers, cleaners, carpenters, etc.).

## Run & Operate

- `pnpm --filter @workspace/worknest-ai run dev` — run the frontend (preview at `/`)
- `pnpm --filter @workspace/api-server run dev` — run the API server (at `/api`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — JWT signing secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Wouter routing, TanStack Query, Zustand (auth state), Framer Motion, Recharts, next-themes
- API: Express 5 + JWT auth (bcryptjs + jsonwebtoken)
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod, drizzle-zod
- API codegen: Orval (from OpenAPI spec in `lib/api-spec/openapi.yaml`)

## Where things live

- `artifacts/worknest-ai/src/` — React frontend
- `artifacts/worknest-ai/src/hooks/use-auth.ts` — Zustand auth store with JWT persistence
- `artifacts/api-server/src/routes/` — Express route handlers (auth, workers, bookings, reviews, dashboard, admin, ai, notifications)
- `artifacts/api-server/src/middlewares/requireAuth.ts` — JWT middleware
- `artifacts/api-server/src/lib/auth.ts` — JWT sign/verify helpers
- `lib/db/src/schema/` — Drizzle table schemas (users, workers, categories, bookings, reviews, favorites, notifications, cities, areas)
- `lib/api-spec/openapi.yaml` — OpenAPI spec (single source of truth for all contracts)
- `lib/api-client-react/src/generated/` — Generated React Query hooks

## Architecture decisions

- JWT stored in Zustand store (persisted via localStorage via `setAuthTokenGetter` in the API client)
- All 29 service categories, 8 cities, and 11 seeded workers with real data
- AI features (recommendations, price estimation, smart search) are deterministic algorithms on top of real DB data — no external AI API required
- OpenAPI-first: all types are generated from `openapi.yaml`, never hand-written
- Workers registered via auth automatically get a default worker profile — they update it via the worker dashboard

## Product

- **Customer flow**: Land → Browse categories → Search & filter workers → View profile → Book → Track status → Review
- **Worker flow**: Register → Update profile (bio, skills, rate, availability) → Accept/reject bookings → View earnings dashboard
- **Admin flow**: View platform stats → Verify workers → Manage users → View all bookings

## Demo accounts (password: password123)

- Admin: admin@worknestai.com
- Customer: priya@example.com, rahul@example.com, anita@example.com
- Workers: suresh@example.com (Electrician), ramesh@example.com (Plumber), vijay@example.com (Carpenter), and more

## Gotchas

- After any OpenAPI spec change, always run codegen before touching backend or frontend code
- Worker profile is created automatically on worker registration with category_id=1 and city_id=1 — the worker must update these via the dashboard
- `pnpm --filter @workspace/db run push` only applies to the dev database; production uses Replit's publish-time schema migration
