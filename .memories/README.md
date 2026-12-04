# IIT Palakkad Guest House Portal — project memory (start here)

This folder is the project's memory: everything a new person, or a new AI
chat, needs to pick the work up as if they had been here all along.

**Fifteen files, each with exactly one job.** Reorganised on **10 Oct 2026**
from twenty-five, which had grown overlapping and inconsistent: a round would
be written up in three files and only one of them updated. The rule now is
**one fact, one home** — if two files would both want a fact, the one named in
the file map below owns it and the other links to it.

Two files at the repo root load automatically into every agent session and
point here. **`CLAUDE.md`** carries the *process* - read this folder before
planning, update it before finishing, run `npm run check:memories`.
**`AGENTS.md`** carries the terse list of hard rules about *the code*. This
folder is the reasoning, the configuration and the history.

---

## For a new chat: read in this order

1. **This file** — the project in one screen, the file map, the glossary.
2. **[99-recent-changes.md](99-recent-changes.md)** — what the last round did
   and left open.
3. **The product as configured:**
   [10-roles-and-workflows.md](10-roles-and-workflows.md) (who does what, where
   a request goes, what mail it sends) and
   [11-booking-forms.md](11-booking-forms.md) (what each form asks, what is
   mandatory, what the academic record locks).
4. **[03-roadmap.md](03-roadmap.md)** — what is left — and
   **[04-production.md](04-production.md)** — what a production build needs.
5. Anything else from the file map, when the task touches it.

Before changing code, also read `AGENTS.md`. The Next.js 16 note at its top
matters: the APIs differ from older versions, and the docs are in
`node_modules/next/dist/docs/`.

---

## The project in one screen

**What it is.** A booking and multi-stage approval portal for IIT Palakkad's
two guest houses, **Bageshri** (10 rooms, no kitchen) and **Hamsanandi**
(13 rooms, serves meals), plus the guest house's public website. Requesters —
students, faculty and staff, institute offices, the two IAR offices, and
(through their Faculty Advisor) clubs and councils — submit bookings; each goes
through its own approval chain — **which the Guest House Manager edits from the
console** — and ends with that manager, who allocates real rooms on a visual
grid. A **caretaker** runs reception. A
**developer** console reconfigures almost everything without code.

**Who.** Built by students for the institute's Administration Section and the
guest house office, who send numbered lists of corrections worked through one
by one ([01-background.md](01-background.md)). Repository
`github.com/DevMittal09/GuestHouseIIT`, branch `main`; local git identity
`Rizzwan285`.

**Stack.** Next.js 16 (App Router, Turbopack) · React 19 · TypeScript ·
Tailwind v4 · shadcn/ui · zod 4 · react-hook-form · PostgreSQL (direct via
`pg`, or a JSON mock store) · nodemailer · jsPDF · Vitest · Playwright.
**Node 22 or newer**; see the root [`setup.md`](../setup.md) for runtime and
deployment requirements.

**Latest, 4 Dec 2026:** Developer error log — new console section recording every failed server action (migration 38, `logActionError` wired into ~20 catch blocks). See [99-recent-changes.md](99-recent-changes.md).

**Status, 8 Nov 2026 (historical).** The current round found what the move off Supabase
had left behind: `guesthouse_dev` held nine meal rates and **no room rate at
all**, so the booking form's tariff panel read "no rates published" and no
invoice could be issued. Nothing in the repository had ever seeded one -
`scripts/init-postgres.sql` named each room rate's guest house with a
subselect against the table it had just created empty. The office's sheet was
read out of the hosted project and applied (the **Category I / II / III**
rates of 5 Nov 2026), the sheet moved into a new
**`scripts/seed-reference-data.sql`** / `npm run seed:reference` that creates
the guest houses first, and the **room inventory** was aligned with the
office's own - Hamsanandi had ten rooms where it has thirteen.

The round before rebuilt the demo accounts as
**one per kind of user** (29 of them, seeded into both stores and held
together by a parity test), brought back **Mock Authentication** as a
two-step picker that computes each account's real route, and made the
institute's three hostel appointments - **Assistant Warden, Deputy Warden,
Warden** - three working roles: the most junior decides, the rest are
copied. Mail now really is sent from `ghm@iitpkd.ac.in` and redirected to
the test inbox; it had been silently off.

