# Background — the problem, the people, and every list they sent

Why the portal exists, who asks for what, and **every list of requirements the
institute has handed over, with what became of each item**. This is the record
of *what was asked*. Why it was built the way it was, round by round, is
[02-decisions.md](02-decisions.md); what the product does today is
[10-roles-and-workflows.md](10-roles-and-workflows.md) and
[11-booking-forms.md](11-booking-forms.md).

The session-by-session timeline used to be a file of its own. It was a third
telling of every round - after the table here and the reasoning in
[02-decisions.md](02-decisions.md) - so it is now the index below, one line per
working day, pointing into the sections that follow.

---

## The build at a glance

All dates are 2026. The detail is in the dated sections of this file and in
[02-decisions.md](02-decisions.md).

| Date | What happened |
| --- | --- |
| **4 Dec** (second) | **Error Log console section** (developer only). New `error_log` table (migration 38), `logActionError` helper wired into every action file's catch block (14 files), Console -> Error Log page with search, action filter, expandable stack traces, and confirmed clear. Users still see "Something went wrong"; the developer sees everything. |
| **4 Dec** | **Developer error log** — new console section (developer only, `/admin/errors`) recording every failed server action with user, action name and full stack trace. `error_log` table (migration 38), `logActionError` helper wired into ~20 catch blocks across 14 action files. |
| **4 Dec (earlier)** | **QR code fix** (3 bugs in `lib/qr.ts`), **self-cancellation mail** (`booking.cancellation_requested.requester`), **sanction document attached** to reviewer and desk notification mails (`MailAttachmentRef` document kind). |
| **25 Nov** | **Non-teaching staff self-booking type restriction aligned end to end:** the form and client/server schema use the profile-aware allowed types; all on-behalf booking types remain unchanged. |
| **25 Nov, later** | **Non-teaching staff on-behalf targets made Personal-only too:** the target-based rule reaches the search label, debit-head context, form and server validation; faculty targets remain Official-only. |
| **23 Nov** | **Chain meal booking** (date ranges with weekend opt-in), **staff-for-faculty booking** (any non-teaching staff for any faculty), **non-teaching staff restricted to personal-only** for self-booking, **configurable on-behalf booking** (console section, `on_behalf_config` table, `for_staff` param), **invoice PDF layout** branches on `booking_type`. |
| **19 Nov** | **Dependency upgrades for production:** TypeScript 5 -> 6, ESLint 9 -> 10, vitest 3 -> 5, all other packages to latest. Zero npm warnings, zero vulnerabilities. Vitest configs renamed `.ts` -> `.mts` for ESM. `.npmrc` created for ESLint plugin peer-dep suppression. All 37 routes verified. |
| **18 Nov** | Desk lifecycle powers widened: **developer added to `LIFECYCLE_ROLES`**; GHM and developer **bypass the occupancy timing check** (can check in at any time, including past dates); GHM and developer can **transition APPROVED straight to VACATED** (direct checkout). The caretaker's path unchanged. **Official email whitelist** moved to Portal Settings so the GHM can manage it without a developer. |
| **11 Nov** | Owner's reports: a Copy-to address never received mail (the allow list dropped it silently, and dropped allowed Cc with a fake To) - fixed and made visible on the outbox row. Room allocation failed on the shared database - **migration 36 and the reference seed applied there**, and the error now names a missing column. The booking type becomes a solid tag on the manager's review. |
| **9 Nov, meeting continuation** | Completed interrupted implementation: scholar spouse rule, room classes and Director-only rooms, GHM tariffs, date edits, cancellation notice, FCFS, caretaker billing restrictions and portal settings. Migration 36 and focused workflow tests. Office ambiguities remain documented. |
| **19 Aug** | First commit: five requester categories and their approval chains, config-driven forms, the manager's cinema-style room grid, the developer console, two data stores behind one interface, a persona-picker mock auth. `AGENTS.md` written for AI agents. |
| 21-22 Aug | Pushed to GitHub. The approval log and archive search at `/history`. |
| 30 Aug | Booking lifecycle (Occupied, Vacated, cancellation flow); history PDF export. |
| 2 Sep | `.memories/` created; the production plan written (now [04-production.md](04-production.md) Part 3). |
| 3-4 Sep | **`room_holds` with an exclusion constraint** (migration 3) - room clashes made impossible in the database. Infants modelled (migrations 3-4). |
| **10 Sep** | Everything pinned to **institute time** after bookings were stored 5h30m late on a UTC host. The office's **second list** (parent rule, availability grid, day-wise log, one-month window, allocation mail). Push access fixed. |
| **15 Sep** | **Meeting with the guest house office**: week/month availability, "Booked" wording, formal capacity copy, one infant switch (migration 7), meals per day (migration 8), meals only at Hamsanandi. |
| **16 Sep** | Second pass over the meeting notes: **booking type** (migration 9), alumni logins removed and the **IAR Student Cell** added, **GH Caretaker**, browsable availability in the form. **Email** built: `lib/mail/`, the outbox (migration 10), digests, the cron. |
| 17 Sep | The booking schema must accept its own output - no role could submit, fixed. |
| **19 Sep** | **UI redesign** from the designer's handoff: the public website at `/`, sign-in moved to `/sign-in`. **LDAP sign-in** with dummy accounts (migration 12). Also room-scoped guests and service types (11), mail templates (13), the turnover override (14). |
| **21 Sep** | **Requester details** from the academic database. Units and debitable heads (15). The **production-readiness programme** begins: Phase 1 Settings (16), Phase 2 To/CC, Phase 3 turnaround buffer (17). |
| **22 Sep** | Phase 4 HOD approval and debitable heads (18), Phase 5 invoices (19), Phase 6 dining, Phase 7 operational states (20), Phase 8 security (21), Phase 9 begins. |
| **23 Sep** | Phase 9 finished (22; Playwright, CI), Phase 10 documentation. The office's **second and third lists**: all rooms double sharing, the 3+1 / 2+2 / 1+3 room rule (23), Guardian counts as a parent, meals-only as a set of dates, one Mother per request, **mail threads per booking**, faculty never Institute Grant. The office's real room numbers and the Bageshri rate. |
| **24 Sep** | The office's **fourth list** (invoices after check-out, dining invoices, typed project sub-head, name + gender only for faculty, **clubs booked by their faculty in-charge**, per-booking Copy to (24), Special Funds). Then **Faculty Advisors by appointment** (25). Then a full audit of `.memories` against the code, and the three defects it found. |
| **25 Sep** | The office's **fifth list**: the warden's family check, additional charges on invoices (26), **GST 18% rooms / 5% food** per section, the infant card, an earlier check-in at the desk. |
| **26 Sep** | **Public site redesigned** in iitpkd.ac.in's own palette, over three passes in one day - morning (figures and route tables), afternoon (photo-led and quiet, no role names), evening (clean and institutional, photographs contained). |
| **30 Sep** | **UI revamp**, presentation layer only: a fixed corner scale, GOV.UK-style cards, tables and tags, an asymmetric public hero. Then **the supervisor's review** of the live site that afternoon: a plainer hero line, six amenities, requesters see only Booked / Free, invoices `version: 3`. |
| **1 Oct** | The office's **seventh list**, mostly the meal booking: **each person's own preference** as counts (27), the kitchen's 30 per sitting, lunch ticked by default, incoming meal bookings in their own section, **DD/MM/YYYY** everywhere, a check-in the desk can move later, the project typed rather than picked. Copy-to mail diagnosed as `MAIL_REDIRECT_ALL_TO`. |
| **7 Oct** | The office's **eighth list**, worked as four gated phases: every em dash to a hyphen and Kerala to **Keralam**; a personal booking never asked which budget pays; students and alumni held to Bageshri and no meals; availability as **a count** for everyone but the desk; **the institute's records kept in the portal** (28) with a student's parents **locked**; invoice version 4 and cash retired; a personal stay settled at check-out; **Missed** (29). |
| **8 Oct** | The office's **ninth list**, all of it about production: the **nine debitable heads** and the office's own mapping (revision 6), the **funds declaration** (30), one mail thread per booking id including the requester's, **less text on screen**, and **accounts from a spreadsheet**. A new production-requirements file - now [04-production.md](04-production.md). |
| **9 Oct** | Two answers from the office, and one of our own mistakes: the migration check was replaced by **`npm run check:migrations`** after these notes had claimed 24-30 were missing for weeks when they were applied. That afternoon, **the owner's own list: the portal stops talking** - a rule the form enforces is no longer stated on it. That evening, the office's **tenth list**, a spreadsheet: **each office's own debitable heads**. |
| **10 Oct** | This folder reorganised: 25 files to 15, each with one job, and a maintenance contract in [README.md](README.md) so a round updates every file it touches, enforced by `npm run check:memories`. `CLAUDE.md` at the repo root rewritten to carry the process - read the memory before planning, update it before finishing. |
| **11 Oct** | The office's **eleventh list**, three items: an office with **no HOD** is not offered "Requires HOD approval" at all (`asksOfficeApproval`); the **pets notice** comes off every booking form, keeping the Guidelines and the booking mail; and every form that **stars** a field says what the star means (`RequiredFieldsNote`). **No migration.** |
| **11 Oct**, later | The owner's **design pass**: the interface "looks too ai generated". The palette was checked against iitpkd.ac.in again and kept; what changed was composition. A **named five-step type scale**, the institute's own page-title rule and serif figures, the dashed empty state cut to one line in 22 places, the desk's seven KPI tiles redrawn as a ruled index, the approver queues' constant **Status** column dropped so their action buttons fit the page, the allocation grid moved above the record, and the home page's empty quarter-column recovered. **Presentation only.** |
| **12 Oct** | **The approval workflow becomes the manager's.** `routeFor`'s `switch` is replaced by `rules.approval` - an ordered list of routes the office edits at Console -> **Approval Workflow**: insert, delete, reorder and rename the stages of any chain, and choose who decides each (the requester's warden or HOD, the head of their unit, everyone holding a role, the head of one named unit, or one named person). The defaults are the old `switch` case for case, proved over 576 combinations. **No migration.** |
| **12 Oct**, later | **The workflow screen rebuilt as a flow.** The ordered list of routes was rejected as "all wrong": it put first-match precedence, eight rows of match conditions, six approver kinds and four waiting statuses in front of the office. The screen now opens on **one chain per kind of request**, drawn left to right, with a `+` between boxes and one plain-language question per step; the route list is behind **Advanced**. A kind whose route is shared **forks** it on edit, which is how faculty can differ from staff. **Engine, stored shape and every call site unchanged.** |
| **13 Oct** | **Schema review before the college's user import.** Asked whether students, faculty and staff should be separate tables: **no** - 19 foreign keys point at `profiles.id`, a role is an authorisation level that changes, and the per-category split already exists as `academic_records.kind`. **No migration needed to hold the data.** The review instead found that `password123` on every created account is a working **GoTrue** credential, that the `authenticated` role has **21 write policies** behind it (this folder had said none), and that the import would take that from 18 accounts to a few thousand. Two new gates and an import runbook. |
| **14 Oct** | **An import you can undo.** Migration 32 records what every spreadsheet import is about to do **before** it does it, so the previous values of the accounts it changes are kept - the one gap §1a.7 had named outright. Users & Roles -> **Recent imports** -> Undo restores them, deletes the accounts the import added, and leaves alone anything corrected by hand since. Plus migration 33 (`total_rooms` gets the trigger the last round recorded), migration 34 (**20 foreign-key indexes**, measured: a 300-profile delete went 2,580 ms -> 64 ms), a plain-SQL recovery script, and two bugs found in the username-swap path. **The email/password provider was verified from GoTrue's public settings: it is ON, with signup open.** |
| **14 Oct**, later | **The office's twelfth list**, five items of screen and policy: the number on the contact page is **the Guest House Manager's**, not "the front office"; the count of free rooms is **green** and the "N of M rooms at Bageshri free all month" sentence comes off the booking form; the week and month views **grey out dates that have gone** instead of printing a free-room count against them (`isPastDay`, one rule for the form and `/availability`); the **privacy consent tick and its paragraph** come off the request, so no consent is recorded either; and **bookings open six months ahead** rather than one. **No migration.** |
| **14 Oct**, later still | **The privacy notice withdrawn and archived.** Hours after the consent tick came off the form, the owner asked for the privacy policy feature to go completely - but to stay in the repository so it can be reverted. The `/privacy` page, `PRIVACY_NOTICE_VERSION` and its three links are now **`archive/privacy-notice/`** at the repo root, with a numbered restore; `/privacy` is a 404 and an e2e test keeps it one. The narrowest of three scopes was chosen with the owner: **Download my data, Ask for erasure and the nightly ID-retention job stay live**. No migration, no column dropped. The restore was **run** before the tree was put back. |
| **15 Oct** | **The office's photographs, and a landing page built around them.** Eleven new photographs, two of them named by the owner as the main photograph of each guest house - the **first attribution the site has ever made**. The home page's hero and its "Our guest houses" section become **one block**: the ink masthead across the top, a guest house under each half of it, photograph first and the name under it, the way iitpkd.ac.in prints a card. Four more photographs follow in the mosaic; the other five, and all fourteen of the 19 Sep set, are in the Gallery - now 25. **No migration.** |
| **15 Oct**, later | **The hero becomes a slideshow.** The owner asked for iitpkd.ac.in's own hero - "images which change evry few seconds and has the option of arrows" - then the details below it. A carousel had been argued against in the round hours earlier and was asked for anyway. Built as the **one client component on the public site**: six slides, Previous / Pause / Next and numbered indicators, 6s a slide, stopping on hover, on focus and for `prefers-reduced-motion`. The masthead moved **under** the photographs and the guest houses went back to a section of their own. |
| **15 Oct**, later still | **The ink panel off the home page.** The owner: "Remove the black box of guest house of IIT Palakkad as it looks unnecessary", then "remove the guest hpuse manager number and all and also center align everything". The masthead is now **centred plain type** on the page's own ground - still the page's only `<h1>` and still carrying both booking doors - and the Guest House Manager's number is **off the home page**, leaving `GUEST_HOUSE_CONTACT` four readers instead of five. |
| **15 Oct**, last | **The booking doors, and the credentials box.** The owner: "For room and meal booking remove the image and center align the login page. Remove the 'Demo build - LDAP accounts'". `SignInPanel`'s `photo` is now optional - without one it is a **narrow centred panel**, which is what `/book-room` and `/book-meal` use; `/sign-in` keeps its photograph. The dashed box that printed **a working dummy LDAP login on three public pages** is deleted. |
| **16 Oct** | **The owner's thirteenth list.** Three items, none of them built before: the GHM's rates may now only start **in the future** (`tariffStartError`; the form had defaulted to today and merely described what back-dating would do), every desk list and the invoice dialog **name the guest house** they are billing for, and a guest house with **no kitchen prints no dining section** on its invoice - invoice **version 5**, with the meal counts zeroed server-side and the letters down to Grand Total (A+B). **No migration.** |
| **17 Oct** | **The owner's fourteenth list**, nine items about the booking page and one approval route. The **tariff categories move to a panel on the right of the booking page and become a question** - choosing one writes the guest house and the booking type, which is what the rate is resolved from, so nothing is quoted that the invoice would not charge; the rates card is deleted from the form. **Guest Details now stands above Meal Booking**, meals are asked as **Yes / No** (No by default, the section hidden on No), and the meal section carries the owner's caretaker sentence. The nav's New Booking becomes **Room Booking** and **Meal Booking** (`/book/meals`, a route so the nav can light the open door). My Bookings is **Current, Upcoming and Previous**, the last five at a time with Show all and the archive beside it. And a student whose **hostel is NULL** goes straight to the Guest House Manager **explicitly** - it already did, by the generic "a stage nobody can decide is skipped" rule, but the log called it a console nobody had filled in and the mail module would have copied a warden who does not exist. A **day scholar persona** to test it with. **No migration.** |
| **13 Oct**, later | **The second door closed, the schema left alone.** Migration 31 drops the `profiles -> auth.users` foreign key and all **38** `authenticated` RLS policies, so a portal account no longer implies a database credential; `createProfile` and `seed.sql` mint no Supabase password. The normalization review found **two** real problems worth acting on (`profiles` had almost no indexes and no checks - fixed; `total_rooms` can drift - recorded) and four denormalizations that are correct as they are. **No table split, no column dropped.** Two repair scripts, 16 new tests. Migration 31 deliberately **not** applied to the hosted project. |
| **27 Oct** | **What to request from the institute, per kind of user.** No code change: one root document, [`DATA-REQUEST-AND-IMPORT.md`](../DATA-REQUEST-AND-IMPORT.md) - the schema explained for somebody who has not read it, a section per kind of account saying which columns to fill and which to leave blank, five copy-and-send sheet specifications, and the drop list. Probing the hosted project rather than reading these notes found four things wrong with them: **migration 32 is applied** (recorded as not), 31/33/34 are **unknown** rather than unapplied, **`units` is empty** so no faculty booking has an HOD stage and the `unit` column cannot be imported at all, and every hosted profile has no LDAP username, unit or staff category. The document's real warning is that a student record naming **one** parent withholds the other from the form entirely - so it is **both parents or neither**. |
| **27 Oct** (second) | **The landing page redesigned**, to a written brief: "modern, cinematic, elegant". The hero becomes a **full-viewport photograph** with the navigation laid over it as a translucent ink band, the page's title and both doors set in the middle of it, **two** slides instead of six and **no visible controls** - clicking the photograph pauses it. Below it: the six amenities in one ruled strip, a **six-thumbnail** gallery preview, **text-only** guest house cards (no photograph, no label, no summary line - `houseSummary` deleted), and a new **Contact us** section with one map per guest house. The row of links under every map is gone, on `/contact` too. **Public site only** - no migration, no store operation, no booking rule. |
| **28 Oct** | **The Taramani pass, and the sign-in.** Two briefs. The first names the [Taramani Guest House](https://tgh.iitm.ac.in/) as the standard: a stronger hero (saffron kicker, a 66% wash, a **solid saffron** second door), **one opaque charcoal header on every page** with the links **centred**, Amenities / Our guest houses / Contact us **centred**, the gallery recomposed into two unequal bands - and, application-wide, **no rule under any heading** (`rule-title` deleted) and **everything selected filled rather than underlined**. The second is functional: **LDAP comes off the sign-in page** (one button, the mock account picker; the action and directory untouched), the advance-window and stay-cap sentences come **off the booking form** (no rule changed), a count reads **"Current bookings: 1"**, and the manager's console **stops drawing a list with nothing in it** - the index at the top is where a zero is reported. Reception got the same. **No migration.** |
| **28 Oct** (second) | **The landing page again, and Taramani named a second time.** The owner: the hero type "is blending with the background too much", and the page "overall looks very basic... make it look creative and aesthetic". The wash goes **66% -> 78%**, the `<h1>` becomes **Guest House Portal** in **bold** (the institute's name is kept, in full, as the tracked saffron line above it), and the lead loses `font-light`. Below it the page gains **an opening statement computed from the store** where it used to drop straight from a photograph into six icons; the amenities move **onto ink with saffron icons** - the page's one dark band; the gallery becomes a **twelve-column mosaic**; and the two guest houses become **one ruled plate** with their names at display size. Still no shadow, gradient, pill or 16px radius: all of it bought with composition, ground, type and one accent colour. **Public site only - no migration, no store operation, no booking rule.** |
| **28 Oct** (third) | **The Google sign-in plan - no application code.** The owner asked how to set up Google OAuth, given that the institute's **email data for every user is being collected**. The review found the flow **already built and verified** (Phase 8: `lib/oidc.ts` and `app/api/auth/google/*` - PKCE, state, nonce, the `id_token` checked against Google's JWKS, the `hd` claim and `isInstituteEmail`, then a profile that must already exist) and **three places saying it was not**, each of which would have sent the next session to build it again. Output: **[`GOOGLE-SIGN-IN.md`](../GOOGLE-SIGN-IN.md)** at the repo root, and corrections to `lib/env.ts`, `lib/site.ts`, `AGENTS.md` and `.env.example` (which also pointed at a memory file deleted on 10 Oct). Two defects recorded rather than fixed: the callback finds the account by scanning **every** profile, which Supabase truncates at **1000 rows silently** (roadmap **gate 12** - it breaks the institute's account import too, and migration 31's `lower(email)` index has been unused since 13 Oct), and `hd=iitpkd.ac.in` on the start leg is narrower than the return leg's own rule, so it may hide every `@smail` student from Google's account chooser. **No migration, no store operation, no booking rule, no permission and no route.** |
| **30 Oct** | **The deployment guide.** The owner asked for a whole-code implementation overview, dependencies and migration-by-migration deployment instructions. Added root [`setup.md`](../setup.md), covering architecture, runtime/package requirements, local setup, environment variables, sign-in gates, all 34 Supabase migrations, verification limits, Vercel schedules, operational safeguards and troubleshooting. Updated the root README to point at the guide and remove outdated deployment guidance. **Documentation only; no application behavior changed.** |
| **2 Nov** | **Six institute data tables** (migration 35). The user provided the institute's spreadsheet structures for Students (27 fields, Aadhar encrypted), Employees (13), Offices (11), Fest/Council/Clubs (8), Hostels (5) and Wardens (9). New types in `lib/institute/types.ts`, 30 `DataStore` methods, implementations in both stores with generic CRUD helpers, seed data for all six. **No console UI yet — store API only.** |
| **2 Nov** (second) | **Rewired Academic Records to institute tables.** Adapter layer converts institute_* rows to `AcademicRecord`. `StoreAcademicSource` reads institute tables. Console rewritten for per-kind import/view/delete. `splitCsvLine` moved to `lib/csv.ts`. Seed data aligned with mock-source. Tests rewritten. **The old `academic_records` table is no longer read or written by any code path.** |
| **2 Nov** (third) | **Auth cleanup: Google OAuth only.** The owner: "Keep only Google OAuth only. Remove rest." Deleted `lib/ldap/` (7 files), `lib/password.ts`, `app/api/auth/dev-sign-in/`. Removed `password_hash` from Profile, seeds and init SQL. Removed `ldapts` dependency. Rewrote `auth.ts` (logout only) and `login-form.tsx` (Google button only). Removed LDAP import UI and username column from Users & Roles. Created `app/api/auth/test-sign-in/` for e2e (gated by `E2E_TEST_SECRET`). `ldap_uid` column kept (37 references, no migration). **No migration.** |
| **2 Nov** (fourth) | **Supabase removal: Postgres only.** The owner: "I want only postgres." Deleted `supabase/` directory (35 migrations, 10 repairs, seed SQL - 393 KB). Deleted `tests/rls-surface.test.ts` (read migration files). Cleaned up supabase references in 6 source files. `scripts/check-migrations.mjs` updated (probes live DB, not migration files). The two stores are `PostgresStore` (direct `pg`) and `MockStore`. **No migration.** |
| **3 Nov** | **Header-aware institute import and `year_of_admission` removal.** The user's student spreadsheet had columns in a different order and with different names than the positional import expected. Added header detection to `lib/institute/import.ts` (modelled on `lib/users-import.ts`): the import now detects a header row automatically and maps columns by name using `KNOWN_*_COLUMNS` alias maps in `lib/institute/types.ts`. Unknown columns are silently skipped, and without a header the positional fallback is unchanged. Removed `year_of_admission` from `institute_students` (redundant with `batch_year`; the alias ensures old spreadsheets still import). UI feedback in the console preview. 10 new tests. **No migration** (column removed from `init-postgres.sql`; existing DBs need `ALTER TABLE institute_students DROP COLUMN IF EXISTS year_of_admission`). |
| **3 Nov** (second) | **Eliminate `hostel_name` from the profiles table.** Hostel is now a computed field: PostgresStore reads from a SQL view `profiles_v` that JOINs `profiles` to `institute_students` (students) and `institute_wardens` -> `institute_hostels` (wardens). MockStore uses `resolveHostel()` / `withHostel()` helpers. `NewProfileInput` excludes `hostel_name`. User import no longer accepts hostel as a column. FK added on `institute_students.hostel` -> `institute_hostels(hostel_name)`. All 22+ downstream consumers unchanged. ~20 files modified, 604 tests pass. **No migration** (column removed from `init-postgres.sql`). |
| **3 Nov** (third) | **Rename unit columns for clarity.** `units.kind` -> `category`, `parent_id` -> `parent_department_id`, `office_class` -> `office_type`, `hod_unit_id` -> `hod_approval_from_id`. Also `institute_offices.office_class` -> `office_type`. Label values updated: "Officer office" -> "Independent office", "Department office" -> "Under a department". ~25 files, 604 tests pass. **No migration** (columns renamed in `init-postgres.sql`; existing DBs need four `ALTER TABLE RENAME COLUMN`). |
| **4 Nov** | **Remove `department_or_club`, `roll_number` and `staff_category` from profiles.** Continues the computed-fields pattern from 3 Nov. All three are now computed at read time by `profiles_v` / `withComputed()`: `department_or_club` from `units.name`, `roll_number` from `institute_students`, `staff_category` from `institute_employees.employee_type`. User import reduced to email/name/role/unit. ~30 files, 604 tests pass. **No migration** (columns removed from `init-postgres.sql`). |
| **7 Nov** | **One account per kind of user, mock authentication, and the hostel's three wardens.** The owner, with a PDF of the accounts then in the database: one account to test each kind of user, mock authentication in place of the password form, and *"Saveri Hostel residing student -> request sent to Saveri Assistant warden [Mail copied to Warden] -> Forwarded to GHM"*. `deputy_warden` and `assistant_warden` become working roles (`HOSTEL_WARDEN_ROLES`, most junior decides, the rest are copied through a new `hostel_warden` Copy-to rule); the persona set becomes **29 accounts** seeded by `lib/store/seed.ts` and `npm run seed:personas`, held together by `tests/seed-parity.test.ts`; `/mock-login` returns as a **two-step picker** that computes each account's route from the configured rules; mail is sent from `ghm@iitpkd.ac.in` and redirected to the test inbox, which had been silently off. Two schema faults fixed on the way. ~40 files, **648 tests** pass. **No migration file** - the seeder adds the two enum values and rebuilds `profiles_v`. |
| **7 Nov** (second) | **Audit of the booking path on PostgreSQL, and a suite that runs there (`npm run test:pg`, 39 checks; it found a fourth fault - a stay booked for earlier today could never be allocated).** The owner: bookings fail with "Please fix the highlighted fields". Reproduced against the real database (read-only) and a throwaway one. Three PostgreSQL-only faults: foreign-shaped `form_configs` rows with no `role` trusted as saved configs (every student, employee and office booking refused on a hidden `booking_type`); `assignRoomsToCards` binding text into a uuid (nothing could be forwarded, rejected, cancelled or allocated); `enqueueEmails` binding NULL into two defaulted not-null columns (no mail ever queued). 3 files, **653 tests** pass. **No migration.** |
| **8 Nov** | **The rates the move off Supabase left behind.** The owner: the portal moved from hosted Supabase to a local PostgreSQL database and *"we havent populated it fully... only stuff like prices need to be updated"*. `guesthouse_dev` held nine meal rates and **no room rate at all** - and nothing in the repository had ever seeded one: `scripts/init-postgres.sql` named each room row's guest house with a subselect against the table it had just created empty, and a `where` guard then discarded all three rows. So the booking form's tariff panel read "no rates published" and no invoice could be issued. The office's sheet was read out of the hosted project (read-only) and applied - the **Category I / II / III** rates of 5 Nov 2026 - and the sheet moved into a new **`scripts/seed-reference-data.sql`** / `npm run seed:reference`, which creates the guest houses before the rates. The **room inventory** was aligned with the office's own (Bageshri renamed to 201-307, Hamsanandi brought from 10 rooms to its real 13). The duplicate `NEXT_PUBLIC_SUPABASE_URL` in `.env.local` resolved from the JWTs' project ref. **661 tests** and **39 on PostgreSQL** pass. **No migration.** |
| **8 Nov** (second) | **The Supabase project becomes the shared database.** The owner asked whether a booking made on `localhost` is visible to a collaborator (**it is not** - each laptop has its own PostgreSQL, and `serverActions.allowedOrigins` is derived from `APP_URL`, so even over the LAN a collaborator could read pages and not submit), and then to put the local database into the Supabase project they had been using. The premise that the schemas had diverged was **wrong**: 387 columns against 386, the one difference `profiles.password_hash`. The **data** had diverged, each side holding what the other lacked - the hosted project 35 bookings, 98 logs and the only 8 invoices; the laptop the only complete directory, including the 9 `units` rows without which HOD approval resolves to nobody. The owner chose the laptop as the truth, so the hosted `public` schema was **backed up, dropped and restored** from it. Supabase is now a **managed PostgreSQL** reached over `DATABASE_URL` and nothing else - the same `PostgresStore` the institute's database will use, so that migration is one line. Three obstacles worth knowing: Supabase runs **17.6** and `pg_dump` 16 refuses a newer server (a `postgres:17-alpine` container took the backup); the direct host is **IPv6-only** and unreachable, so the **session pooler on 5432** is the way in; and `pg_dump`'s `search_path = ''` stops the default gist operator class for `uuid` resolving, which silently loses **both exclusion constraints** unless `btree_gist` is in `public` and the path is widened. **661 tests** pass. **No migration, no code change.** |
| **9 Nov** | **The shared database, made usable.** Two runtime errors from the day before's move. `.env.local` held the literal `:<password>@` - the previous round's closing message had handed the owner a connection string with that placeholder in it, written to be *sent to a collaborator*, and it went into their own file; the database was fine. Then `(EMAXCONNSESSION) max clients reached in session mode`: Supabase's **session pooler admits 15 clients per project**, not per developer, against a pool asking for `max: 20`, **and** `lib/db/client.ts` cached its pool in a module-level `let`, which Turbopack rebuilt on every hot reload while the old pool kept its idle connections. So `DATABASE_URL` moved to the **transaction pooler (6543)** - verified to keep transactions, plpgsql and the `room_holds` exclusion constraint's `23P01` - and the pool moved to **`globalThis`** with `max` 10, `DATABASE_POOL_MAX` and a 10 s idle timeout. **661 tests** pass; 40 concurrent requests to the failing page returned 40 x 200. **No migration**; one code change. |
| **9 Nov** (second) | **Real Gmail, and no mail to addresses that do not exist.** The owner turned `MAIL_REDIRECT_ALL_TO` off to see whether delivery works, and asked that non-existent addresses simply not be written to: *"i dont want errors due to that invalid mail ids"*. New seam **`MAIL_ALLOWED_RECIPIENTS`** (`lib/mail/deliverable.ts`), applied at send time just before the redirect: an address not on the list is **dropped, not failed** - nothing attempted, nothing retried - and a message with no allowed recipient is **settled with a note** instead of failing, while a requester with no address on file still fails, because that is a real fault. Three accounts repointed at real inboxes (Saveri Boys' Assistant Warden and Warden, and the desk); the **Deputy Warden left fake on purpose**, as the live proof the drop works on a CC list. The **student was not repointed**: the shared database already held a real account on that address with 3 bookings, so the repair's guard refused the rename, and the fix was to give that account the Saveri Boys `institute_students` row it had never had - without which it had no hostel, no Assistant Warden, and its requests went straight to the desk. Gmail **authenticates** (`nodemailer.verify()`); nothing was sent. **No migration.** |
| **9 Nov** (third) | **The shared database, on a laptop.** The owner wanted a dump for a second laptop whose database *"was already initialized, just changes we made are left to make in that, issue is idk from which commit"*. The question was **dissolved, not answered**: `drop schema public cascade` plus a full restore makes the dump the definition, so the starting state stops mattering - there is no reliable record of which migrations a database has, and an *almost* right database is worse than an obviously broken one. Four edits were made **inside** the dump, because the source is **17.6** and both laptops are **16.15**: the `search_path` widened (or both exclusion constraints fail to be created *while the restore reports success*, and that database double-books rooms), `\restrict`/`\unrestrict` removed and `SET transaction_timeout` commented out (both PostgreSQL 17-isms that abort a restore on 16 in the first 15 lines), and the dump's own `CREATE SCHEMA public` commented out. **Test-restored** into a throwaway 16.15 database: exit 0, all 34 tables' row counts matching, and two overlapping holds **refused** by `room_holds_no_overlap_guard`. Package in `~/guesthouse-db-backups/` with a self-verifying script and a README. Found on the way: **migration 36 is applied nowhere**. **No code change.** |

## The problem

IIT Palakkad runs two guest houses, **Bageshri** and **Hamsanandi**, used by very
different groups: parents visiting students, collaborators visiting faculty,
artists and speakers invited by student clubs, returning alumni, and official
dignitaries such as inspection committees.

Before this system, requests arrived through email and paper forms. That created
four recurring problems:

1. **No consistent approval trail.** A student's request needed their hostel
   warden's sign-off, a club's request needed its faculty advisor's — but there
   was no single place showing who had approved what, or when.
2. **Room clashes.** Allocation was tracked manually, so two guests could be
   promised the same room for overlapping dates.
3. **Different rules per requester, enforced by memory.** Students may only use
   Bageshri; alumni must present an alumni ID card; officials need to bypass
   intermediate review entirely. These rules lived in people's heads.
4. **No verification record.** ID documents arrived as email attachments with no
   structured link to the booking they belonged to.

## Who uses it

**Requesters** (submit bookings) — *as first specified; the current rules per
role are in [10-roles-and-workflows.md](10-roles-and-workflows.md)*:

| Role | Notes |
| --- | --- |
| Student | Bageshri only; request routes to their own hostel warden |
| Employee (faculty/staff) | Both guest houses. Asked **official or personal** at the top of the form. Official → their **HOD** → manager (since Phase 4, 22 Sep 2026); personal → manager |
| Club / fest council | Both. Official only — not asked. **Since 24 Sep 2026 raised by its Faculty Advisor** (a professor named on the council in the console), straight to the manager |
| IAR Student Cell | Books **on behalf of an alumnus** only (its "Official" option was withdrawn); routes to the IAR Office |
| IAR Office | Approves the Student Cell's requests, and books itself — its own requests go straight to the manager, since it is the approver |
| Official / dignitary | Both; highest priority; must be on the official whitelist. Official only — not asked. Chooses **Direct** or **Requires HOD approval** per booking (Phase 4) |
| ~~Alumni~~ | **Retired 16 Sep 2026.** Alumni have no institute login, so they cannot sign in; the two IAR accounts book for them. The role survives only on bookings already in the archive |

**Reviewers and administrators:**

| Role | Sees |
| --- | --- |
| Hostel warden | Only students of *their* hostel |
| Faculty advisor | Only *their* club or council. **Since 24 Sep 2026 a professor named on the council in the console, who books for it rather than reviewing** — the council secretary reviews only club requests stored before then |
| IAR Office | Requests from the IAR Student Cell, with the uploaded alumni ID card. Also books itself |
| Guest house manager | Every pre-approved request; assigns actual rooms |
| Guest house caretaker | Reception desk: today's checkouts, current occupants, upcoming stays, and marking guests in and out. **No allocation or approvals** |
| Developer (superadmin) | Everything, plus configuration of the system itself |

## Where the requirements came from

The functional spec was supplied by the Administration Section: the five
requester categories, the approval chain for each, the field lists per category,
and the "cinema-style" seat-picker metaphor for room allocation. Two details were
called out explicitly and are easy to lose in a refactor:

- students see the banner **"Double shared rooms will get first preference"**;
- official visits are **restricted to whitelisted institute email addresses** and
  should surface at the top of the manager's queue.

## Follow-up requirements from the Administration Section

A second list of five changes was handed over after the first build. Status as
of **10 Sep 2026**:

| # | Requirement | Status | Where |
| --- | --- | --- | --- |
| 1 | Parents may stay freely; siblings and grandparents only when a father or mother is also staying | **Done** | `parent_relationships` / `dependent_relationships` on `RoleFormConfig`, enforced by `parentDependencyError()` — see [20-architecture.md](20-architecture.md). Joined 23 Sep 2026 by `unique_relationships` / `duplicateRelationshipError()`: a student has one mother, so a singular relationship may appear only once |
| 2 | Room availability grid for all users, showing room details, booking periods and vacant/occupied status | **Done** | `/availability` + `lib/availability.ts` + `app/actions/availability.ts` |
| 3 | Day-wise guest house log / occupancy report, emailed automatically to the Guest House Manager | **Done** | `queueDailyDeskReports()` in `lib/mail/digest.ts`, driven by `/api/mail/cron`. One report per guest house per day to the manager *and* the caretaker: arrivals, departures, who is in house, stays past check-out still holding rooms, and what awaits allocation. Rendered as HTML tables, not a PDF, because `lib/report-pdf.ts` is client-side (jsPDF) and there is no browser in a cron job |
| 4 | Bookings only within a one-month advance window | **Done** | `latestCheckIn()` / `isAdvanceWindowExempt()` in `lib/workflow.ts`, applied by `bookingPayloadSchema` on client and server |
| 5 | Automatic email notification to stakeholders after room allocation | **Done** | `notifyRoomsAllocated()`, called from `allocateRooms()`. The requester gets their room numbers, the check-in time and what ID to carry; the manager and caretaker get a copy for the desk register |

> **The two were one piece of work, and were built as one** on 16 Sep 2026.
> Both needed the same missing thing — a mail transport plus somewhere to run
> scheduled jobs — so `lib/mail/` provides both: a `Mailer` seam with SMTP /
> file / dry-run implementations, an `email_outbox` queue (migration 10) that
> keeps a slow or broken mail host from ever failing a booking, and two cron
> routes. See the mail section in [20-architecture.md](20-architecture.md).

## Meeting notes — 15 Sep 2026

A third round came out of a meeting with the guest house office
(the office's own notes, kept verbatim as the appendix at the foot of this
file).
Part of it was picked up the same day; everything else in the notes is not
started.

| Requirement | Status | Where |
| --- | --- | --- |
| Room availability per week and per month, not only per day | **Done** | Day / Week / Month switch on `/availability` — `availabilityRange` + `bucketOccupancyByDay` in `lib/availability.ts`, `RangeOccupancyChart` in `components/occupancy-chart.tsx` |
| The availability grid's red legend "Booked / occupied" should read "Booked" | **Done** | `components/availability-grid.tsx` — legend, badge and counts all say booked |
| Formal wording for "sleeps 2, 3 with an extra bed" in the manager's Review & Allocate dialog | **Done** | Kept and rewritten, not removed — the extra-bed count is operational. `describeCapacity()` in `lib/occupancy.ts`; labelled summary in `components/room-grid.tsx`. Also fixed extra beds being under-counted for single rooms (`extraBedsFor`) |
| One "infant accompanying" toggle instead of per-guest infant rows | **Done** | `bookings.has_infant` (migration 7); "Infant accompanying" switch beside "+ Add guest" in `components/booking-form.tsx`. Legacy infant guest rows are kept and still read correctly |
| Meals chosen per day in a grid, not one selection for the whole stay | **Done** | Days × meals table in `components/meal-plan-grid.tsx`; `bookings.meals` is a per-day `MealPlan` (migration 8, which also converted old answers). A day offers only meals served during the stay (`stayMealDays`). Ticked by default, with the form holding the opt-outs (`mealSlotsFromDeclined`) |
| Meals only at Hamsanandi | **Done** | `guest_houses.serves_meals` (migration 8), on for Hamsanandi, toggled in the developer console — a flag, not a name check. Enforced in `createBooking` |
| Everything else in the notes | Picked up 16 Sep or still open — see the next section | |

## Meeting notes — second pass, 16 Sep 2026

The remainder of the same meeting notes. Status as of **16 Sep 2026**:

| Requirement | Status | Where |
| --- | --- | --- |
| Make the room availability view dynamic in "new booking" — see rooms booked earlier or later than the intended date | **Done** | `components/booking-availability.tsx` now has Day/Week/Month and date navigation, opening on the check-in date. Browsing is transient: `browsed` is tagged with the check-in it was chosen against, so a new check-in snaps the chart back. A banner states that browsing does not change the booking |
| In GHM login, room availability/booking is not being reflected in the grid | **Done** | `/manager` computes an `occupancyVersion` fingerprint of every room hold and passes it to `RoomGrid`, which folds it into its fetch key. The grid loaded occupancy once when its dialog opened, so it never learnt that another allocation had landed underneath it |
| In the GHM console, a card for today's upcoming checkouts | **Done** | `components/checkouts-today.tsx`, on both the manager and caretaker consoles. Sorted earliest first, overdue rows flagged, Mark as Vacated inline |
| Future bookings should not be marked as occupied | **Done** | Three defences: `occupancyNotStartedError()` already refused the write; the **developer force-status override** (the remaining way in) now runs the same check; and `displayStatus()` / `describeSegmentStatus()` refuse to *render* a not-yet-started stay as Occupied, so rows already forced early stop lying to reception |
| GH Caretaker role — a subset of the GHM console: current occupants, upcoming stays, mark occupied/vacated | **Done** | `gh_caretaker`, `/caretaker`, `components/caretaker-console.tsx`. Reuses the manager's own `stays-table.tsx` / `checkouts-today.tsx` so the two cannot drift; `canUpdateLifecycle()` gates the shared action server-side |
| Faculty and staff: official (default) or personal at the start of New Booking; clubs and offices official-only with no toggle | **Done** | `bookings.booking_type` (migration 9) + `bookingTypesFor()` in `lib/booking-types.ts`. A role with one option is never shown the question, but the value is still recorded |
| Remove alumni login; IAR cell books for them (office or on behalf of an alumnus), with alumni student ID and ID card as PDF/image | **Done** | Alumni persona and login removed; `iar_cell` (IAR Office) and a new `iar_student_cell` both book with an office/alumni choice. Alumni bookings carry `alumni_name`, `alumni_roll_number` and the ID card (JPG/PNG/WEBP/PDF, 5 MB) |
| IAR student cell's requests go to the IAR office for approval | **Done** | `initialStatusFor()`: `iar_student_cell` → `PENDING_IAR` → manager; `iar_cell` → manager directly, because routing it to its own queue would be self-approval. `canReview()` also refuses `reviewer.id === requester.id` |
| Warning messages for dangerous tasks like deleting a guest house | **Done** | `components/ui/confirm-dialog.tsx` replaced every `window.confirm`: it lists what will be lost and makes the operator type the guest house name, user email or booking reference |
| Invoices with payment account details; invoice at checkout for GHM and caretaker; official invoices routed to accounts | **Done** (Phase 5, Sep 2026) | The office's template reproduced as a PDF with the bank details; issued and printed at check-out from the manager and caretaker consoles; official invoices mailed to Accounts with the PDF; tariffs by date in Tariffs & Invoicing. See [13-billing-and-dining.md](13-billing-and-dining.md) |
| ±4 hour buffer on bookings | **Done** (Phase 3, 21 Sep 2026) | A turnaround buffer after each stay, 4 h by default, a Setting; padded in `room_holds.guard`, not `during` (migration 17) |
| HOD approval for a faculty member's booking; debitable heads (dept / project / personal fund) | **Done** (Phase 4, 22 Sep 2026) | `routeFor`, `units` + `hodApproversFor`, `/hod`; `lib/debit-heads.ts`, the Projects list (migrations 15, 18) |
| Dining/lunch booking at the guest house with debitable heads | **Done** (Phase 6, 22 Sep 2026; reworked 23 Sep) | Service type "Meals only" for faculty, staff and offices; dining debit heads; the kitchen's day at `/manager/meals` |
| Email in a single thread rather than standalone messages | **Done** (reworked 21 and 23 Sep 2026) | `lib/mail/thread.ts`. Staff mail about a booking joins one thread **per booking** per mailbox; the digest, escalation and day-wise log keep a **daily** thread; requesters get a standalone mail for each step. See [10-roles-and-workflows.md](10-roles-and-workflows.md) |
| Documentation for every booking workflow | **Done** (Phase 10, 23 Sep 2026) | [10-roles-and-workflows.md](10-roles-and-workflows.md), with every pipeline drawn out |

## Requester details from the academic database — 21 Sep 2026

The owner: student (and staff) data is to be fetched from the **institute's
academic database** and shown at the top of New Booking, with a fixed list of
fields per kind of account — students, faculty and non-faculty, offices,
student representatives, the alumni office, and wardens — plus a **"Copy to"**
line (the approver for students and student representatives, the HOD for
offices). Dummy values for now, with the provision to plug in the real
database and written instructions for doing so.

| Requirement | Status | Where |
| --- | --- | --- |
| Show each kind of account's listed fields at the top of New Booking | **Done** (dummy data) | `lib/academic/`, `components/academic-details.tsx`; field list and role mapping in [11-booking-forms.md](11-booking-forms.md) §1 |
| Guardian's name only when father's and mother's are empty | **Done** | `parentRows` in `lib/academic/fields.ts` |
| Copy to: the approver (students, student reps), the HOD (offices) | **Done** — shown on the form and **CC on every staff mail** (Phase 2: To = the actioner, Copy to = CC) | `lib/academic/copy-to.ts`, `lib/mail/addressing.ts`; approvers through `canReview()`. HOD *approval* is Phase 4 |
| Wardens' fields | **Done** | Wardens never open New Booking, so the card is on `/warden`, below the queue |
| Provision for the real database, and how-to | **Done** | `ACADEMIC_DB_URL` / `ACADEMIC_DB_TOKEN` → `HttpAcademicSource`; [11-booking-forms.md](11-booking-forms.md) §4 |

## Design handoff — 19 Sep 2026

The institute's designer supplied `design_handoff/` — an HTML prototype and
README for a seven-tab **public** guest house website (Home, Book a Room, Book
Meal, Guidelines, Gallery, Contact Us, and a link to iitpkd.ac.in), styled to
sit beside iitpkd.ac.in. The owner asked for it to be built **on what the
backend actually does**, using the design as a reference for the look, with
the guest house's **map location** included, and then supplied 14 photographs
(`Images/`) for the home page and Gallery.

Built the same day: the public site at `/`, sign-in moved to `/sign-in`, and
the portal restyled to match. What was built, what was left out and why, and
what is still waiting on the office: [14-public-site-and-ui.md](14-public-site-and-ui.md).

## Office corrections — 23 Sep 2026

Ten items from the guest house office, verbatim in substance. Most are the same
complaint in different places: **the portal asks questions whose answer is
already known.** Reasoning in
[02-decisions.md](02-decisions.md) ("23 Sep 2026").

| Asked for | Status | Where |
| --- | --- | --- |
| Mock authentication users are gone — put them back behind the "Sign in with Google" button, and call it "Mock Auth" | **Done** | `mockLoginEnabled()` in `lib/env.ts` gates the door on Google being unconfigured, not on `DEV_LOGIN`; button and page read **Mock Authentication**; `e2e/sign-in.spec.ts` |
| A meals-only booking should not ask for a guest house or a first/last day of meals — just the veg/non-veg grid, one day at a time, with "add another date" | **Done** | `components/meal-dates-picker.tsx`; dates derived into `check_in`/`check_out` |
| A meal can only be booked one meal ahead (lunch before breakfast ends); default to today, or tomorrow if it is already dinner time | **Done** | `isMealBookable` / `mealBookingDeadline` / `firstBookableMealDate` / `mealLeadTimeError` in `lib/meals.ts` |
| Remove "You will be given an invoice at checkout…" from a meal-only booking | **Done** | `PAY_AT_CHECKOUT_NOTE` suppressed for `meals_only` — nobody checks in |
| There are only double sharing rooms, so stop asking for a room type — including for the developer and the manager | **Done** | Booking form, developer console (creates doubles), allocation grid (`splitByType`), `BookingDetails`, both seeds; `supabase/repairs/2026-09-23-all-rooms-double-sharing.sql` for existing data |
| For employee, do not collect ID proof | **Done** | `buildDefaultFormConfig("employee")`: `id_document: "hidden"`, `id_number: "optional"` |
| Is a guardian handled for students with no parents, or parents abroad? | **Done** — it was *half* done | The academic card already showed `guardian_name` where both parents' are blank; the booking form did not. **Guardian** is now a relationship option and counts as a parent for the dependency rule |
| Remove "Parents visiting for convocation" from the Purpose of Visit placeholder | **Done** | A placeholder reads as a suggestion |
| Restrict infants by combination: 3+1 ok, 3+2 no, 2+2 ok, 2+3 no, 1+3 ok, 1+4 no | **Done** | Third setting `max_occupants_per_room` (4); `roomPartyError`, both Add buttons, migration 23 |
| An infant's relationship can be a text box | **Done** | The dropdown lists adults' relationships; membership is checked per guest, skipping infants |
| Father + mother + sibling under 3 in one room and 2 siblings + an infant in another shows an error | **Done, cause inferred** | The composition was always within the rules (`tests/booking-rules.test.ts`), but a *second* infant in one room was unreachable: the form's Add button stopped at one and the Supabase trigger refused it. The combination rule fixes both; `e2e/room-party.spec.ts` fills that room through the real form. The reporter could not recall the message, so this is the best-supported explanation rather than a confirmed one |
| Booking a Bageshri stay should not show "Meals Requested" at all, even as "None requested" | **Done** | `BookingDetails` and `StaysTable`, the rule the mail templates already applied |

## Office corrections — 23 Sep 2026, second list

Seven more, from working the portal after the round above. Same theme again in
places: **the portal asks questions whose answer is already known, and hides
the ones that matter.** Reasoning in [02-decisions.md](02-decisions.md)
("the office's third round"); the working summary, which is replaced each
round, is [99-recent-changes.md](99-recent-changes.md).

| Asked for | Status | Where |
| --- | --- | --- |
| The alumni Student Cell login has no guest house selected, then errors saying none was chosen — keep Bageshri autofilled, no dropdown | **Done** | One guest house is a statement plus a hidden field, not a disabled `<select>`, and it is resolved before `useForm` so it is in the server-rendered HTML; `components/booking-form.tsx`, `e2e/alumni-and-relationships.spec.ts` |
| A student can choose Mother twice; there is only one mother | **Done** | `unique_relationships` on `RoleFormConfig` + `duplicateRelationshipError()`, both sides, whole request; greyed on other guests, flagged on the repeat |
| There is no option to remove a room while filling guest details | **Already built** | Each room card above the first carries **Remove room** on its border, with a confirm dialog naming what goes with it |
| Overlapping bookings show as plain red in room availability; the overlapping part should differ | **Done** | `overlaps` from `bucketOccupancyByHour` / `bucketOccupancyByDay`, drawn `bg-overlap` (solid violet filling the overlapping stretch), legend on `/availability` and in the form's panel |
| The GHM should not be able to book for personal reasons — they have a personal account for that | **Done** | `bookingTypesFor("gh_manager")` is `["official", "alumni"]` |
| Mail for one booking id should thread together, not all of a day's mail in one thread | **Done** | `bookingThreadRoot(referenceId, address)`; scheduled mail (digest, escalation, desk log) keeps a daily thread because it has no booking; requester mail still standalone |
| Remove Institute Grant for faculty as a debitable head | **Done** | `FORBIDDEN_DEBIT_HEADS` — a floor under Settings, not a default: stripped on read, refused on save, greyed in the console |

## Office corrections — 24 Sep 2026, fourth list

Nine items, sent by the owner. Built on `main` (the `ui` branch holding the
vermilion redesign was left for a separate merge). Reasoning in
[02-decisions.md](02-decisions.md) ("24 Sep 2026"); the working summary is
[99-recent-changes.md](99-recent-changes.md).

| Asked for | Status | Where |
| --- | --- | --- |
| Generate the invoice after checking out too | **Done** | "Checked out — to bill" on the **caretaker's** console as well as the manager's (`awaitingSettlement`); an Invoice button beside Mark as Vacated in "Checking out today"; and on every checked-out stay in the Approval Log for the desk (`invoiceableFromArchive`) |
| A meal booking's invoice should not carry room-booking details | **Done** | `InvoiceDocument.kind` / `meal_dates`; `invoiceFacts()` for the PDF and the preview: meal dates and head count instead of check-in/out, rooms, infants, primary guest; no room table, no A/B |
| Remove the project details when the project fund is not the head | **Done** | Project rows only with `project_grant` (`invoiceFacts`, accounts mail) |
| With Project as the debitable head, a text box for the sub-head on New Booking | **Done** | `bookings.debit_subhead` (migration 24), optional, only with Project; printed as "Project Sub-head" |
| Faculty/staff: only name and gender mandatory | **Done** | `buildDefaultFormConfig("employee")`; age may now be optional anywhere (`ageField`, blank = adult) |
| Official bookings: only gender | **Done** | `buildDefaultFormConfig("official")` |
| Clubs/fests cannot book for themselves; only their faculty in-charge books for them | **Done** | `lib/club-booking.ts`; `/book?for=<club>`; the booking stays the club's, `created_by` the faculty member, Faculty Advisor stage skipped |
| "Copy to" on New Booking: any number of addresses that get every further mail | **Done** | `bookings.copy_to_emails` (up to 25), CC on every mail to the requester (`requesterCopyTo`) |
| Special Funds as a debitable head for everyone but students, official bookings only | **Done** | `special_budget` relabelled, default for every official category, forbidden for students and personal bookings, saved Settings upgraded once |

## Faculty Advisors — 24 Sep 2026, afternoon

The owner's follow-up to the club rule above. Reasoning in
[02-decisions.md](02-decisions.md) ("24 Sep 2026 (afternoon)"); the working
summary is [99-recent-changes.md](99-recent-changes.md).

| Asked for | Status | Where |
| --- | --- | --- |
| The hierarchy Faculty Advisor → student secretary (Tech Affairs, Cult Affairs) → clubs; the advisor books for each secretary and club | **Done** | Councils and clubs in Departments & Clubs; a council's account is its secretary's mailbox; `clubsBookableBy` |
| Copy to defaults to the secretary (`sec_arts@`, `sec_acad@`), with more addresses allowed | **Done** | `units.secretary_email` (migration 25), inherited from the council; `defaultCopyToFor` pre-fills it; "Add another email" as before |
| Petrichor's advisor is a faculty (employee) account | **Done** | Dr. Arun Prasad, `arun.prasad@`; `fa.petrichor` retired |
| Every professor can book as a Faculty Advisor; each council mapped to its advisor in the backend; the developer can change it | **Done** | `units.faculty_advisor_id`, Departments & Clubs → Faculty Advisors (developer and manager, audited); "Booking as" on `/book` for whoever is named |
| An advisor's booking needs no forwarding — straight to the GH Manager | **Done** | `routeFor` returns `[]` for it, HOD stage included |
| Copy to on every new booking | **Already built** (morning) | Every role, room and meals-only |

## Office corrections — 25 Sep 2026, fifth list

Relayed by the owner. Reasoning in [02-decisions.md](02-decisions.md)
("25 Sep 2026"); the working summary is
[99-recent-changes.md](99-recent-changes.md).

| Asked for | Status | Where |
| --- | --- | --- |
| The Assistant Warden (whoever forwards for students) sees the student's parents' / guardian's names while approving, to check the request | **Done** | `/warden`: the student's academic record in the Review dialog, each Father / Mother / Guardian on the request checked against it, and a "✓ Matches record" / "⚠ Check names" badge on the queue row — `lib/academic/family.ts`, `components/student-record-check.tsx` |
| A student choosing Father / Mother on a guest gets the name filled in from the database, not typed | **Done, then superseded 7 Oct 2026** | Then: choosing a one-of-each relationship filled the name from the academic record (`lib/known-guests.ts`, since deleted). Now: the record's name is **locked** into the box and the server writes it — `lib/academic/guest-names.ts` |
| The same for every user, wherever New Booking asks for something the database already holds | **Done** | "Fill in from saved details" on every guest card: the record's family, then the people on the requester's own earlier bookings (name, gender, relationship, citizenship — never an ID number or an age). The other record kinds describe the requester only, so for them it is the earlier bookings |
| Additional charges with comments at invoicing, for the caretaker and manager (extra beds, a broken vase…) | **Done** | Invoice dialog → Additional charges; each charged under rooms (18%), dining (5%) or other (no GST), with a comment printed under it; migration 26 keeps them on the draft |
| Meals the caretaker adds while invoicing are not reflected in the final price | **Fixed** | The figures only repriced after "Save counts", so the preview and the Issue dialog's grand total stayed old. They now reprice as the desk types (`priceInvoiceDraft`) |
| GST is 18% on rooms and 5% on food; the invoice template was edited, the generator not | **Done** | Settings defaults 18 / 5, the ₹7,500 slab removed (a saved row is upgraded once); the PDF and preview follow the revised template — Rate column, GST @ 18% on Subtotal (A), GST @ 5% on Subtotal (B), Grand Total (Including GST) |
| Special Funds as a debitable head for everyone except students | **Done** | Every category's default but students' (personal, alumni and the Student Cell added); a student's booking now reads the Students row (it used to fall under "personal") |
| "Add infant" should open an infant card, not a guest card | **Done** | "Infant N" card: age chosen below 5, no Aadhaar or ID upload; the schema requires the age on it |
| The manager (and caretaker, if they extend) can extend a stay to an **earlier check-in**, not only a later check-out | **Done** | Manage → Extend the stay → Earlier check-in, manager and caretaker (the same people who extend) |

## Public site redesign — 26 Sep 2026

Asked by the owner. Reasoning in [02-decisions.md](02-decisions.md)
("26 Sep 2026 — the public site redesigned"); the working summary is
[99-recent-changes.md](99-recent-changes.md).

| Asked for | Status | Where |
| --- | --- | --- |
| A clean, professional site that impresses, not AI-generated-looking, following the backend; the UI "too dull and dead" | **Done** | Every public page redesigned — [14-public-site-and-ui.md](14-public-site-and-ui.md) |
| Keep the mock authentication | **Kept** | "Mock Authentication" on the sign-in card and `/mock-login`, unchanged in behaviour |
| Follow the colour palette of the IITPKD websites | **Done** | Ink `#1A1A1A`, vermilion `#E94C26`, saffron `#F5A300`, from iitpkd.ac.in's CSS and the logo; the portal follows through the tokens |
| Map with two options, Hamsanandi and Bageshri (two Google Maps links) | **Done** | `/contact` map tabs; `GUEST_HOUSE_LOCATIONS` in `lib/site.ts`; each house's Map and Directions in the footer and on the home page |
| The MRBS booking portal in the footer with the contact details; the iitpkd website "and everything" | **Done** | Footer: an MRBS line and button, front office, Find us, Institute links (IIT Palakkad website, MRBS, guest house page, How to reach, Telephone directory); MRBS and iitpkd.ac.in in the portal footer too |
| A Guidelines page with dummy guidelines from what was discussed and what guest houses usually have | **Done** | `/guidelines`: nine numbered sections; 1–7 the portal's rules, 8–9 placeholder house rules marked "To be confirmed" |
| Look online for how to make it look less AI-generated | **Done** | Findings and how they were applied in [14-public-site-and-ui.md](14-public-site-and-ui.md) |
| The New Booking and Meal Booking buttons should stand out after login | **Done** | Large vermilion / ink tiles at the top of My Bookings |

### The same day, afternoon — second list

| Asked for | Status | Where |
| --- | --- | --- |
| The header with the logo and "Guest House" should look more aesthetic | **Done** | New lockup (emblem + "Guest House" + "IIT PALAKKAD" in type), transparent over the hero on the home page — `components/site/brand.tsx`, `site-header.tsx` |
| The site looks too plain, "mehh"; make it clean and aesthetic, not AI-generated | **Done** | Photo-led home page and photo banners on every inner page; split-screen sign-in |
| No figures like "23 rooms / 1 month / 14 nights / 3 meals a day" | **Done** | Removed |
| No "see them on the map" link on the landing page | **Done** | Removed (the map is on Contact) |
| No captions on photographs | **Done** | Home mosaic and Gallery, alt text kept |
| "How booking works" in the guidelines, and vaguer | **Done** | Five general steps at the top of `/guidelines` |
| Do not show the backend logic — who the users are, who approves whom | **Done** | No categories, routes or role names on any public page; a unit test guards it |
| No instruction text or meal timings on the landing page | **Done** | Meals, times and the notice rule are in Guidelines §4 |

### The same day, evening — third request

| Asked for | Status | Where |
| --- | --- | --- |
| "It looks so weird" — make it clean and professional; the image filling the page is too much; look online for ideas | **Done** | Researched peer (IIT Madras Taramani Guest House) and clean hotel/university sites; photos now contained — a split hero with one photo, guest-house cards, amenity cards, a thumbnail row, a boxed call to action; plain mastheads; the header a white bar |

## UI revamp — 30 Sep 2026

Asked by the owner as a written brief (presentation layer only). Reasoning in
[02-decisions.md](02-decisions.md) ("30 Sep 2026 — UI revamp").

| Asked for | Status | Where |
| --- | --- | --- |
| Tokens: the IITPKD palette, the serif's optical sizes, radius rules | **Done** | `app/globals.css` — fixed corner scale, `occupy` / `vacate`, `tag-*` utilities |
| Buttons and inputs 4–6px, cards and photos 8px; no pills, shadows, gradients, glass | **Done** | `components/ui/*`; no `rounded-full` / `shadow-*` / `backdrop-blur` left in the app |
| Public home: asymmetric split hero with one contained 4:3 photo; guest-house and amenity cards; MRBS prominent in the footer | **Done** | `app/(site)/page.tsx` (5 + 7 columns), `SectionHead`; the footer's MRBS strip kept |
| Lockup: emblem + "Guest House" in Source Serif 4 + tracked "IIT PALAKKAD"; white header sticky from `lg` | **Done** | `components/site/brand.tsx`, `site-header.tsx` |
| Photos in 4:3 / 16:9 frames on the hero, sign-in panel and gallery; no captions | **Done** | Hero 4:3, sign-in 4:3 (was 4:5), home mosaic |
| Contact map tabs with Google Maps embeds on each pin's coordinates | **Already so** | `components/site/guest-house-map.tsx`; unchanged |
| Portal: large tiles for New room booking (vermilion) and Meal booking (ink) | **Done** | `app/(portal)/dashboard/page.tsx` |
| GOV.UK-style tables, sharp borders, high-contrast status tags; Occupied / Vacated unmistakable | **Done** | `Table`, `StatusBadge`, `stays-table.tsx`, `checkouts-today.tsx`, `room-grid.tsx` |
| Don't break the backend, the IST rules, the e2e selectors or the public-copy test | **Held** | No `lib/` / `app/actions/` change; lint, types, 305 unit tests, 26 journeys clean |

## The supervisor's review — 30 Sep 2026

Notes from the owner's supervisor on the live site
(https://guest-house-iit.vercel.app/), relayed by the owner, who also said
what three of them meant. Reasoning in [02-decisions.md](02-decisions.md)
("30 Sep 2026 (afternoon)"); the working summary is
[99-recent-changes.md](99-recent-changes.md).

| Asked for | Status | Where |
| --- | --- | --- |
| Landing page: "First sentence ?" (the owner: promise less, keep it vague) | **Done** | "Bageshri and Hamsanandi provide accommodation on campus for guests of the institute." — no list of who stays — `app/(site)/page.tsx` |
| "Meeting room and exercise room (common) ?" (the owner: remove both) | **Done** | Six amenities, a three-column grid — `lib/site-content.ts` |
| "Take couple of photos — AM" | **Open — not code** | AM to photograph the guest houses; [03-roadmap.md](03-roadmap.md) |
| Booking page: remove "From the institute's academic database (Student)." | **Done** | No caption when the record is found; the fallbacks keep theirs — `components/academic-details.tsx` |
| Personal Funds note: "Invoice will be generated and can be settled at the time of checkout. Multiple payment options are available at the guest house." | **Done** | `PAY_AT_CHECKOUT_NOTE` (`lib/debit-heads.ts`) |
| Availability: don't show requesters the whole legend; overlap need not be shown | **Done** | Requesters see Booked / Free / Today; the desk keeps turnaround, overlap and maintenance — `getRoomAvailability().detailed`, `simple` charts, `AvailabilityLegend` |
| "Times are institute local time…" → "Times are IST…" | **Done** | Booking form's panel and `/availability` |
| "Fill in from saved details — let the student write their name as well" (the owner: a student can book for themselves and fill in their own details) | **Done, then withdrawn 7 Oct 2026** | Then: "Yourself — <name>" first in the list (`lib/known-guests.ts`, since deleted). Now: the whole Fill-in list is gone for every role; **Self** remains on the student relationship list, one per request, with the name typed |
| Invoice: Room Charges Subtotal (A), GST @ 18% on A (B), Dining Charges Subtotal (C), GST @ 5% on C (D), Grand total (A+B+C+D); the .docx already updated | **Done** | Invoice `version: 3` (`invoiceTable`, `lib/invoice.ts`), drawn by `lib/invoice-pdf.ts` and the preview; earlier invoices reprint as issued. The .docx's "on B (D)" is a typo for "on C (D)" |

## The office's seventh list — 1 October 2026

Relayed by the owner as one list, mostly about the **meal booking** and the
desk. Reasoning in [02-decisions.md](02-decisions.md) ("1 Oct 2026"); what
changed in [99-recent-changes.md](99-recent-changes.md).

| Asked for | Status | Where |
| --- | --- | --- |
| Meal booking: **personal preferences for meal order**, not one for the whole group | **Done** | `bookings.meal_diet_counts` (migration 27) holds `{veg, non_veg}` adding up to the head count; the form asks for both, the kitchen console, mail and exports read them through `mealDietCounts()`, which spreads a pre-1-Oct booking's single `meal_preference` over its head count |
| GHM / GHC console: keep a meal booking in its own card while it awaits approval | **Done** | `/manager` has **Incoming room requests** and **Incoming meal bookings**, the second with days, sittings, head count and the split instead of check-in / check-out / rooms. The caretaker has no approval queue at all |
| Room availability console: keep only the grid — no details at the bottom. "This is just for users not for GHM and GHC" | **Done** | The room-by-room list is drawn only when `detailed` (manager, caretaker, developer) — the same flag that decides the chart's legend |
| **Copy to mail is not working** — the mail is not copied to the addresses given | **Diagnosed and made visible; one env change is the owner's** | The addressing is correct and now tested on every requester mail (`tests/seventh-round.test.ts`). The cause is **`MAIL_REDIRECT_ALL_TO`**, set in the deployment: the redirect replaces To and **drops CC**, so nothing reaches a Copy-to address. `/admin/mail` now says so in red, and `.env.example` warns. **Unset it on Vercel** |
| Remove "choose the project" from the Project head — make them type it | **Done** | The dropdown is gone; the project number and title are typed into the details box beside the head, required there (`debitDetailsPrompt` / `debitDetailsRequired`), and still split into number and title for the invoice |
| Move "Fill in from saved details" somewhere less prominent — it is too big | **Done** | A compact "Fill in…" select on the guest card's own header line, label hidden |
| Remove auto-fill **even for parents** | **Done** | Choosing a relationship fills in nothing; `onRelationshipChosen` / `autoFillFor` are gone. The explicit list still fills a whole card |
| Date format **DD/MM/YYYY** everywhere | **Done** | `formatInstituteDate`, `formatInstituteDateTime`, `formatDateValue` (`lib/tz.ts`) — every rendered date goes through them |
| Late entry check-in is not possible — a guest who comes late cannot check in | **Done** | The desk can move a check-in **later** as well as earlier (`moveCheckInError`, `moveCheckInAction`, "Move check-in"), and a new booking's check-in may be **any time today** rather than strictly in the future, so the desk can enter a stay that has already begun |
| Special Funds: remove from a **personal** meal booking | **Done** | `DEFAULT_DEBIT_RULES.dining.personal` is Personal Funds alone; `FORBIDDEN_DINING_HEADS` is a floor under Settings; revision 4 withdraws it from a stored row once |
| A limit for meal booking — **30**, counting the people already booked | **Done** | `rules.meals.max_diners_per_meal` (Settings, 30, 0 = off); checked per day **and per meal** in `createBooking` against every live booking for that sitting |
| By default keep **lunch** checked instead of all | **Done** | `DEFAULT_MEALS_ON` — on a **meal booking**. A stay still starts with nothing ticked: defaulting meals on there would put dining charges on every stay at a kitchen guest house |
| Remove the pet disclaimer from the meal booking | **Done** | The notice card is rendered only for a stay |
| A confirmation message at the end of the meal booking — what was booked | **Done** | A live "Confirm your meal booking" card: kitchen, people, preferences, each day and sitting, who pays, remarks |
| A scroll option for the number of people instead of + / − | **Done** | A `1…30` dropdown (`meal_guest_count`) |
| Rename Purpose to **Remarks** on the meal booking, and make it optional | **Done** | Optional for `meals_only` only; a stay still has to say what it is for |

## The office's eighth list — 7 October 2026

Relayed by the owner as a **four-phase plan**, each phase gated on lint,
typecheck, the unit suite, a production build on the mock store and the
Playwright journeys before the next began. Reasoning in
[02-decisions.md](02-decisions.md) ("7 Oct 2026"); what changed in
[99-recent-changes.md](99-recent-changes.md). Two migrations, **28** and
**29**, both still to be applied to the hosted project.

### Phase 1 — text, the booking form, availability

| Asked for | Status | Where |
| --- | --- | --- |
| Replace **every em dash** with a hyphen | **Done** | 1,559 of them across 214 source files (`app/ components/ lib/ tests/ e2e/ scripts/`). Markdown and SQL comments left as prose |
| The project reader must take both separators | **Done** | `projectFromDetails` tries `" — "` then `" - "`, so a project stored before today still prints its title on the invoice. The em dash goes first: a hyphen also occurs inside project numbers |
| **Kerala → Keralam**, in the code and **once** in the saved invoice Setting | **Done** | `lib/site.ts`, the privacy page, the default invoice address, the console's GST note. `INVOICE_RULES_REVISION` 3 + `renameState()` rewrites a stored row's address once, whole word. Already-issued invoices and the Hindi artwork untouched, as asked |
| Remove **MRBS** from the footer, the Contact page and the portal footer | **Done** | `MRBS_URL` deleted with every use; both suites assert its absence |
| **Personal bookings ask no debitable head**; the server saves Personal Funds | **Done** | `asksForDebitHead(bookingType)` - the card is not rendered, and the schema's closing transform writes `personal_funds` whatever arrived. A **Payment** card keeps the pay-at-checkout note |
| Special Funds off personal **room** bookings | **Done** | `FORBIDDEN_DEBIT_HEADS.personal` (a floor under Settings, not just a default); `DEBIT_RULES_REVISION` 5 withdraws it from a stored row once |
| **Students and alumni: Bageshri only and no meals**, checked on the server | **Done** | `restrictedToOneGuestHouse` / `mealsAllowedFor` / `mealsPolicyError` (`lib/policy.ts`), applied by the form and by `createBooking`. It used to fall out of Bageshri having no kitchen, which a tick in the developer console could have undone |
| The GH Manager can still override | **Done** | `canOverrideGuestHousePolicy`, and the exception goes into the booking's first log entry |
| Typing the **veg** count fills non-veg with the rest, and the other way round | **Done** | `fillOtherDietCount`; a split that does not add up is no longer reachable from the form, and `dietCountsError` still enforces it for a crafted payload |
| Show the **rates** for the chosen guest house, from the same rates the invoice uses | **Done** | `tariffPreviews` resolves through `resolveTariff`, on the server, one set per guest house and booking type. An unpriced charge reads "Not published", never a zero |
| A **Change rate** button for the GHM, creating a new rate from today | **Done**, dated **tomorrow** since 16 Oct 2026 | Tariffs & Invoicing: a rate in force cannot be edited, so the button copies its scope into the Add-a-rate form, dated the earliest a new rate may start (`tariffStartError`) |
| Everyone but the manager, caretaker and developer sees only "**N rooms available**", on the availability page and in the form | **Done** | `SEES_ROOMS` in `app/actions/availability.ts`; everyone else is sent `rooms: []`, `segments: []` and counts. The charts' simplified mode is retired - there is nothing left to simplify |
| The server sends those users **the number only**, never room numbers | **Done** | The counts are the whole answer; `tests/eighth-round.test.ts` asserts no room number appears in them, and the journey asserts none reaches the page |

### Phase 2 — the institute's records, in the portal (migration 28)

| Asked for | Status | Where |
| --- | --- | --- |
| A **table for the records** you import | **Done** | **Migration 28** `academic_records` - one flat table for all six kinds, unique on `(kind, lower(email))`, service-role only (it holds parents' names and phone numbers) |
| A console section, **Academic records**, for the manager and developer, pasting CSV | **Done** | `/admin/academic`: paste → **Check the paste** (a plan, "412 added, 3 updated, 9 unchanged") → Import. All or nothing; a kind or everything can be cleared; audited |
| The details card, the warden's check and the guest form all read from this table | **Done** | `StoreAcademicSource` is what `getAcademicSource()` returns with no `ACADEMIC_DB_URL`: imported rows first, the published dummies behind them. `AcademicSource.find` now says where a record came from, so the "sample" caption is per record rather than per deployment |
| Remove the **"Fill in…"** option and **"Yourself"** for every role | **Done** | `lib/known-guests.ts` and its server half deleted. `Self` stays on the student relationship list - it is a relationship, typed by hand |
| **Father and Mother** offered when the record has them, name filled in and **locked** | **Done** | `lib/academic/guest-names.ts`. A parent the record does not name is **not offered at all** - there would be no name to lock it to |
| **Guardian** offered only when the record has neither parent | **Done** | Same rule; and where the record names neither parent *and* no guardian, Guardian is left open, because the record has nothing to say |
| Siblings and grandparents typed by hand; **no record → names stay editable** | **Done** | `guestNameRule(null, …)` locks and withholds nothing |
| **The server takes parent names from the record**, not from the form | **Done** | `createBooking` rebuilds the rule from the record and writes the record's name whatever arrived |
| Aadhaar and the ID upload optional **only** for guests whose name came from the record | **Done** | In the schema, in the form's own file check, and in the labels. A sibling is still asked |

### Phase 3 — invoices and payments (no migration)

| Asked for | Status | Where |
| --- | --- | --- |
| **No empty rows**, including in room charges | **Done** | `minRows` is 0 from version 4 |
| **Lines under the GSTIN removed** | **Done** | `printsTaxLines(doc)` is false from version 4, in the PDF and the preview. The breakdown is still in every snapshot, so it is one line to restore |
| The **CGST/SGST split** moves into the GST row's label | **Done** | "GST @ 18% on A (B) - CGST 9% + SGST 9%" |
| New invoices are **version 4**; old ones reprint as they were | **Done** | Labels are computed at print time, so a `version: 3` snapshot is unchanged |
| **Cash removed** - UPI and account transfer only; old cash invoices still display | **Done** | `PAYMENT_MODES` is the two; `cash` stays in the union and labels; `paymentModeError` refuses it on a new payment. Both modes now require a reference |
| **Personal stay**: issue, pay, then vacate, in one dialog | **Done** | The row shows **Check out & settle**, which opens the invoice; the dialog gained a Mark as Vacated step |
| The server won't vacate a personal stay that isn't paid | **Done** | `vacateBlocker` + `updateBookingLifecycle(…, "VACATED", reason?)` |
| The manager can override with a reason if the invoice can't be issued | **Done** | `canOverrideVacatePayment` - the manager's, not reception's - behind a typed confirmation; the reason goes into the log |
| **Official stay**: issued at check-out, marked paid later by manager or caretaker | **Done** | Unchanged behaviour, now with a list that keeps it visible |
| A new **Awaiting payment** list at the foot of both consoles, **no 30-day limit** | **Done** | `awaitingPayment` over every issued-and-unpaid invoice, newest first; its own table, since a meal booking has no check-in, check-out or rooms. `InvoiceFilter.statuses` and `BookingFilter.ids` make it possible without a window |
| **Meal bookings**: personal ones paid at the guest house through the caretaker; official ones go to Awaiting payment | **Done** | Reception has the list too, and a dining booking appears in it from the moment its invoice is issued |
| A meal booking keeps **one invoice** | **Done** | Unchanged: one live invoice per booking |

### Phase 4 — lapsed requests become Missed (migration 29)

| Asked for | Status | Where |
| --- | --- | --- |
| A **Missed** status, in a migration of its own | **Done** | **Migration 29** is the enum value and nothing else: Postgres refuses to use a new enum value in the transaction that adds it |
| The nightly job marks pending requests whose check-in has passed, **logs it and mails** the requester | **Done** | `lib/missed-server.ts` `runMissedSweep`, wired into `/api/mail/cron` before the digest; `booking.missed.requester` |
| For a meal booking the cutoff is its **last meal day** | **Done** | `lapseDeadline` already measured a dining booking from `check_out`; the sweep reads it |
| **Running it twice changes nothing** | **Done** | A marked request is no longer active, and the mail is keyed on `updated_at`. Asserted in both suites |
| The manager can **reinstate** a Missed booking | **Done** | `reinstateMissedBooking` returns it to the stage it was waiting at (`statusBeforeMissed`), with a reason, audited. A reinstated request is never marked again - the sweep reads the reinstatement off the log |
| The queue shows Missed | **Done** | A **Missed requests** section on `/manager` (21 days), and a **Missed** tile in the Approval Log - its own tile, not filed under Cancelled |

## The office's ninth list — 8 October 2026

Relayed by the owner, who noted that **most of it is about the production
deployment** rather than the demo - the real accounts, the real heads, the real
mail. The lasting answer to that is a new file,
[04-production.md](04-production.md), which records
everything a production build needs in one place. Reasoning in
[02-decisions.md](02-decisions.md) ("8 Oct 2026"); what changed in
[99-recent-changes.md](99-recent-changes.md). One migration, **30**.

| Asked for | Status | Where |
| --- | --- | --- |
| The **nine debitable heads**, named: Institute Grant, Professional Development Fund, Project Grant, Department Budget, Special Budget, Personal Funds, Alumni Fund, Student Fund, Hostel Funds | **Done** | `STANDARD_DEBIT_HEADS`. All nine are in use now; three had been on the enum since migration 15 and offered to nobody |
| **Special Budget (Please specify the details)** - a text box, with an approval upload | **Done** | `debitDetailsRequired` includes it, so the box is **mandatory**; the upload is offered and stays optional (a requester waiting on a scan is not stopped from booking). One line to make it mandatory - [04-production.md](04-production.md) §2 |
| The **mapping of requester to head**: student / non-faculty → Personal; faculty → all but Institute Grant, Alumni, Student Fund and Hostel; offices → Institute Grant, Department, Special Budget, Student Fund, Hostel Funds, Alumni Fund; fests → Student Fund and Special Budget; Alumni IAR → Alumni Fund and Special Budget | **Done** | `DEFAULT_DEBIT_RULES` **revision 6**, which *replaces* a saved Settings row's lists rather than editing them - four categories changed which heads they have. "All funds except…" is also a **floor** (`FORBIDDEN_DEBIT_HEADS.faculty`), not only a default |
| A **declaration** whenever any fund but Personal is chosen: "I have the necessary approval for the usage of funds from the competent authority and verified that sufficient balance is there in the debitable head." | **Done** | `FUND_DECLARATION`, one constant. Inside the Debitable head card, so it appears and disappears with the head; checked on both sides; stored as `bookings.fund_declaration_at` (**migration 30**) |
| **All emails for one booking id in one thread** - "I think it's already like that, please verify" | **Verified and completed** | It was true of the **staff's** mail since 23 Sep and **not** of the requester's, which stood alone by an earlier decision. Eleven events moved into the booking thread, the invoice mail to Accounts among them. The cost is the shared subject, which is what a thread needs |
| **Less text on the website** - "it should look simple, that is the content; don't put too much explanations, instructions and mansplainings" | **Done** | The booking form's card descriptions and help paragraphs, the `/book` leads, the desk's lists and the Guidelines items. Every rule and figure kept; the clause that explains the clause dropped. The infant note had stated the room capacity that the room card below it states again |
| For the **GH Manager: add the users' data from Excel, edit the columns, and delete data** | **Done** - it was practical | Users & Roles → **Import from spreadsheet**: paste, **Check the paste**, Import, all or nothing. A **header line** names the columns in any order and only `email` is required, which is what "edit the columns" needed; a column the paste does not carry is left alone. Rows can be **ticked and deleted together**. `lib/users-import.ts` |
| A **.md file recording everything the production build needs** | **Done** | [04-production.md](04-production.md) - the users, the heads, the data the office must supply, the secrets, the migrations, what production turns off, and what was asked for and parked |

**Answered on 9 October 2026:**

| Question | Answer |
| --- | --- |
| Should the **Special Budget approval upload** be mandatory? | **No - leave it optional for now** (the office). The fund's name beside it stays mandatory |
| Why did the portal say **migrations 24-30** were missing from the hosted project, when they had been run in the SQL editor? | It did not - **these notes did**. The check recipe in [22-running-and-testing.md](22-running-and-testing.md) listed markers only up to migration 25, so nothing past it could be verified, and each round copied the previous round's "outstanding" sentence forward. A read-only probe found **1-30 all applied**. Fixed by replacing the prose with **`npm run check:migrations`**, which asks the project itself |

## The owner's list — 9 October 2026 (afternoon)

Not the office's: the owner's own reading of the portal, in one message. The
headline is **"the application is too verbose in many places… the text which
are supposed to be in the guidelines or should pop up when we make the error is
unnecessarily shown in the main page. This is the case for all pages."**
Reasoning in [02-decisions.md](02-decisions.md) ("9 Oct 2026 (afternoon)"); what
changed in [99-recent-changes.md](99-recent-changes.md). **No migration.**

| Asked for | Status | Where |
| --- | --- | --- |
| Less text everywhere - named: the infant note, "there is only one of each", "Maximum 4 people per room…", **"Double shared rooms will get first preference"**, and the tariff table's "The rates in force today…" | **Done** | All five off the booking form, with the capacity notice removed from **both** places it appeared. `INFANT_HELP_TEXT`, `uniqueRelationshipHint` and `parentDependencyHint` **deleted**; the banner is also stripped from a **saved** Form Builder row (`RETIRED_BANNERS` in `sanitizeFormConfig`). Six card descriptions and the pets notice's second paragraph went with them |
| "This is the case for all pages please fix all of that" | **Done** | Eight page leads across the portal (a lead now carries the **scope** or nothing), the desk's section descriptions (gone where the heading says it), the availability console's descriptions and trailing paragraph |
| The **room availability section in New Booking**: "showing the 10 of 10 rooms available for each day of the week… minimal and simple but not too juvenile… clean and easy to the eye but also aesthetic, this is too kiddish". And remove "Times are IST. Rooms are held by…" | **Done** | `components/availability-counts.tsx` redrawn: a labelled strip of ruled columns with the count at display size and a 3px meter, **Full** in vermilion on a full day, a headline figure for a one-day window, the 24-row hour table replaced by small chips. Every cell keeps the full sentence as its `aria-label`. The panel's toolbar is one row with `sr-only` labels |
| The privacy line on **My Bookings** is "too noticeable"; and the "Facing trouble booking?" line is not needed - "we can also put it in the black footer box right??" | **Done** | The band became a hairline row of three quiet links. The help line is gone from My Bookings **and** the booking form; the office's phone and email are in the **portal footer** on every signed-in page. `MANAGER_HELP_LINE` deleted |
| **Booking History**: "the filtering looks too cluttered and ugly… all the tick boxes"; and "we need to be able to export as pdf also" | **Done** | One row of selects (the fourteen date chips became one `<select>` with Rolling / Calendar groups); the thirteen stage and three meal tick boxes moved behind a **"Stages and meals"** disclosure that names what it is holding when closed. `canExportPdf` is **true for every role** - and a latent bug in `exportHistoryPdf`'s `defaultActor` was fixed on the way |
| **"What happens next"** off the room booking form for faculty and others | **Done** | Removed for every role: the requester hears by email at each step, and the steps are on the Guidelines page. The side column is the Requester details card alone |
| Where there is no default Copy to, do not mention it - "Copy to: Nobody - this request goes straight to the Guest House Manager…" | **Done** | `academicDetailsFor` returns `copyTo: null` when the chain is empty, so the row is absent. A lookup that *failed* still says so |
| **Meal booking**: the number of people as "a text box with up and down sliders", limit 30; and "At most 30 at a sitting" is unnecessary | **Done** | `QuantityInput`, `max` = `rules.meals.max_diners_per_meal`. **Reverses** 1 Oct's dropdown. The cap is still enforced by the schema and by `createBooking`'s check of the sitting |
| **Vegetarian and Non-Vegetarian** as the same kind of box | **Done** | Both are `QuantityInput`; answering one still fills the other with the rest |
| In a **meals-only** booking, the **room rate and extra bed rate** are not needed | **Done** | `previewItemsFor(servesMeals, service)` quotes the three meals and nothing else for `meals_only`; `/book` passes the service type |

## The office's tenth list — 9 October 2026 (evening): the offices' own debitable heads

A spreadsheet rather than a numbered list: **one row per institute office
mailbox, a column per debitable head, "Y" where that office may charge it**.
Kept verbatim, and tabulated, in
[04-production.md](04-production.md) §2.

Reasoning in [02-decisions.md](02-decisions.md) ("9 Oct 2026 (evening)"); what
changed in [99-recent-changes.md](99-recent-changes.md). **No migration.**

| Asked for | Status | Where |
| --- | --- | --- |
| "The csv file has the mapping of the offices with the debitable heads, **Y** means the offices can use that debitable head… **Only show the debitable heads marked as Y do not show those which are not**" | **Done** | `OFFICE_DEBIT_HEADS` (`lib/office-debit-heads.ts`) is the spreadsheet transcribed, keyed by the **mailbox before the `@`**. `debitHeadsByType` intersects it with the Settings list, so the booking form and `createBooking` narrow from one computation. It does **not** follow `office_class`: six different lists fall across both classes of office |
| "Currently for offices we have directors office as the mock user. **So use this for that**" | **Done** | The demo `official` persona is the seed's "Director's Office" on `admin@`, aliased to the CSV's `director_iitpkd`. Its form offers **Institute Grant and Special Budget** and nothing else - verified by fetching `/book` as that persona. The demo department office (`cse.office@` → `office_cs`) offers **Department Budget and Special Budget**, which shows the mapping is per office |
| "Project Funds and Personal Funds wont be visible for any ig, if its not there in the csv" | **Confirmed, and already so** | The spreadsheet has no column for either. Neither was in the offices' category lists before this round, so nothing changed; a test now pins it (`project_grant` and `personal_funds` are on no row) |
| "Currently i guess we cant implement it because we are using mock authentication. But please keep it in .memories folder for production plan" | **Both done** | The mapping *is* implemented, because its key is the mailbox and an alias covers the demo address. What production still owes - the real mailboxes, dropping the four demo aliases, confirming `ro` is the Registrar's Office, and an editable home for the table - is [04-production.md](04-production.md) §2 and [03-roadmap.md](03-roadmap.md) |

**One thing to confirm with the office:** `ro` is read as the Registrar's
Office, and the whitelisted `registrar@iitpkd.ac.in` is aliased to it. That is
an inference from the mailbox name.


## The office's eleventh list — 11 October 2026

Three items, relayed by the owner. Reasoning in
[02-decisions.md](02-decisions.md) ("11 Oct 2026"); what changed in
[99-recent-changes.md](99-recent-changes.md). **No migration.**

| Asked for | Status | Where |
| --- | --- | --- |
| "For director, its showing **Requires HOD Approval** but since his office doesnt have a HOD it shouldn't show that right [It is showing 'Nobody is set as HOD for your office yet - it would go straight to the manager.' though but i would prefer that **it shouldn't show that button itself**]" | **Done** | `asksOfficeApproval(role, service, hasHodApprover)` (`lib/workflow.ts`) is the one rule: the whole **Approval** card is withheld where the office's HOD unit has no head, the schema demands no choice (`BookingSchemaContext.hasHodApprover`), and `createBooking` records **Direct** whatever the payload carried. The Director's Office has no head; the CSE Department Office still chooses, and the option names Prof. R. Venkatesh |
| "'Pets are not allowed in the guest house premises.' is only required in **the guidelines** no need to show it here" | **Done** | The amber card is off every booking form. `PETS_POLICY_NOTICE` stays as the **"Pets" line in every booking mail** and the Guidelines item under "During your stay"; the constant is unchanged, so nothing about the rule itself moved |
| "Mention **'These field are mandatory for those shown with *'** Whenever we are using it [*]" | **Done** | `components/required-fields-note.tsx`: `MANDATORY_FIELDS_NOTE` = "Fields marked with * are mandatory.", drawn by `RequiredFieldsNote` above the first starred label on the **booking form**, in **Users & Roles**' add/edit dialog and in the **rejection** dialog - the three forms that star a field. The reject dialog's own "A reason is mandatory." came off its description, which now said it twice |

## The owner's design pass — 11 October 2026 (second)

The owner, on the interface as a whole rather than on any rule. Reasoning in
[02-decisions.md](02-decisions.md) ("11 Oct 2026, the design pass"); what
changed in [99-recent-changes.md](99-recent-changes.md); the design record is
[14-public-site-and-ui.md](14-public-site-and-ui.md). **No migration, no
Setting, no rule.**

> "The current site looks too meh, bland as well as looks too ai generated
> [give the claude generated look]. The current UI looks generic and
> recognizably AI-generated. I want a distinctive, aesthetic, professional
> interface that feels purpose-designed for an IIT campus guest house."

| Asked for | Status | Where |
| --- | --- | --- |
| A coherent identity from **IIT Palakkad's own branding**, using iitpkd.ac.in for the palette | **Done** (already true, and confirmed) | Its theme CSS was pulled and counted again: `#e94c26` 22 times, then `#fff`, `#333`, `#ededed`, `#1a1a1a`, Source Serif Pro headings. The portal matched it already, so nothing was recoloured. What **was** taken from it is new: `rule-title` (its `h1.node-title` vermilion hairline) and `figure-serif` (its `.counters` treatment) |
| **Distinctive typography, intentional spacing, strong hierarchy, restrained colour** | **Done** | `--text-display / title / section / card / meta` in `@theme inline` - five named steps, replacing one-off `clamp()` values written where they were used |
| **No generic AI dashboard patterns, excessive cards, gradients, decorative icons, unnecessary badges, repetitive layouts** | **Done** | The desk's seven KPI tiles became a ruled index; the Approval Log's five-plus-orphan tile grid became one band of six; `Card` lost its band-tinted header strip; the dashed empty state became one line in **22 places**; `BookingDetails` went from six badges to one plus a text line; the availability page's twenty identical room cards became a table |
| A **welcoming, intuitive** booking journey | **Done** | The My Bookings door is sized to its content rather than a 180px slab; the booking form is six numbered sections, not seven, and its Requester details panel is sticky |
| **Efficient, information-dense** approval, reception and allocation screens | **Done** | The approver queues lost the column repeating the one status they filter on and gained a combined **Stay** cell, so Review, Forward and Reject all fit a 1440px page for the first time; the allocation dialog opens on the grid; Users & Roles' table fits its container |
| **Minimal but informative text**, no em dashes | **Done** | Three page leads that restated their own titles deleted. No em dash was added; the only ones in the source remain the two in `tests/eighth-round.test.ts`, which assert on the legacy `debit_details` format |
| Consistent **without forcing every page into one layout** | **Done** | One vocabulary - the scale, the vermilion title rule, serif figures, ruled section openers - used differently per register: the public site keeps its editorial openers and photographs, the desk reads as a ledger, the form as a numbered document |
| **Preserve** the stack, backend, schema, server actions, authorisation, booking rules, workflows, responsive behaviour and accessibility | **Done** | No migration, no Setting, no server action, no rule. Every public and portal page still measures `scrollWidth` 320 at 320px with exactly one `<h1>`; 462 unit tests and 38 e2e journeys pass |

## The approval workflow becomes the manager's — 12 October 2026

The owner, on the product rather than on a correction. Reasoning in
[02-decisions.md](02-decisions.md) ("12 Oct 2026"); what changed in
[99-recent-changes.md](99-recent-changes.md); the routes as configured are
[10-roles-and-workflows.md](10-roles-and-workflows.md) Part 2. **No
migration** - the routes are a jsonb row in `app_settings`.

> "We have users like student, faculty, offices and faculty advisors, wardens
> and all right, I want to make a feature such that the guest house manager
> can change, insert and delete connections, basically who forwards whose
> request, who approves whose and all. Like the entire approval workflow
> should be in the control of the guest house manager such that they can
> change and update it, like make the feature robust."

| Asked for | Status | Where |
| --- | --- | --- |
| **Change** a connection - who forwards whose request | **Done** | Console -> **Approval Workflow** (`/admin/workflow`, manager and developer). Each route's stages can be reordered, renamed and re-pointed; each stage names who decides it from six kinds of approver (`ApproverRule`) |
| **Insert** a connection | **Done** | "Add a route" (inserted at the top, where it can actually fire) and "Add a stage" within one. Four stages before the desk, each waiting status at most once |
| **Delete** a connection | **Done** | Delete a route, or remove a stage from one. "In use" turns a route off without losing it |
| The **whole** workflow in the manager's control | **Done**, with one deliberate exception | Every intermediate stage and its approver is theirs. `PENDING_GH_MANAGER` is not configurable: approval at the desk *is* room allocation, so a route that ended elsewhere would be an approved booking holding no room |
| **Robust** | **Done** | The defaults are the old `switch` case for case (compared over **576** combinations in `tests/approval-routes.test.ts`); a stage nobody can decide is **skipped** and the log names it; a request waiting at a stage the new routes drop stays actionable by whoever that stage used to mean; and a save is **refused**, naming the requests, when it would leave one with nobody to decide it. Every change is audited in the words the dialog showed |
| Confidence before saving | **Done** (not asked for) | A **Try it** panel runs the routes being edited for one real account and names the people who would decide each stage. A list of conditions is easy to get subtly wrong; a named chain is not |

## The workflow screen becomes a flow — 12 October 2026 (second)

The owner, on the console built that morning: **"Its all wrong and not at all
what i wanted."** The brief was repeated unchanged, and the clause it turned on
was the one about the interface. Reasoning in
[02-decisions.md](02-decisions.md) ("12 Oct 2026 (second)"); what changed in
[99-recent-changes.md](99-recent-changes.md). **No migration, and no change to
the engine** - `rules.approval`, `routeFor`, `canReview`, the queues, mail and
allocation are all exactly as the morning left them.

> The interface should be simple, intuitive, and visual, allowing the manager
> to understand exactly how requests will flow without needing technical
> knowledge.

| Asked for | Status | Where |
| --- | --- | --- |
| **Visual** - see how a request will flow | **Done** | One chain per kind of request, drawn left to right as boxes and arrows, ending at an ink box for the desk. Eleven kinds, which are the ones the office already names |
| **Simple** - no technical knowledge | **Done** | The screen never mentions routes, their order, match conditions, approver kinds or waiting statuses. One question per step, in plain language: "Their hostel's Assistant Warden", "Dr. Arun Prasad - arun.prasad@iitpkd.ac.in" |
| **Add, remove, change approvers** | **Done** | `+` between any two boxes; Remove on the step; one select changes who decides it |
| **Reorder stages** | **Done** | Earlier / Later on the open step |
| **Which approvers per requester category** | **Done**, and newly possible | Each kind is a card. Where two kinds share a route - faculty and non-teaching staff do - editing one **forks** a route for it alone, which is what lets faculty differ from staff at all |
| **Direct, or multi-stage** | **Done** | A chain with no steps is the requester and the desk, nothing between |
| Still controls the real process | **Done** | Same `rules.approval` row, same server action, same impact check, same audit wording. `categoryChains` reads the chains back through `matchingRule`, so a card shows what the portal will do. Proved end to end by `e2e/approval-workflow.spec.ts` |
| Nothing else breaks | **Done** | 519 unit checks (29 files), 40 e2e journeys, lint, types and a production build all clean. The 576-combination parity test is untouched and still passes |
| The condition a chain cannot express | **Kept** | The ordered route list is shut under **Advanced**, unchanged. An active route no card governs is named above it |

## The schema review before the user import - 13 October 2026

Not a correction list. The owner is preparing to import **user data the
college has provided as an Excel file**, and asked, before loading it:

> whether our current database schema is appropriate and what changes, if any,
> are necessary to make the application production-ready [...] whether this
> design is appropriate or whether we should use separate tables for students,
> faculty, staff, and other categories

with the analysis to be grounded in the repository rather than assumed, and
the import to be repeatable for the updated files the college will send later.

| # | Item | Status |
| --- | --- | --- |
| 1 | Is one table for all categories right, or should they be split? | **Answered: keep one.** 19 FKs across 11 tables point at `profiles.id`; a role is an authorisation level that changes, not a category of person; half the roles are posts, not categories; and the per-category split already exists as `academic_records.kind` (migration 28 decided this once). Reasoning in [02-decisions.md](02-decisions.md) |
| 2 | What schema changes does the import need? | **None.** The schema holds the college's data as it stands. The prerequisites are hostels and units existing first, because both are `on delete restrict` |
| 3 | Which columns to keep from the sheet, and how they map | [04-production.md](04-production.md) §1a.3 - two destinations, `profiles` (identity and authorisation) and `academic_records` (per-category reference data), with the keep-list for each and an explicit drop-list |
| 4 | Duplicate handling and repeatable imports | **Already built and verified, not rebuilt.** Keyed on `lower(email)` and `(kind, lower(email))`; a second paste updates in place so `profiles.id` never changes and all 19 FKs survive; an absent column is left alone; LDAP uniqueness is checked against the post-import state. 15 assertions in `tests/ninth-round.test.ts` |
| 5 | Validation, rollback, verification | [04-production.md](04-production.md) §1a.5-1a.7. The gap found: **no undo for an import's updates** - new rows can be deleted, updated rows have lost their previous values |
| 6 | Production-readiness | **Two new gates.** The import is not atomic (validated all-or-nothing, applied row by row, ~4000 round trips at the 2000-row cap, no `maxDuration`) - gate 11. And the security finding below - gate 10 |
| 7 | *Not asked, found while looking* | **`password123` is not harmless.** This folder said the Supabase Auth password was "not a portal login" and therefore safe, and that RLS has "no `authenticated` write policy - which is what makes the public anon key safe to ship". Both wrong: GoTrue and PostgREST are a second door the portal does not guard, there are **21** `authenticated` write policies including `developer manages profiles / bookings / rooms / …`, and `select` on the **whole `documents` bucket** has no per-user scoping. The seeded `developer@iitpkd.ac.in` carries that password and it is published in this repository |

**Nothing in the code was changed.** The modelling question needed an answer,
not a migration; the security fix touches `createProfile`, the seed and
possibly the `profiles.id -> auth.users` foreign key, and the owner commits.
Both are written up as gates with runbooks.

**One thing could not be verified from here**, and is the first step of gate
10: whether the hosted project has the email/password provider enabled. It is
an Auth dashboard setting, not in the repository, and not readable with the
service-role key. Live production reads were also unavailable in the session
(blocked by the sandbox), so the schema findings come from the migrations and
the applied-migration probe (`npm run check:migrations`: **1-30 applied**),
not from reading live rows. **The Excel file itself was not provided**, so
§1a.3 lists what the portal can use rather than what the sheet contains.

---

## Implementing the fix, and the normalization review - 13 October 2026 (second)

The owner's brief, after the review that morning: answer the normalization
question properly, **implement** the security findings with regression tests,
and prepare the import - without unnecessary architectural change.

> Prioritize correctness, data integrity, security and long-term
> maintainability over unnecessary architectural changes.

| # | Item | Status |
| --- | --- | --- |
| 1 | Normalization review to 3NF where appropriate | **Done.** Eight findings, in [21-database.md](21-database.md) *"Normalization - the review of 13 Oct 2026"*. Three fixed in migration 31 (no indexes, no case-insensitive index behind the import's match key, no check constraints); one recorded and not fixed (`total_rooms` drift); four confirmed correct as they are (`academic_records`' shape, its free-text `hostel`, `department_or_club`'s duplication - kept because five modules read it, and `profiles` staying one table) |
| 2 | Duplicate data, anomalies, missing FKs, reference-data consistency | **Done**, same place. Four denormalizations examined and **kept because they are right**: `bookings.user_role` and `booking_logs.action_by_name` preserve history deliberately, issued invoices are snapshots, and `bookings.search_text` is a `generated always as ... stored` column, so not a denormalization at all |
| 3 | Security: seeded accounts, `createProfile`, RLS on profiles and documents | **Implemented.** Migration 31; `createProfile` is one insert with no Auth user; `seed.sql` creates none; the private `documents` bucket loses its blanket policies and is forced `public = false` |
| 4 | Regression tests for the security boundaries | **Done.** `tests/rls-surface.test.ts` (7) asserts the invariant against the SQL and is mutation-verified; `tests/user-import-idempotency.test.ts` (9) asserts that a re-import keeps profile ids, which is what the 19 foreign keys need |
| 5 | Import prepared for repeatable use | **Verified rather than rebuilt** - it was already keyed on `lower(email)` and leaves absent columns alone. What changed: it is now half the round trips, and the idempotency is a test instead of a claim |
| 6 | Safe migration and rollback for every change | **Done.** Migration 31 drops a constraint and policies and adds indexes - no table rewrite, no downtime. `supabase/repairs/2026-10-13-rollback-migration-31.sql` recreates all 38 policies, generated from the migrations rather than retyped and round-trip tested (38 -> 0 -> 38 -> 0). The **foreign key** is the one part whose rollback has a time limit, and that is written down |
| 7 | Excel column mapping | **Cannot be done yet - the file still has not been provided.** [04-production.md](04-production.md) §1a.3 lists the columns the portal can consume and an explicit drop-list; mapping the college's actual headers needs one pass over the real sheet |
| 8 | Do not import real data or make destructive production changes without approval | **Honoured.** Migration 31 is in the working tree and **not applied**; the Auth users are **not deleted**; nothing was run against the hosted project except the read-only `npm run check:migrations` |

**Verified, not assumed, before dropping 38 policies:** nothing legitimate
connects as `authenticated`. The server uses the service-role key (which
bypasses RLS), sign-in is LDAP plus `sessions` (migration 21), and
`components/live-updates.tsx` - the only client-side Supabase user - connects
with `persistSession: false`, i.e. as `anon`, for which no policy has ever
existed. That last one was the single thing that could have made this a
regression, and it was checked first.

**Still not verifiable from here:** whether the hosted project has the
email/password provider enabled (a dashboard setting), and live production
rows (the sandbox blocks production reads). Migration 31 was instead tested
end to end in a throwaway `postgres:16-alpine`, which is the project's
standing rule for migrations anyway.

---

## The import gets an undo, and the indexes a delete needs - 14 October 2026

The owner's brief: make the project secure, normalized and ready for the real
user import - **and**, at the top of the list for the importer:

> Most importantly, address recovery from failed or partially completed
> imports. We need a reliable way to restore previous values for updated
> records, not just delete newly inserted records.

| # | Item | Status |
| --- | --- | --- |
| 1 | Security: the exposed credentials, auth configuration, RLS, remaining access paths | **Answered the open question.** GoTrue's public `/auth/v1/settings` (anon key, read-only) reports email/password **enabled** with `disable_signup: false` - so the exposure needs no published password at all: an attacker signs up with an address they control. The `anon` role was checked the same way and returns **zero rows**, which independently confirms that dropping the `authenticated` policies cannot break Realtime. Nothing was changed on the hosted project; the provider toggle is now **step 1** of [04-production.md](04-production.md) §1a.1 |
| 2 | Migration 31 and its rollback reviewed against schema and code | **Done.** Re-applied 1-31 on a fresh throwaway Postgres, then the rollback round trip **0 -> 38 -> 0** with the profiles untouched, the auth foreign key still gone, 4 indexes and 2 checks present. The "38" is independently confirmed. Dependencies, the time limit on the foreign key's rollback and the deployment order were already right and are unchanged |
| 3 | Normalization: genuine structural problems only | **Two acted on, from the eight-finding review of 13 Oct.** Finding 2 (`total_rooms` drift) is fixed by migration 33's trigger. A **ninth finding** was added and fixed: 22 foreign keys had no index on the referencing column, 15 of them pointing at `profiles`. `profiles` and `academic_records` are unchanged, as asked; no table split, no column dropped, no foreign key altered |
| 4 | **Import recovery - restore previous values, not just delete new rows** | **Implemented.** Migration 32 + `lib/users-import-undo.ts` + Users & Roles -> Recent imports -> Undo + `supabase/repairs/2026-10-14-restore-user-import.sql` for when the app cannot run. The record is written **before** the writes, so a **failed or part-way** import is recoverable too - and a batch left reading `applying` is itself the report that one did not finish. 12 new unit tests (two mutation-verified) **and an e2e journey** that runs a stale sheet over a real import and undoes it through the console |
| 5 | Importer correctness, duplicates, idempotency, performance, error handling | **One bug fixed, performance improved, the rest verified not rebuilt.** The bug: a paste that moves an LDAP username between two accounts failed part-way, because the receiving account was written while the old holder still had it. Inserts are now chunked (250 per request, ~8 requests instead of 2000 for a first load); updates are still one per person, and that is written down rather than hidden |
| 6 | Production deployment and verification plan | **Updated, not invented.** §1a.1 now has four migrations in order and says which two are **not optional** once the code is deployed (31 and 32); §1a.6 says what is still sequential; §1a.7 is rewritten around the undo; §5's table says what each missing migration costs |
| 7 | Excel preparation without inventing the file's structure | **Done as a checklist, not a mapping.** New §1a.3a: eight things to check against the real file, what the silent failure looks like (an unrecognised header is read as data), and an explicit statement of what is **not** prepared and why. No column names were invented. No new personal field is collected |
| 8 | Documentation consistent with the code, nothing claimed that was not done | **Worked the contract.** Three *Superseded* notes added where this round reverses an earlier decision |
| 9 | Do not import real data; no unverified production changes | **Honoured.** Nothing applied to the hosted project; the only thing sent to it was the read-only `npm run check:migrations` and two unauthenticated GETs (GoTrue's settings, and anon reads that returned nothing) |

**Deliberately not tested:** the ID-document download the policies permit.
Confirming it would mean creating an account on the production project and
opening real guests' identity documents. The policy text plus the provider
state is enough to act on.

**Three bugs in the SQL recovery script, all found by running it** against a
throwaway Postgres rather than by reading it - a psql variable that does not
interpolate inside a dollar-quoted block, a cast to an enum that is actually
`text`, and a temp **view** being re-evaluated mid-restore so the script
reported success having changed almost nothing. The last is why the plan is now
a snapshot table, and why `\set ON_ERROR_STOP on` is at the top.

---

## The office's twelfth list - 14 October 2026

Five items, relayed by the owner. Two are about what a figure on screen is
saying, one is a rule, one is text to remove, one is a policy limit.

| # | Item | Status |
| --- | --- | --- |
| 1 | **Contact Us**: change the phone number's label from "Front Office" to "Guest House Manager" | **Done.** The label is now `GUEST_HOUSE_CONTACT.phoneLabel` (`lib/site.ts`), read by the contact page, the home page's hero line and the site footer - the three places that print the same number, which could otherwise disagree. The address beside it was already `ghm@iitpkd.ac.in` |
| 2 | **Room Availability**: show the number of available rooms **in green**; remove the top sentence saying how many rooms at Bageshri are free throughout the month | **Done.** The free-room count is the desk's own check-in green (`--occupy`, #00703c), in the counts panel on `/availability` and in the booking form, in the hour strip, in the meter and in the desk chart's date column. The sentence was the booking form's panel heading - "10 of 10 rooms at Bageshri free all month", the `freeThroughout` figure - and is gone; the line keeps the period shown and the "your booking is unchanged" note |
| 3 | **Calendar logic**: in New Booking and Room Availability, the weekly and monthly views must not show past dates as available options; hide or blur them, consistently in both | **Done.** `isPastDay` (`lib/availability.ts`) is the one rule, used by the requester's counts panel and the desk's week/month chart, so the two cannot disagree. A day that has gone carries **no figure**: greyed, labelled Past, with an `aria-label` that says "not available to book"; a one-day window on a past date says Past date and drops the hour strip; the desk keeps the bars, because they are the record of what happened. Navigation back is deliberately **not** blocked - the desk browses history there |
| 4 | **Request submission**: remove the privacy policy text shown while submitting | **Done, and the consent record went with it.** The tick and its paragraph are off the form; `privacy_consent` is kept in the schema as optional so a stored payload still parses, like `pets_policy_acknowledged`. `createBooking` now writes **neither** `privacy_notice_version` nor `privacy_consent_at`: with nothing on screen to agree to, recording a consent would record something that did not happen. The notice itself is unchanged and still linked from the footer of every public page, the Guidelines and the dashboard. **Flagged to the owner** - see [02-decisions.md](02-decisions.md) |
| 5 | **Booking window**: allow bookings more than 30 days in advance | **Done.** `rules.booking.advance_booking_months` defaults to **6** instead of 1. It is a Setting, so the office can take it anywhere from 1 to 24 months without code, and the exempt roles (official, manager, developer) are unchanged. A deployment that has already pressed Save on that Settings card keeps its own value - a saved row beats a changed default |

**No migration, no new table, no store operation.** 9 new unit tests
(`tests/twelfth-round.test.ts`) and the availability journey extended to check
the green and the greyed-out days in the running app.

---

## The privacy notice withdrawn and archived - 14 October 2026 (later still)

The owner, the same evening as the twelfth list:

> Remove privacy policy feature completely, but keep it saved in the repo as a
> archive or something, basically i should be able to revert it back later on
> if i need it. So keep it saved here somewhere in the project root but do not
> deploy it.

**"Completely" needed a boundary**, because the privacy code is three layers
and the wrong guess deletes a working feature. The owner was offered them and
chose the first:

| Layer | Asked | Taken |
| --- | --- | --- |
| The **notice**: the `/privacy` page and route, `PRIVACY_NOTICE_VERSION`, its three links, the dead `privacy_consent` payload field, the tests | chosen | **Removed, archived** |
| The **data rights**: Download my data, Ask for erasure, the office's answers in Console -> Security, the three store operations | offered | Kept live |
| **Retention**: `rules.privacy` and `lib/retention-server.ts` - what erases Aadhaar numbers and ID scans after a stay | offered, advised against | Kept live |

| # | Item | Status |
| --- | --- | --- |
| 1 | Remove the privacy policy feature | **Done.** `/privacy` is a 404, nothing links it, `PRIVACY_NOTICE_VERSION` is gone, and `privacy_consent` is off the payload schema - a payload that still names it is **stripped, not refused**, because the object is not `.strict()` |
| 2 | Keep it in the repo so it can be reverted | **Done.** `archive/privacy-notice/` holds the page verbatim and a `README.md` that is the restore: four numbered steps with the exact snippets, which commit holds the complete before-state (`8a6ebe5`), and why the consent half should not be restored alone |
| 3 | In the project root, but not deployed | **Done and verified.** Nothing imports it, `tsconfig.json` excludes `archive`, `eslint.config.mjs` ignores it as it does `design_handoff/**`, and neither test runner collects it. The build's route list has no `/privacy` and no build output contains the notice's text |
| 4 | Revertible in practice, not just on paper | **Verified by doing it.** Steps 1-3 of the restore were applied to the working tree: lint, typecheck and build clean with `/privacy` back as a route. Then the tree was put back and every check re-run |

**No migration, and no column dropped.** `bookings.privacy_notice_version` and
`privacy_consent_at` still hold real values for bookings made before this day,
and the data export still prints them; nothing writes them now. That is why a
restore needs no database work.

**The cost is on the institute's desk, not in the code.** The portal now
publishes no privacy notice while holding ID scans, parents' names and phone
numbers. [04-production.md](04-production.md) "DPDP Act, 2023" states it as a
question to answer before go-live.

---

## The office's photographs, and the landing page built around them - 15 October 2026

The owner, with eleven photographs in **`Photos/`** at the repo root:

> Please add/replace the images in Photos folder in the project root to the
> website. In that 8.jpeg and 10.jpeg are the two images i want to see in the
> landing pages, as they are the main photos of hamsanandi and bageshri
> respectively. PLese make the landing page UI in a way taht we can showcase
> these images. Also Maybe we could try showcasing images in the landing page
> similar to how we have it in the iitpkd.ac.in website. Also showcase the
> images 4.jpeg, 6.jpeg, 7.jpeg, 1.jpeg in the landing page after the first two
> images i mentioned, and make it similar but not exact copy of UI of
> iitpkd.ac.in website. [...] Please make sure to make it look professional,
> aesthetic and not look too ai generated. Rest of the images in the folder
> should be kept in the gallery.

**Two things were the owner's to decide and were put to them first**, because
one meant deleting files and the other reopens a standing rule:

| Question | Answer taken |
| --- | --- |
| The 14 photographs the site already served - replace or keep? | **Keep**, in the Gallery. They cover the bathroom, meeting hall, lounge and gazebo, which the new set has no equivalent of |
| May a photograph say which guest house it shows? | **Yes - on the two home-page cards only.** The Gallery stays grouped by subject and nothing else is attributed |

| # | Item | Status |
| --- | --- | --- |
| 1 | Add the `Photos/` set to the website | **Done.** All eleven converted into `public/site/photos/` by the recipe in [14-public-site-and-ui.md](14-public-site-and-ui.md) - metadata stripped, EXIF orientation applied, nothing upscaled (they arrived at 1600px), 1.9 MB for the set |
| 2 | `8.jpeg` and `10.jpeg` on the landing page as the main photograph of each house | **Done.** `GUEST_HOUSE_PHOTOS` keys them by `guestHouseSlug(name)`, as the map pins are keyed, and each is the lead of its guest house's panel in the hero. This is the first time the site says which house a photograph shows |
| 3 | A landing page UI that showcases them | **Done.** The hero and the old "Our guest houses" section are one bordered block: the ink masthead across the top, a guest house under each half of it. Each photograph is half the page wide and above the fold; the heading "Our guest houses", which repeated the `<h1>`, went with the merge |
| 4 | Similar to iitpkd.ac.in, not a copy | **Done.** Taken: its card idiom - the image above, its title printed **underneath**, never laid over it - and its banner / cards / thumbnail-row rhythm. Not taken: the five-slide hero slider, which would hide half of what it was asked to showcase behind a control |
| 5 | `4`, `6`, `7`, `1` after those two | **Done.** They are `HOME_PHOTOS.preview`, the four-photograph mosaic under *A look inside*, still caption-free and still unattributed |
| 6 | The rest in the gallery | **Done.** `9`, `2`, `3`, `5` and `11` are Gallery-only. With the 19 Sep set kept, the Gallery is **25 photographs**, grouped by subject as before |
| 7 | Professional, aesthetic, not AI-generated | **Done as far as a check can say.** No new pattern was introduced: the same palette, the five-step type scale, borders without shadows or gradients, and the asymmetric 7/5 masthead the rest of the site uses. The judgement is the owner's |

**No migration, no store operation, no schema change.** The portal is
untouched; so are the sign-in photographs.

**What it reopens.** "Nothing on the site may say which guest house a
photograph shows" was never about photographs - it was about not publishing a
guess, because the 19 Sep set arrived with no attribution. The owner has now
named two, so the rule moves rather than being repealed:
[02-decisions.md](02-decisions.md) carries the *Partly superseded* note and the
reasoning.

---

## The hero becomes a slideshow - 15 October 2026 (second)

The owner, after the round above:

> See basically i want to change the landing page UI to the iitpkd.ac.in
> website style. Basically in the landing page. i need images which change
> evry few seconds and has the option of arrows to move to next image. Then
> we should be able to go down and see the details and other stuff in the
> landing page. Just go to iitpkd.ac.in website and see what i mean.

**A carousel had been argued against in the round hours earlier** - as a
client component that hides half of what it was asked to showcase and reads
as a template - **and was asked for anyway.** The objection was put once, in
the open, and not taken, which settles it.
[02-decisions.md](02-decisions.md) carries the *Superseded* note and records
which of those objections the build answers rather than ignores.

| # | Item | Status |
| --- | --- | --- |
| 1 | Images that change every few seconds | **Done.** Six slides, **6 seconds** each, one translating track. It holds while a pointer is over it or the focus is inside it, and `prefers-reduced-motion` stops the rotation itself rather than only the animation |
| 2 | Arrows to move to the next image | **Done.** Previous / Next at the photograph's edges as 44px square bordered buttons, wrapping past either end, plus **numbered indicators** and a **Pause** button - iitpkd.ac.in's own set of controls |
| 3 | iitpkd.ac.in's style | **Done, in this site's vocabulary.** Their controls and their banner-then-content rhythm; not their dots (pills are banned here), not their slide-as-link, and no caption or wash over a photograph |
| 4 | Then scroll down for the details | **Done.** The ink masthead - the `<h1>`, the lead, *Book a room* / *Book meals* and the manager's number - now sits **under** the slideshow, then Our guest houses, amenities, the mosaic and the closing links |

**What it reversed from the round that morning.** That round had merged the
masthead and the guest houses into one block with a house photograph under
each half. The slideshow holds the top of the page now, so the guest houses
are **a section of their own** again with ordinary bordered cards. The
attribution is untouched: those two cards remain the only place on the site
that names the guest house in a photograph.

**The mosaic was repointed** at four photographs the slideshow does not carry
(`hamsanandi-block-entrance`, `bageshri-corridor`, `sitting-room`,
`living-dining`, all Gallery-only until now), so scrolling past the hero finds
new photographs rather than the same six again. A unit test fails if the two
sets ever overlap.

**No migration, no store operation, no photograph added or removed.**

### The follow-up, minutes later - the ink panel off

> Remove the black box of guest house of IIT Palakkad as it looks
> unnecessary.

> If you are keeping the content, remove the guest hpuse manager number and
> all and also center align everything. Left aligned looks kinda off.

| # | Item | Status |
| --- | --- | --- |
| 1 | Remove the black box | **Done.** The ink panel is gone. What it held stayed: it is the page's **only `<h1>`** - an e2e test keeps one visible on every public page - and the two doors into the portal, which the owner asked to make *more* prominent on 26 Sep 2026. The slideshow had taken the hero's job hours earlier, so a second ink slab under a photograph was carrying nothing the type could not |
| 2 | Remove the Guest House Manager's number | **Done.** Off the home page entirely. Nothing is lost: the **site footer carries it on this page as on every other**, and `/contact`, the Guidelines and the portal footer each read the same `GUEST_HOUSE_CONTACT`. This tightens an existing rule - `AGENTS.md` already put the number in the footer "not in a notice on a page", and the home page was its one exception |
| 3 | Centre-align everything | **Done for that block, and only that block.** Label, headline, vermilion stub, lead and buttons centred in a 780px column. The sections below keep their alignment: centring them would mean rebuilding `SectionHead`, whose construction *is* a left-hand label over a full-width hairline, plus the guest-house cards and the amenity grid - a redesign of five sections nobody asked for. It reads as a title page under the slideshow |

**`AGENTS.md` was corrected**, because it named "the home page's hero line"
as one of the places that read `GUEST_HOUSE_CONTACT`.

### And the booking doors, last

> For room and meal booking remove the image and center align the login page.
> Remove the "Demo build - LDAP accounts* "

| # | Item | Status |
| --- | --- | --- |
| 1 | Remove the image from room and meal booking | **Done.** `SignInPanel`'s `photo` is **optional** now: with one it is the split-screen panel of 30 Sep 2026, without one a narrow centred panel. `/book-room` and `/book-meal` pass none. **`/sign-in` keeps its photograph** - the owner named the two booking doors and only those |
| 2 | Centre-align the login page | **Done for the panel and the prose.** The panel is `max-w-[560px]` centred; the kicker, title, lead, domain note and footnote are centred with it. **The form's own labels stay left-aligned**: a centred label over a full-width input separates the two and reads as a rendering mistake |
| 3 | Remove the "Demo build - LDAP accounts" box | **Done**, with the `sampleAccount` prop that fed it. More than cosmetic: it printed **a working login** on three public, unauthenticated pages. Nothing was exposed that [05-credentials-and-security.md](05-credentials-and-security.md) does not also hold, but it is a bad habit to carry into the institute's real LDAP. The sentence it also carried - that "Mock Authentication" is a persona picker standing in for Google - is in `AGENTS.md`, and the button already says so rather than promising Google |

`SIGN_IN_PHOTOS.bookRoom` and `.bookMeal` are **kept but unplaced**: both
photographs are still in the Gallery, and putting either back is one prop.

## The owner's thirteenth list - 16 October 2026

Three items, asked at the end of 15 October. Each was checked against the
code before anything was written, and **none of the three was built**.

> - Only for future booking GHM can change the rates. Like in the GHM settings
>   they can change rates of rooms right, as a admin role. FOr that only future
>   bookings they can change rates, currently even past and todays rate
>   apparently we can change rates, which is not right.
> - Add the guest house name while differentiating the invoices in the
>   dashboard where we are showing the previous bookings for GHM/GHC.
> - For bageshri meals should not come in invoice.

| # | Item | Status |
| --- | --- | --- |
| 1 | The GHM may change rates for future bookings only | **Done** for the date a rate starts: `effective_from` on a new row must be **later than today** (`tariffStartError`). The form was taking any date, defaulting to **today**, and merely *describing* what back-dating would do; it now seeds tomorrow, sets `min`, and **disables Add with the reason on screen**. `createTariffAction` applies the same rule. **Partly open:** a stay booked earlier is still priced night by night, so a rate starting tomorrow does price its later nights - see [03-roadmap.md](03-roadmap.md) §2 |
| 2 | The guest house named where the desk differentiates invoices | **Done.** `StaysTable` and `CheckoutsToday` print it under the room numbers (the column is now **Guest house & rooms**); **Awaiting payment** - which has no date window and holds both houses' bills for months - leads its second line with it; and the invoice dialog opens on the heading the PDF draws, "INVOICE - IIT Palakkad *Bageshri* Guest House". A line, not a column: width is what pushed the Status column off the approver queues on 11 Oct 2026 |
| 3 | No meals on a Bageshri invoice | **Done**, as invoice **`version: 5`**. A guest house with no kitchen prints no Dining Charges section at all - no meal rows, no subtotal, no GST row, no meal-count boxes, no "Dining charges" to charge an extra to, no Dining row in the mail to Accounts, and the letters read **Grand Total (A+B)**. The counts are **zeroed server-side** whatever arrives. An invoice issued before today reprints exactly as it was issued |

**Where the third one had already been applied, and the invoice missed.**
`StaysTable` drops its Meals column and `BookingDetails` its per-day table at
a guest house with no kitchen (7 Oct 2026), for the reason the office gave
then: a figure of nothing reads as a refusal rather than as a question never
asked. The invoice was the last place still printing the question - and the
only one that let the desk **type a charge** into it.

**No migration.** `serves_meals` is a field of the invoice snapshot (jsonb),
and the rate rule is policy in a server action.

## The owner's fourteenth list - 17 October 2026

Nine items: six about the booking page and My Bookings, one about the nav, one
an approval route, one a test account. Each was checked against the code
first.

> 1. Keep the available tariff categories and their corresponding rates, such
>    as ₹1,000 for parents and ₹2,000 for official guests, displayed on the
>    right-hand side of the booking page; allow users to select the
>    appropriate tariff category; completely remove the existing rates section
>    from its current location.
> 2. For all user types that support meal booking, display the Guest Details
>    section before the Meal Booking section.
> 3. Ask users whether they require meals; display the meal-booking section
>    only when the user selects Yes.
> 4. Include "In any case talk with caretaker for any change in meal booking"
>    in the meal-booking section.
> 5. Replace the New Booking navigation entry with Room Booking and Meal
>    Booking.
> 6. Reduce the number of bookings displayed on My Bookings by default.
> 7. Organize My Bookings into Upcoming, Current and Previous.
> 8. Students with a hostel keep the warden workflow; students whose hostel
>    value is NULL go directly to the Guest House Manager.
> 9. Create a student user whose hostel field is genuinely NULL, to test it.

| # | Item | Status |
| --- | --- | --- |
| 1 | Tariff categories on the right, selectable, and gone from the form | **Done.** A category is one (guest house, booking type) pair the requester is eligible for, shown with the rate those two resolve to; choosing one writes both fields, which is what `resolveTariff` reads, so the quote cannot drift from the invoice (`lib/tariff-categories.ts`, `components/tariff-panel.tsx`). The rates card is deleted from the form, and the form now owns the two-column grid because the panel asks a question. **Open as a question for the office:** a *named* category stored on the booking would need a column on `tariffs` too - [03-roadmap.md](03-roadmap.md) §2j |
| 2 | Guest Details before Meal Booking | **Done.** The kitchen's head count on a stay *is* the guests entered above, and the diet counts have to add up to it, so the old order asked about a number nobody had given yet. A role with no meal booking (a student, Bageshri) still sees no meal section at all |
| 3 | Ask whether meals are required | **Done.** "Do you require meals?", **No** by default - which is what the form already did (`NO_MEALS`). One gate (`mealsRequested` -> `mealPlan`), so on No the service type stays `room`, no diet split is sent and no meal rule can fire; the ticks are kept, so Yes restores them. A dining booking is never asked |
| 4 | The caretaker sentence in the meal section | **Done**, word for word, as `MEAL_CHANGE_NOTICE` (`lib/meals.ts`), at the foot of the meal section on both doors and nowhere else |
| 5 | Room Booking and Meal Booking in the nav | **Done.** `/book` and `/book/meals` - two routes over one page, so `usePathname()` can tell which door is open; `?service=meals_only` still works. Meal Booking appears only where the account could submit one, by the same `serviceTypesFor` question the My Bookings tile asks |
| 6 | Fewer bookings shown | **Done.** Previous draws five (`PREVIOUS_BOOKINGS_SHOWN`), with **Show all N** in place and **All booking history** beside the heading. The figure by the heading is the whole section; nothing is deleted and nothing is unreachable |
| 7 | Upcoming, Current, Previous | **Done** (`lib/my-bookings.ts`): status decides the section, dates decide within it. `OCCUPIED` is always current, a finished request always previous, anything open placed by `stayPhase` - the function the desk's own console groups by |
| 8 | A NULL hostel routes straight to the GHM | **Done, and made explicit.** It already reached the desk, by the generic rule that a stage nobody can decide is skipped - but the log read "Nobody is set to decide…" (a day scholar reported as an unfilled console) and it only held where the caller had every profile, so the mail module and the Copy-to chain **kept the warden stage and would have copied a warden who does not exist**. Now `hasHostel` / `approverNotApplicable` answer from the requester's own account, `droppedStages` carries the reason, and the log says the stage does not apply and why. Faculty, staff, offices, clubs and the IAR cells are untouched |
| 9 | A test student with a null hostel | **Done.** `student-day-scholar`, "Devika Iyer (day scholar - no hostel)", `122203099@smail.iitpkd.ac.in` - in the mock seed, `supabase/seed.sql` (hostel column `null`) and the dummy directory, with its login in [05-credentials-and-security.md](05-credentials-and-security.md). No academic record behind it, so the form asks for the parents' names rather than locking them |

**What the round did not need.** No migration: `profiles.hostel_name` has
always been nullable, migration 16 normalizes a blank to NULL, and the
console's Hostel dropdown already offered **None**. No change to any store,
to `resolveTariff`, to the invoice, or to the shape of `rules.approval`.

**One regression the round caused and fixed.** Six end-to-end journeys read a
booking's reference with `page.getByText(REFERENCE).first()`, which worked
only because My Bookings used to show the newest request in its first row.
With three sections the first reference on the page belongs to whatever stay
is current, and one journey went on to drive **somebody else's booking**. They
now read the confirmation toast (`submittedReference`) -
[22-running-and-testing.md](22-running-and-testing.md) Part 2.

---

## What to request from the institute, per kind of user - 27 October 2026

**What was asked.** *"I currently have few types of users, like Student,
Faculty, Department Offices [Director, Branch Department like Data Science],
IAR Cell.etc. So like i need to import the data for these users. I dont know
the database structure actually. So can you give me a document telling how to
import these data and what all columns of data i need to request for each kind
of user."*

**Status: done.** One new root document, no code change, and five corrections
to this folder - four of which came from probing the hosted project instead of
reading the notes.

| Item | Status |
| --- | --- |
| A document explaining the database structure to somebody who has not read it | Done - [`DATA-REQUEST-AND-IMPORT.md`](../DATA-REQUEST-AND-IMPORT.md) §1 |
| The exact columns to request, per kind of user | Done - §5, one section each for student, faculty, non-teaching staff, department office, officer office, IAR Office, IAR Student Cell, club / council, Assistant Warden |
| A copy-and-send version for the institute | Done - §6, five sheet specifications and five questions to ask alongside them |
| How to import it | Done - §7, pointing at [`IMPORTING-USERS.md`](../IMPORTING-USERS.md) for the click path rather than repeating it |
| Saved in the project root | Done |

**Why a third document and not a section of the other two** is in
[02-decisions.md](02-decisions.md) under this date: the runbook is read at the
console on the day and is organised by what to press; this question is answered
weeks earlier, in an email, and is organised by kind of person.

### What probing the database found

Read-only over PostgREST, 27 Oct 2026. All four of these contradicted what was
written here:

1. **Migration 32 is applied** - `user_import_batches` exists. This folder had
   recorded 31-34 as deliberately not applied, re-verified 14 Oct. **31, 33 and
   34 cannot be probed and are now recorded as *unknown*** rather than as not
   applied; 31 is the one that matters, because `createProfile` fails without
   it.
2. **`units` is empty on the hosted project** - 0 rows. It blocks the `unit`
   column of the import outright, and means **no faculty official booking has
   an HOD stage at all**. Invisible locally, because the seed creates units only
   in the mock store.
3. **All 13 hosted profiles have `ldap_uid`, `unit_id` and `staff_category`
   empty**, and the hosted seed still carries the `faculty_advisor` persona
   migration 25 retired - so those rows are not a model for a real account.
4. **`academic_records` is empty**, so no student's parents are locked today.

Also counted: `hostels` 2 (Saveri, Malhar), `official_email_whitelist` 3,
`guest_houses` 2, `rooms` 23, `bookings` 34. Recorded in
[04-production.md](04-production.md) §1a.2, and the four open items in
[03-roadmap.md](03-roadmap.md) §1.

### The one rule the document exists to warn about

`guestNameRule` (7 Oct 2026) means an **incomplete** student academic record is
worse than none: a record naming one parent and not the other **withholds the
missing one from the dropdown entirely**, so that student cannot book for their
mother at all. No record leaves the form fully open; both parents locks both and
waives their ID documents. So the ask to the institute is **both parents' names
for every student, or neither** - which nobody would infer from a column list,
and which is the office's decision to make rather than ours.

---

## The landing page redesigned - 27 October 2026 (second)

A written brief rather than a correction list: six numbered sections, the
owner's own copy for the hero, and a page of quality requirements -

> I want to redesign the landing page of the IIT Palakkad Guest House Booking
> Portal to make it modern, cinematic, elegant, and aesthetically pleasing,
> while maintaining a professional institutional identity. [...] Let the hero
> section be the visual highlight. Keep the remaining sections clean and
> elegant, avoiding excessive animations, gradients, decorations, or clutter.

| # | Item | Status |
| --- | --- | --- |
| 1 | A cinematic hero: full viewport, the navigation **layered over it**, only the **first two** of the six slideshow photographs, a translucent solid-colour overlay from the institute's palette, the title and lead centred over it, *Book a Room* / *Book a Meal* under them, a slow continuous zoom that eases **towards the pointer**, automatic transitions, **no numbering and no pause button**, **click the image to pause and resume** | **Done.** `min-h-svh`, `bg-ink/60` (measured: white display type clears 3:1 against the brightest tenth of the middle of either photograph), 6.5s a slide with a 1.4s cross-fade, `hero-drift` 30s alternating, the pointer moving `transform-origin` through a ref. The click target is a labelled `<button>` under the title block, so it is operable from the keyboard and announced |
| 2 | Keep every amenity, improve the layout, centre it if balanced, keep it compact | **Done.** The same six from `amenities()`, in one ruled strip of 2 / 3 / **6** columns, the icon over its label, centred. The **headings stay left**: the gallery section has to carry a link at its top right, and one centred heading among four left-ruled ones is the inconsistency the brief warns about |
| 3 | A compact gallery preview, the best photographs, **neither hero image**, heading left and *See the full gallery* top right | **Done.** Six thumbnails in one row (2 / 3 / 6), where it was a 540px mosaic of four - the tallest thing on the page. `HOME_PHOTOS.preview` repointed and varied so no two frames beside each other look alike |
| 4 | Two **text-based** guest house cards: the name, *Book a Room*, and *Book a Meal* for Hamsanandi. No images, no "Rooms" / "Rooms & Dining" label, no description | **Done.** `houseSummary` **deleted** with its test rather than left uncalled. The meal door follows `serves_meals`, never the guest house's name |
| 5 | Contact details - both locations, the manager's phone and email - with a map each; **no repeated name or links under a map** | **Done.** A new section on the home page, and the row came off `GuestHouseMap` itself, so `/contact` loses it too. The embed carries its own "View larger map" and directions; the **footer** still links both, for a reader who reaches neither page |
| 6 | Keep the footer | **Untouched** |

**Two September decisions were reversed, both asked for outright** and both
recorded as *Superseded* notes in [02-decisions.md](02-decisions.md): a
photograph may be full-bleed (it carries the `<h1>` now, and it is the only
one on the site), and the header may lie over it (as a translucent ink band,
not as nothing - white links over bare sky measured 2.4:1, which is what
"unreadable" meant in September).

**What else changed around the edges.** `site-header.tsx` is a client
component now, because only the client knows the path and the scroll
position; `NavBar` gained `tone="overlay"`; `MapEmbed` is shared by the two
pages that draw a map; `--text-hero` is a sixth named type step, registered
with tailwind-merge in the same change; the nav reads **Book a Meal** rather
than "Book Meal", matching the hero and the cards.

**No migration, no store operation, no server action, no booking rule, and
no portal page.** Verified with lint, types, 603 unit tests, a production
build and the Playwright journeys on both the desktop and 320px phone
projects - plus screenshots read back at 1440px and 390px, which caught two
things the tests could not: half-empty map cards, and a title that wrapped to
"IIT Palakkad -" over "Guest House" on a phone.

---

## The Taramani pass, and the sign-in - 28 October 2026

Two briefs in one sitting, and the first time the owner named a reference
site.

> I want to redesign the landing page [...] taking inspiration from the
> **Taramani Guest House, IIT Madras** website. Review the reference website
> to understand its visual style, layout, and presentation, and use it as
> inspiration without copying it directly.

> We will **not be using LDAP**. The intended authentication method is Google
> authentication, but for now, clicking the sign-in button should initiate a
> **mock authentication flow**.

### Brief one - the look

| # | Item | Status |
| --- | --- | --- |
| 1 | The hero: the new lead sentence, type that stands out against the photographs, a **solid** *Book a Meal*, an **opaque** refined header with **centred** links | **Done.** The institute's name in tracked saffron capitals above the `<h1>`, a vermilion stub under it, the lead at 21px, the wash 60% -> **66%** (measured, not guessed), `siteButton.saffron` beside the vermilion one, and **one opaque charcoal bar on every public page** - iitpkd.ac.in's own top-bar colour, which is also the portal's masthead |
| 2 | Centre Amenities, Our Guest Houses and Contact Us | **Done.** The gallery stays left, as the brief allowed: its heading carries the link to `/gallery`, and a centred heading would strand it |
| 3 | A curated gallery | **Done.** Six photographs in two bands of unequal widths on one row height, in place of six equal thumbnails |
| 4 | A polished, centred Contact Us | **Done.** The phone, email and address as one ruled band of three, then one map per guest house |
| 5 | Application-wide: no rules under headings, no underlined tabs, review the small secondary text, a distinctive identity, a clean manager console | **Done.** `rule-title` **deleted** with the rules under `SectionHead` and `SectionHeading`; everything selected is **filled** (`NavBar`, `LinkTabs`, `segment()` and the log's tiles now agree); the console is item 4 of the second brief |

**What was borrowed and what was refused** is in
[02-decisions.md](02-decisions.md) under this date: their stylesheet was read
(maroon, gold, cream, Fraunces over Manrope, tracking to 0.18em - and
`box-shadow: 0 28px 60px`, `border-radius: 1rem`, `rounded-full`), and the
four things this project has banned since 30 Sep 2026 were left where they
were.

### Brief two - the service

| # | Item | Status |
| --- | --- | --- |
| 1 | No LDAP; the button starts a **mock** flow; no photograph; centred; no domain sentence | **Done.** The three doors are one centred panel with one button into `/mock-login`. **`signInWithLdap`, the throttle and `lib/ldap/` are untouched** - the directory still backs *Import LDAP usernames*, and the door is a form away if the institute wants it |
| 2 | Remove the advance-window and stay-cap sentences from New Booking | **Done**, and nothing else: the date boxes keep their `min`/`max`, `advanceWindowMessage` is still the schema's error, the Guidelines still state both rules |
| 3 | "Current bookings: 1" rather than "Current bookings 1" | **Done** in `SectionHeading`, so every console list reads the same way |
| 4 | Simplify the Guest House Manager console | **Done.** A list with nothing in it is not drawn; the ruled index at the top still names every list, in the same order, and is now where a zero is reported; one line when the whole desk is clear. **Reception got the same**, because the two consoles share their tables and must not drift |

**No migration, no store operation, no booking rule, no permission and no
route changed.** The e2e suite had to move with the sign-in door - it typed
into a form that no longer exists - and now signs in through the account
picker by name.

**Verified** with lint, types, 603 unit tests, a production build and the
Playwright suite (49/50, the one failure a **midnight-rollover flake** in a
fixture that builds two dates from "now" either side of IST midnight; 3/3 on
a re-run), plus screenshots read back at 1440px and 390px, which caught a
stray space before a colon and three contact cells left top-aligned.

---

## The landing page again - 28 October 2026 (second)

The same day, after the pass above had shipped. One message, four items, and
the reference site named a second time.

> I want the overlays opacity to be increased a bit more so that the text is
> more prominent. Also, Keep the "INDIAN INSTITUTE OF TECHNOLOGY PALAKKAD"
> and change the "IIT PALAKKAD - GUEST HOUSE" to "GUEST HOUSE PORTAL".
>
> Also Make the text more prominent, like its blending with the background
> too much, maybe making it bolder?? Something idk.
>
> And the landing page overall looks very basic. See look at taramani guest
> house portal, it looks like something you wanna look at, its aesthetic and
> looks very creative. Ours look very basic, like make it look creative and
> aesthetic.

| # | Item | Status |
| --- | --- | --- |
| 1 | More opacity on the hero's overlay | **Done.** `bg-ink/66` -> **`bg-ink/78`**, measured again: white display type clears 6:1 against the brightest tenth of the middle of either photograph. Not pushed past about 85%, where the photograph stops reading at all |
| 2 | Keep the institute's name; the title becomes **GUEST HOUSE PORTAL** | **Done.** The tracked saffron line is kept verbatim and now sits between two saffron hairlines; the `<h1>` is **Guest House Portal**, in title case because the line above it is already tracked capitals and two capitalised lines would flatten the hierarchy the round before built |
| 3 | The type is blending in - make it bolder | **Done.** The `<h1>` is **`font-bold`**, the one bold heading on the site; the lead loses `font-light`. **No drop shadow**, here or anywhere |
| 4 | The page looks basic - make it creative and aesthetic, after Taramani | **Done**, in four blocks: a new **opening statement** computed from the store with one photograph beside it; the amenities **on ink with saffron icons**, the page's one dark band; the gallery as a **twelve-column mosaic**; the two guest houses as **one ruled plate** with their names at display size. A scroll cue at the foot of the hero. The ban on shadows, gradients, pills and 16px radii **held** - what changed is composition, ground, type and one accent colour |

**Public site only.** No migration, no store operation, no booking rule, no
permission and no route. The copy added is computed from the store
(`homeIntro`) and goes through the same test that keeps role names off the
public site.

**Verified** with lint, types, **608** unit tests (5 new), a production build
and the **full Playwright suite, 50/50**, including both 320px phone passes.
Section screenshots were read back at 1440px, which is what caught the
opening statement sitting in a column half its width.

---

## Institute data tables - 2 November 2026

The user provided the actual spreadsheet column structures for six institute
data tables with sample data and asked for them to be implemented.

| # | Item | Status |
| --- | --- | --- |
| 1 | `institute_students` table with 27 fields including roll number, batch year, programme, branch, hostel, five Aadhar columns (encrypted at rest) | **Done** |
| 2 | `institute_employees` table with 13 fields: name, designation, department, employee type, phone, address | **Done** |
| 3 | `institute_offices` table with 11 fields: office name, department, head, contact, address | **Done** |
| 4 | `institute_fcc` table with 8 fields: council/club/fest name, type, faculty advisor, secretary | **Done** |
| 5 | `institute_hostels` table with 5 fields: hostel_id, name, warden name/email/phone | **Done** |
| 6 | `institute_wardens` table with 9 fields: name, phone, designation, hostel_id FK | **Done** |
| 7 | TypeScript types and column arrays for all six | **Done** - `lib/institute/types.ts` |
| 8 | Migration 35 | **Done** - `supabase/migrations/00000000000035_institute_tables.sql` |
| 9 | DataStore interface + both implementations | **Done** - 30 methods, generic CRUD helpers |
| 10 | Seed data | **Done** - 2 students, 3 employees, 2 offices, 2 FCCs, 2 hostels, 2 wardens |
| 11 | Console UI for managing these tables | **Not yet built** |
| 12 | Integration with portal workflows | **Not yet built** |

---

## Branches

- **`main`** — everything above.
- **`ui`** — only the 21 Sep "vermilion" redesign experiment (3 commits of its
  own), far behind `main`; a trial merge gave 30 conflicting files. Not merged,
  and **superseded** by the 26 Sep redesign on `main`.
- Dependabot branches on the remote (actions and npm updates), not merged.

## Scope decisions made during the build

- **The developer console was added beyond the original spec.** The spec fixed
  the forms and the two guest houses in code. In practice the Administration
  Section will need to add a guest house, change who is a warden, or make a field
  optional without a developer. That drove the configurable form system and the
  admin console, which are now the most distinctive parts of the project.
- **Authentication was deliberately deferred, then built.** See
  [02-decisions.md](02-decisions.md) — the app used a mock persona picker with a
  single, well-marked swap point. Since 19 Sep 2026 sign-in is **LDAP**, against
  dummy accounts until the institute directory is connected (`LDAP_URL`), and
  since Phase 8 (22 Sep 2026) the session is a row with an opaque cookie and
  "Sign in with Google" is the real OpenID Connect flow. See
  [05-credentials-and-security.md](05-credentials-and-security.md) and
  [05-credentials-and-security.md](05-credentials-and-security.md).
- **Email notifications are built; SMS is not.** `lib/mail/` covers every
  workflow transition plus daily digests, reminders and escalations. SMS would
  be a second `Mailer`-shaped seam and has not been asked for.

## Status

Feature-complete for every workflow the institute has specified, taken through
the ten-phase production-readiness programme of September 2026, **twelve
rounds** of the office's corrections and **the owner's thirteenth list**, plus
the owner's design pass, the round that made the approval workflow itself
configurable, the withdrawal of the privacy notice into
`archive/privacy-notice/`, and the office's photographs with the landing page
built around them. **Not deployed for real use.**

What is left is [03-roadmap.md](03-roadmap.md); what a production build needs
is [04-production.md](04-production.md).

---

## Appendix — the office's meeting notes, 15 Sep 2026, verbatim

The guest house office's own notes from the meeting, word for word, as they
sent them. Kept because every round since has been checked against them, and a
paraphrase would lose the wording the office used. **Do not edit this to match
what was built** - what was built, and what was left, is the two sections above
("Meeting notes - 15 Sep 2026" and "second pass, 16 Sep 2026").

(It was a file of its own, `Guest House Meeting Notes.md`, until 10 Oct 2026.)

# Guest House Portal — Meeting Notes 

# Page 1

* Show room availability for per-week and per-month in addition to day.

* Change booked/occupied to just booked in Room availability.

* Make the room availability view dynamic in “new booking”.

* Make meal combinations as dynamic.

* Meals should be ticked as default, make it a table/grid for meals for days we booked instead of just one selection for all days.

* Meals only applicable to Hamsanandhi.

* Infant — remove and put near add guest, whether infant is there; no need for no. of infants and all option. \[only one option is required\]

* Email — try to send in a single thread instead of a standalone email.

* Write the “sleeps 2, 3 with extra bed” in Guest House Manager review & allocate console in a proper grammar, like its too informal now.

* In GHM login, room availability/booking is not being reflected.

* Introduce an invoice feature for all users, where the account details to which they can make the payment is also provided.

* Implement a \+- 4 hr buffer for bookings.

* In the GHM console, add a feature to see upcoming checkouts for today.

* For users sitting in GH reception, there should not be too complex features in the UI so that its easy for them..

* Future bookings should *not* be marked as occupied. \[Apparently it shows occupied now\]

# 

# Page 2

* GH Caretaker role should be created and it will have a subset of features of GHM. Current Occupants and Upcoming stays should only be there in Landing Page, and ability to mark as occupied/vacated and all..

* For faculty, staff \[regular staff\], official \[Default\] and personal options at the beginning of New Booking.

* Student clubs/officials, there is only one option as official.

* Remove alumni login as they have no LDAP, and IAR cell can book for them then. \[Two roles, Office and Alumni\] (option to book on behalf of alumni or for their office)

* IAR student cell can also book, and then provide alumni student ID and book, and approval request goes to IAR office.

* Invoice generation at the end — GHM and Caretaker will get it and will give it physically while checkout.

* Official bookings — send invoice / payment stuff to accounts; like dept will deal with it.

* For officers like Director, Registrar etc, only institute grant is allowed as Debitable Head, but for dept office like Mechanical, Electrical etc only dept is allowed as Debitable Head.

* Offices should have two options/roles where one is as the one we made already, and other should require approval from a body (HOD’s like that).

# 

# Page 3

**Faculty / Staff → official, personal → Approval required from HOD for faculty.**

Debitable heads \[For official\]:

* dept \[staff\]

  * Project \[Excel sheet ask to share\]

  * ~~Institute grant \[staff\]~~

  * PDF \[Personal fund\]

Student clubs / office bookings → official. Should go to respective HOD.

* Add warning messages for dangerous tasks like delete GH.

* Add an option/tab for lunch at Guest House with similar debitable heads as above, with one additional option for “personal” and remove project. \[Only Dining option\] \[only for Hamsanandi\] *\[Faculty, staff and office\] \[for staff only dept\].*

* Documentation for every workflow we are doing while booking.

* **Developer Account should be able to edit everything such that nothing is left to fix in backend for an IT person.**

---

## Round of 28 October 2026 (third) - the Google sign-in plan

**No application code changed.** One message, with a standing fact attached:

> "I need to plan to setup google oauth for users in my application, for that
> i need to know the current state, step-by-step how do i set it up and other
> stuff to note if any. Also note that we are collecting the email data for
> all users from the college."

Plus: go through `.memories/` and correct it where it has drifted from the
repository.

### What was asked, and the status of each item

| § | Asked | Status |
| --- | --- | --- |
| 1 | The current state of Google OAuth | **Done.** It is **built and verified, only unconfigured** - Phase 8's `lib/oidc.ts` and the two routes under `app/api/auth/google/`. There is no application code to write for the happy path |
| 2 | Step-by-step setup | **Done.** [`GOOGLE-SIGN-IN.md`](../GOOGLE-SIGN-IN.md) §3 (Google Cloud: consent screen, Internal vs External, the client, the exact redirect URI) and §4 (the three variables, and why not in CI) |
| 3 | Other stuff to note | **Done.** §5 the two domains, §7 the 1000-row blocker, §8 six smaller notes, §9 the auto-provisioning decision, §10 a fifteen-item verification checklist, §11 the email to send the Computer Centre |
| 4 | The email data being collected for every user | **Done, and it has a section of its own** - §6. The match is `profiles.email` against Google's verified `email` claim, **exact**, so the column must be each person's **Google primary address**. The recommendation is to ask the Computer Centre for the **Workspace user export** rather than an HR sheet, because that is the only list that holds primaries and aliases |
| 5 | Correct `.memories/` where it has drifted | **Done** - and the drift was outside the folder. See below |

### The drift, and where it actually was

`npm run check:memories` passed before this round and passes after it: fifteen
files, no strays, every link inside the folder resolving. The folder's *facts*
about sign-in were right too - [05-credentials-and-security.md](05-credentials-and-security.md)
Part 2 has carried the Google leg in its flow diagram, and
[20-architecture.md](20-architecture.md) called it "the real OpenID Connect
flow".

**What had drifted was prose the check cannot read:**

| File | Said | Now |
| --- | --- | --- |
| `lib/env.ts` | "Google sign-in is not built yet" | Built, **unconfigured**, with a pointer to the runbook |
| `lib/site.ts` | `isInstituteEmail` "is the rule real Google sign-in **must** enforce ... neither needs it today" | It **already enforces** it, on the address and the `hd` claim - plus the `hd`/students warning |
| `AGENTS.md` | "the real flow must enforce `isInstituteEmail()` on the verified address" | A bullet for the Google door: what it checks, the derived redirect URI, the two defects, and "don't set these in CI" |
| `.env.example` | the card's "**second** button"; a button reading "**Mock Authentication**"; `MOCK_LOGIN=false` leaving "LDAP sign-in only"; a link to `.memories/11-ldap-accounts.md` | One button; it reads "Sign in"; `MOCK_LOGIN=false` **leaves no door at all** since 28 Oct; the link points at `05-credentials-and-security.md`, the file that has owned those accounts since 10 Oct |

The first three would each have sent a later session off to rebuild a feature
that exists. The fourth is the file somebody reads *to find the variables*,
and one of its links had been dead for eighteen days.

### What the review turned up that nobody had asked about

Both recorded, neither fixed - the ask was a plan:

- **Gate 12**, the 1000-row account lookup ([03-roadmap.md](03-roadmap.md)
  §1). It blocks Google sign-in **and** the institute's account import, and
  the index to fix it has existed, unused, since migration 31.
- **§2n** in the roadmap: the unused `sub`, the uncleared OAuth cookie, the
  per-IP rate limit behind one campus NAT, the 29 other `listProfiles()`
  callers, and the e2e suite that configuring Google would delete the door
  out from under.

---

## Round of 30 October 2026 - the deployment setup guide

The owner asked for an implementation overview, all required dependencies,
and deployment instructions that include the database migration dependencies.

### What was asked, and the status of each item

| § | Asked | Status |
|---|---|---|
| 1 | Explain how the application is implemented | **Done.** Root [`setup.md`](../setup.md) describes the Next.js app, server actions, auth and authorization, data-store adapters, Supabase, uploads, mail and scheduled routes. |
| 2 | List dependencies and local requirements | **Done.** The guide records the Node/npm requirements, package stack, integrations, local setup and test/build commands. |
| 3 | Document deployment and migration dependencies | **Done.** It covers required production configuration, all 34 ordered migrations, manual migration verification, the migration 31 rollout and Vercel schedules. |
| 4 | Make the guide discoverable and keep project memory current | **Done.** The root README links to it; this index, the roadmap, production checklist and recent-change record point to it. |

Documentation-only apart from a CRLF-safe line split in the memory-link
checker, so running the required validation on Windows reads existing headings
correctly. No application behavior, schema, permissions, routes or runtime
dependencies changed.

---

## Round of 2 November 2026 (second session) - rewire Academic Records to institute tables

Continuation of the institute data tables round. The first session created six
`institute_*` tables (migration 35) with 30 `DataStore` methods. This session
rewires all dependent code so the portal reads from those tables instead of
`academic_records`.

### What was asked, and the status of each item

| # | Asked | Status |
|---|---|---|
| 1 | Rewire `StoreAcademicSource` to read institute_* tables | **Done.** Adapter in `lib/institute/academic-adapter.ts` converts rows; `store-source.ts` reads via adapter. Falls through to mock-source for alumni_office and missing tables. |
| 2 | Rewrite Academic Records console for institute tables | **Done.** `components/admin/academic-records-manager.tsx` fully rewritten, `app/actions/academic.ts` has all CRUD + import actions per kind. |
| 3 | Create import planning for new table shapes | **Done.** `lib/institute/import.ts` with `planInstituteImport`, `describeImport`, per-kind column arrays. |
| 4 | Move `splitCsvLine` to shared location | **Done.** Now in `lib/csv.ts`; `lib/projects.ts` and `lib/users-import.ts` import it directly. Re-exported from `stored.ts`. |
| 5 | Align seed data with mock-source | **Done.** `lib/store/seed.ts` institute_students records match `lib/academic/mock-source.ts` exactly. |
| 6 | Update tests | **Done.** `tests/academic-records.test.ts` rewritten for new store methods and import planning. 606 tests pass. |

The old `academic_records` table is no longer read or written by any code path.
Dead code in `lib/academic/stored.ts` (`planAcademicImport` etc.) remains for
backward compatibility but is not imported by any production module.

---

## Round of 3 November 2026 (third session) - rename unit columns for clarity

The owner asked for column names that non-technical people can understand
without explanation.

### What was asked, and the status of each item

| # | Asked | Status |
|---|---|---|
| 1 | Rename `units.kind` to `category` | **Done.** DB schema, type, both stores, seed, 5 source files, 10 test files. |
| 2 | Rename `units.parent_id` to `parent_department_id` | **Done.** Same scope as above. |
| 3 | Rename `units.office_class` to `office_type` | **Done.** Plus `institute_offices.office_class` and `KNOWN_OFFICE_COLUMNS` (keeps old name as import alias). |
| 4 | Rename `units.hod_unit_id` to `hod_approval_from_id` | **Done.** |
| 5 | Update label values | **Done.** "Officer office" -> "Independent office (Director, Registrar, Deans...)", "Department office" -> "Under a department". |

Enum values unchanged. `WorkflowConsoleData.units` DTO field also renamed
from `kind` to `category`. All 604 tests pass, build clean.

---

## Round of 4 November 2026 - remove department_or_club, roll_number and staff_category from profiles

Continues the computed-fields pattern from the hostel_name round (3 Nov).
The three remaining derived columns are removed from the `profiles` table
and computed at read time by the `profiles_v` SQL view (Postgres) or
`withComputed()` (mock store).

### What was asked, and the status of each item

| # | Asked | Status |
|---|---|---|
| 1 | Remove `department_or_club` from profiles table | **Done.** Computed from `units.name` via `unit_id` in `profiles_v` and `withComputed()`. |
| 2 | Remove `roll_number` from profiles table | **Done.** Computed from `institute_students.roll_number` by email match. |
| 3 | Remove `staff_category` from profiles table | **Done.** Derived from `institute_employees.employee_type` (Teaching -> faculty, Non Teaching -> staff). |
| 4 | Update user import to stop writing the three fields | **Done.** `UserImportRow` reduced to email/name/role/unit. `staffCategoryFrom()` deleted. |
| 5 | Update all test files | **Done.** 10 test files updated with `asProfile`/`asProfiles` helpers. 604 tests pass. |

Build clean: lint, typecheck, tests (604), build all pass.

---

## Round of 7 November 2026 - one account per kind of user, mock authentication, the hostel's three wardens

The owner uploaded a PDF of the accounts then in the database (`test1@` …
`test009@`, `wardenhos1-4@`, `deputy_wardenhos1-3@`,
`assistant_wardenhos3-6@`, all with the password `test@gh`) and asked for
them to be replaced.

> *"the dummy accounts i have right now is not properly assigned to the
> workflow. Like we have multiple developer accounts and all idk why. Can
> you please make accounts such that, we have one account to test each kind
> of user… one guest house manager, one guest house caretaker, one dept
> office for something like Data Science, one office for director, one
> student whos staying outside hostel, one MS/PhD student staying at
> hostel[Malhar], One Btech student staying at hostel[Saveri]..etc…
> Remove the testing accounts i have already as shown in the pdf i
> uploaded. Make a mock authentication for this instead of sign in with
> password. Since we may have a lot of accounts to test all conditions,
> make the mock authentication clean such that we can choose what kind of
> user and then use their account."*
>
> *"I want to test all the workflows including the gmail workflow. For now
> keep the gmail to be redirected to student.iitpkd01@gmail.com but it
> should be sent from ghm@iitpkd.ac.in. And make sure all the workflows are
> correctly assigned. Like Saveri Hostel residing student -> request sent
> to Saveri Assisstant warden[Mail copied to Warden] -> Forwarded to GHM.
> Like that all workflows we had originally should be implemented."*

### What was asked, and the status of each item

| # | Asked | Status |
|---|---|---|
| 1 | One account per kind of user, covering every workflow difference | **Done.** 29 accounts: 5 students (both parents on record / one parent / neither / no hostel / council secretary), 6 faculty and staff (two HODs, non-teaching staff, a Faculty Advisor, the Registrar), 4 office mailboxes on 4 different debitable-head rows, the 2 IAR accounts, 2 club accounts, 7 wardens across 3 hostels, and the desk. Listed with what each demonstrates in [05-credentials-and-security.md](05-credentials-and-security.md) Part 1. |
| 2 | A department office for something like Data Science | **Done.** Data Science Department Office (`office_ds@`), under a Data Science & Engineering department with its own HOD, beside the CSE one — so the two HOD routes cannot be confused. |
| 3 | An office for the Director | **Done.** `director_iitpkd@`, an officer office with **no head**, which is also the case where the Direct / Requires HOD question is never asked. The Registrar's Office (`ro@`) is the officer office that *does* have a head, so both branches exist. |
| 4 | A student staying outside hostel | **Done.** `dayscholar@smail…`, hostel genuinely NULL, straight to the Guest House Manager with the reason logged. |
| 5 | An MS/PhD student at Malhar, a B.Tech student at Saveri | **Done.** Nikhil Varma (PhD, Malhar Boys) and Arjun Pillai (B.Tech, Saveri Boys). Fathima Rasheed (MS, Tilang A Girls) was added as well, because that hostel has no Assistant Warden and is the only way to see the fallback. |
| 6 | Remove the accounts in the PDF | **Done.** `npm run seed:personas` deletes them where nothing points at them. Six could not be deleted — a booking or a `security_audit` row names them — and are **retired** instead: they cannot sign in and are off the picker. The reason is a real defect, now on the roadmap. |
| 7 | Populate the tables for the new accounts | **Done.** Profiles, units (9), hostels (7), `institute_students`, `institute_employees`, `institute_offices`, `institute_fcc`, `institute_wardens` and the official whitelist, in both seeds. |
| 8 | Mock authentication instead of the password form | **Done.** `/mock-login` rebuilt, `loginAs` added, the email and password fields removed from the sign-in card. `signInWithPassword` and `profiles.password_hash` are untouched below the interface. |
| 9 | Clean, choose a kind of user then the account | **Done.** Two steps: six kinds with a count and a line about how that kind's requests travel, then the accounts, each showing the chain its request would actually take with the people named. |
| 10 | Mail from `ghm@iitpkd.ac.in`, redirected to `student.iitpkd01@gmail.com` | **Done.** `MAIL_FROM` is now stated rather than inferred. Both were already intended and neither was happening: `MAIL_DRY_RUN` was on, and three `.env.local` values had trailing `# comments` that the env loader keeps as part of the value. SMTP authentication verified. |
| 11 | Saveri student → Saveri Assistant Warden, Warden copied → GHM | **Done.** `assistant_warden` and `deputy_warden` become working roles; `hostelWardenApproverIds` picks the most junior rank the hostel has and `hostelWardenCopyIds` copies the rest, through a new `hostel_warden` Copy-to rule so they are CC on every staff mail about the request. |
| 12 | All the original workflows correctly assigned | **Done, and nothing else changed.** `DEFAULT_APPROVAL_RULES` is untouched; what changed is who a `warden` stage resolves to, and the data behind the other routes (units with heads, offices with HOD units, a Faculty Advisor on both student bodies). The picker shows each account's resolved chain, which is how to check the rest. |

Two faults found on the way and fixed: `scripts/init-postgres.sql` named two
`booking_status` values (`PENDING_WARDEN_REVIEW`, `PENDING_FA_REVIEW`) that
migration 15 renamed and the code has never used — a database built from
that file would have refused every booking at those stages — and
`profiles_v` cannot be replaced with `create or replace view` once its
column list changes.

Clean: lint, typecheck, **648 tests** (39 new), build.

## Round of 7 November 2026 (second) - an audit of the booking path on PostgreSQL

> *"In my portal, the guesthouse booking logic is not working now. It shows
> please fix the highlighted error etc. Can you audit the whole code and let
> me know what is the issue and implement plan. Audit all the code and find
> out the bugs and logic fixes"*

| # | Item | Status |
| --- | --- | --- |
| 1 | Why the form says "Please fix the highlighted fields" | **Found and fixed.** The five `form_configs` rows in the owner's database are not form configurations and carry no `role`; trusted as saved configs, they produced a config with `role: undefined`, and `bookingTypeError` refused the booking on `booking_type`, which a student is never shown. `isStoredFormConfig` now ignores such a row. The rows are left in place for the owner to remove with **Reset to spec defaults**. |
| 2 | Audit the rest of the booking logic | **Two more faults found by driving the real actions on a throwaway database, both fixed.** Forwarding, rejecting, cancelling and allocating all failed on a text-into-uuid bind in `assignRoomsToCards`; no mail was ever queued because `enqueueEmails` sent NULL into two defaulted not-null columns. After the fixes the whole journey runs: submit, each stage forwarded by the right person, allocation, cancellation, mail. |
| 3 | A plan | **Written up** in [03-roadmap.md](03-roadmap.md) §2p - first of all, a test suite that runs on PostgreSQL. |
| 4 | *"For students… there is no need to select any guest house. This entire thing should not be visible for students"* | **Done.** The field and the note are gone from a student's form; the id travels in a hidden input and the server still enforces Bageshri. |

| 5 | *"Do the testing on real postgress db"* - on a fresh test database, the owner chose | **Done.** `npm run test:pg`: 39 checks of the real actions on PostgreSQL, rebuilt from `scripts/init-postgres.sql` every run, in CI on a `postgres:16` service. Each of the day's fixes undone in turn made it fail. |
| 6 | (found by item 5) A stay booked for earlier today can never be allocated | **Fixed.** `lapseDeadline` is now the end of the check-in day, or the check-out if sooner, so a request that could still be submitted can still be decided. |

| 7 | *"I don't want any case where an error belongs to a question that isn't on screen"* | **Done.** An error summary at the top of the booking form lists every problem, server refusals included, linked where the question is on screen. Browser journey written, not yet run. |
| 8 | `invalid input value for enum booking_status: "PENDING_WARDEN"` - *"update init.sql too"* | **Fixed.** `guesthousedb` still had the three old `_REVIEW` labels. `scripts/init-postgres.sql` now creates the enum only if missing and renames old labels in place; applied to `guesthousedb`. |

Clean: lint, typecheck, **661 tests** and **39 on PostgreSQL**. Build and e2e
not run: a dev server was up on :3000.

## Round of 8 November 2026 - the rates the move off Supabase left behind

> *"we had switched from a hosted Supabase database to a local postgres
> database. And after switching we havent populated it fully. What i want
> you to do is, go to the supabase database for which im providing the
> .env.local so that you can access it... just get the data like prices,
> which we havent populated yet so that we can get the website up and
> running. The data like users and all we have already populated, only
> stuff like prices need to be updated"* - and, of the two
> `NEXT_PUBLIC_SUPABASE_URL` lines, *"just find out which is correct and
> remove the other"*

| # | Item | Status |
| --- | --- | --- |
| 1 | Which of the two `NEXT_PUBLIC_SUPABASE_URL` lines is correct | **Done.** Answered from the keys beside them, not from preference: both JWTs carry `"ref":"azfdzrahtsikofzovmda"`, so the hosted URL is the one they authenticate against and `http://127.0.0.1:54321` belonged to no running instance. The local line is removed; the hosted one stays commented, with a note that it is kept only to read the old data from. |
| 2 | Get the prices out of the hosted Supabase project | **Done.** 31 tariff rows read over PostgREST with the service-role key, **read-only**. Three generations: the sheet of 2024-01-01, the Bageshri rise of 23 Sep, and the office's **Category I / II / III** sheet of 5 Nov 2026, which is what is charged today. |
| 3 | Populate the local database | **Done.** 22 room rates inserted into `guesthouse_dev`; the 9 meal rates already there were skipped on their unique scope. Verified with the real `resolveTariff` over every (guest house x booking type x requester role) combination - every one now resolves. |
| 4 | (found doing it) **Why** the rates were missing | **Fixed in the repository.** Not a half-finished copy: nothing had ever seeded a room rate into PostgreSQL. `scripts/init-postgres.sql` carried the sheet but resolved each room row's guest house with `(select id from guest_houses where name = …)` against the table it had just created empty, and `where (s.item <> 'room' or s.gh is not null)` then discarded all three. The guest houses used to follow from `supabase/seed.sql`, which went with Supabase. The sheet now lives in **`scripts/seed-reference-data.sql`** (`npm run seed:reference`), which creates the guest houses first; the block is gone from the schema file, replaced by a comment explaining the trap. |
| 5 | (found doing it) The room inventory was not the office's | **Fixed, with the owner's agreement.** Bageshri still had the dummy `B1`-`B10` and Hamsanandi ten rooms including an `A1`-`A3` block that does not exist, so three real Hamsanandi rooms could not be booked. Aligned with `lib/store/seed.ts`: Bageshri **renamed** to 201-307 (the holds point at the row id, so the demo bookings kept their rooms), the unreferenced `A1`-`A3` deleted, `B1`-`B4` and `C3`-`C4` added. 23 rooms, `total_rooms` recounted by the migration-33 trigger. |
| 6 | The `extra_bed` rate | **Open, and an office question.** There is none here and none in the hosted project - the office has never sent the figure, so a stay with an extra bed cannot be invoiced (`invoiceBlocker` refuses a charge no rate covers rather than printing ₹0). Recorded in [04-production.md](04-production.md) §3; `seed:reference` prints it on every run. |

Clean: lint, typecheck, **661 tests** and **39 on PostgreSQL** - the latter
matters because it loads `scripts/init-postgres.sql`, which this round
edited. Build and e2e not run: nothing in the round touches a component.

---

## Round of 8 November 2026 (second) - the Supabase project becomes the shared database

Asked, over three messages: whether a booking made from `localhost` on the
owner's laptop would be visible to their collaborators; whether Supabase or
the local database is the better place to test before the institute's database
exists; and then *"I want this same database in supabase and set the same
supabase we were using till now... Issue is that the entire schema is
different in supabase"*, with `.env.local` to be repointed and the local URL
commented out.

| # | Item | Status |
| --- | --- | --- |
| 1 | Would a collaborator see a booking made on `localhost`? | **Answered: no**, and for two independent reasons that both had to be fixed. The data was in a PostgreSQL on that laptop, bound to loopback. And `next dev` *does* bind `0.0.0.0`, so the LAN could reach the pages - but `next.config.ts` derives `serverActions.allowedOrigins` from `APP_URL` (`http://localhost:3000`), so a submission from any other origin was refused. Browsing worked; booking did not. What makes a booking shared is the **database**, not where the app runs. |
| 2 | Supabase or local, for now? | **Answered: Supabase, as a managed PostgreSQL over `DATABASE_URL`** - not the deleted `SupabaseStore`, which is not coming back. The reason is the institute migration: the hosted project and the institute's database are both plain PostgreSQL behind the same `PostgresStore`, so moving between them is one line of `.env.local`. |
| 3 | "The entire schema is different in supabase" | **Checked and wrong.** Every column of both compared (psql against PostgREST's OpenAPI): **387 vs 386**, the single difference `profiles.password_hash`. Same 34 tables, same 2 views. |
| 4 | (found doing it) The **data** had forked | **Named before anything was touched, and the owner chose.** The hosted project held 35 bookings, 61 guests, 98 logs and **the only 8 invoices ever issued**; the laptop held 35 profiles against 14, **9 `units` against 0** (so HOD approval and office heads resolved to nobody on the hosted project), and the whole `institute_*` directory. The owner chose the laptop as the truth. |
| 5 | Put the local database into the Supabase project | **Done.** Hosted `public` schema backed up, dropped, recreated with `btree_gist` and the four Supabase role grants, and restored from the laptop's dump. The only restore error was `schema "public" already exists`, from the dump's own `CREATE SCHEMA`. |
| 6 | Verified | **34 tables, 2 views, 34 triggers, 2 exclusion constraints, 79 foreign keys**; all 24 checked tables holding exactly what local holds; `PostgresStore` reading over the pooler with SSL; **all 36** (guest house x role x booking type) room rates resolving through the real `resolveTariff` at the Category I/II/III figures; two overlapping holds on one room **refused** by `room_holds_no_overlap_guard` inside a rolled-back transaction; `/`, `/guidelines`, `/sign-in` and `/contact` all 200. |
| 7 | `.env.local` | **Done.** `DATABASE_URL` is the session pooler; **`DATABASE_SSL=true` and `DATABASE_SSL_REJECT_UNAUTHORIZED=false`** are new and required (Supabase presents its own CA, which node-postgres rejects by default; `lib/db/client.ts` already reads both). The local URL is commented directly below, so going offline is uncommenting one line. The password is recorded by name and location only, in [05-credentials-and-security.md](05-credentials-and-security.md). |
| 8 | (found doing it) Three stale or trap-laden things | **Fixed or recorded.** `AGENTS.md`'s HTTP smoke-test recipe named `DEV_LOGIN` and a `gh_mock_user` cookie that **no longer exist in the code**, and `/my-bookings`, which is `/dashboard`; corrected. `server-only` throws under `tsx` unless run with `NODE_OPTIONS="--conditions=react-server"`. `pkill -f "next dev"` kills the shell running it, because the pattern matches that shell's own command line. The last two are in [22-running-and-testing.md](22-running-and-testing.md) Part 2. |

Clean: lint, typecheck, **661 tests** and `npm run build`. `npm run test:pg`
not re-run - it rebuilds its own `gh_test` database and this round changed no
code. The pre-migration dump of the hosted project is kept outside the
repository, in `~/guesthouse-db-backups/`; **the 8 invoices now exist only
there.**


---

## Round of 9 November 2026 - the shared database, made usable

Not a requirements round: two runtime errors pasted in by the owner, both
consequences of the 8 November move to one shared database, neither of them a
fault in the database itself.

| # | What happened | Status |
| --- | --- | --- |
| 1 | `password authentication failed for user "postgres"` on `/mock-login`, which is the only door into the portal | **Fixed.** `.env.local` held the literal `:<password>@`. The previous round's closing message gave the owner a line to send a collaborator, with `<password>` as a placeholder; it looked like configuration and replaced the working password. **Caused by an agent's own output**, so the remedy is a wording rule - a placeholder inside a connection string reads `PASTE_PASSWORD_HERE` - and not a code change |
| 2 | The commented local `DATABASE_URL` the owner had asked for on 8 Nov, and the comments around it, had been lost in their own edit of the file | **Restored**, along with removing a stray `# LEAVE UNSET IN PRODUCTION` line that had drifted above `DATABASE_URL` from `MAIL_REDIRECT_ALL_TO` |
| 3 | `(EMAXCONNSESSION) max clients reached in session mode - pool_size: 15`, on `/book` | **Fixed, two causes.** The session pooler's 15 clients are **per project**, not per developer, and the pool asked for 20; and Turbopack rebuilt the module-level pool on every hot reload, each old one holding its idle connections |
| 4 | Which pooler the app should use | **Decided: the transaction pooler, 6543.** The session pooler stays, commented, for `pg_dump` / `psql` / DDL. The 8 Nov round had chosen 5432 and the notes said to avoid 6543 - that row is rewritten |
| 5 | Whether transaction mode breaks anything | **Verified, not assumed**: 25 concurrent queries, `BEGIN`/`COMMIT` on a pooled client, plpgsql functions, and `room_holds_no_overlap_guard` still raising **`23P01`** - the error `RoomClashError` reads. Nothing in `lib/` or `app/` uses `LISTEN`, advisory locks, session `SET` or runtime DDL |
| 6 | A pool ceiling somebody can set per deployment | **Added**: `DATABASE_POOL_MAX`, default 10 |
| 7 | Checks | `lint`, `typecheck`, **661 tests**, `build` clean; **40 x 200** on 40 concurrent requests to `/mock-login` |
| 8 | Anything written to the shared database | **Nothing**, beyond one transaction that was rolled back |

The first exclusion-constraint test of the round was **invalid** - it deferred
the constraint and then rolled back, so nothing was checked - and was redone.
Recorded because a test that cannot fail is worse than no test.


---

## Round of 9 November 2026 (second) - real Gmail, and no mail to addresses that do not exist

Not a requirements round. The owner wanted to know whether the portal's mail
actually reaches a real mailbox, which the redirect made impossible to see.

| # | What was asked | Status |
| --- | --- | --- |
| 1 | *"dont redirect mails to student.iitpkd01@gmail.com"* | **Done.** `MAIL_REDIRECT_ALL_TO` commented out in `.env.local`, not deleted - restoring it is one character |
| 2 | *"For invalid mail ids... just dont send the mails, Like i dont want errors due to that invalid mail ids"* | **Done**, as a new send-time filter `MAIL_ALLOWED_RECIPIENTS` (`lib/mail/deliverable.ts`): an address not on the list is **dropped, not failed**, and a message with nobody left is **settled with a note** rather than retried. 13 new tests |
| 3 | Saveri student = `142301026@smail.iitpkd.ac.in` | **Not as asked, and deliberately.** A **real account** already held that address on the shared database (3 bookings, 3 log entries); the repair's guard refused to rename a demo persona onto it. Instead that account was given the **Saveri Boys** `institute_students` row it had never had - it had no hostel, so no Assistant Warden, so its requests skipped the stage this test is for |
| 4 | Saveri Assistant Warden = `student.iitpkd01@gmail.com` | **Done** - the account that decides |
| 5 | Saveri Warden = `muhamed.rizwan2222@gmail.com` | **Done** - the account that is copied |
| 6 | Guest House Manager = `muhamed.rizwan2458@gmail.com` | **Done** - the account that allocates |
| 7 | *"We can change it back temporarily later"* | **Three places, listed** in [99-recent-changes.md](99-recent-changes.md): the `.env.local` line, the two seeds, and the repair script. Reverting the seeds without the repair makes `npm run seed:personas` retire three accounts |
| 8 | Checks | The chain computed from the live store delivers to all four and **drops** the Deputy Warden's fake address; Gmail **authenticates** (`nodemailer.verify()`, nothing sent); `lint`, `typecheck` and **44** mail/seed-parity tests clean |

The **Deputy Warden was left on its fake address on purpose**: it is the one
rank in that office with no real inbox, so it is the live proof that the allow
list drops an address out of a CC list rather than failing the message.

> This round shared the working tree with another session's unfinished work
> (room classes, tariff categories, migration 36). **7 unit tests fail on
> those changes** - `advance_booking_months` 6 -> 1 and a changed roll number -
> and belong to that round, not this one.


## 11 November 2026 - the owner's reports, one at a time

Sent while work was in progress; each committed on its own.

| Item | Status |
| --- | --- |
| "The copy to email feature at the bottom of new booking isnt working" | Done - the address was dropped by `MAIL_ALLOWED_RECIPIENTS` (config); the row now names dropped addresses, and an allowed Cc is no longer skipped when the To is dropped (code) |
| "Something went wrong while allocating rooms" | Done - migration 36 was missing on the shared database; applied with `seed:reference` at the owner's word; the error now names a missing column |
| "Make type of booking more visible in review panel of guest house manager, [Personal/Official]" | Done - a solid `BookingTypeTag` on the queue and the allocate dialog; supersedes 10 Nov's "weight, not a badge" there |

## 10 November 2026 - seven corrections from the owner

Sent as one list the morning after the meeting round was committed, and
**committed one change at a time** at the owner's request, so a limit
mid-round leaves a checkpoint.

| Item | Status |
| --- | --- |
| Different colours per guest house on the GHM console | Done - four tokens of their own, on the switcher chip and the console caption; identity never state |
| Type of Booking more visible in the GHM review | Done - leads the queue cell, the allocate dialog's header and the record, by weight not a badge |
| Issue & print and Mark Paid in green | Done - `variant="occupy"`, the desk's existing green |
| Invoice number more noticeable | Done - 14pt bold on the PDF, its own serif line in the dialog |
| Don't show every category for a personal booking | Done - personal -> I, official -> II and III; **alumni keep all three**, the office's sheet being silent on them |
| 14 days max for everyone, limited in the check-out calendar | Done - **every exemption withdrawn**, including the meeting's own `official` one from the day before; the cap is the calendar's `max` |
| Calendar-only date input, no typing | Done - `DateField` on the booking form, the meal picker and Manage |

Two of these **reverse earlier instructions** and are recorded as
supersessions: the stay cap (the meeting of 9 Nov had exempted official
bookings) and the category list (which the same round had just made show all
three). Both are in [02-decisions.md](02-decisions.md).

Left for the office: whether an **alumni** stay has a category of its own, and
four remaining native date inputs that browse or filter rather than book.

## 9 November 2026 - consolidated meeting decisions, continued after Claude's limit

The owner supplied the original consolidated prompt and Claude transcript and asked to continue. The working tree already contained most UI/schema work plus a separate mail round.

| Requirement | Result |
| --- | --- |
| Campus classification and scholar spouses | Existing NULL-hostel route retained; roll-based spouse restriction enforced server-side |
| GHM/caretaker authority | Existing desk authority retained; official/alumni invoice draft and issue denied to caretaker |
| Inventory and VIP configuration | Additive sixteen-room Hamsanandi with eleven general, three reserved, two Director-only; Bageshri IDs preserved; dynamic VIP email/role settings |
| One-month window, fourteen-day ordinary stays, FCFS, cancellation | Implemented in shared rules/actions/UI; official booking-type duration exemption and 24-hour requester notice |
| Manager tariff and duration decisions | Required category at allocation, category rate editor, original dates, audit and requester notification; booking-type changes refused |
| Sidebar and guidelines | Read-only category sheet, catering timetable, inline Dos and Don'ts, configurable document link |
| Availability and consistency | Eligibility checked at submission/allocation/reassignment; requester counts exclude restricted rooms and totals |
| Ambiguous inputs | PDF, reservation dates, cap scope, alternate room labels and legacy alumni type documented in roadmap |

Shared-database deployment was not performed. The separate mail/account work was preserved.


---

## Round of 9 November 2026 (third) - the shared database, on a laptop

Not a requirements round, and no code changed: a deliverable plus the
instructions for using it.

| # | What was asked | Status |
| --- | --- | --- |
| 1 | A dump of the Supabase database for another laptop's local PostgreSQL | **Done.** `~/guesthouse-db-backups/guesthouse-shared-2026-11-09.sql` (+ a 48 KB `.gz`), outside the repository - it holds 35 real profiles and four working mailboxes |
| 2 | Instructions for using it | **Done.** `RESTORE-README.md` beside it, plus `restore-shared-db.sh`, which verifies itself and **exits non-zero unless it finds exactly 2 exclusion constraints** |
| 3 | *"idk from which commit"* - which changes the target still needs | **Answered by not needing an answer.** The script drops and replaces the `public` schema, so the target's prior state is irrelevant. Stated cost, at the top of the README: anything existing only on that laptop is lost |
| 4 | Making it actually restore | **Four fixes inside the dump.** The source is PostgreSQL **17.6** and the laptops are **16.15**, so a raw dump cannot restore on them at all: `\restrict`/`\unrestrict` and `SET transaction_timeout` abort within 15 lines, the dump's `CREATE SCHEMA public` clashes with installing `btree_gist` first, and `search_path = ''` loses both exclusion constraints *silently* |
| 5 | Confidence | **Test-restored** into a throwaway PostgreSQL 16.15 database: exit 0 with no errors, **all 34 tables** matching the source's row counts, and two overlapping room holds **refused** with `conflicting key value violates exclusion constraint "room_holds_no_overlap_guard"`. The script was run end to end, then the test database dropped |
| 6 | Which code to pair with it | The commit this laptop is on. **Migration 36 is applied nowhere** - not on the shared database and so not in the dump - so a branch expecting `rooms.room_class` or `tariffs.tariff_category` works against neither |

> A first structural comparison read **79 foreign keys and 34 triggers** on the
> source against **49 and 22** on the copy, which looks like data loss. The
> query was wrong, not the dump: those catalogues span every schema, and the
> hosted project carries Supabase's own `auth`, `storage` and `realtime`
> schemas that a `--schema=public` dump never touches. Scoped to `public`,
> both sides read 49, 22, 215 functions and 118 indexes.


---

## Round of 18 November 2026 - desk lifecycle powers

| # | What was asked | Status |
| --- | --- | --- |
| 1 | Developer, GHM and Caretaker should edit check-in and check-out to past dates | **Done.** Developer added to `LIFECYCLE_ROLES`; GHM and developer bypass `occupancyNotStartedError` (the timing check). The caretaker already had lifecycle access but stays bound by the 2-hour grace window. Past-date editing in `moveCheckInAction` and `extendStayAction` was never restricted by the operations code - the blockers were the timing check and the developer's exclusion from lifecycle roles |
| 2 | GHM and Developer should be able to check out a room at any time | **Done.** `MANAGER_EXTRA_TRANSITIONS` allows APPROVED -> VACATED for `hasFullBookingAccess` roles (GHM and developer). The UI shows "Mark as Vacated" for official stays and "Check out & settle" (the invoice dialog) for personal stays. The caretaker's path is unchanged: APPROVED -> OCCUPIED -> VACATED only |

---

## Round of 23 November 2026 - chain meal booking, staff-for-faculty, on-behalf config, invoice layout

| # | What was asked | Status |
| --- | --- | --- |
| 1 | Chain booking for meals - pick a date range instead of adding dates one by one, with Saturday/Sunday opt-in | **Done.** `chainMealDates()` in `lib/meals.ts`, collapsible fieldset in `MealDatesPicker` |
| 2 | Non-teaching staff booking on behalf of faculty - searchable dropdown, faculty's options, faculty CC'd | **Done.** `lib/staff-booking.ts`, `lib/staff-booking-server.ts`, `FacultySearch` component, `for_faculty` param in `createBooking` |
| 3 | Remove official booking type from non-teaching staff self-booking | **Done.** `bookingTypesForUser()` in `lib/booking-types.ts` returns `["personal"]` for non-teaching staff |
| 4 | Configurable on-behalf booking: GHM picks which non-teaching staff can be booked on behalf of, and who may do it | **Done.** `on_behalf_config` table, `lib/on-behalf-config-server.ts`, console section at `/admin/on-behalf`, `for_staff` param in booking flow. **Migration 37 not yet written.** |
| 5 | Invoice PDF layout: non-personal bookings use a different column order and section headings | **Done.** `booking_type` added to `buildInvoiceDocument` snapshot; `lib/invoice-pdf.ts` layout branches on it |
| 6 | Add Special Lunch as a fourth meal type | **Done.** `MealKey` expanded to include `"special_lunch"`, `MEAL_KEYS` now 4, shares Lunch's serving window, `BASE_MEAL_KEYS` stays at 3 for Settings. Migration 37 widens the `tariffs.item` CHECK constraint. All 726 tests updated and passing |
| 7 | Meal Booking Logs page for the desk to view and invoice dining bookings by week or month | **Done.** `/manager/meal-logs` - approved and vacated meals-only bookings filtered by last meal date in a week/month window, with invoice status and Invoice button. Linked from both consoles |

## Round of 25 November 2026 - enforce profile-aware self-booking types

| # | What was asked | Status |
| --- | --- | --- |
| 1 | Remove Official booking from a non-teaching employee's own profile while preserving every existing on-behalf case | **Done.** The profile-aware booking-type list is passed to the form and the shared client/server schema context. A non-teaching employee cannot submit Official for their own profile; faculty booking on behalf of faculty remains Official-only, and configured staff-target options remain unchanged. |

## Round of 25 November 2026 (later) - restrict non-teaching on-behalf targets

| # | What was asked | Status |
| --- | --- | --- |
| 1 | Allow only Personal when booking on behalf of a non-teaching employee | **Done.** `onBehalfBookingTypes(target)` now returns `["personal"]` for non-teaching staff targets. The same target-specific list drives the picker label, form, debit-head context and server validation. Faculty targets remain Official-only, including when a non-teaching employee is the booker. |

## Round of 4 December 2026 - QR code fix, self-cancellation mail, document attachments

| # | What was asked | Status |
| --- | --- | --- |
| 1 | TOTP QR code not scanning in Google Authenticator | **Done.** Three bugs in `lib/qr.ts` fixed: RS coefficient order, data placement direction, format info second copy (14→15 positions) |
| 2 | Self-cancellation should send a confirmation mail to the requester | **Done.** New event `booking.cancellation_requested.requester`, template, threading, template-config |
| 3 | Sanction document (Special Budget) should be attached to notification emails | **Done.** `MailAttachmentRef` extended with `document` kind; attached to reviewer submission, forwarding and desk allocation mails |
