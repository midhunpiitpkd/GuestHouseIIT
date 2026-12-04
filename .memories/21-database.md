# Database

## `error_log` table (4 December 2026, migration 38 in init-postgres.sql only)

Added to `scripts/init-postgres.sql` for fresh installs. Columns: `id` (uuid
PK), `timestamp` (timestamptz, default now()), `user_id` (FK to profiles, on
delete set null), `user_email` (text), `action` (text, not null),
`error_message` (text, not null), `error_stack` (text). RLS enabled, no
`authenticated` policy. Indexed on `timestamp DESC`.

**Migration 38 file is not yet written** in `supabase/migrations/`. Existing
databases need a one-file migration. The PostgresStore's `appendErrorLog`
degrades silently when the table is absent (inner try/catch).

## `error_log` table (4 December 2026, migration 38)

Added to `scripts/init-postgres.sql`. Records every failed server action with
timestamp, user_id (FK to profiles, on delete set null), user_email, action
name, error_message and error_stack. RLS enabled, no `authenticated` policy
(like `app_settings` and `security_audit`). Index on `timestamp desc`.

`PostgresStore.appendErrorLog` has an inner try/catch so it degrades silently
when the table does not exist. **Migration 38 is not yet a separate file** -
existing databases need a `CREATE TABLE` before the Error Log console shows
anything. The store works without it.

## `on_behalf_config` table (23 November 2026, no migration yet)

Added to `scripts/init-postgres.sql` for fresh installs. Each row is a
`(target_profile_id, booker_profile_id)` pair with a unique constraint, both
FK to `profiles` with cascade on delete. RLS enabled, no `authenticated`
policy. Index on `booker_profile_id` for the lookup on `/book`.

**Migration 37 for `on_behalf_config` is not yet written.** Existing databases
need a one-file migration to create this table before the on-behalf config
console section works against them.

## Migration 37 - special lunch tariff (23 November 2026)

New file:
[`scripts/migrations/00000000000037_special_lunch_tariff.sql`](../scripts/migrations/00000000000037_special_lunch_tariff.sql).
Widens the `tariffs_item_check` CHECK constraint to include `'special_lunch'`.
Additive and safe to re-run (uses `DROP CONSTRAINT IF EXISTS`). Until it is
applied, inserting a `special_lunch` tariff row against PostgreSQL fails with a
CHECK violation. **Not yet applied to the hosted database.**

Note: migration 37 is used for the tariff constraint. The `on_behalf_config`
table migration (also needed) will be a separate numbered file.

## Migration 36 - room classes and manager tariff categories

New file: [`scripts/migrations/00000000000036_room_classes_and_tariff_categories.sql`](../scripts/migrations/00000000000036_room_classes_and_tariff_categories.sql). Apply before running the updated application. It adds:

- `rooms.room_class` (`general`, `vip`, `director_only`, `reserved`), `reservation_note`, `reserved_until`, and a class index.
- `bookings.tariff_category`, `original_check_in`, `original_check_out`.
- `tariffs.tariff_category`, included in the tariff scope/date unique index.

New installs have the same columns/constraints in `scripts/init-postgres.sql`. The migration is additive and repeatable; it does not rewrite bookings or invoice snapshots. `check:migrations` verifies the columns, Director-only constraint and category index. Its legacy migration-31 probe uses `to_regclass` so direct PostgreSQL without an `auth` schema is valid; process `DATABASE_URL` overrides `.env.local` for isolated checks.

Run `npm run seed:reference` after migration 36. Hamsanandi gets A1–A3 reserved and C1/C2 Director-only; the existing thirteen rooms retain their IDs. Bageshri keeps 201,202,203,204,206,302,303,305,306,307. The live configured database was read-only checked and matches those old lists. No B1–B10 renaming is inferred. A one-time `reference.room_classes.v36` setting prevents seed reruns from overwriting later console classifications. Six named-category rates are added without changing historical rates.

The migration and seed were exercised twice on a disposable PostgreSQL database created from the pre-change schema.

**Applied to the shared database on 11 Nov 2026**, at the owner's word, over the session pooler (5432): the migration with `psql -v ON_ERROR_STOP=1`, then `npm run seed:reference` (23 -> 26 active rooms, 31 -> 37 rates; A1-A3 reserved, C1/C2 Director-only). `npm run check:migrations` then reported every migration applied. The trigger: until then **every room allocation failed** with "Something went wrong while allocating rooms", because `allocateRooms` writes `bookings.tariff_category`. Laptops restored from the 9 Nov dump still lack it - apply the same two steps there.

---

**The schema is `scripts/init-postgres.sql`** - one file that builds the whole
database on plain PostgreSQL 16+, consolidated from the 35 Supabase migrations
with every Supabase-specific construct removed. `supabase/migrations/`,
`supabase/seed.sql` and `lib/supabase/database.types.ts` **no longer exist**
(the Supabase store went on 2 Nov 2026); the numbered migrations are still
described below because they are the history of every column, and because the
shared database was built by them. A database is created in **three steps, in
this order**: `psql -f scripts/init-postgres.sql`, then
`npm run seed:reference` (the guest houses, their rooms, the rate sheet), then
`npm run seed:personas` (the 29 demo accounts). The mock store
(`lib/store/mock.ts`) mirrors every table in `.local-db.json` and self-heals
old files.

> **Where the database actually is** (8 Nov 2026, second round): the hosted
> Supabase project's **PostgreSQL 17.6**, shared by every collaborator and
> reached over `DATABASE_URL` through its **transaction pooler** (port 6543;
> the session pooler on 5432 is for `pg_dump`, `psql` and DDL, and admits only
> 15 clients for the whole project) - as a managed PostgreSQL and nothing
> more. Its `public` schema is a restore of the
> laptop's `guesthouse_dev`: **34 tables, 2 views, 34 triggers, 2 exclusion
> constraints, 79 foreign keys**. One consequence to know about that database
> rather than this schema file: it carries **15 RLS policies** and the
> functions `my_role()` and `can_access_booking()`, which call `auth.uid()`.
> They survive only because `pg_dump` emits `SET check_function_bodies =
> false`, the application connects as the table owner (so RLS is bypassed),
> and nothing calls them. They would fail on a database with no `auth`
> schema - the institute's, for instance. Full account:
> [02-decisions.md](02-decisions.md), 8 November 2026 (second).

## Tables