Before that: feature-complete for every workflow specified; taken
through a ten-phase production-readiness programme, **twelve** rounds of the
office's corrections and the owner's **thirteenth and fourteenth lists**,
**five** design passes,
the round that put **the approval workflow itself in the manager's hands**
(Console -> Approval Workflow), and two rounds preparing the institute's
**user import** - which closed a GoTrue door the portal had never used and
gave the import an **undo**. **The previous no-code round was the plan for turning
Google sign-in on** ([`GOOGLE-SIGN-IN.md`](../GOOGLE-SIGN-IN.md)), which found
the flow already built, three places in the repository saying it was not, and
two defects worth fixing before it is switched on. **The current documentation-only
round adds the root [`setup.md`](../setup.md)**, a consolidated guide to
implementation, dependencies and deployment. The round before the Google plan was
the landing page, asked for a
third time in one day.** The hero's wash goes to **78%**, its title becomes
**Guest House Portal** in **bold** (the institute's name is kept, in full, in
the tracked saffron line above it), and the page under it gains **an opening
statement computed from the store**, an **ink amenities band with saffron
icons**, a **twelve-column gallery mosaic** and **one ruled plate** for the
two guest houses. The ban on shadows, gradients, pills and 16px radii held:
all of it was bought with composition, ground, type and one accent colour.
**The two briefs before it, the same day**, were the **Taramani Guest House
(IIT Madras)** pass - the header becomes **one opaque charcoal bar on every
page** with its links centred, and across the whole application **no rule
runs under any heading** and **whatever is selected is filled, never
underlined** - and a functional one: **LDAP comes off the sign-in page** (one
button into the account picker; the action and the directory untouched), two
rule sentences come off the booking form, a count reads **"Current bookings:
1"**, and the manager's console **stops drawing a list with nothing in it**. The round before it made
the landing page cinematic: a **full-viewport hero** with no visible controls
(click the photograph to pause). The round before it was no code at all -
[`DATA-REQUEST-AND-IMPORT.md`](../DATA-REQUEST-AND-IMPORT.md), what to ask the
institute for per kind of user. The one before that was nine items about the booking page: the
**tariff categories move to a panel on the right and become a question**
(choosing one writes the guest house and the booking type, which is what the
rate is resolved from), **Guest Details stands above Meal Booking**, meals are
asked as **Yes / No**, the nav offers **Room Booking** and **Meal Booking**
separately, My Bookings is **Current, Upcoming and Previous**, and a student
whose **hostel is NULL** goes straight to the Guest House Manager - explicitly,
with a **day scholar** persona to test it. The round before it was three
things the office had asked for and found missing: the manager's **rates may
only start in the future** (the form had defaulted to today), every desk list
and the invoice dialog **name the guest house** they are billing for, and **a
guest house with no kitchen prints no dining section** on its invoice
(version 5). Before those came the office's photographs - eleven new ones, the **first two the site is
allowed to name** - and, over the rest of that day, a **hero slideshow** in
iitpkd.ac.in's style with its Previous / Pause / Next controls, a home page
stripped back to centred plain type beneath it, and the two booking doors
reduced to a centred card with **no photograph and no demo credentials printed
on them**. The round before those was the office's twelfth list (the contact
number is the manager's, free rooms are counted in green, past dates are
greyed out of the week and month views, the privacy consent tick is gone, and
**bookings open six months ahead**). **Not deployed for real use** — everything that first deployment needs is in
[04-production.md](04-production.md), and the gates are
[03-roadmap.md](03-roadmap.md) §1. The portal now uses **direct Postgres** (no
Supabase). The schema is `scripts/init-postgres.sql` and `npm run
check:migrations` verifies a live database has everything it needs.

**Signing in** is **Google OAuth, or Mock Authentication** - the account
picker at `/mock-login`, rebuilt on 7 Nov 2026 as two steps (the kind of
user, then the account) with each account's **real route** computed beside
it. LDAP was removed on 2 Nov 2026 and the email-and-password form came off
the card on 7 Nov; both still exist below the interface.
[05-credentials-and-security.md](05-credentials-and-security.md) Parts 1-2.
**The Google flow is built and verified, only unconfigured** - don't rebuild
it. Turning it on is [`GOOGLE-SIGN-IN.md`](../GOOGLE-SIGN-IN.md) at the repo
root, which also carries the two defects to fix first: the account lookup
scans **every** profile (inefficient at scale — [03-roadmap.md](03-roadmap.md)
gate 12), and the start leg's `hd` hint may keep every `@smail` student out
of Google's account chooser.

