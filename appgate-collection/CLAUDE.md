# Appgate Collection Tool

## Project Overview
Internal AR collection and dunning tool for Appgate's finance and CS team.
Manages overdue invoices, automates dunning, tracks disputes, and gives
collectors a single workspace to action everything without switching screens.

## Users
- Finance Reps — own collections, work queues, dunning sequences
- CS Reps — account relationship context, dispute visibility
- Admins — configuration, user management, reporting

## Tech Stack
- Framework: Next.js 14 (App Router), TypeScript
- Styling: Tailwind CSS, shadcn/ui
- Database: PostgreSQL on Neon, Prisma v6
- Charts: Recharts
- Auth: NextAuth
- Icons: Lucide React
gh codespace ports visibility 3000:public --codespace $CODESPACE_NAME 2>&1 ; echo '---' ; gh codespace ports --codespace $CODESPACE_NAME 2>&1
node -e "const fs=require('fs');const f='components/forecast/WeeklyChart.tsx';let s=fs.readFileSync(f,'utf8');fs.writeFileSync(f+'.bak',s);s=s.replace('bg-gradient-to-t from-indigo-500 to-indigo-400 ring-1 ring-inset ring-indigo-600/30 transition-colors group-hover:from-indigo-600 group-hover:to-indigo-500','bg-gradient-to-t from-violet-400 to-violet-300 ring-1 ring-inset ring-violet-500/30 transition-colors group-hover:from-violet-500 group-hover:to-violet-400');fs.writeFileSync(f,s);console.log('done, length',s.length);"

## Integrations
- NetSuite REST API — invoices, payments, AR balances (source of truth)
- Salesforce REST API — accounts, contacts, CS rep assignments
- Microsoft Teams webhooks — key event notifications

## Pages & Features

### /dashboard
- KPI cards: Total AR, Overdue AR, Overdue %, Invoices 31+ days, Unapplied Payments
- Aging summary with color-coded progress bars
- AR Aging bar chart (Recharts)
- Top overdue accounts table with rep assignment, status, priority
- Finance rep sidebar with overdue count badges
- Sync Now button with last-synced timestamp

### /queue (Collector Workspace)
- Prioritized work queue per rep (risk score + aging + amount)
- All actions inline without switching screens:
  - Send dunning email
  - Log call / note
  - Record promise-to-pay with follow-up date
  - Open / resolve dispute
  - Snooze account
  - Escalate to legal
- AI payment prediction score per account (likelihood to pay)
- Auto-removes accounts when payment detected

### /accounts
- Full account list with search and filters:
  - Aging bucket, status, priority, rep, dispute flag
- Sortable columns

### /accounts/[id] (Account Detail)
- Invoice list with aging, balance, due date, status
- Payment history
- Activity feed: calls, notes, emails, status changes
- Internal @mentions and notes
- Dispute log with SLA tracking and resolution status
- Promise-to-pay history
- Dunning sequence assignment and status
- Audit trail of all actions

### /dunning
- Configurable email sequences per aging bucket
- Multichannel: email + phone call tasks
- Timezone-aware sending (no weekend sends)
- Auto-pause rules: pauses when payment detected, dispute opened, or On Hold
- Email templates with merge fields
- Per-account sequence override

### /email-log
- All outbound emails with status (sent, opened, bounced)
- Filter by rep, account, date, status

### /reports
- DSO trending over time
- CEI (Collections Effectiveness Index)
- Aging bucket breakdown
- Collector performance (accounts actioned, emails sent, promises kept)
- Cash flow forecast from open AR

### /settings
- User management (reps, roles, account assignments)
- Dunning sequence configuration
- Email template editor
- NetSuite and Salesforce API credentials
- Microsoft Teams webhook configuration
- Aging bucket thresholds

## Account Statuses
Current, In Dispute, On Hold, Promise to Pay, Legal, Written Off

## Priority Levels
Critical, High, Medium, Low
Auto-calculated from: days overdue + balance amount + broken promises
Manually overridable

## Color Language
- Green: Current
- Yellow: 1-30 days overdue
- Orange: 31-60 days overdue
- Red: 61-90 days overdue
- Dark red: 90+ days overdue

## Design Principles
- Dark navy sidebar (#0f172a), white main content
- Single collector workspace — all actions on one screen
- Desktop-first, clean fintech aesthetic (reference: Kolleno, Gaviti)
- shadcn/ui components throughout
- No context switching — collector never leaves the queue

## File Conventions
- API routes: app/api/
- Components: components/
- Database client: lib/db.ts
- Types: lib/types.ts
- Utilities: lib/utils.ts

## Build Order
1. Database schema + Prisma setup ✅
2. NetSuite + Salesforce sync layer
3. Dashboard page
4. Collector Work Queue
5. Account detail page
6. Dunning sequence engine
7. Reports
8. Settings
9. Teams notifications
10. AI payment prediction scores