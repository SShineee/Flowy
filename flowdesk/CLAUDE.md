# FlowDesk — Project Context

## What This Is
FlowDesk is a configurable approval workflow management system. Companies use it to manage any kind of approval process (purchase requests, leave, budget, document sign-off) without email chains. The key differentiator is a visual workflow builder that lets admins configure multi-step approval flows — sequential, parallel, or conditional — without writing code.

## Tech Stack
- **Framework:** Next.js 14 (App Router, TypeScript)
- **Database:** PostgreSQL via Supabase (transaction pooler 6543 + direct 5432)
- **ORM:** Prisma
- **Auth:** NextAuth.js with credentials provider
- **UI:** shadcn/ui + Tailwind CSS
- **Charts:** Recharts
- **State:** Zustand
- **Forms:** React Hook Form + Zod
- **Email:** Resend
- **Deploy target:** Vercel

## Roles
| Role | Can do |
|------|--------|
| `ADMIN` | Configure workflows, manage users, view all analytics |
| `APPROVER` | View approval queue, approve/reject requests |
| `REQUESTER` | Submit requests, track own request status |
| `VIEWER` | Read-only access to reports and audit log |

## Core Entities (Prisma Schema)
- `User` — id, name, email, passwordHash, role, departmentId, managerId, isActive
- `Department` — id, name
- `Workflow` — id, name, description, isActive, createdById
- `WorkflowStep` — id, workflowId, stepOrder, approverType (ROLE|USER|MANAGER), approverId, slaHours, conditionField, conditionOperator, conditionValue
- `FormTemplate` — id, workflowId, fields (Json) — array of {name, label, type, required, options}
- `Request` — id, workflowId, requesterId, title, status (DRAFT|PENDING|APPROVED|REJECTED|CANCELLED), formData (Json), currentStepId, createdAt
- `RequestStep` — id, requestId, workflowStepId, assigneeId, status (PENDING|APPROVED|REJECTED|DELEGATED), comment, actionAt
- `Notification` — id, userId, type, title, message, isRead, linkUrl, createdAt
- `AuditLog` — id, userId, action, entityType, entityId, metadata (Json), createdAt

## Folder Structure
```
flowdesk/
├── app/
│   ├── (auth)/login/
│   ├── (dashboard)/
│   │   ├── dashboard/          — requester home
│   │   ├── requests/           — list + new + [id]
│   │   ├── approvals/          — approver inbox + [id]
│   │   ├── admin/
│   │   │   ├── dashboard/      — analytics
│   │   │   ├── workflows/      — list + new + [id]/edit
│   │   │   ├── users/
│   │   │   └── audit-log/
│   │   └── reports/
│   └── api/
│       ├── auth/[...nextauth]/
│       ├── requests/
│       ├── approvals/
│       ├── workflows/
│       ├── users/
│       └── notifications/
├── components/
│   ├── ui/                     — shadcn components only
│   ├── layout/                 — sidebar, topbar, nav
│   ├── workflow/               — WorkflowBuilder, StepCard, ConditionEditor
│   ├── requests/               — RequestForm, RequestTimeline, StatusBadge
│   ├── approvals/              — ApprovalQueue, ApprovalCard
│   └── charts/                 — dashboard chart components
├── lib/
│   ├── prisma.ts               — singleton prisma client
│   ├── auth.ts                 — nextauth config
│   ├── workflow-engine.ts      — core routing logic (determine next approver)
│   ├── notifications.ts        — create + send notifications
│   └── validations/            — zod schemas
├── prisma/
│   ├── schema.prisma
│   └── seed.ts                 — demo data: 3 workflows, 10 users, 20 requests
└── types/index.ts
```

## Coding Conventions
- All server actions in `app/actions/` directory, named `[entity].actions.ts`
- API routes return `{ data, error }` shape consistently
- Use `cn()` from `lib/utils` for all className merging
- All database queries go through Prisma — no raw SQL
- Role checks with middleware in `middleware.ts` using NextAuth session
- All forms validated with Zod schemas defined in `lib/validations/`
- Status values always use the Prisma enum strings (PENDING, APPROVED, etc.)
- Dates displayed in `dd MMM yyyy` format using `date-fns`

## Key Business Logic
- `workflow-engine.ts` determines the next assignee after each step action
- Sequential: step 1 must complete before step 2 starts
- Parallel: all steps in a group must approve before moving forward
- Conditional: a step is added or skipped based on form field value (e.g., if `amount > 5000000`, add Finance step)
- When an approver rejects: request status = REJECTED, all pending steps cancelled, requester notified
- When final step approved: request status = APPROVED, requester notified
- SLA: if a step is not actioned within `slaHours`, escalation notification sent to admin

## Current Development Phase
All phases (1–5) built; pending: real Supabase credentials in .env, then `npm run db:push` + `npm run db:seed`.
- [x] Phase 1 — Foundation (schema, auth, middleware, login)
- [x] Phase 2 — Core engine (dashboard, workflows builder, requests, approvals)
- [x] Phase 3 — Experience (notifications + bell, users admin, audit log + CSV)
- [x] Phase 4 — Reports (overview/by-workflow/audit tabs)
- [x] Phase 5 — Seed data + loading/error/not-found polish

## Demo Seed Data (must exist for demo)
Three workflow types: Purchase Request (3-step), Leave Request (2-step), Budget Approval (conditional)
Ten users: 1 admin, 3 approvers (manager/finance/hr), 6 requesters across 3 departments
Twenty requests in various states: 5 pending, 5 approved, 3 rejected, 7 in-progress
Use realistic Indonesian company names and employee names.

## Commands
```bash
npm run dev          # start dev server on localhost:3000
npm run db:push      # push schema changes to database
npm run db:seed      # run seed script
npm run db:studio    # open Prisma Studio
npm run build        # production build
```

## Environment Variables Needed
```
DATABASE_URL=           # Supabase transaction pooler (port 6543, ?pgbouncer=true)
DIRECT_URL=             # Supabase direct connection (port 5432) — untuk migrasi
NEXTAUTH_SECRET=        # random string
NEXTAUTH_URL=           # http://localhost:3000
RESEND_API_KEY=         # for email notifications (optional in dev)
```

## What NOT to Do
- Do not use `pages/` router — this project uses App Router exclusively
- Do not install additional UI libraries — shadcn/ui is the only component library
- Do not put business logic in API routes — logic goes in `lib/` or server actions
- Do not use `any` TypeScript type — always define proper types in `types/index.ts`
- Do not hardcode user IDs — always get from session