**Numbers.** 13 roles (12 active) ·
13 booking statuses · 9 debitable heads, mapped across **34 office mailboxes** ·
**29 demo accounts** · 6 demo bookings · 23 real rooms · **25 photographs** ·
**737 unit tests** · **39 PostgreSQL checks** · 50 end-to-end journeys ·
16 console sections · **5 invoice layout versions** · **34 tariff rows** (the
office's Category I / II / III sheet plus special lunch, in force from 5 Nov
2026) · **4 meal types** (breakfast, lunch, special lunch, dinner).

---

## File map — and who owns what

**Numbers group the files; they are not a reading order.** `0x` is history and
plans, `1x` is the product as configured, `2x` is engineering, `99` is now.

| File | Owns — and nothing else does |
| --- | --- |
| [README.md](README.md) | This index: the project in one screen, the file map, the glossary, the maintenance contract, the headline numbers |
| [01-background.md](01-background.md) | The problem, the people, the build timeline, and **every requirement list the institute sent, with the status of each item** |
| [02-decisions.md](02-decisions.md) | **Why** anything is the way it is: every decision, what it cost, what was rejected, and what later reversed it. Append-only, with dated *Superseded* notes |
| [03-roadmap.md](03-roadmap.md) | **What is open**: the gates before real bookings, loose ends per round, thin tests, accessibility, features likely to be asked for next |
| [04-production.md](04-production.md) | **The production build**: the checklist of what it needs, the office's debitable-heads spreadsheet verbatim, how to deploy and operate it, and what must still be settled with the institute |
| [05-credentials-and-security.md](05-credentials-and-security.md) | **Every login** (dummy LDAP accounts, console password, 2FA), how sign-in works and how to switch to the real directory, **every secret by name and place — never a value**, every environment variable, and what protects the portal |
| [10-roles-and-workflows.md](10-roles-and-workflows.md) | **Every role** — sign-in, landing page, menu, what they can and cannot do, who opens which console section — **every approval pipeline**, the statuses, the desk's lifecycle, and **every automatic mail** with its To and CC |
| [11-booking-forms.md](11-booking-forms.md) | **Every booking form**: fields per role (required / optional / hidden), booking and service types, debitable heads, every rule checked on submission, and the **academic record** that fills and locks part of it |
| [12-settings-and-defaults.md](12-settings-and-defaults.md) | Every configurable value, its default, who may change it; the values fixed in code; what the environment switches |
| [13-billing-and-dining.md](13-billing-and-dining.md) | Tariffs, invoices, GST per section, payments, additional charges, dining |
| [14-public-site-and-ui.md](14-public-site-and-ui.md) | The public website, the design tokens and primitives, the copy rules, sign-in pages, photographs, the map |
| [20-architecture.md](20-architecture.md) | **How it is put together and why** (two stores, one auth seam, config-driven forms, institute time, holds in the database) and **where the code for each feature lives** |
| [21-database.md](21-database.md) | Tables, enums, RLS, storage, **all 34 migrations**, the one-off repairs, resetting data |
| [22-running-and-testing.md](22-running-and-testing.md) | Running locally, mock vs hosted database, the test suites, every way of verifying a change — and **every error already hit, with its cause and fix** |
| [99-recent-changes.md](99-recent-changes.md) | **Only the most recent round** — replaced, never appended |

### Boundaries that are easy to get wrong

- **Open work goes in [03-roadmap.md](03-roadmap.md); production prerequisites
  go in [04-production.md](04-production.md).** The roadmap names a gate and
  links; it does not restate the checklist.
- **[02-decisions.md](02-decisions.md) holds the reasoning;
  [01-background.md](01-background.md) holds the ask and its status.** Both
  cover the same rounds, from different sides. Neither narrates the round a
  third time — that is what [99-recent-changes.md](99-recent-changes.md) is
  for, and it is replaced each round.
- **Secrets and environment variables live once**, in
  [05-credentials-and-security.md](05-credentials-and-security.md).
  [04-production.md](04-production.md) says only *which* of them production
  must set.
- **"Deliberately not built" stays with its feature** (its file, or
  [02-decisions.md](02-decisions.md)); **"still to do" goes to the roadmap.**

---

## Keeping this folder true