| Table | Purpose |
| --- | --- |
| `profiles` | One row per user - **the only user table**. Stored columns: `email` (unique), `full_name`, `role`, `ldap_uid` (migration 12: the LDAP username sign-in matches, unique on `lower(ldap_uid)`, null = no LDAP sign-in), and `unit_id` (-> `units(id) on delete restrict`). **Four computed fields** (not stored - resolved at read time by the **`profiles_v` SQL view**): `hostel_name` (from `institute_students.hostel` for a student, or `institute_wardens` -> `institute_hostels` for **any of the three warden ranks** - `warden`, `deputy_warden`, `assistant_warden`, widened 7 Nov 2026), `department_or_club` (from `units.name` via `unit_id`), `roll_number` (from `institute_students`), `staff_category` (from `institute_employees.employee_type`: Teaching -> `faculty`, Non Teaching -> `staff`). `hostel_name` eliminated 3 Nov 2026; the other three eliminated 4 Nov 2026. All profile reads in `PostgresStore` use the view; writes go to the base table. **19 foreign keys across 11 tables point at `profiles.id`** - which is why it is one table and not one per category ([02-decisions.md](02-decisions.md), 13 Oct 2026). |
| `guest_houses` | `name` (free-form, unique), `total_rooms` (recounted from active rooms) and `serves_meals` (migration 8 — whether the booking form offers meals there; Hamsanandi on by default). |
| `rooms` | `guest_house_id`, `room_number`, `room_type`, `is_active`. Unique per (guest house, room number). |
| `bookings` | The core record — see below. |
| `booking_rooms` | (Migration 11) One row per room card on the form. Guests are entered inside a card because the occupancy limit is per room. |
| `booking_guests` | One row per guest: name, age, gender, relationship, id number, `id_document_url`, `booking_room_id`, `citizenship`, `nationality`, `passport_number`, `is_infant`. |
| `booking_logs` | Append-only audit trail of status changes. |
| `form_configs` | One row per requester role: `role` (PK), `config` jsonb, `updated_at`. |
| `room_holds` | Which room each booking occupies, and when. See below — this is the interesting one. |
| `app_settings` | Runtime key/value (`value` is jsonb). Holds the developer console password hash (a string) and, since migration 16, the **Settings** groups as objects: `rules.capacity`, `rules.booking`, `rules.meals` (and later phases' groups, including **`rules.approval` — the whole approval workflow**, 12 Oct 2026, which needed no migration because this table already takes any key). A missing row means "the defaults in `lib/settings.ts`". **Service-role only — no `authenticated` policy**, because a developer policy would expose the hash to anyone who can set their own role. |
| `units` | (Migration 15) Departments, clubs, councils and offices: `name`, `category` (was `kind`, renamed 3 Nov 2026), `parent_department_id` (was `parent_id`), `head_id`, `acting_head_id`, and (migration 16) `office_type` (was `office_class`) — `officer` / `department`, offices only. `hod_approval_from_id` (was `hod_unit_id`) — whose HOD approves when not the default. (Migration 25) `faculty_advisor_id` → `profiles` (`on delete set null`) and `secretary_email`, councils and clubs only: who books for the unit and whose mailbox is copied — a club with none takes its council's. Approvers are resolved through it (`lib/units.ts`). |
| `institute_hostels` | (Migration 35; consolidated with migration 16) The institute hostels list: `hostel_id` (unique, e.g. "HOS1") and `hostel_name` (unique). `profiles.hostel_name` references `institute_hostels(hostel_name)` **on update cascade, on delete restrict**: a rename moves everyone, a hostel in use cannot be removed. Replaces the legacy `hostels` table. |
| `official_email_whitelist` | (Migration 16) Accounts allowed to submit Official / Dignitary bookings, lowercased. Replaced the constant in `lib/routes.ts`. Service-role only. |
| `security_audit` | (Migration 16) The append-only security audit log. A trigger refuses every UPDATE, every DELETE except through `purge_security_audit(days)` (never under 180 days, CERT-In), and TRUNCATE. Service-role only. **Known consequence (7 Nov 2026): a profile with any audit row cannot be deleted.** `security_audit.actor_id` is `on delete set null`, so deleting the account is an UPDATE on this table, and the trigger refuses that too - `delete from profiles` fails with "security_audit is append-only". Any account that has ever signed in has such a row, so this is most of them, and it applies to the console's Delete user as much as to a script. `npm run seed:personas` **retires** such an account instead (`account_status = 'retired'`), which stops it signing in and leaves the record intact. Open: [03-roadmap.md](03-roadmap.md). |
| `email_outbox` | The notification queue (migration 10). One row per message: recipients, rendered HTML and text, status, attempts, backoff. **Service-role only, like `app_settings`** — the rendered bodies quote guest names, purposes of visit and rejection reasons, which makes this table more sensitive than the bookings it describes. |
| `academic_records` | (Migration 28) The institute's records **as the guest house office pasted them in**: one flat row per `(kind, lower(email))`, with every kind's fields as nullable columns. Read by the Requester details card, the Assistant Warden's family check and the booking form's **locked parent names**. **Service-role only** — it holds parents' names and phone numbers. |
| `institute_students` | (Migration 35) The institute's student directory: 26 fields including roll number, batch year, programme, department, hostel, family details and **five Aadhar columns encrypted at rest**. Keyed on `lower(email)`. `imported_by` → `profiles`. `year_of_admission` removed 3 Nov 2026 (consolidated into `batch_year`). |
| `institute_employees` | (Migration 35) The institute's employee directory: 13 fields — name, designation, department, employee type (faculty/staff), phone, address. Keyed on `lower(email)`. `imported_by` → `profiles`. |
| `institute_offices` | (Migration 35) Institute offices: 11 fields — office name, department, head, contact details, address. Keyed on `lower(office_email)`. `imported_by` → `profiles`. |
| `institute_fcc` | (Migration 35) Fests, councils and clubs: 8 fields — name, type, faculty advisor, secretary. Keyed on `lower(council_email)`. `imported_by` → `profiles`. |
| `institute_hostels` | (Migration 35) Institute hostels: `hostel_id` (like "HOS1"), name, warden name/email/phone. No `imported_by`. |
| `institute_wardens` | (Migration 35) Hostel wardens: 9 fields — name, email, phone, designation, `hostel_id` → `institute_hostels` (`ON UPDATE CASCADE ON DELETE SET NULL`). `imported_by` → `profiles`. |

### `bookings` columns worth knowing

- `booking_reference_id` — human-facing reference (e.g. `IITPKD-GH-2026-DM001`).
- `user_role` — the requester's role *at submission time*, snapshotted so later
  role changes do not rewrite history.
- `status` — see enum below.
- `service_type` (migration 11) — `room`, `room_meals`, or `meals_only`. Determines if rooms are requested.
- `meal_preference` (migration 11) — `veg` or `non_veg` for the whole party, or
  null. **Legacy since 1 Oct 2026**: kept because rows written before carry
  only it, read through `mealDietCounts()`, never written by a new booking.
- `meal_diet_counts` (migration 27) — each person's own preference as counts,
  `{"veg": n, "non_veg": n}`, adding up to the booking's head count. Null on a
  booking with no meals and on every row written before 1 Oct 2026.
- `meal_guest_count` (migration 11) — number of guests for `meals_only` bookings.
- `pets_policy_acknowledged` (migration 11) — true if the requester ticked the no-pets box. **Always false on anything booked since the tick box was withdrawn** (19 Sep 2026 - the form stopped sending the field); the notice it replaced came off the form on 11 Oct 2026 and the column is kept for the rows that have it. The history CSV reads it as "Not asked".
- `has_foreign_national` (migration 11) — derived from guests' citizenship, used for quick filtering.
- `created_by`, `on_behalf_of_name`, `on_behalf_of_email`, `on_behalf_of_phone` (migration 11) — for bookings created by a manager on behalf of someone else.
- `rejection_reason`, `alumni_id_url`.
- `custom_fields jsonb` — snapshot of admin-defined field answers, each with its
  `label` preserved so reviewers see the original question text.
- `meals jsonb` — the per-day meal plan since migration 8:
  `[{"date":"YYYY-MM-DD","breakfast":bool,"lunch":bool,"dinner":bool}]`, only
  days with a meal, in date order, default `[]`. A `check` constraint built on
  `jsonb_path_exists` refuses anything else (an object, a missing key, a
  non-boolean, a date not shaped `yyyy-mm-dd`). Migration 6 created it as one
  `{breakfast, lunch, dinner}` object for the whole stay; migration 8 converted
  those rows day by day with the serving windows from `lib/meals.ts`.
- `has_infant boolean` (migration 7) — whether any infants accompany the party.
  One flag however many. From migration 11, infants also have `booking_guests` rows with `is_infant` set (derived from age < 5).
- `copy_to_emails text[]` (migration 24) — extra addresses CC'd on every mail
  to the requester about the booking; default `{}`, at most 25
  (`bookings_copy_to_emails_check`).
- `debit_subhead text` (migration 24) — the project sub-head the requester
  typed; only with `debit_head = 'project_grant'`, 1–120 characters
  (`bookings_debit_subhead_check`).
- `fund_declaration_at timestamptz` (migration 30) — when the requester
  declared they hold the approval for the debitable head and that it has the
  balance. Null on a personal booking, which is never asked, and on anything
  stored before 8 Oct 2026; nothing was backfilled.
- `created_by` also marks a **club booking raised by its Faculty Advisor**
  (24 Sep 2026): `user_id` is the club's account, `created_by` the professor.
  On the manager's desk bookings the two are equal.
- `booking_guests.age` is nullable and, since migration 24, `0`–`120` (it was
  `1`–`120`, which refused a baby typed as 0). A null age is an adult.

> **There is no `assigned_room_ids` column.** It was dropped in migration 3.
> `Booking.assigned_room_ids` still exists in the domain type but is **derived
> from `room_holds`** during hydration in both stores.

## Normalization - the review of 13 Oct 2026, revisited 14 Oct

Done before the institute's user import, targeting 3NF "where appropriate".
**Finding 2 was fixed on 14 Oct 2026 (migration 33) and finding 9 was added
that day** - the rest of the table stands as written.
**The schema is in good shape.** What follows is the whole finding list, so a
later session does not redo it. The one-table question - `profiles` vs. a
table per user category - is answered in
[02-decisions.md](02-decisions.md) under 13 Oct 2026 and is **not** repeated
here.

### Genuine findings

| # | Finding | Status |
| --- | --- | --- |
| 1 | **`profiles.department_or_club` duplicates `profiles.unit_id`.** A department is held twice - once as free text, once as a foreign key to `units` - and they can disagree. A real 3NF violation (a non-key attribute determined by the unit, not the person) | **Fixed, 4 Nov 2026.** The column is eliminated from `profiles` and computed at read time from `units.name` via `unit_id` in the `profiles_v` view. `roll_number` and `staff_category` also eliminated in the same round |
| 2 | **`guest_houses.total_rooms` is a stored derived value**, recounted by application code in both stores (`recountRooms`, `lib/store/mock.ts:1119`, `lib/store/supabase.ts:971`). A room inserted by SQL or by a repair script leaves it stale - a textbook update anomaly | **Fixed in migration 33** (14 Oct 2026), by the trigger this row proposed: `recount_guest_house_rooms()` on `rooms`, handling `OLD` and `NEW` so a room **moved** between guest houses recounts both ends. The column stays - dropping it would change `GuestHouse` in `lib/types.ts` and two console pages to fix something a trigger closes. `recountRooms()` is kept: the mock store has no triggers, and in Supabase mode it now writes the number the trigger already wrote |
| 3 | **`academic_records` has every kind's fields as nullable columns** - a student's `father_name` is null on an office row. Not 3NF in the strict reading | **Correct as it is**, decided in migration 28's own header: six kinds share an email, a phone, a name and a department, and six tables would be six importers and six console sections for the same six CSV pastes. The discriminant is `kind`, the shape is checked in TypeScript by `ACADEMIC_RECORD_FIELDS`, and a column named in one and not the other is a compile error |
| 4 | **`academic_records.hostel` is free text** while `profiles.hostel_name` is a foreign key to `hostels` - the same reference data, two representations | **Correct as it is.** The table is *the institute's records as the office pasted them in*. A foreign key would reject a valid import because the institute spells a hostel differently from our list, and the column is **display-only** - `lib/academic/fields.ts` renders it as a row and nothing scopes or authorises on it. Verified: no other reader |
| 5 | **`profiles` had almost no indexes** - the primary key, unique `email`, unique `lower(ldap_uid)`, and nothing on `role` or `unit_id` | **Fixed in migration 31.** Invisible at 18 personas, not at a few thousand. `hostel_name` index no longer needed - the column was eliminated from the table on 3 Nov 2026 |
| 6 | **No case-insensitive index behind the import's match key.** The import matches on `lower(email)`; `profiles_email_key` is plain and cannot serve it | **Fixed in migration 31** (`profiles_email_lower_idx`, deliberately not unique - see the migration) |
| 7 | **`profiles` had no check constraints at all** - a blank name or a non-address would store | **Fixed in migration 31**, both `not valid` so the migration cannot refuse to apply |
| 9 | **22 foreign keys had no index on the referencing column**, 15 of them pointing at `profiles`. Postgres indexes the key being referenced, never the column referencing it, so deleting a parent row scans each unindexed child table **in full** | **Fixed in migration 34** (14 Oct 2026), for the 20 whose parent is actually deleted. Found while building the import undo, which is the operation that made it matter: undoing an import deletes every account it created, up to 2000. Measured in a throwaway Postgres with 200,000 `booking_logs` rows - deleting 300 profiles went from **2,580 ms to 64 ms**, and the before figure grows with the history while the after figure does not. Two were left deliberately: `invoices.replaces_invoice_id` (invoices are never deleted) and `booking_guests (booking_room_id, booking_id)` (`booking_guests_room_idx` is on the leading column, which the check can use) |
| 8 | **`profiles` has no `is_active`.** Someone who leaves can only be deleted, and `deleteProfile` refuses anyone with a booking (correctly - it would orphan the history). So repeated imports only accumulate | **Open**, [03-roadmap.md](03-roadmap.md) §2f. Not urgent until the first graduation after go-live |

### Denormalization that is correct, and why

Each of these stores a value that could be derived. All four are deliberate
and should not be "fixed":

- **`bookings.user_role`** - the requester's role **as it was when they
  booked**. Reading it from `profiles` today would rewrite history the moment
  somebody's role changed, and `BOOKING_CATEGORY_ROLES` still carries
  `alumni` for exactly this reason.
- **`booking_logs.action_by_name`** - so the audit trail survives account
  deletion (`action_by` is `on delete set null`). The whole point is that it
  does **not** follow the profile.
- **Issued invoices** (`InvoiceDocument`) - a snapshot, never recomputed. A
  tariff change must not alter a bill already sent, which is why label changes
  are a **new `version`** rather than an upgrade.
- **`bookings.search_text`** - not a denormalization at all on inspection:
  `generated always as (...) stored`, so Postgres maintains it and it cannot
  drift. Guest names are deliberately excluded (personal data; matched after
  loading).

### Relationships and constraints that were already right

Worth recording, because they are the parts most likely to be "improved" by
mistake:

- **`room_holds`** - a `tstzrange` exclusion constraint on `guard`. The
  invariant lives in the database, not in a check-then-act.
- **`booking_rooms_id_booking_idx`** - a composite unique index on
  `(id, booking_id)` so `booking_guests` can reference the pair, which makes
  attaching a guest to another booking's room unrepresentable.
- **`institute_students.hostel -> institute_hostels(hostel_name)`** `on update
  cascade on delete set null` - a rename moves everyone. (Before 3 Nov 2026
  this was `profiles.hostel_name -> hostels(name)`; the column was eliminated
  from `profiles` and the FK moved to `institute_students`.)
- **`profiles.unit_id -> units(id)`** `on delete restrict`.
- **`academic_records (kind, lower(email))`** unique - what makes the
  academic import idempotent.
- **19 foreign keys to `profiles.id`**, every one of them `set null` or
  `cascade` as the history requires.

## `room_holds` — occupancy the database can enforce

```sql
create table public.room_holds (
  booking_id uuid not null references bookings (id) on delete cascade,
  room_id    uuid not null references rooms (id) on delete cascade,
  during     tstzrange not null,          -- [check_in, check_out)
  primary key (booking_id, room_id),
  constraint room_holds_no_overlap
    exclude using gist (room_id with =, during with &&)
);
```

Needs the `btree_gist` extension (the migration creates it).

**Why it exists.** `allocateRooms()` used to read occupancy, decide there was no
clash, and then write — a check-then-act race. One manager almost never loses
it; two managers, or one double-click, can write two holds on the same room. The
exclusion constraint makes that write fail instead, with SQLSTATE `23P01`, which
the store turns into `RoomClashError`.

**The invariant that makes everything else simple:** *a row exists exactly while
the booking is holding the room.* So:

- occupancy queries are a plain read of `room_holds` — no status filter, because
  a released booking has no rows;
- `updateBookingStatus` deletes the holds whenever the new status is not in
  `ROOM_HOLDING_STATUSES`, so `VACATED` / `CANCELLED` / `REJECTED` /
  `CANCELLATION_APPROVED` free their rooms in one place rather than at each call
  site;
- `deleteRoom` checks `room_holds` rather than scanning bookings.

`during` is **half-open**, which is precisely the app's strict-overlap rule: a
stay ending at 11:00 and another starting at 11:00 do not collide.

**Writes go through `set_room_holds(booking_id, room_ids, check_in, check_out)`,**
a plpgsql function added by the same migration. It deletes and re-inserts in one
transaction; doing that as two PostgREST calls would drop the existing holds
before discovering the new ones do not fit.

The mock store keeps a `room_holds` array and emulates the constraint in
`assertNoClash`. Node is single-threaded and `saveDb` writes synchronously, so a
check immediately before the write is genuinely atomic there — the race the
constraint exists to stop cannot occur in a single-process JSON store.

## Enums

```sql
user_role:      student, employee, official, club, alumni,
                warden, deputy_warden, assistant_warden,   -- the hostel's
                                 -- three ranks; the Assistant Warden decides
                faculty_advisor, iar_cell, gh_manager, developer,
                iar_student_cell, gh_caretaker
booking_status: PENDING_WARDEN, PENDING_FA, PENDING_HOD, PENDING_IAR,
                PENDING_GH_MANAGER, APPROVED, OCCUPIED, VACATED, REJECTED,
                CANCELLED, CANCELLATION_REQUESTED, CANCELLATION_APPROVED,
                MISSED   -- migration 29: nobody decided it before the check-in
room_type:      single, double_sharing
booking_type:   official, personal, alumni
citizenship:    indian, other
service_type:   room, room_meals, meals_only
meal_preference: veg, non_veg   -- legacy; see meal_diet_counts (migration 27)
email_status:   QUEUED, SENDING, SENT, FAILED
academic_record_kind: student, employee, office, student_rep,
                      alumni_office, warden   -- migration 28
```

Checked text columns rather than enums: `bookings.debit_head`
(`institute_grant`, `professional_development_fund`, `project_grant`,
`department_budget`, `special_budget` = **Special Budget** (labelled "Special
Funds" from 24 Sep 2026 to 8 Oct), `personal_funds`, and
the legacy `alumni_fund`, `student_fund`, `hostel_funds`),
`bookings.office_approval` (`direct` / `hod`), `units.category`
(`department`, `club`, `council`, `office`; was `kind`, renamed 3 Nov 2026), `units.office_type`
(`officer` / `department`; was `office_class`), `profiles.staff_category` (`faculty` / `staff`),
`invoices.status` (draft / issued / paid / cancelled). `invoices.extra_charges`
(migration 26) is jsonb, an array of at most 20.

> `guest_houses.name` has **no `check` constraint**. It originally allowed only
> 'Bageshri' and 'Hamsanandi'; that was removed when admins gained the ability to
> create guest houses. Do not reintroduce it.

## Row-level security

RLS is enabled on **every** table (each migration since 10 enables it on what
it adds, mostly with no `authenticated` policy at all). The original shape:

- `room_holds` are **readable by any authenticated user** — `/availability`
  shows every role which rooms are free — while writes follow
  `can_access_booking()` on the parent booking.

- `profiles` are readable by **any** authenticated user - `using (true)`,
  with no scoping at all; you may update your own.
- Booking visibility flows through `can_access_booking(b)`, a `security definer`
  helper: the owner, the IAR cell, the manager and the developer always; wardens
  only for students of their hostel; advisors only for their club.
- `booking_logs` are insertable by the acting user and readable with their
  booking.
- `form_configs` are readable by any authenticated user (the form needs them) and
  writable only by `developer`.
- A `developer` full-access policy exists on every table - `for all to
  authenticated using (my_role() = 'developer')`, and `my_role()` reads the
  role off the caller's **own profile row**.
- `storage.objects`: `authenticated users read documents` grants `select` on
  the whole private `documents` bucket - `using (bucket_id = 'documents')`,
  **no per-user scoping**. Every uploaded ID document and alumni card.

> **The `authenticated` surface is larger than this folder used to say**
> (corrected 13 Oct 2026). There are **21 write policies granted to
> `authenticated`**, ten of them `for all`.
> [05-credentials-and-security.md](05-credentials-and-security.md) Part 4 said
> there were none and drew the conclusion that the public anon key is
> therefore safe to ship; that is the wrong way round. The anon key is safe
> only while an `authenticated` JWT cannot be obtained - and
> `lib/store/supabase.ts:841` gives every created account the published
> password `password123` on a confirmed email identity, which obtains one.
> **A gate before the user import**: [03-roadmap.md](03-roadmap.md) §1 gate 10.
>
> `academic_records` (migration 28) is the table that got this right:
> **no `authenticated` policy at all**, so parents' names and phone numbers
> are service-role-only.

**Important honesty note:** the server currently connects with the
**service-role key** when it is present (`lib/supabase/client.ts`), which
*bypasses RLS entirely*. Today the real enforcement is the app-level check in
each server action. RLS is defense-in-depth for when the app moves to real
per-user Supabase Auth sessions — at which point the anon key plus RLS becomes
the primary boundary. Do not treat the policies as currently load-bearing, and do
not remove them either.

## What the archive search reads

`/history` adds no tables and no columns. It reads what is already there:

- `bookings` + `booking_guests` + `rooms` for the searchable text;
- **`booking_logs.action_by`** to answer "which requests did *I* decide?" — the
  submission entry (`previous_status is null`) is excluded, because submitting a
  booking is not reviewing it;
- `booking_logs.action_by_name` and `remarks` are searchable too, so a keyword
  finds a booking by what the approver wrote at the time.

Because `action_by` is `on delete set null`, a departed reviewer's rows drop out
of *their* personal log but stay in the archive with `action_by_name` intact.
That is the intended trade-off from the denormalisation decision.

**If this ever needs to run under real per-user sessions and RLS:** archive
search is a plain read of `bookings` and would flow through the existing
`can_access_booking(b)` helper, which already encodes the same warden/advisor
scoping that `historyScope()` applies in the app. No new policy is needed, but
verify the two agree before switching off the service-role key.

## What the availability grid reads

`listRoomOccupancy` selects from **`room_holds`**, inner-joined to `rooms` (to
filter by guest house) and to `bookings` (for the reference, status and
requester name), with a `during && [from,to)` overlap. No status filter is
needed — a hold only exists while the room is actually held. It is fully
expressible in PostgREST, so unlike archive search nothing is refined in JS.

The requester's name is fetched and then **discarded in the server action** for
roles that may not see it. That is deliberate: the alternative is two queries
that can drift. If this ever moves to per-user sessions and RLS, note that the
grid is read by every role, so the existing `can_access_booking(b)` helper is
*too narrow* for it — availability needs a policy exposing occupancy without
booking detail, or it stays a service-role read behind the action's own check.

## `booking_meals` view (Migration 11)

Part of the same request as `bookings.meals`: the kitchen wants "what is being served on the 18th", which the per-booking jsonb cannot answer efficiently.
It is deliberately a **view, not a table**. `bookings.meals` is the single source of truth; a copy would risk drift. The view gives the relational shape — one row per (booking, date, meal). It is created with `security_invoker = true` so the view obeys the caller's row-level security on `bookings`.

## `email_outbox` — the notification queue

Added by migration 10 (16 Sep 2026). Additive and defaulted; nothing existing
reads it, so it is safe to apply at any time and safe to re-run.

**Why a table rather than sending in the action.** Sending inline would make
the requester wait for SMTP, would raise the question of whether a failed send
fails a booking, and on a serverless host would silently lose any un-awaited
send. It also gives you the thing you want at 11pm during a pilot: a table you
can query to answer *"did the warden actually get told?"*.

Two pieces do the real work:

- **`idempotency_key text not null unique`.** `enqueueEmails` inserts with
  `on conflict do nothing`, so a retried server action — or two dispatchers
  racing — cannot mail the same parent twice. The key carries the booking's
  `updated_at` for a transition and the institute calendar date for a digest,
  which is also what makes the cron schedule advisory rather than exact.
- **`claim_queued_emails(p_limit int, p_stale_after interval)`.** Selects due
  rows `for update skip locked` and flips them to `SENDING` in one statement.
  Doing this as select-then-update over PostgREST would be exactly the
  check-then-act race that `room_holds` exists to avoid. Rows stuck in
  `SENDING` longer than `p_stale_after` are reclaimed, so a worker that dies
  mid-send does not strand them.

`booking_id` is `on delete set null`, not `cascade`: the mail really was sent,
so the record of it must outlive a booking a developer later hard-deletes. The
mock store emulates this in `deleteBooking`.

Statuses are `QUEUED | SENDING | SENT | FAILED` (`email_status` enum). A retry
is **`QUEUED` with `scheduled_for` pushed forward**, not `FAILED`; only giving
up after five attempts is `FAILED`. `event_key` is plain `text`, not an enum,
so adding a notification kind needs no migration — the union in
`lib/mail/types.ts` is where it is constrained.

Verified in a throwaway `postgres:16-alpine` alongside migrations 1–9: the
unique key, the claim's exclusivity, stale reclaim, the `scheduled_for` gate,
the row limit, the `updated_at` trigger, the `set null` FK, and that re-running
the migration keeps existing rows.

## `form_configs` shape changes

`form_configs.config` is jsonb, so new keys need no migration. Three carry the
relationship rules — `parent_relationships` and `dependent_relationships` for
the dependency, and `unique_relationships` for the one-of-each rule (23 Sep
2026) — all `string[]`. Rows saved before any of them are missing the keys
entirely; `sanitizeFormConfig` backfills them from the spec defaults on read, so
no data fix-up is required. See
[20-architecture.md](20-architecture.md) for the degradation rules.

## Storage

A **private** bucket named `documents` holds ID scans, alumni cards and
Special Budget approval letters (`guest-ids/`, `alumni-cards/`,
`debit-documents/`). Since Phase 8 the booking stores the object path, and a
file is served only through `/api/documents/…`, which checks who is asking,
writes a `document.viewed` audit row and signs a **five-minute** link (the
year-long signed URL it replaced was, in effect, a permanent public link).

In mock mode the same files land in `.uploads/` in the repo root — outside
`public/`, git-ignored, and served by the same route.

## Migrations

Migrations are stored in `supabase/migrations/` and should be applied sequentially.

Current migrations:
1. `00000000000001_init.sql` (baseline schema)
2. `00000000000002_booking_lifecycle.sql` (added `OCCUPIED`, `VACATED`, `CANCELLATION_REQUESTED`, `CANCELLATION_APPROVED`)
3. `00000000000003_room_holds_and_infants.sql` (`room_holds` + its exclusion
   constraint and `set_room_holds()`, backfill from `assigned_room_ids`, drops
   that column, adds `bookings.infants`)
4. `00000000000004_infant_guests.sql` (adds `booking_guests.is_infant`, drops
   `bookings.infants` — infants became guest rows so their name and age reach
   the register; only their ID is waived)
5. `00000000000005_app_settings.sql` (`app_settings` key/value table holding the
   developer console password hash)
6. `00000000000006_booking_meals.sql` (`bookings.meals` jsonb + a check that all
   three keys are present and boolean). Additive with a default, so existing
   bookings read as "no meals requested".
7. `00000000000007_booking_infant_flag.sql` (`bookings.has_infant`, set wherever
   a legacy infant guest row exists; keeps `booking_guests.is_infant` for those
   rows and comments it as legacy). Additive.
8. `00000000000008_meal_plans.sql` (`guest_houses.serves_meals`, set for
   Hamsanandi; converts every `bookings.meals` object into the per-day array —
   each old meal kept only on days its serving window falls inside the stay —
   changes the column default to `[]` and replaces migration 6's shape check).
   Converts data, but nothing is lost: an old answer becomes the plan it
   implied. Safe to re-run.
10. `00000000000010_email_outbox.sql` (`email_outbox` + `email_status` enum +
   `claim_queued_emails()`). Additive, defaulted and safe to re-run. **Until it
   is applied, queueing throws** — every `notify*()` in `lib/mail/notify.ts`
   catches it and logs, so bookings and approvals still work and only the mail
   is missing. `/api/mail/dispatch` and `/api/mail/cron` return a 500 naming
   this file.
11. `00000000000011_rooms_guests_and_services.sql` (Sep 2026). Room-scoped guests (`booking_rooms`), citizenship, meals-only service types, and `booking_meals` view. Existing bookings are migrated into a single synthetic legacy room. Safe to re-run.
12. `00000000000012_profile_ldap_uid.sql` (`profiles.ldap_uid` + unique index
   on `lower(ldap_uid)`). Additive, nullable, safe to re-run. **Not backfilled
   from email on purpose** — a guessed identity mapping signs one person in as
   another; the office loads real usernames by console import or SQL
   ([05-credentials-and-security.md](05-credentials-and-security.md) §3). **Until it is applied, LDAP
   sign-in finds nobody on Supabase and saving a user in the console fails**
   (the update names the column). `supabase/seed.sql` sets the demo personas'
   usernames with an idempotent `update`, so re-run it afterwards. Verified in a
   throwaway `postgres:16-alpine`: re-runnable, `PRIYA` refused beside `priya`.
   The mock store self-heals the same way (seeded personas get theirs back by
   email; everyone else `null`).

9. `00000000000009_booking_types_and_roles.sql` — see "Migration 9" below
   (`bookings.booking_type`, the alumni fields, and the `iar_student_cell` /
   `gh_caretaker` roles).
13. `00000000000013_mail_templates.sql` (Sep 2026). `mail_templates`: per-event
   overrides of the automatic mails — `subject`, an `intro` paragraph, an
   `outro` note, extra `cc_emails`, and an `enabled` switch. **Only edited events
   have a row**; deleting the row is the console's Reset, and the built-in
   wording in `lib/mail/templates.ts` stays the single source of the default.
   The facts inside a mail (dates, rooms, the party, the approval trail) are
   still assembled in code. Readable by `gh_manager` / `developer`, written
   through the service role. Additive, safe to re-run.
14. `00000000000014_turnover_override.sql` (Sep 2026). The Guest House Manager
   may accept a **turnover overlap**. `room_holds` gains `override_by` (who
   accepted it) and `guard`, the range the exclusion constraint now compares:
   `during` for an ordinary hold, and `during` shrunk by two hours at each end
   when overridden (a sliver at the midpoint for a stay shorter than four
   hours, so an override is bounded, never unlimited). `guard` is maintained by
   a trigger — never write it. The constraint moves from `room_holds_no_overlap`
   to `room_holds_no_overlap_guard`, and `set_room_holds()` gains
   `p_override_room_ids` / `p_override_by` (the three-argument overload is
   dropped so it cannot silently ignore overrides). `during` stays truthful,
   so the grid and reports still show when a room is really taken. Safe to
   re-run.
15. `00000000000015_units_and_debit_heads.sql` (Sep 2026). Approval by
   appointment and who pays: the `PENDING_HOD` status; `units` (departments,
   clubs, councils, offices, each with a head and an acting head, a parent
   whose head approves when a unit has none); `profiles.unit_id` and
   `staff_category` (faculty / staff); `bookings.debit_head`, `debit_details`,
   `debit_document_url`, with personal bookings backfilled to `personal_funds`
   and older official ones left null rather than guessed. `can_access_booking()`
   lets a unit head read the bookings they are asked to approve. Safe to
   re-run.
16. `00000000000016_settings_and_audit.sql` (Phase 1, Sep 2026). Settings and
   the security audit log: `hostels` (seeded from what profiles already say,
   after trimming them) with the `profiles_hostel_fk` foreign key;
   `official_email_whitelist` (seeded once, into an empty table, with the three
   formerly hardcoded addresses, so a re-run never resurrects a removed one);
   `units.office_type` (was `office_class`, renamed 3 Nov 2026); `rule_int()`, and `check_room_occupancy()` reading its
   3 + 1 limits from `rules.capacity`; `security_audit` with its append-only
   triggers and `purge_security_audit()`. Verified in a throwaway Postgres 16
   with old-shape rows (untrimmed and blank hostel names), applied three times,
   plus the seed twice — see [22-running-and-testing.md](22-running-and-testing.md#verifying-changes).

17. `00000000000017_turnaround_buffer.sql` (Phase 3, Sep 2026). The turnaround
   buffer: `room_hold_guard(during, overridden, buffer)` (ordinary
   `[in, out + buffer)`; accepted turnover `[in + 2h + buffer, out − 2h)`, or a
   2-second sliver), `booking_buffer()` from `rules.booking.buffer_minutes`
   (default 240), the guard trigger rewritten to use them (and to fire on a
   direct write to `guard`, which never sticks), `buffer_clashes(interval)`,
   `rebuild_room_holds()` and `set_booking_buffer(minutes)`. **It lists existing
   holds that would clash under the buffer and stops with a readable error**,
   changing nothing — the header shows how to set a smaller buffer first. It
   then makes `room_holds_no_overlap_guard` `DEFERRABLE INITIALLY IMMEDIATE`
   and rebuilds every hold through `set_room_holds()` in one `DO` block.
   Verified in a throwaway Postgres 16: refusal message, escape hatch, three
   runs, console refusal (`BUFFER_CLASH|…`), accepted 1 h turnover allowed and
   3 h refused under the buffer.

18. `00000000000018_hod_approval_and_projects.sql` (Phase 4, Sep 2026).
   `units.hod_approval_from_id` (was `hod_unit_id`, renamed 3 Nov 2026; whose HOD approves a unit when not the default, never
   itself); `projects` (unique on `lower(project_number)`, readable when
   active); `bookings.office_approval` ('direct' / 'hod', existing office
   bookings backfilled 'direct') and `bookings.project_id` (on delete
   restrict); `can_access_booking()` also admits the head up the chain of the
   requester's HOD unit. Verified in a throwaway Postgres 16: re-run, the
   backfill, the checks, and `can_access_booking` true for the Dean reached via
   `hod_unit_id` and false for an unrelated employee.

19. `00000000000019_tariffs_and_invoices.sql` (Phase 5, Sep 2026).
   `tariffs` (effective-dated rates; blank qualifiers mean "any"; unique per
   scope and date; `tariffs_guard` refuses changing or deleting a rate already
   in force, institute date; seeded from the tariff sheet — Bageshri ₹1,000
   (₹750 before 23 Sep 2026; an existing database is raised by
   `supabase/repairs/2026-09-23-bageshri-rate-1000.sql`, which adds a second
   row rather than editing one in force),
   Hamsanandi ₹2,000 / ₹4,000 for `official`, meals ₹80/120/100, free to
   students and alumni stays — and **no extra-bed rate**, which the office must
   add). `invoice_counters` (per financial year) and `invoices` (snapshot
   `document` jsonb, reporting columns, status draft/issued/paid/cancelled,
   payment mode and reference, `replaces_invoice_id`; one live invoice per
   booking; `on delete restrict` from bookings). `invoices_guard` makes issued
   invoices immutable apart from payment and cancellation, and refuses deleting
   anything but a draft. `issue_invoice()` (service role only) increments the
   counter and writes the invoice in one transaction — no gaps, and a refused
   issue spends no number. `email_outbox.attachments` holds attachment
   references. RLS: the desk reads all invoices, a requester their own
   non-draft ones; tariffs readable by signed-in users; explicit grants.
   Verified in a throwaway Postgres 16: applied twice over old-shape rows,
   seeded once, every constraint and trigger refusal, FY restart at 0001, draft
   promoted in place, and RLS for two users.

20. `00000000000020_operational_states.sql` (Phase 7, Sep 2026).
   `room_blocks` (room out of service over a `tstzrange`, reason 3–300 chars,
   no overlap between blocks of a room); triggers `room_blocks_respect_holds`
   and `room_holds_respect_blocks` refuse a block over a stay's guard and a
   stay into a block (`ROOM_BLOCKED|…`), each after locking the room row;
   `bookings.extension_requested_until`, `extension_reason`,
   `extension_requested_at`, `no_show_released_at`. RLS: signed-in users read
   blocks; writes are the server's. Verified in a throwaway Postgres 16: applied
   twice, blocks refused over a stay and over its turnaround buffer, a stay into
   a block refused with the old hold kept, a buffer change into a block refused,
   RLS read-only for `authenticated`.

21. `00000000000021_sessions_and_security.sql` (Phase 8, Sep 2026).
   `sessions` (SHA-256 of the cookie's token, idle and absolute expiry,
   `revoked_at`, `verified_at` for step-up, `rotated_from`) and
   `purge_expired_sessions()`; `user_mfa` (encrypted TOTP secret, scrypt-hashed
   recovery codes, `last_step` against replay); `rate_limits` +
   `hit_rate_limit()` (one statement, returns allowed/attempts/retry_after) and
   `purge_rate_limits()`; `bookings.privacy_notice_version` /
   `privacy_consent_at`; `privacy_requests`. RLS on all four with no
   `authenticated` policy — a deny-all for the anon key — and the functions
   granted to the service role only. Verified in a throwaway Postgres 16:
   applied twice, token uniqueness, the throttle counting and resetting, the
   kind check, consent columns, and `authenticated` refused on both the tables
   and `hit_rate_limit`.

22. `00000000000022_search_and_indexes.sql` (Phase 9, Sep 2026).
   `bookings.search_text` — a **generated** tsvector over the reference and
   alumni roll number (weight A) and the purpose, on-behalf name and alumni
   name (weight B) — with a GIN index, plus the indexes every desk read uses:
   check-in and check-out, `(status, created_at desc)`, `(user_id, created_at
   desc)`, `(guest_house_id, check_in)`, the four child tables by booking, the
   audit log by time and event, and the outbox by status and due time. All
   `if not exists`, so it is re-runnable and additive — nothing reads
   differently until `SupabaseStore.searchBookings` chooses to push the keyword
   down, and it falls back to the unfiltered scan when the keyword matches
   nothing. **Guests' names are deliberately absent from the vector**: they are
   personal data, the column is reachable by anything that can query the table,
   and the application already matches them for the staff allowed to see them.
   Verified in a throwaway Postgres 16: applied twice, the vector generated,
   the generated column refused a write, and the plan for a keyword search
   showing `Bitmap Index Scan on bookings_search_idx`.

23. `00000000000023_room_occupancy_combination.sql` (23 Sep 2026).
   Replaces `check_room_occupancy()` so the per-room-card rule is the office's
   **combination** rather than two independent caps: at most
   `max_guests_per_room` needing a bed (3), at most `max_infants_per_room`
   infants (now **3**, was 1), and at most `max_occupants_per_room` people in
   all (**4**, new). Migration 16's version refused 2 guests + 2 infants and
   1 guest + 3 infants — two of the three combinations the office allows.
   All three numbers still come from `rules.capacity` through `rule_int()`, so
   the developer console governs. Only a function is replaced: no row is
   rewritten, nothing already stored becomes invalid, and it is strictly more
   permissive than what it replaces. Additive and safe to re-run. **Until it is
   applied, Supabase still refuses a second infant in a room** while the form
   and the schema allow it — the insert fails with a `check_violation` naming
   the infant limit.

   It also carries the **same repair as `lib/settings.ts`**: an `app_settings`
   row for `rules.capacity` with no `max_occupants_per_room` was saved before
   this rule, so its `max_infants_per_room` is the old default of 1 — a number
   nobody chose, and one that refuses two of the three combinations the office
   allows. The trigger takes the current default in that case
   (`combined_saved`), exactly as `upgradeStoredGroup` does on read, so the
   database and the app cannot disagree. Saving capacity once from the console
   writes the combined cap and settles it.

   Verified in a throwaway Postgres 16 (23 Sep 2026): the whole chain 1–23
   applied, then all six of the office's combinations plus 4 + 0 checked against
   the trigger on the defaults, with a pre-combination `rules.capacity` row
   (2 + 2 and 1 + 3 accepted — the repair), with a post-combination row naming
   `max_infants_per_room: 1` (2 + 2 refused — a stored choice is obeyed), with a
   widened row (3 + 3 accepted), and a `is_legacy` room card of nine guests still
   exempt. Migration 23 then applied a second time.

24. `00000000000024_copy_to_and_project_subhead.sql` (24 Sep 2026) —
   `bookings.copy_to_emails text[] not null default '{}'` (at most 25) and
   `bookings.debit_subhead text` (only with `project_grant`, 1–120 chars), and
   `booking_guests_age_check` relaxed to `age is null or age between 0 and
   120`. Additive and idempotent. Special Budget needs nothing here — it is
   `special_budget`, which migration 15 already allows. **Until it is
   applied**, the Supabase store leaves both columns out of the insert when
   they are empty, so bookings without a Copy-to address or a sub-head still
   go through; one that uses either is refused, and a baby aged 0 is still
   refused.

   Verified in a throwaway `postgres:16-alpine` (24 Sep 2026): 1–24 applied,
   24 applied again, then rows: a guest with no age (`is_infant` false) and one
   aged 0 (true), a sub-head refused without `project_grant` and accepted with
   it, and 26 copy-to addresses refused.

25. `00000000000025_faculty_advisors.sql` (24 Sep 2026) —
   `units.faculty_advisor_id uuid references profiles on delete set null` and
   `units.secretary_email text`, both allowed only on `club` / `council` rows
   (`units_student_body_fields_check`), the mailbox checked for shape
   (`units_secretary_email_check`), and a partial index on the advisor. A
   **one-time backfill** copies the morning's two ways of being a club's
   faculty in-charge into the field where it is empty: a faculty member (an
   `employee` not in `staff`, or a `faculty_advisor` account) set as the
   club's or council's own head, and a `faculty_advisor` account whose
   `department_or_club` matches a club account's (trimmed; one per unit, by
   name). Additive and idempotent. **Until it is applied** every unit reads as
   having no advisor, so nobody can book for a club; creating a unit still
   works (the store leaves both columns out when empty) and naming an advisor
   says which migration is missing.

   Verified in a throwaway `postgres:16-alpine` (24 Sep 2026): 1–24, legacy
   fixtures (a faculty-headed club, a student-headed council, a staff-headed
   club, a club matched to a `faculty_advisor` account by `' Dance '`), 25
   applied twice — the first and last got advisors, the other two did not —
   then `supabase/seed.sql` twice; an advisor or mailbox on a department, a
   malformed mailbox and an unknown advisor were each refused, and deleting the
   advisor's profile cleared the field.

26. `00000000000026_invoice_additional_charges.sql` (25 Sep 2026) —
   `invoices.extra_charges jsonb not null default '[]'`, checked to be an
   array of at most 20 (`invoices_extra_charges_shape`): the desk's
   additional charges **as typed on the draft** (`{section, description,
   comment, quantity, unit_price}` — paise), the way `meal_counts` holds the
   meal-count correction. The issued snapshot carries them priced
   (`document->'extra_lines'`), so nothing else needed the database.
   `issue_invoice()` is unchanged: it promotes the draft and leaves the column
   as it is, and `SupabaseStore.issueInvoice` writes the draft first when
   there are charges; `invoices_guard` then freezes it like every column.
   Additive and idempotent. **Until it is applied** invoices without
   additional charges work as before (the store leaves the column out when
   there is nothing in it); a draft or invoice with a charge is refused with a
   message naming this file.

   Verified in a throwaway `postgres:16-alpine` (25 Sep 2026): 1–26 applied,
   26 applied again; a draft with one charge inserted; a non-array and 21
   charges refused by the check; `issue_invoice()` promoted the draft keeping
   its charge; changing the charges of the issued invoice refused by
   `invoices_guard` (`INVOICE_IMMUTABLE`).

27. `00000000000027_meal_diet_counts.sql` (1 Oct 2026) — `bookings.meal_diet_counts
   jsonb`, nullable, with `bookings_meal_diet_counts_shape`: null, or an object
   of exactly `veg` and `non_veg`, each a whole non-negative number. **Each
   person's own meal preference**, replacing the single `meal_preference` for
   the party, which is kept and **not** dropped — rows written before carry
   only it, and `mealDietCounts()` reads them by spreading that one answer over
   the head count. **Nothing is backfilled**: a legacy row has no split of its
   own and should not be given an invented one.

   The split adding up to the head count is checked in the app on both sides
   (`dietCountsError`), not here: a stay's head count is its `booking_guests`
   rows, which are inserted *after* the booking.

   "Nothing else in the object" is `meal_diet_counts - 'veg' - 'non_veg' =
   '{}'` rather than a count over `jsonb_object_keys`, because **a check
   constraint may not contain a subquery** (the first draft did and Postgres
   refused the migration).

   Additive, defaulted to null, safe to re-run. **Until it is applied** the
   store leaves the column out of the insert, so bookings still work and only
   the split is lost — the booking then reads back through the legacy
   preference, as it did before.

   Verified in a throwaway `postgres:16-alpine` (1 Oct 2026): 1–27 applied,
   27 applied again; `{"veg":7,"non_veg":5}` stored; a null accepted on a room
   booking; a negative count, a stray key (`jain`) and an array each refused by
   the check.

28. **`00000000000028_academic_records.sql`** — *the institute's records, held
    in the portal* (7 Oct 2026, the office's eighth list: "student guest
    details from your own database").

    A new enum `academic_record_kind` (`student`, `employee`, `office`,
    `student_rep`, `alumni_office`, `warden`) and a table
    **`academic_records`**: `kind`, `email`, and **every field of every kind
    as a nullable column** (22 in all), plus `imported_by`
    (`on delete set null`), `created_at`, `updated_at`.

    **One table, not six.** The kinds share more than they differ by, and six
    tables would mean six importers and six console sections for the same six
    CSV pastes. `kind` says which columns mean anything; the app folds a row
    into an `AcademicRecord` through `ACADEMIC_RECORD_FIELDS`, so a column here
    that no record type names — or the other way round — is a compile error
    rather than a field nothing ever fills.

    **Unique on `(kind, lower(email))`**, because that is how
    `AcademicSource.find` asks; a second paste of the same person updates the
    row. A trigger (`touch_academic_record`) moves `updated_at`.

    **RLS on with no `authenticated` policy** — service-role only, exactly like
    `app_settings`. The rows hold parents' names and phone numbers, and what
    reaches a browser is only ever what the server chose to show: the person's
    own card, or the warden's check of the requests already in their queue.

    Additive and idempotent. **Until it is applied**, every lookup falls
    through to the published dummy records as before (`StoreAcademicSource`
    treats a missing table as "no row", not as an outage) and the Academic
    records console reports the missing table by name.

    Verified in a throwaway `postgres:16-alpine` (7 Oct 2026): 1–28 applied, 28
    applied again; the enum's six labels; 22 columns; RLS on; a student row
    stored and read back; found by `lower(email)` from a differently-cased
    address; the same email **refused** for the same kind and **accepted** for
    another; an unknown kind refused; `updated_at` moving on update and
    `created_at` not; and the record surviving the deletion of the profile that
    imported it.

29. **`00000000000029_missed_status.sql`** — *`MISSED`: a request nobody
    decided in time* (7 Oct 2026).

    One statement: `alter type booking_status add value if not exists
    'MISSED'`. **The file contains nothing else, deliberately** — Postgres
    refuses to *use* a new enum value in the transaction that adds it ("unsafe
    use of new value of enum type") and a migration runner wraps each file in
    one, so anything that reads or writes 'MISSED' belongs in a later file and
    there is nothing here to tempt it.

    **Nothing is backfilled.** A request that lapsed before this is marked by
    the first nightly run (`runMissedSweep`), which is also the run that tells
    the requester — backfilling would mark them silently.

    **Until it is applied**, the nightly job cannot mark anything on Supabase:
    the update is refused with an invalid-enum error, which the sweep catches
    and logs per booking rather than failing the whole run. Everything else
    carries on as before, and `hasLapsed()` still describes the state.

    Verified in a throwaway `postgres:16-alpine` (7 Oct 2026): 1–29 applied, 29
    applied again (the label skipped); MISSED last on the enum; a booking moved
    into it with its `booking_logs` row (`previous_status` PENDING_WARDEN) and
    back out again with a second row whose `previous_status` is MISSED — which
    is what `reinstatedAfterMissed` reads; and no `room_holds` row held.

30. **`00000000000030_fund_declaration.sql`** — *the requester's declaration
    about the debitable head* (8 Oct 2026).

    One nullable column, `bookings.fund_declaration_at timestamptz`, plus its
    comment. The office's ninth list added a sentence to the booking form -
    "I have the necessary approval for the usage of funds from the competent
    authority and verified that sufficient balance is there in the debitable
    head" - asked for by every head except Personal Funds.

    **An instant, not a boolean**, like `privacy_consent_at` beside it: an
    approver reading a request months later wants to know *when* the assurance
    was given, and a boolean cannot answer "was this the form as it stood
    then".

    **Nothing is backfilled.** A booking made before this was never asked, and
    a timestamp invented for it would record something that did not happen. So
    `fund_declaration_at is null` means either "personal booking" or "made
    before 8 Oct 2026", and the booking's own date tells them apart.

    Additive, nullable and safe to re-run. **Until it is applied** the store
    leaves the column out of the insert unless the declaration was actually
    given (the `...(x ? { col } : {})` pattern migrations 24, 26 and 27 also
    use), so every personal booking still works and only a booking on somebody
    else's budget is refused, with "column does not exist" in the log.

    Verified in a throwaway `postgres:16-alpine` (8 Oct 2026): 1–30 applied, 30
    applied again with the two test bookings still in place; the column
    nullable and `timestamptz`; its comment present; a booking stored **without**
    it (a personal stay) and another **with** it beside a `department_budget`
    head; and MISSED still last on the enum, so 29 and 30 do not interfere.

31. **`00000000000031_decouple_auth_and_tighten_rls.sql`** - *profiles stop
    being Supabase Auth users, and the `authenticated` RLS surface is closed*
    (13 Oct 2026).

    Written while reviewing the schema before the institute's user import.
    The full reasoning is in [02-decisions.md](02-decisions.md) under that
    date; the chain of links is in
    [05-credentials-and-security.md](05-credentials-and-security.md) Part 4,
    "The second door: GoTrue and PostgREST". Four parts:

    **A. `profiles.id` no longer references `auth.users (id)`.** Dropped by
    name (`profiles_id_fkey`), and the column takes its own
    `gen_random_uuid()` default. The key was the reason `createProfile` had to
    mint a Supabase Auth user for every account - with the hardcoded,
    published password `password123` and `email_confirm: true` - although the
    portal authenticates through LDAP or Google and keeps its own `sessions`
    rows (migration 21). **No id changes**, so all 19 foreign keys that point
    at `profiles.id` are untouched.

    **B. All 38 `authenticated` policies are dropped**, 21 of them writes,
    including `developer manages profiles / guest_houses / rooms / bookings /
    booking_guests / form_configs` - each gated only on
    `my_role() = 'developer'`, read from the caller's own profile row. RLS
    stays **enabled**, so with no policy `authenticated` is denied by default:
    the pattern migration 28 chose deliberately for `academic_records`, now
    applied to the rest. The service-role key bypasses RLS, which is how the
    server reads and writes.

    **C. The private `documents` bucket loses its two blanket policies.**
    `using (bucket_id = 'documents')` with no owner check meant any
    `authenticated` JWT could download every guest's ID document and every
    alumni card. Signed URLs are issued server-side (`createSignedUrl`), so
    the browser never needed a policy.

    **D. Hygiene on `profiles`**, which carried only its primary key and two
    unique indexes: `profiles_role_idx`, `profiles_unit_idx` and
    `profiles_hostel_idx` (partial, where not null), `profiles_email_lower_idx`
    for the case-insensitive match the import does - **not unique**, because
    making it unique would fail on any existing pair of addresses differing
    only in case, and a migration must not refuse to apply. Plus two `not
    valid` check constraints (`profiles_email_shape`,
    `profiles_full_name_present`) so new and updated rows are checked and
    pre-existing rows are left alone.

    **It deliberately does not** drop `public.my_role()` or
    `public.can_access_booking()` (unused here, but cheap to keep and the
    starting point if the app ever moves to per-user Supabase sessions - at
    which point policies come back written against whatever identity mapping
    that uses, **not** `auth.uid() = profiles.id`, which stops holding here);
    does not touch the `auth.users` rows that already exist; and does not drop
    `profiles.department_or_club`, which five modules still read.

    **Two repairs go with it**, neither applied automatically:
    `supabase/repairs/2026-10-13-retire-seeded-auth-users.sql` deletes the
    orphaned Auth users (and refuses to run before this migration, because the
    old key's `on delete cascade` would take every profile with them), and
    `supabase/repairs/2026-10-13-rollback-migration-31.sql` recreates all 38
    policies, generated from the migration files rather than retyped.

    **The foreign key is the one part with a time limit on its rollback:**
    re-adding it needs every profile to still have a matching `auth.users`
    row, which stops being true as soon as one profile is created afterwards.

    **`supabase/seed.sql` no longer creates Supabase Auth users at all** - it
    used to create 18 with that password. Verified in a throwaway
    `postgres:16-alpine` (13 Oct 2026): 1-31 applied in order; the auth
    foreign key gone; **0** `authenticated` policies; RLS still enabled on
    `profiles`, `bookings`, `booking_guests`, `booking_logs`, `room_holds` and
    `invoices`; the new indexes present; an insert with **no id** accepted (the
    import path); both check constraints refusing a bad address, an untrimmed
    address and a one-character name; migration 31 re-applied with no error;
    the seed applied on top giving **19 profiles and 0 auth users**; and the
    rollback script taking the policy count 0 -> 38 and migration 31 taking it
    back to 0 with the profiles untouched.

    **Not applied to the hosted project** - that is a production change and
    needs the owner's approval. `npm run check:migrations` reports it as one of
    the three it cannot probe (no table or column to ask about) and prints the
    SQL: both counts must come back 0.

32. **`00000000000032_user_import_batches.sql`** - *the undo record for a
    spreadsheet import of accounts* (14 Oct 2026). One row per import, written
    **before** the first profile is touched, holding every account it is about
    to create and, for every account it is about to change, the values that
    account holds now. Closes the gap
    [04-production.md](04-production.md) §1a.7 had named outright: an import
    matches on `lower(email)` and updates whoever it finds, and the previous
    values were kept nowhere, so a sheet a month out of date overwrote every
    correction the office had made by hand - including the `hostel_name` a
    warden is scoped to and the `unit_id` an HOD is found through.

    `added` and `updated` are jsonb arrays, not child tables: a batch is
    written whole, read whole and never queried across, and the deciding
    reason is that the recovery path
    (`supabase/repairs/2026-10-14-restore-user-import.sql`) has to work from
    **one row** with plain SQL when the application cannot run. `status` goes
    `applying` -> `applied` | `failed` | `reverted`, and a batch left reading
    `applying` is an import that did not finish - something nothing recorded
    before. RLS enabled with **no `authenticated` policy**, the pattern of
    migrations 28 and 31, because these rows are the directory with history.

    **Ships with the code**, like 31: `importUsersAction` refuses to run
    without somewhere to write its undo record rather than importing with no
    safety net, and `importBatchError` (`lib/store/supabase.ts`) names this
    file when the table is missing. Reads degrade instead - the console shows
    no Recent imports section rather than failing to open.

33. **`00000000000033_guest_house_room_count.sql`** - *`total_rooms` keeps
    itself* (14 Oct 2026). The trigger finding 2 of the normalization review
    proposed. Additive and **optional**: no application code requires it, and
    its only row-changing statement replaces a wrong count with the right one.

34. **`00000000000034_foreign_key_indexes.sql`** - *index the foreign keys a
    delete has to check* (14 Oct 2026). Finding 9 above: 20 indexes, partial
    (`where ... is not null`) where the column is usually null, so they stay
    small. Additive and **optional** - it makes a delete that already works
    finish in time. `units.head_id` / `acting_head_id` pay for themselves
    twice, because an HOD is found by reading the head of the requester's unit
    on every official booking.

    **Verified in a throwaway `postgres:16-alpine` (14 Oct 2026):** 1-34
    applied in order on a fresh database, then `supabase/seed.sql` - **18
    profiles, 0 `auth.users`, 0 `authenticated` policies**, and `total_rooms`
    equal to the active room count for both guest houses. 32, 33 and 34 each
    re-applied with no error. Migration 33's trigger checked over insert,
    deactivation, delete and a room **moved** between guest houses. Migration
    32's constraints checked by refusing a `reverted` batch with no timestamp
    and a non-array `added`. The 31 rollback re-run on top: policies 0 -> 38 ->
    0 with the profiles untouched. The unindexed-foreign-key query returns
    exactly the two rows 34 leaves deliberately.

35. **`00000000000035_institute_tables.sql`** — *the institute's own directory
    tables* (2 Nov 2026). Six tables: `institute_students` (27 columns, five
    Aadhar fields encrypted at rest), `institute_employees` (13),
    `institute_offices` (11), `institute_fcc` (8), `institute_hostels` (5),
    `institute_wardens` (9 columns, `hostel_id` → `institute_hostels` on update
    cascade / on delete set null). Unique indexes on lowercased email columns,
    `set_updated_at()` triggers on all six, `imported_by` → `profiles` on five
    (not hostels). Uses `CREATE TABLE IF NOT EXISTS`, safe to re-run. Additive
    and **optional** — no application code requires these tables to exist; both
    stores degrade gracefully (PostgresStore catches `42P01`, MockStore
    self-heals). **Not applied to the hosted project.**

> Migrations 1–5 are **not** re-runnable (they `create` without `if not
> exists`); 6 onwards are. Checked 21 Sep 2026 by applying 2–16 a second time.

> **Migrations 6, 7 and 8 must be applied before bookings can be created against
> Supabase.** The insert names `meals` and `has_infant`, and until migration 8
> runs, migration 6's constraint refuses a per-day plan. The mock store
> self-heals instead (`loadDb()` expands `meals`, derives `has_infant` from
> infant guest rows, and sets `serves_meals` for Hamsanandi).

> **Migrations 7 and 8 were tested before being committed**, in a throwaway
> `postgres:16-alpine` container: migrations 1–6 on stand-ins for Supabase's
> `auth` / `storage` schemas and roles, old-shape bookings inserted, 7 and 8
> applied twice with the session zone set to New York, and every converted row
> compared with what `normalizeMeals` produces for the same stay. The recipe is
> in [22-running-and-testing.md](22-running-and-testing.md#verifying-changes).

> Migration 3 is **destructive**: it drops `bookings.assigned_room_ids` after
> backfilling. Its `on conflict do nothing` also swallows any pre-existing
> double-booking the old race had written, so run the orphan query in the file's
> comment afterwards to see whether anything was dropped.

When you change the schema you must update, in the same commit:

1. **a new numbered migration file** — never edit one that may have been
   applied; test it in a throwaway Postgres
   ([22-running-and-testing.md](22-running-and-testing.md#verifying-changes)),
2. `lib/supabase/database.types.ts`,
3. `lib/types.ts` domain shapes,
4. `lib/store/mock.ts` **and** `lib/store/supabase.ts`,
5. `supabase/seed.sql` and `lib/store/seed.ts` if demo data is affected.

## One-off repairs — `supabase/repairs/`

Not migrations, never applied automatically, each with a header explaining what
it is for and how to check it applies to your data.

**Three kinds, and the difference matters.** A *deployment step* is run once,
in order, as part of going live. An *escape hatch* is run only if something has
gone wrong - running one as part of a deployment undoes the thing you just
deployed. *On demand* means it answers a specific event.

| File | When | What it fixes |
| --- | --- | --- |
| `2026-10-13-retire-seeded-auth-users.sql` | **Deployment step** | Deletes the `auth.users` rows that already exist - orphaned credentials once migration 31 removes the foreign key, including the 18 seeded with the published `password123`. **Run it after migration 31, never before**: section 0 refuses otherwise, because the old key's `on delete cascade` would take every profile with them. Touches no `public` table |
| `2026-10-13-rollback-migration-31.sql` | **Escape hatch - do NOT run when deploying** | Recreates all 38 `authenticated` policies migration 31 dropped, verbatim. Only for the case where something that legitimately connects as `authenticated` turns out to be broken - nothing does today. **Running it after migration 31 as though it were a deployment step reopens the hole the migration closes.** It does not re-add the foreign key (and cannot, once any profile has been created since 31) |
| `2026-10-14-restore-user-import.sql` | **On demand** | Undoes one spreadsheet import of accounts from its `user_import_batches` row (migration 32), in plain SQL, for when the console cannot be used. Sections 0-2 are read-only; 3 and 5 write. Prefer Users & Roles -> Recent imports -> Undo, which checks the same rules and audits the result |
| `2026-09-10-utc-parsed-bookings.sql` | On demand | Shifts bookings stored 5h30m late by the pre-`lib/tz.ts` `toIso()` on a UTC host, and rebuilds their `room_holds` through `set_room_holds()` in one transaction (a shift that would collide aborts the lot). **Not idempotent** — never run twice |
| `2026-09-17-retire-alumni-persona.sql` | On demand | Deletes the demo alumnus persona from a project seeded before migration 9 and seats the IAR Student Cell |
| `2026-09-17-add-caretaker-persona.sql` | On demand | Seats the GH Caretaker persona (run after the one above) |
| `2026-09-21-clear-test-bookings.sql` | Deployment step | **Destroys data**: clears the test bookings made while the portal was built |
| `2026-09-23-all-rooms-double-sharing.sql` | On demand | Converts every room to double sharing |
| `2026-09-23-real-room-numbers.sql` | On demand | Creates the office's real rooms; deletes a dummy room nothing references and deactivates one something does; recounts `total_rooms` |
| `2026-09-23-bageshri-rate-1000.sql` | On demand | Adds a ₹1,000 Bageshri rate row with a later `effective_from` (the ₹750 row in force cannot be edited) |

Whether the hosted project still needs any of them is not recorded — each
header says how to check.

> **The two files dated 13 Oct are not a pair to be run together.** One is a
> deployment step and the other is its undo; they sit side by side only because
> they were written the same day. "Apply migrations 31-34, then run the 13 Oct
> repairs" is a natural reading and the wrong one - it would apply the fix and
> immediately revert it, and `check:migrations` would then report 31's policy
> count as 38 rather than 0. [04-production.md](04-production.md) §1a.1 names
> the steps individually for this reason.

## Resetting data

- Mock: delete `.local-db.json`. It is regenerated from `lib/store/seed.ts`.
- **PostgreSQL, from nothing - three steps, in this order:**

  ```bash
  psql "$DATABASE_URL" -f scripts/init-postgres.sql   # the schema
  npm run seed:reference                              # guest houses, rooms, rates
  npm run seed:personas                               # the 29 demo accounts
  ```

  1. **The schema**, `scripts/init-postgres.sql`. Also seeds the official
     email whitelist, and nothing else - the tariff sheet was taken out of it
     on 8 Nov 2026 (below).
  2. **The office's own data**, `scripts/seed-reference-data.sql` through
     `npm run seed:reference` (`scripts/seed-reference.mjs`, which loads
     `.env.local` for `DATABASE_URL` and prints a before/after census;
     `-- --dry-run` writes nothing). The two guest houses at their fixed ids,
     their real rooms, and the whole tariff sheet. Idempotent: guest houses by
     id, rooms **only into a guest house that has none at all** so a
     hand-edited inventory is never touched, and a rate only where none with
     the same scope and `effective_from` exists - `tariffs_guard` refuses an
     UPDATE or DELETE of a rate in force, so the file only ever inserts.
  3. **The demo accounts**, `npm run seed:personas`
     (`scripts/seed-personas.mjs`). Idempotent, and non-destructive to
     history - see [20-architecture.md](20-architecture.md) *Demo data* for
     the flags. It deliberately never touches guest houses, rooms, tariffs or
     bookings, which is why step 2 exists.

> **Why step 2 is a separate file (8 Nov 2026).** The tariff sheet used to be
> in `init-postgres.sql`, where each room row named its guest house with
> `(select id from public.guest_houses where name = 'Bageshri')` - against a
> table that file had just created **empty**. All three subselects were NULL
> and `where (s.item <> 'room' or s.gh is not null)` discarded them. The guest
> houses then arrived from `supabase/seed.sql`, which went with Supabase, and
> whose name init's closing comment still carried. So **every
> direct-PostgreSQL install was left with the nine meal rates and no room rate
> at all** - the booking form's tariff panel read "no rates published" and no
> invoice could be issued, with nothing in any log. The rate sheet now has one
> home, and it creates the guest houses before the rates that reference them.

### Bringing an older PostgreSQL database up to the 7 Nov 2026 round

`npm run seed:personas` does all three of these itself, in order, and they
are listed here because each is worth knowing separately.

1. **`alter type public.user_role add value 'deputy_warden'` and
   `'assistant_warden'`.** Each on its own, and **before** anything uses
   them: Postgres refuses to *use* a new enum value in the transaction that
   added it (the same rule that made migration 29 a file of its own).
2. **Rebuild `profiles_v`** so all three ranks resolve a hostel from
   `institute_wardens`, not only `warden`. It is a **drop and create**, not
   `create or replace`: that form refuses a changed column list, and this
   one changes. The script keeps whichever of `ldap_uid`, `group_id`,
   `login_disabled_at` and `login_disabled_reason` the database happens to
   have on `profiles`, because a branch that reads them must not be broken
   by a seeding script.
3. **Two label fixes in `scripts/init-postgres.sql`**: the enum said
   `PENDING_WARDEN_REVIEW` and `PENDING_FA_REVIEW`, which migration 15
   renamed and `lib/types.ts` has never used. A database created from that
   file would have refused every booking at those two stages. **Existing
   databases built from the old file keep the old labels** (the owner's
   `guesthousedb` did, `PENDING_IAR_REVIEW` too), so since 7 Nov 2026 the
   enum is a guarded `do` block: created only if missing, the three old
   labels renamed in place (rows kept), later values added `if not exists`.
   Running the block alone repairs an old database.


## Migration 9 — booking types and two new roles (16 Sep 2026)

`supabase/migrations/00000000000009_booking_types_and_roles.sql`.

Adds two `user_role` enum values (`iar_student_cell`, `gh_caretaker`), a new
`booking_type` enum (`official` | `personal` | `alumni`), and three columns on
`bookings`: `booking_type` (not null, default `official`), `alumni_name`,
`alumni_roll_number`.

Why columns and not a new role: *why* a stay is booked is a property of the
request, not the person. The same staff member books officially for a visiting
collaborator one week and privately for family the next, and the two are
approved and settled differently.

- **Backfill** derives `booking_type` from `user_role` — student → `personal`,
  alumni → `alumni`, everything else → `official`. Guarded with
  `where booking_type = 'official' and user_role in ('student','alumni')`, so
  re-running cannot overwrite a real answer.
- **`bookings_alumni_details`** check: the two alumni columns may only be
  non-null when `booking_type = 'alumni'`, so a stale value cannot sit on a
  booking whose form never collected it.
- `alter type ... add value` is transactional since PG12 but the new value
  cannot be *used* in the same transaction. Nothing in this migration writes
  the new role values, so it is safe as one file; a later migration that
  inserts rows with them needs its own.
- **The `alumni` role is kept.** Alumni have no institute login any more, but
  bookings made before this still carry the role. It is out of
  `REQUESTER_ROLES` and into `ARCHIVED_REQUESTER_ROLES`; `BOOKING_CATEGORY_ROLES`
  is the union the history filter and reports read, so old rows stay findable.
- Both stores degrade gracefully before the migration is applied:
  `SupabaseStore.hydrate` derives `booking_type` the same way the SQL does, and
  the mock store's `loadDb` self-heals old `.local-db.json` files identically.
