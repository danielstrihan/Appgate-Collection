# SOP - Collections Account Workspace

Version: 1.0 (validation date 2026-05-07)
Owner: Finance / Collections team
App: Appgate Collection (currency-and-entities branch)

## 1. What this app is for

A shared workspace for the AR / Collections team to chase overdue invoices.
Every account has a set of "actions" you can take from its workspace, and
those actions are meant to leave a trail in the activity log so the next
teammate can pick up where you left off.

DB: Neon Postgres (DATABASE_URL in .env). Tables that back this workspace:
Account, Invoice, Contact, EmailLog, Activity, EinvoiceTask, BillingEntity, User.

## 2. Account workspace - tabs and what each one is for

From an account page (/accounts/<id>) the toolbar has 7 tabs:

1. Overview      - read-only: invoices, activity feed, contacts.
2. Send reminder - compose & send a dunning email (PERSISTED).
3. Log promise   - record a Promise to Pay from the customer.
4. Open dispute  - open a formal dispute on one or more invoices.
5. Escalate      - escalate to a manager / Legal / Collections.
6. Add note      - leave an internal-only note for the team.
7. Pause dunning - temporarily stop reminders (e.g. active dispute).

## 3. Status of each tab (validated 2026-05-07 against Neon DB)

| Tab           | UI works | Writes to DB | In Activity feed | Notes |
|---------------|----------|--------------|------------------|-------|
| Overview      | yes      | n/a (read)   | n/a              | feed = last 5 EmailLog rows + last 8 Activity rows |
| Send reminder | yes      | YES          | YES (after refresh) | writes EmailLog + Activity row |
| Log promise   | yes      | NO           | NO               | submit not wired to a server action |
| Open dispute  | yes      | NO           | NO               | UI only |
| Escalate      | yes      | NO           | NO               | UI only |
| Add note      | yes      | NO           | NO               | UI only |
| Pause dunning | yes      | NO           | NO               | UI only |

Today only Send reminder is collaborative. The other 5 tabs are placeholders.

## 4. How collaboration works today

- All teammates hit the same Neon Postgres DB; any change is visible to the
  rest after a page refresh.
- The activity feed on /accounts/<id> mixes:
    * the last 5 EmailLog rows (rendered as EMAIL items, with "View email")
    * the last 8 Activity rows (NOTE / email_sent / etc.)
- EmailLog is the source of truth for emails. Click "View email" -> /email-log/<id>.

## 5. Daily flow (recommended)

1. Dashboard: check Total AR / Overdue / Top overdue accounts.
2. Work Queue: pick an account assigned to you.
3. Read the Overview activity feed BEFORE doing anything - someone else may
   have just contacted the customer.
4. Send reminder via the Send reminder tab. Confirm BOTH:
     a) green "Reminder sent and logged" banner appears, AND
     b) after a refresh, the activity feed has the new EMAIL entry.
   The banner alone is NOT enough (see section 6).
5. Use Add note / Log promise / Open dispute as needed - but mirror that
   info into the email body or an external tracker, since those tabs do
   not persist today.

## 6. Known gotchas

- The success banner is driven by URL ?sent=1 AND a local React state set
  on click. Always reload to confirm the row hit the DB.
- Reminder author is hardcoded to "Brooke Patel" today
  (app/actions/reminder.ts: sentBy default). No real auth wired yet.
- The Overview right-hand sidebar's Promise / Dispute summaries are
  mocked from account.status (search "Sample sidebar data" in
  app/accounts/[id]/page.tsx). Not a real record.

## 7. What still needs to be built

1. Wire server actions for Log promise / Open dispute / Escalate /
   Add note / Pause dunning. Each should:
     - prisma.<model>.create or prisma.activity.create({type: "..."}),
     - revalidatePath(`/accounts/${accountId}`),
     - redirect back with ?<action>=1.
2. Real auth/session so createdBy / sentBy is the logged-in user.
3. Promise / Dispute / Escalation models in schema.prisma so the sidebar
   is no longer mocked.
4. Optional: NetSuite integration for invoice & credit-memo PDFs.

## 8. Self-test (run after any change)

From the project root:
  npm run dev
In the browser:
  a) Pick an account with at least one overdue invoice.
  b) Open Send reminder tab, click Send reminder (no edits).
  c) Wait for the green banner.
  d) Reload (or click Overview).
  e) Confirm a new EMAIL line is at the top of Activity.
  f) Optional DB check from terminal:
        node -e "const{PrismaClient}=require('@prisma/client');\
        const p=new PrismaClient();p.activity.count().then(console.log)"
     The number must have gone up by 1.

If any step fails, do NOT mark the action complete - check dev-server
logs and the browser Network tab.