This is the part that failed before. A round would touch the forms, the mail
and the database, and only `99-recent-changes.md` and one product file would be
updated. **Work the table, not your memory.**

### After every round, always

0. Re-read the five steps here. `CLAUDE.md` at the repo root says to, and
   says why: working from memory is what let the folder drift.
1. **Replace** [99-recent-changes.md](99-recent-changes.md) with the new round.
   It is never appended to.
2. **Append** the reasoning to [02-decisions.md](02-decisions.md), and add a
   dated *Superseded* note under any older entry this round reverses.
3. **Add the round to [01-background.md](01-background.md)** — a section with
   what was asked and the status of each item, plus a row in *The build at a
   glance*.
4. **Update [03-roadmap.md](03-roadmap.md)**: strike what is done, add what the
   round opened.
5. **Run `npm run check:memories`** — it fails if a file is missing, a stray
   file appears, or a link in this folder points at nothing.

### And then, whatever the round touched

| If the round changed… | Update these as well |
| --- | --- |
| What a role may do, or an approval route | [10-roles-and-workflows.md](10-roles-and-workflows.md), `AGENTS.md` — and, if the **routes themselves** change shape, [12-settings-and-defaults.md](12-settings-and-defaults.md), since `rules.approval` is a Setting |
| A booking-form field, or a submission rule | [11-booking-forms.md](11-booking-forms.md), [12-settings-and-defaults.md](12-settings-and-defaults.md) if it is configurable, `AGENTS.md` |
| An automatic mail, its recipients or its thread | [10-roles-and-workflows.md](10-roles-and-workflows.md) Part 3 |
| A tariff, an invoice or a payment rule | [13-billing-and-dining.md](13-billing-and-dining.md) |
| A Setting, a default, or a floor under a Setting | [12-settings-and-defaults.md](12-settings-and-defaults.md), [04-production.md](04-production.md) §3 if the office must fill it in |
| A migration | [21-database.md](21-database.md), [04-production.md](04-production.md) §5, **and `scripts/check-migrations.mjs`'s `MARKERS` table** - with `kind: "sql"` and the query to run when PostgREST cannot see what it added (a function, a trigger, a policy, an index) |
| A new persona, password or secret | [05-credentials-and-security.md](05-credentials-and-security.md) |
| An academic-record field or dummy record | [11-booking-forms.md](11-booking-forms.md) Part 2 **and `lib/academic/mock-source.ts`** |
| Anything on the public site, or a design token | [14-public-site-and-ui.md](14-public-site-and-ui.md) |
| Where a feature's code lives, or a new module | [20-architecture.md](20-architecture.md) Part 2 |
| A new error you had to diagnose | [22-running-and-testing.md](22-running-and-testing.md) Part 2 |
| A file the office sent (a spreadsheet, a CSV) | Keep it **verbatim** in the file that uses it, and say where the transcription in code is |
| How a round should be *worked* (not what the code does) | `CLAUDE.md` at the repo root, and this contract |

**Never put a real secret in this folder** — it is pushed to GitHub.

---

## Where to look for a rule

