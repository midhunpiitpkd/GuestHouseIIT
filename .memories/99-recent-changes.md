# Recent changes - the last round, and only the last round

This file is **replaced** every round, not appended to. The round before this
one is written up in [01-background.md](01-background.md) and
[02-decisions.md](02-decisions.md).

## Round of 4 December 2026 - Error Log console section

A new developer-only console section that records every failed server action so
the developer can diagnose user-reported errors without reproducing them or
reading server logs.

### What was built

1. **`error_log` table** (`scripts/init-postgres.sql`, migration 38) - id,
   timestamp, user_id (FK to profiles, on delete set null), user_email, action,
   error_message, error_stack. RLS enabled, no `authenticated` policy (like
   `app_settings` and `security_audit`). Indexed on `timestamp desc`.

2. **`lib/error-log.ts`** - pure types (`ErrorLogEntry`, `NewErrorLogEntry`,
   `ErrorLogFilter`) and `errorLogMatches()` for the mock store's filtering.

3. **`lib/error-log-server.ts`** - `logActionError(user, action, error)`:
   writes to the store and **never throws** (a logging failure must not mask
   the original error). The user sees the same generic message as before.

4. **`DataStore` interface** (`lib/store/types.ts`) - three new methods:
   `appendErrorLog`, `listErrorLog`, `clearErrorLog`.

5. **`MockStore`** (`lib/store/mock.ts`) - `error_log` array in the JSON file,
   `errorLogMatches` for filtering, newest-first sort.

6. **`PostgresStore`** (`lib/store/postgres.ts`) - direct SQL. `appendErrorLog`
   has an extra try/catch so it degrades silently if migration 38 is not yet
   applied. `listErrorLog` applies the `q` filter with `ILIKE` across email,
   action, error_message and error_stack.

7. **`logActionError` wired into every action file** that returns a generic
   error message (14 files in `app/actions/`):
   - Files with a `fail()` helper (`admin.ts`, `operations.ts`,
     `mail-templates.ts`, `academic.ts`, `on-behalf.ts`, `units.ts`,
     `workflow.ts`, `projects.ts`): the helper calls
     `logActionError(null, action, e).catch(() => {})` (fire-and-forget since
     `fail` is synchronous).
   - Files with inline catch blocks (`bookings.ts`, `manager.ts`,
     `invoices.ts`, `settings.ts`, `history.ts`, `history-pdf.ts`):
     `await logActionError(null, "<functionName>", e)` in each catch.
   - User is `null` in every catch because `requireUser()` is scoped to the
     try block; the action name and stack trace are enough to diagnose.

8. **Console section "Error Log"** (developer only):
   - `lib/access.ts`: `"error_log"` added to `ConsoleSection`, entry in
     `CONSOLE_SECTIONS` with href `/admin/errors`.
   - `app/(portal)/admin/errors/page.tsx`: server page, auth-gated, loads
     entries from the store with the search params.
   - `components/admin/error-log.tsx`: client component with an action filter
     (dropdown of actions seen), free-text search across email/message/stack,
     click-to-expand stack traces, and a confirmed Clear all.
   - `app/actions/error-log.ts`: `listErrorLogAction` and
     `clearErrorLogAction`, both gated by `requireErrorLogAccess()`.

### Verification

- `npm run lint` - 0 errors (2 pre-existing warnings)
- `npm run typecheck` - passed
- `npm test` - 737 tests passed
- `npm run build` - passed