By topic, not by module. The detailed rule → code table is in
[10-roles-and-workflows.md](10-roles-and-workflows.md) ("Where each rule
actually lives").

| Question | File |
| --- | --- |
| Who approves this, and in what order? | [10-roles-and-workflows.md](10-roles-and-workflows.md) — a default the manager can change at Console → Approval Workflow |
| Why is a field mandatory for one role and not another? | [11-booking-forms.md](11-booking-forms.md) |
| Which budget may this requester charge? | [11-booking-forms.md](11-booking-forms.md), and [04-production.md](04-production.md) §2 for the per-office table |
| What is this limit, and who can change it? | [12-settings-and-defaults.md](12-settings-and-defaults.md) |
| How is a room kept from being double-booked? | [20-architecture.md](20-architecture.md), [21-database.md](21-database.md) |
| Which module implements this rule? | [20-architecture.md](20-architecture.md) Part 2 — the feature → file map, which absorbed the rule → module table this index used to carry |
| Why was it done this way? | [02-decisions.md](02-decisions.md) |
| It is broken and the error looks familiar | [22-running-and-testing.md](22-running-and-testing.md) Part 2 |

---

## The product in brief

| Role | Does |
| --- | --- |
| Student | Books family (personal), **Bageshri only and no meals**, parents taken from their academic record → the **Assistant Warden** of their hostel, with that hostel's **Warden and Deputy Warden copied** (7 Nov 2026) → manager. A hostel with no Assistant Warden falls to its Deputy Warden, then its Warden. **No hostel on the profile → straight to the manager** (17 Oct 2026): a day scholar has no warden, and the booking's log says so |
| Faculty / staff (`employee`) | Official → **HOD** → manager; personal → manager; meals only; **as Faculty Advisor** of a council or club when named in the console → straight to the manager |
| Official (whitelisted office) | Direct → manager, or **Requires HOD approval** - asked only where an HOD is set for the office; exempt from the booking window and the stay cap |
| Club / fest / council account | **Cannot book** — its Faculty Advisor books for it; it sees the bookings and gets the mail |
| IAR Student Cell | Books **for an alumnus** only → **IAR Office** → manager |
| IAR Office | Books (official / alumni) **and** approves the Student Cell |
| Assistant Warden, Deputy Warden, Warden | The institute's three hostel appointments, now three roles (`HOSTEL_WARDEN_ROLES`). The **most junior rank the hostel has decides**; the rest are **copied** on every staff mail about the request. All three land on `/warden` and see their hostel's archive. The deciding warden sees each student's academic record and a check of the parents on the request against it |
| HOD, council secretary | Approve by queue; both are **an appointment in the console, not a role** |
| **Guest House Manager** | Final approval by **allocating rooms**; the whole desk, including an earlier or later check-in; books for guests; invoices with additional charges; reinstates a **Missed** request; **edits the approval workflow itself**; 11 console sections |
| Guest House Caretaker | Reception: check-in and check-out, moving a stay's dates, invoices |
| Developer | The whole console (15 sections), behind a password and TOTP |

Every booking: a **debitable head** is mandatory **except on a personal
booking, which is never asked** (the server records Personal Funds) — nine
heads, mapped per requester by the office's list of 8 Oct 2026 and, for an
**office**, narrowed again to that office's own row on the spreadsheet of
9 Oct 2026; **any head but Personal Funds asks the requester to declare that
the funds are approved and available**. **Copy to** is optional (≤ 25, CC on
every mail to the requester); **there is no privacy notice and no consent**
(14 Oct 2026 - the whole feature is withdrawn and kept in
`archive/privacy-notice/`, which is also the restore); check-in within **6 months**, at most **14 nights**; a room card holds **4 people, at most 3
needing a bed, at most 3 infants** (under 5); meals only at a guest house that
serves them and **never for a student or an alumni booking**, booked **before
the previous meal finishes being served**, with **each person's own veg /
non-veg preference** and at most **30 people at one sitting** counting who is
already booked. A **turnaround buffer** of 4 h separates stays. A student's
**father and mother come from their academic record and are locked**, and need
no ID. The form shows **how many rooms are free** - the room-by-room chart is the
desk's - and **the tariff is a panel beside it, where the requester picks the
category that applies** (17 Oct 2026: a category is the guest house and the
kind of booking, which is what the rate is resolved from). **The form does not state the rules it
enforces** (9 Oct 2026): those belong on the Guidelines page, in the error when
it fires, or in the control itself - **nor the house rules it does not**
(11 Oct 2026: the pets notice is the Guidelines' and the mail's). What it does
say is that **"Fields marked with * are mandatory."** Invoices charge **GST 18% on rooms, 5% on
food**, each on its own subtotal, lettered up to **Grand Total (A+B+C+D)** -
or **(A+B)** at a guest house with no kitchen, whose invoice prints **no
dining section at all** (16 Oct 2026) - settled by **UPI or account
transfer**; a **personal stay is paid before the guest leaves**. A rate the
manager adds **starts tomorrow at the earliest**. A request nobody decides before its check-in is marked
**Missed** overnight and the requester told. All times are **Asia/Kolkata** and
every date reads **DD/MM/YYYY**.

---

## The traps that cost the most time

1. **Two backends, one interface** — every new data operation goes into
   `DataStore` **and** both stores.
2. **A saved Form Builder row beats a changed default** — press Reset to spec
   defaults.
3. **The schema is not the database.** `npm run check:migrations` answers
   whether the structures are there and nothing answers whether the data is:
   a database can pass it with **no room rates** (the booking form reads "no
   rates published", no invoice can be issued) or fewer rooms than the office
   has. A fresh PostgreSQL database is three steps -
   `scripts/init-postgres.sql`, then **`npm run seed:reference`**, then
   `npm run seed:personas` - and step 2 must follow step 1 because the room
   rates name the guest houses it creates.
   `.env.local`'s Supabase lines are **commented out** and kept only to read
   the old hosted project from; the portal runs on `DATABASE_URL`.
4. **`npm run build` kills a running `next dev`.**
5. **Never parse a naked datetime string or format without a zone** — use
   `lib/tz.ts`.
6. **The booking schema must accept its own output** (the form sends
   `parsed.data`, the server re-parses it).
7. **Migrations are applied by hand**; a missing one fails writes quietly.
   Ask the database with `npm run check:migrations` — never write the answer
   down.
8. **A form rendered from search params needs a `key`**, or switching keeps the
   old state.
9. `pkill -f "next start"` kills its own shell — use `"[n]ext start"`.

The full list is in `AGENTS.md` and
[22-running-and-testing.md](22-running-and-testing.md) Part 2.

---

## Working with the owner

- **Build on `main`.** The `ui` branch holds only a redesign experiment,
  superseded by the 26 Sep redesign on `main`, and has diverged.
- **Verify cheaply.** Lint, typecheck, `npm test`, a build, the Playwright
  suite, `curl`, a throwaway Postgres for migrations — **not** ad-hoc
  headless-Chrome sessions, which the owner asked to avoid because they eat
  credits.
- **Migrations are tested in a throwaway `postgres:16-alpine`**, never against
  the hosted project.
- The owner relays the office's numbered correction lists; each item is done,
  verified, and recorded as the maintenance contract above says.
- The owner commits; changes are left in the working tree unless asked.

---

## Glossary

| Term | Meaning |
| --- | --- |
| **Booking type** | *Why* the stay is booked: official, personal, or on behalf of an alumnus (`bookings.booking_type`). A property of the request, not the person |
| **Service type** | *What* is booked: room, room + meals, meals only |
| **Debitable head** | Which budget pays. Nine since the office's list of 8 Oct 2026: Institute Grant, Professional Development Fund, Project Grant, Department Budget, Special Budget (`special_budget`), Personal Funds, Alumni Fund, Student Fund, Hostel Funds. Any but Personal Funds asks the requester to declare the funds are approved and available |
| **Unit** | A department, council, club or office in Departments & Clubs; has a head, an acting head, a parent, and (councils and clubs) a Faculty Advisor and a secretary's mailbox |
| **Route** | One rule in the approval workflow (`rules.approval`, 12 Oct 2026): what it matches and the ordered stages a matching request passes through before the desk. A request takes the **first active route that matches it** |
| **Stage** | One step of a route: a waiting status (one of four), who decides it (the requester's warden or HOD, the head of their unit, everyone holding a role, the head of a named unit, or a named person) and optionally what it is called |
| **HOD** | Whoever heads the unit a requester's HOD approval comes from — found when someone looks, never stored on the booking |
| **Faculty Advisor** | The professor named on a council or club (`units.faculty_advisor_id`); books for it. Not a role — the `faculty_advisor` role is a legacy account type |
| **Council secretary** | The student heading a council; approved club requests at the old club stage. Their **mailbox** (`sec_arts@…`) is copied on the advisor's bookings |
| **Copy to (booking)** | Addresses typed on New Booking, CC on every mail to the requester |
| **Copy to (card)** | The approval chain shown on the Requester details card, CC on staff mail. A different list |
| **Academic record** | What the institute holds about a person. Since 7 Oct 2026 the office keeps these itself (Console → Academic records, migration 28); a student's father and mother on the booking form come from theirs |
| **Hold** | A `room_holds` row: a booking holds a room exactly while one exists. The database refuses overlapping holds |
| **Guard / turnaround** | The hold range the constraint compares — the stay plus the turnaround buffer (4 h); an accepted changeover may overlap ≤ 2 h |
| **The desk** | The manager and caretaker together |
| **Mock store / mock auth** | The JSON database (`.local-db.json`) used when Supabase is not configured; the one-click persona picker used when Google is not configured |
| **Lapsed** | A request whose check-in passed while it waited (a meal booking: its last day of meals). It cannot be forwarded |
| **Missed** | The status a lapsed request is given overnight (migration 29): the requester is told, it leaves every queue, and only the manager can **reinstate** it — back to the stage it was waiting at |
| **Whitelist** | The official email whitelist — accounts allowed to book as the `official` role |
