import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import type {
  Booking,
  BookingFilter,
  BookingGuest,
  BookingLog,
  BookingRoom,
  BookingRoomWithGuests,
  BookingWithDetails,
  GuestHouse,
  NewBookingInput,
  Profile,
  Room,
  RoomHold,
  RoomOccupancySegment,
} from "@/lib/types";
import { BufferClashError, isHostelWardenRole, RoomClashError } from "@/lib/types";
import type { Role, RoomClass, RoomType } from "@/lib/types";
import { mealsOn, normalizeMeals } from "@/lib/meals";
import { isInfantAge } from "@/lib/occupancy";
import { bufferMs, holdGuard, rangesOverlap } from "@/lib/turnover";
import { deriveFromRooms } from "./derive";
import type { BookingSearchCriteria, BookingSearchResult } from "@/lib/booking-search";
import { runBookingSearch } from "@/lib/booking-search";
import type { RoleFormConfig } from "@/lib/form-config";
import type {
  InstituteStudent,
  NewStudentInput,
  InstituteEmployee,
  NewEmployeeInput,
  InstituteOffice,
  NewOfficeInput,
  InstituteFCC,
  NewFCCInput,
  InstituteHostel,
  NewHostelInput,
  InstituteWarden,
  NewWardenInput,
} from "@/lib/institute/types";
import type {
  EmailMessage,
  EmailOutboxFilter,
  EmailSettlement,
  MailEventKey,
  MailStatus,
  NewEmailInput,
} from "@/lib/mail/types";
import { MAIL_STATUSES } from "@/lib/mail/types";
import type { MailTemplateOverride } from "@/lib/mail/template-config";
import { ROOM_HOLDING_STATUSES } from "@/lib/workflow";
import type {
  BookingDetailsPatch,
  DataStore,
  NewLogInput,
  NewProfileInput,
  OnBehalfEntry,
  SeededProfileInput,
  StatusUpdate,
} from "./types";
import type {
  NewUserImportBatch,
  UserImportBatch,
  UserImportSettlement,
} from "@/lib/users-import-undo";
import type { ErrorLogEntry, ErrorLogFilter, NewErrorLogEntry } from "@/lib/error-log";
import { errorLogMatches } from "@/lib/error-log";
import {
  seedBookingRooms,
  seedBookings,
  seedGuestHouses,
  seedGuests,
  seedLogs,
  seedProfiles,
  seedRoomHolds,
  seedOfficialEmails,
  seedProjects,
  seedTariffs,
  seedRooms,
  seedUnits,
  seedInstituteStudents,
  seedInstituteEmployees,
  seedInstituteOffices,
  seedInstituteFCCs,
  seedInstituteHostels,
  seedInstituteWardens,
} from "./seed";
import type { NewProjectInput, Project } from "@/lib/projects";
import { blockOverlaps, type NewRoomBlockInput, type RoomBlock } from "@/lib/operations";
import type { NewSessionInput, Session } from "@/lib/sessions";
import type { NewPrivacyRequest, PrivacyRequest, RateLimitResult, UserMfa } from "@/lib/security";
import type { PreparedUpload } from "@/lib/uploads";
import { decryptValue, encryptValue } from "@/lib/crypto";
import { tariffLockedError, type NewTariffInput, type Tariff } from "@/lib/tariffs";
import {
  invoiceColumnsFrom,
  InvoiceStateError,
  type ExtraCharge,
  type InvoiceFilter,
  type InvoiceRecord,
  type IssueInvoiceInput,
  type MealCounts,
  type PaymentMode,
} from "@/lib/invoice";
import { toInstituteDateValue } from "@/lib/tz";
import type { Unit } from "@/lib/units";
import { auditMatches, type AuditEvent, type AuditFilter, type NewAuditEvent } from "@/lib/audit";
import { parseRuleGroup } from "@/lib/settings";

interface Db {
  profiles: Profile[];
  guest_houses: GuestHouse[];
  rooms: Room[];
  bookings: Booking[];
  /** Migration 11's counterpart: one row per room card on a booking. */
  booking_rooms?: BookingRoom[];
  booking_guests: BookingGuest[];
  booking_logs: BookingLog[];
  form_configs: RoleFormConfig[];
  /** Source of truth for occupancy; `Booking.assigned_room_ids` is derived. */
  room_holds: RoomHold[];
  /**
   * Runtime settings: the developer console password hash (a string) and,
   * since migration 16, the `rules.<group>` Settings (objects).
   */
  app_settings?: Record<string, unknown>;
  /** Migration 16: hostels, which `profiles.hostel_name` must name. */
  hostels?: string[];
  /** Migration 16: accounts allowed to submit official bookings, lowercased. */
  official_emails?: string[];
  /** Migration 16: the append-only security audit log. */
  security_audit?: AuditEvent[];
  /** Migration 18: projects a stay can be debited to. */
  projects?: Project[];
  /** Migration 19: rates by date, invoices, and the running number per financial year. */
  tariffs?: Tariff[];
  invoices?: InvoiceRecord[];
  invoice_counters?: Record<string, number>;
  /** Migration 20: rooms out of service. */
  room_blocks?: RoomBlock[];
  /** Migration 21: server-side sessions, second factors, throttles, DPDP requests. */
  sessions?: Session[];
  user_mfa?: UserMfa[];
  rate_limits?: Record<string, { window_start: string; count: number }>;
  privacy_requests?: PrivacyRequest[];
  /** Queued notifications; see `lib/mail/dispatch.ts`. */
  email_outbox?: EmailMessage[];
  /** Only the mails whose wording has actually been edited (migration 13). */
  mail_templates?: MailTemplateOverride[];
  /** Departments, clubs, councils and offices, and who heads each (migration 15). */
  units?: Unit[];
  /** Migration 32: one row per spreadsheet import - what it changed, so it can be undone. */
  user_import_batches?: UserImportBatch[];
  /** Migration 35: institute data tables. */
  institute_students?: InstituteStudent[];
  institute_employees?: InstituteEmployee[];
  institute_offices?: InstituteOffice[];
  institute_fcc?: InstituteFCC[];
  institute_hostels?: InstituteHostel[];
  institute_wardens?: InstituteWarden[];
  /** Email+password login (for testing). Keyed by lower(email). */
  password_hashes?: Record<string, string>;
  /** Migration 37: on-behalf booking config (target, booker) pairs. */
  on_behalf_config?: OnBehalfEntry[];
  /** Migration 38: developer error log. */
  error_log?: ErrorLogEntry[];
}

// `MOCK_DB_PATH` lets the test suite run against a throwaway file instead of
// the developer's working data. Read on **every** access, not once at import:
// a test that sets it in `beforeAll` would otherwise be too late if anything
// had already pulled this module in, and would write to the real file.
function dbPath(): string {
  return process.env.MOCK_DB_PATH || path.join(process.cwd(), ".local-db.json");
}
// Not under `public/`: nothing here may be fetched by guessing its name.
const UPLOAD_DIR = path.join(process.cwd(), ".uploads");

function loadDb(): Db {
  if (fs.existsSync(/*turbopackIgnore: true*/ dbPath())) {
    const db = JSON.parse(fs.readFileSync(/*turbopackIgnore: true*/ dbPath(), "utf8")) as Db;
    // Self-heal databases created before newer features existed.
    let dirty = false;
    if (!db.form_configs) {
      db.form_configs = [];
      dirty = true;
    }
    // Migration 10's counterpart: databases written before notifications
    // existed simply have no outbox yet.
    if (!db.email_outbox) {
      db.email_outbox = [];
      dirty = true;
    }
    if (!db.room_holds) {
      // Same backfill as migration 3: rebuild holds from the old array field,
      // for the statuses that actually hold a room.
      db.room_holds = [];
      for (const b of db.bookings) {
        if (!ROOM_HOLDING_STATUSES.includes(b.status)) continue;
        for (const roomId of b.assigned_room_ids ?? []) {
          db.room_holds.push({
            booking_id: b.id,
            room_id: roomId,
            check_in: b.check_in,
            check_out: b.check_out,
          });
        }
      }
      dirty = true;
    }
    for (const g of db.booking_guests) {
      if (g.is_infant === undefined) {
        g.is_infant = false;
        dirty = true;
      }
    }
    for (const gh of db.guest_houses) {
      // Migration 8's counterpart: when the flag arrived, meals were served at
      // Hamsanandi only. From then on the stored flag is the truth.
      if (gh.serves_meals === undefined) {
        gh.serves_meals = gh.name === "Hamsanandi";
        dirty = true;
      }
    }
    /**
     * Migration 36's counterpart: a room written before the class existed
     * joins the **general** inventory, and the rooms the seed designates are
     * taken from the seed - so a developer's existing `.local-db.json` picks
     * up the Director's rooms and the three let to faculty without being
     * deleted. From then on the stored class is the truth, which is what lets
     * the console change one.
     */
    for (const room of db.rooms) {
      if (room.room_class !== undefined) continue;
      const seeded = seedRooms.find(
        (r) => r.guest_house_id === room.guest_house_id && r.room_number === room.room_number
      );
      room.room_class = seeded?.room_class ?? "general";
      room.reservation_note = seeded?.reservation_note ?? null;
      room.reserved_until = null;
      dirty = true;
    }
    for (const b of db.bookings) {
      // Migrations 6 and 8: no answer at all is "none requested", and the old
      // whole-stay object is expanded into one entry per day of the stay.
      if (!Array.isArray(b.meals)) {
        b.meals = normalizeMeals(b.meals, b);
        dirty = true;
      }
      // Migration 7's counterpart: infants moved from guest rows to one flag
      // on the booking, set wherever an infant row exists.
      if (b.has_infant === undefined) {
        b.has_infant = db.booking_guests.some((g) => g.booking_id === b.id && g.is_infant);
        dirty = true;
      }
      // Migration 9's counterpart: why a stay was booked. Old rows recorded
      // only the requester category, so derive it the same way the SQL does.
      if (b.booking_type === undefined) {
        b.booking_type =
          b.user_role === "student" ? "personal" : b.user_role === "alumni" ? "alumni" : "official";
        dirty = true;
      }
      if (b.alumni_name === undefined) {
        b.alumni_name = null;
        dirty = true;
      }
      if (b.alumni_roll_number === undefined) {
        b.alumni_roll_number = null;
        dirty = true;
      }
      // Migration 11's counterpart. A booking made before rooms had cards was
      // a room booking, unless it had meals.
      if (b.service_type === undefined) {
        b.service_type = (b.meals?.length ?? 0) > 0 ? "room_meals" : "room";
        dirty = true;
      }
      if (b.meal_preference === undefined) {
        // Old bookings recorded meals without a preference. "Unknown" is the
        // honest answer, and the kitchen asks rather than assuming veg.
        b.meal_preference = null;
        dirty = true;
      }
      if (b.pets_policy_acknowledged === undefined) {
        // False means "never asked", not "refused" - the question did not
        // exist when these were submitted.
        b.pets_policy_acknowledged = false;
        b.pets_policy_acknowledged_at = null;
        dirty = true;
      }
      if (b.has_foreign_national === undefined) {
        b.has_foreign_national = false;
        dirty = true;
      }
      // Migration 15's counterpart: a personal booking was always paid
      // personally; the budget of an older official one is not guessed at.
      if (b.debit_head === undefined) {
        b.debit_head = b.booking_type === "personal" ? "personal_funds" : null;
        b.debit_details = null;
        b.debit_document_url = null;
        dirty = true;
      }
      // Migration 18's counterpart: office bookings went straight to the
      // manager before offices could choose; nothing else had a project.
      if (b.office_approval === undefined) {
        b.office_approval = b.user_role === "official" || b.user_role === "iar_cell" ? "direct" : null;
        dirty = true;
      }
      if (b.project_id === undefined) {
        b.project_id = null;
        dirty = true;
      }
      // Migration 27's counterpart. A booking from before each person had
      // their own preference has no split of its own; `mealDietCounts` reads
      // it from `meal_preference` instead, so null is the honest value.
      if (b.meal_diet_counts === undefined) {
        b.meal_diet_counts = null;
        dirty = true;
      }
      // Migration 24's counterpart: nobody copied, no sub-head.
      if (b.copy_to_emails === undefined) {
        b.copy_to_emails = [];
        dirty = true;
      }
      if (b.debit_subhead === undefined) {
        b.debit_subhead = null;
        dirty = true;
      }
      if (b.created_by === undefined) {
        b.created_by = null;
        b.on_behalf_of_name = null;
        b.on_behalf_of_email = null;
        b.on_behalf_of_phone = null;
        dirty = true;
      }
    }
    // Migration 11's backfill: one synthetic room per booking, holding every
    // guest it already had. Those rooms can hold more than the per-room limit
    // allows - the limit is enforced when a booking is submitted, so a stay
    // the office already honoured is never retroactively invalid.
    if (!db.booking_rooms) {
      const bookingRooms: BookingRoom[] = [];
      for (const b of db.bookings) {
        if (b.service_type === "meals_only") continue;
        const room: BookingRoom = {
          id: `${b.id}-room-1`,
          booking_id: b.id,
          room_index: 1,
          room_type: null,
          assigned_room_id: db.room_holds.find((h) => h.booking_id === b.id)?.room_id ?? null,
        };
        bookingRooms.push(room);
        for (const g of db.booking_guests) {
          if (g.booking_id === b.id) g.booking_room_id = room.id;
        }
        b.rooms_requested = 1;
      }
      db.booking_rooms = bookingRooms;
      dirty = true;
    }
    for (const g of db.booking_guests) {
      // Citizenship is new; everything already stored was entered on a form
      // that could only express an Indian citizen.
      if (g.citizenship === undefined) {
        g.citizenship = "indian";
        g.nationality = null;
        g.passport_number = null;
        dirty = true;
      }
      if (g.booking_room_id === undefined) {
        g.booking_room_id = null;
        dirty = true;
      }
    }
    for (const seeded of seedProfiles) {
      if (!db.profiles.some((p) => p.id === seeded.id || p.email === seeded.email)) {
        db.profiles.push(seeded as Profile);
        dirty = true;
      }
    }
    for (const p of db.profiles) {
      // Migration 15's counterpart: demo personas get their unit back; anyone
      // else starts in none, as they would in Postgres.
      if (p.unit_id === undefined) {
        const seeded = seedProfiles.find((s) => s.email === p.email);
        p.unit_id = seeded?.unit_id ?? null;
        dirty = true;
      }
    }
    if (!db.units) {
      db.units = seedUnits;
      dirty = true;
    }
    // Migration 16's counterparts. A seeded unit added since the file was
    // written (the demo offices) is added, as seeded profiles are; a unit
    // from before office classes existed has none.
    for (const seeded of seedUnits) {
      if (!db.units.some((u) => u.id === seeded.id)) {
        db.units.push(seeded);
        dirty = true;
      }
    }
    for (const u of db.units) {
      if (u.office_type === undefined) {
        u.office_type = seedUnits.find((s) => s.id === u.id)?.office_type ?? null;
        dirty = true;
      }
      if (u.hod_approval_from_id === undefined) {
        u.hod_approval_from_id = null;
        dirty = true;
      }
      // Migration 25's counterpart: the demo councils and fest get their
      // Faculty Advisors and secretary's mailbox; any other unit starts with
      // none, as it would in Postgres.
      if (u.faculty_advisor_id === undefined) {
        u.faculty_advisor_id = seedUnits.find((s) => s.id === u.id)?.faculty_advisor_id ?? null;
        dirty = true;
      }
      if (u.secretary_email === undefined) {
        u.secretary_email = seedUnits.find((s) => s.id === u.id)?.secretary_email ?? null;
        dirty = true;
      }
    }
    // Demo personas that gained a unit since (the Director's and IAR
    // offices). Only a *null* unit is filled, and only for a seeded persona,
    // so a unit someone chose in the console is never overwritten.
    for (const p of db.profiles) {
      const seeded = seedProfiles.find((s) => s.id === p.id);
      if (seeded?.unit_id && p.unit_id === null) {
        p.unit_id = seeded.unit_id;
        dirty = true;
      }
    }
    if (!db.institute_hostels) {
      db.institute_hostels = [...seedInstituteHostels];
      dirty = true;
    }
    if (db.hostels && Array.isArray(db.hostels)) {
      for (const h of db.hostels) {
        if (!db.institute_hostels.some((ih) => ih.hostel_name.toLowerCase() === h.toLowerCase())) {
          const baseId = h.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16) || 'HOS';
          let hostelId = baseId;
          let counter = 1;
          while (db.institute_hostels.some((ih) => ih.hostel_id.toLowerCase() === hostelId.toLowerCase())) {
            counter++;
            hostelId = `${baseId}${counter}`;
          }
          const now = new Date().toISOString();
          db.institute_hostels.push({
            id: randomUUID(),
            hostel_id: hostelId,
            hostel_name: h,
            created_at: now,
            updated_at: now,
          });
          dirty = true;
        }
      }
    }
    // Hostel names from institute_students that are not in institute_hostels
    // (self-heal: an old .local-db.json may have student rows that reference
    // a hostel not yet in the hostels list).
    const studentHostels = (db.institute_students ?? [])
      .map((s) => s.hostel?.trim())
      .filter((h): h is string => Boolean(h));
    for (const h of studentHostels) {
      if (!db.institute_hostels.some((ih) => ih.hostel_name.toLowerCase() === h.toLowerCase())) {
        const baseId = h.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16) || 'HOS';
        let hostelId = baseId;
        let counter = 1;
        while (db.institute_hostels.some((ih) => ih.hostel_id.toLowerCase() === hostelId.toLowerCase())) {
          counter++;
          hostelId = `${baseId}${counter}`;
        }
        const now = new Date().toISOString();
        db.institute_hostels.push({
          id: randomUUID(),
          hostel_id: hostelId,
          hostel_name: h,
          created_at: now,
          updated_at: now,
        });
        dirty = true;
      }
    }
    if (!db.official_emails) {
      db.official_emails = [...seedOfficialEmails];
      dirty = true;
    }
    if (!db.projects) {
      db.projects = [...seedProjects];
      dirty = true;
    }
    if (!db.security_audit) {
      db.security_audit = [];
      dirty = true;
    }
    // Migration 19: the tariff sheet, and no invoices yet.
    if (!db.tariffs) {
      db.tariffs = seedTariffs.filter(
        (t) => t.guest_house_id === null || db.guest_houses.some((g) => g.id === t.guest_house_id)
      );
      dirty = true;
    }
    if (!db.app_settings?.["reference.category_rates.v36"]) {
      for (const rate of seedTariffs.filter((t) => t.tariff_category)) {
        if (db.guest_houses.some((g) => g.id === rate.guest_house_id) && !db.tariffs.some((t) => t.id === rate.id)) db.tariffs.push(rate);
      }
      for (const room of seedRooms.filter((r) => r.room_class === "reserved")) {
        if (db.guest_houses.some((g) => g.id === room.guest_house_id) && !db.rooms.some((r) => r.guest_house_id === room.guest_house_id && r.room_number === room.room_number)) db.rooms.push({ ...room });
      }
      db.app_settings = { ...db.app_settings, "reference.category_rates.v36": true };
      dirty = true;
    }
    if (!db.invoices) {
      db.invoices = [];
      dirty = true;
    }
    if (!db.invoice_counters) {
      db.invoice_counters = {};
      dirty = true;
    }
    // Migration 20.
    if (!db.room_blocks) {
      db.room_blocks = [];
      dirty = true;
    }
    // Migration 21.
    if (!db.sessions) {
      db.sessions = [];
      dirty = true;
    }
    if (!db.user_mfa) {
      db.user_mfa = [];
      dirty = true;
    }
    if (!db.rate_limits) {
      db.rate_limits = {};
      dirty = true;
    }
    if (!db.privacy_requests) {
      db.privacy_requests = [];
      dirty = true;
    }
    // Migration 32.
    if (!db.user_import_batches) {
      db.user_import_batches = [];
      dirty = true;
    }
    // Migration 35: institute data tables.
    if (!db.institute_students) {
      db.institute_students = seedInstituteStudents;
      dirty = true;
    }
    if (!db.institute_employees) {
      db.institute_employees = seedInstituteEmployees;
      dirty = true;
    }
    if (!db.institute_offices) {
      db.institute_offices = seedInstituteOffices;
      dirty = true;
    }
    if (!db.institute_fcc) {
      db.institute_fcc = seedInstituteFCCs;
      dirty = true;
    }
    if (!db.institute_hostels) {
      db.institute_hostels = seedInstituteHostels;
      dirty = true;
    }
    if (!db.institute_wardens) {
      db.institute_wardens = seedInstituteWardens;
      dirty = true;
    }
    if (dirty) saveDb(db);
    return db;
  }
  const db: Db = {
    profiles: seedProfiles as Profile[],
    guest_houses: seedGuestHouses,
    rooms: seedRooms,
    bookings: seedBookings,
    booking_rooms: seedBookingRooms,
    booking_guests: seedGuests,
    booking_logs: seedLogs,
    form_configs: [],
    room_holds: seedRoomHolds,
    email_outbox: [],
    units: seedUnits,
    official_emails: [...seedOfficialEmails],
    projects: [...seedProjects],
    security_audit: [],
    tariffs: [...seedTariffs],
    invoices: [],
    invoice_counters: {},
    institute_students: seedInstituteStudents,
    institute_employees: seedInstituteEmployees,
    institute_offices: seedInstituteOffices,
    institute_fcc: seedInstituteFCCs,
    institute_hostels: seedInstituteHostels,
    institute_wardens: seedInstituteWardens,
  };
  saveDb(db);
  return db;
}

/** Strict overlap, the same rule the database's `&&` on a `[)` range applies. */
function holdOverlaps(hold: RoomHold, from: string, to: string): boolean {
  return hold.check_in < to && hold.check_out > from;
}

/** The turnaround buffer in force (`rules.booking.buffer_minutes`), in ms. */
function currentBuffer(db: Db): number {
  return bufferMs(parseRuleGroup("booking", db.app_settings?.["rules.booking"]).buffer_minutes);
}

/** A stored hold's guard - `room_hold_guard()` from migration 17, in JS. */
function guardOf(hold: RoomHold, buffer: number) {
  return holdGuard({ from: hold.check_in, to: hold.check_out }, Boolean(hold.override_by), buffer);
}

/**
 * The mock's stand-in for the `room_holds_no_overlap_guard` exclusion
 * constraint: every hold is compared on its *guard* - the stay padded by the
 * turnaround buffer, or shrunk for a turnover the manager accepted - exactly
 * as Postgres does (`lib/turnover.ts` `holdGuard`). Node is single-threaded
 * and `saveDb` writes synchronously, so a check immediately before the write
 * is genuinely atomic here.
 */
function assertNoClash(
  db: Db,
  bookingId: string,
  roomIds: string[],
  from: string,
  to: string,
  overrideRoomIds: string[] = []
) {
  const buffer = currentBuffer(db);
  const clash = db.room_holds.find((h) => {
    if (h.booking_id === bookingId || !roomIds.includes(h.room_id)) return false;
    const incoming = holdGuard({ from, to }, overrideRoomIds.includes(h.room_id), buffer);
    return rangesOverlap(incoming, guardOf(h, buffer));
  });
  if (clash) {
    const room = db.rooms.find((r) => r.id === clash.room_id);
    throw new RoomClashError(
      `Room ${room?.room_number ?? clash.room_id} was just taken for these dates - refresh the grid`
    );
  }
  // `room_holds_respect_blocks`: no stay in a room out of service.
  const guard = holdGuard({ from, to }, false, buffer);
  const block = (db.room_blocks ?? []).find(
    (bl) =>
      roomIds.includes(bl.room_id) &&
      rangesOverlap(guard, { from: Date.parse(bl.from), to: Date.parse(bl.to) })
  );
  if (block) {
    const room = db.rooms.find((r) => r.id === block.room_id);
    throw new RoomClashError(
      `Room ${room?.room_number ?? block.room_id} is out of service for maintenance then (${block.reason}).`
    );
  }
}

/**
 * Spread the allocated rooms across the booking's room cards, in card order:
 * the first id is Room 1's, the second Room 2's. Cards past the end of the
 * list are cleared, which is what releasing rooms looks like.
 *
 * `room_holds` is still the authority on whether a room is held; this only
 * records which card each hold was for, so the desk can tell one party from
 * another when a booking has more than one room.
 */
function assignRoomsToCards(db: Db, bookingId: string, roomIds: string[]) {
  const cards = (db.booking_rooms ?? [])
    .filter((r) => r.booking_id === bookingId)
    .sort((a, b) => a.room_index - b.room_index);
  cards.forEach((card, i) => {
    card.assigned_room_id = roomIds[i] ?? null;
  });
}

function saveDb(db: Db) {
  fs.writeFileSync(/*turbopackIgnore: true*/ dbPath(), JSON.stringify(db, null, 2));
}

export class MockStore implements DataStore {
  async listProfiles(): Promise<Profile[]> {
    const db = loadDb();
    return db.profiles.map((p) => withComputed(db, p));
  }

  async getProfile(id: string): Promise<Profile | null> {
    const db = loadDb();
    const p = db.profiles.find((x) => x.id === id);
    return p ? withComputed(db, p) : null;
  }

  async getProfileByEmail(email: string): Promise<Profile | null> {
    const db = loadDb();
    const p = db.profiles.find((x) => x.email.toLowerCase() === email.toLowerCase());
    return p ? withComputed(db, p) : null;
  }

  async getPasswordHash(email: string): Promise<string | null> {
    const db = loadDb();
    return db.password_hashes?.[email.trim().toLowerCase()] ?? null;
  }

  async setPasswordHash(email: string, hash: string): Promise<void> {
    const db = loadDb();
    if (!db.password_hashes) db.password_hashes = {};
    db.password_hashes[email.trim().toLowerCase()] = hash;
    saveDb(db);
  }

  async listGuestHouses(): Promise<GuestHouse[]> {
    return loadDb().guest_houses;
  }

  async getGuestHouse(id: string): Promise<GuestHouse | null> {
    return loadDb().guest_houses.find((g) => g.id === id) ?? null;
  }

  async listRooms(guestHouseId: string): Promise<Room[]> {
    return loadDb()
      .rooms.filter((r) => r.guest_house_id === guestHouseId && r.is_active)
      .sort((a, b) => a.room_number.localeCompare(b.room_number));
  }

  async createBooking(input: NewBookingInput): Promise<Booking> {
    const db = loadDb();
    const nowIso = new Date().toISOString();
    const derived = deriveFromRooms(input);
    const booking: Booking = {
      id: randomUUID(),
      booking_reference_id: makeReference(),
      user_id: input.user_id,
      guest_house_id: input.guest_house_id,
      user_role: input.user_role,
      status: input.status,
      purpose_of_visit: input.purpose_of_visit,
      check_in: input.check_in,
      check_out: input.check_out,
      // Counted from the room cards, never passed in: a count beside the rows
      // is a count that can disagree with them.
      rooms_requested: derived.rooms_requested,
      assigned_room_ids: [],
      rejection_reason: null,
      booking_type: input.booking_type,
      service_type: input.service_type,
      debit_head: input.debit_head,
      debit_details: input.debit_details,
      debit_document_url: input.debit_document_url,
      debit_subhead: input.debit_subhead ?? null,
      copy_to_emails: input.copy_to_emails ?? [],
      project_id: input.project_id ?? null,
      office_approval: input.office_approval ?? null,
      meal_preference: input.meal_preference,
      meal_diet_counts: input.meal_diet_counts ?? null,
      meal_guest_count: derived.meal_guest_count,
      pets_policy_acknowledged: input.pets_policy_acknowledged,
      pets_policy_acknowledged_at: input.pets_policy_acknowledged ? nowIso : null,
      // DPDP: which notice was agreed to, and when (Phase 8).
      privacy_notice_version: input.privacy_notice_version ?? null,
      privacy_consent_at: input.privacy_notice_version ? nowIso : null,
      // The funds declaration, where the head asked for one (migration 30).
      fund_declaration_at: input.fund_declaration ? nowIso : null,
      has_foreign_national: derived.has_foreign_national,
      created_by: input.created_by ?? null,
      on_behalf_of_name: input.on_behalf_of_name ?? null,
      on_behalf_of_email: input.on_behalf_of_email ?? null,
      on_behalf_of_phone: input.on_behalf_of_phone ?? null,
      alumni_name: input.alumni_name,
      alumni_roll_number: input.alumni_roll_number,
      alumni_id_url: input.alumni_id_url,
      custom_fields: input.custom_fields,
      meals: normalizeMeals(input.meals),
      has_infant: derived.has_infant,
      created_at: nowIso,
      updated_at: nowIso,
    };
    db.bookings.push(booking);
    const bookingRooms = db.booking_rooms ?? (db.booking_rooms = []);
    input.rooms.forEach((room, index) => {
      const roomRow: BookingRoom = {
        id: randomUUID(),
        booking_id: booking.id,
        room_index: index + 1,
        room_type: room.room_type,
        assigned_room_id: null,
      };
      bookingRooms.push(roomRow);
      for (const g of room.guests) {
        db.booking_guests.push({
          ...g,
          // Identity numbers are encrypted at rest (Phase 8); reads decrypt.
          id_number: encryptValue(g.id_number),
          passport_number: encryptValue(g.passport_number),
          id: randomUUID(),
          booking_id: booking.id,
          booking_room_id: roomRow.id,
          // The database derives this in a trigger; the mock derives it here,
          // from the same rule, so the two backends classify identically.
          is_infant: isInfantAge(g.age),
        });
      }
    });
    // Whoever actually pressed Submit: the requester, or the faculty
    // in-charge who raised a club's booking for it.
    const submitter = db.profiles.find((p) => p.id === (input.created_by ?? input.user_id));
    db.booking_logs.push({
      id: randomUUID(),
      booking_id: booking.id,
      action_by: input.created_by ?? input.user_id,
      action_by_name: submitter?.full_name ?? "Unknown",
      previous_status: null,
      new_status: input.status,
      remarks: input.submission_remarks ?? "Booking submitted",
      timestamp: nowIso,
    });
    saveDb(db);
    return booking;
  }

  private hydrate(db: Db, b: Booking): BookingWithDetails {
    // Holds are the source of truth; any `assigned_room_ids` left on an old
    // stored booking is ignored so the two cannot drift.
    const roomCards = (db.booking_rooms ?? [])
      .filter((r) => r.booking_id === b.id)
      .sort((a, c) => a.room_index - c.room_index);
    const held = db.room_holds.filter((h) => h.booking_id === b.id).map((h) => h.room_id);
    // Once the guest has left, the hold is gone but the stay still has to be
    // invoiced - so a finished stay reads its rooms off the cards it was
    // allocated. Nothing is held either way, which is what occupancy asks.
    const assignedRoomIds =
      held.length > 0 || b.status !== "VACATED"
        ? held
        : roomCards.map((c) => c.assigned_room_id).filter((id): id is string => Boolean(id));
    const guests = db.booking_guests
      .filter((g) => g.booking_id === b.id)
      .map((g) => ({ ...g, id_number: decryptValue(g.id_number), passport_number: decryptValue(g.passport_number) }));
    const rooms: BookingRoomWithGuests[] = roomCards.map((card) => ({
      ...card,
      guests: guests.filter((g) => g.booking_room_id === card.id),
      assigned_room: db.rooms.find((r) => r.id === card.assigned_room_id) ?? null,
    }));
    return {
      ...b,
      extension_requested_until: b.extension_requested_until ?? null,
      extension_reason: b.extension_reason ?? null,
      extension_requested_at: b.extension_requested_at ?? null,
      no_show_released_at: b.no_show_released_at ?? null,
      meal_diet_counts: b.meal_diet_counts ?? null,
      meals: normalizeMeals(b.meals, b),
      assigned_room_ids: assignedRoomIds,
      requester: withComputed(db, db.profiles.find((p) => p.id === b.user_id)!),
      guest_house: db.guest_houses.find((g) => g.id === b.guest_house_id)!,
      // Room order first, then any guest whose room card is missing - a
      // hand-edited mock database should still show its guests.
      guests: [...rooms.flatMap((r) => r.guests), ...guests.filter((g) => !g.booking_room_id)],
      rooms,
      logs: db.booking_logs
        .filter((l) => l.booking_id === b.id)
        .sort((a, c) => a.timestamp.localeCompare(c.timestamp)),
      assigned_rooms: assignedRoomIds
        .map((id) => db.rooms.find((r) => r.id === id))
        .filter((r): r is Room => Boolean(r)),
    };
  }

  async getBooking(id: string): Promise<BookingWithDetails | null> {
    const db = loadDb();
    const b = db.bookings.find((x) => x.id === id);
    return b ? this.hydrate(db, b) : null;
  }

  async listBookings(filter: BookingFilter): Promise<BookingWithDetails[]> {
    const db = loadDb();
    return db.bookings
      .filter((b) => {
        if (filter.ids && !filter.ids.includes(b.id)) return false;
        if (filter.status && b.status !== filter.status) return false;
        if (filter.guestHouseId && b.guest_house_id !== filter.guestHouseId) return false;
        if (filter.userRole && b.user_role !== filter.userRole) return false;
        const requester = db.profiles.find((p) => p.id === b.user_id);
        if (filter.hostelName || filter.club) {
          const computed = requester ? resolveComputed(db, requester) : null;
          if (filter.hostelName && computed?.hostel_name !== filter.hostelName) return false;
          if (filter.club && computed?.department_or_club !== filter.club) return false;
        }
        return true;
      })
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((b) => this.hydrate(db, b));
  }

  async listBookingsForUser(userId: string): Promise<BookingWithDetails[]> {
    const db = loadDb();
    // Their own, and any a faculty in-charge raised for a club.
    return db.bookings
      .filter((b) => b.user_id === userId || b.created_by === userId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((b) => this.hydrate(db, b));
  }

  async searchBookings(criteria: BookingSearchCriteria): Promise<BookingSearchResult> {
    const db = loadDb();
    // The whole file is in memory already, so there is nothing to push down -
    // hydrate everything and let the shared matcher do the work.
    const candidates = db.bookings.map((b) => this.hydrate(db, b));
    return runBookingSearch(candidates, criteria);
  }

  async updateBookingStatus(id: string, update: StatusUpdate, log: NewLogInput): Promise<void> {
    const db = loadDb();
    const b = db.bookings.find((x) => x.id === id);
    if (!b) throw new Error("Booking not found");

    // Rooms first: a clash must abort before the status moves, so a failed
    // allocation leaves the booking exactly as it was.
    if (update.assigned_room_ids !== undefined) {
      const overrides = update.override_room_ids ?? [];
      assertNoClash(db, id, update.assigned_room_ids, b.check_in, b.check_out, overrides);
      db.room_holds = db.room_holds.filter((h) => h.booking_id !== id);
      for (const roomId of update.assigned_room_ids) {
        db.room_holds.push({
          booking_id: id,
          room_id: roomId,
          check_in: b.check_in,
          check_out: b.check_out,
          override_by: overrides.includes(roomId) ? (update.override_by ?? null) : null,
        });
      }
      assignRoomsToCards(db, id, update.assigned_room_ids);
    }

    const previous = b.status;
    b.status = update.status;
    if (update.rejection_reason !== undefined) b.rejection_reason = update.rejection_reason;
    if (update.no_show_released_at !== undefined) b.no_show_released_at = update.no_show_released_at;
    // The category the manager chose at allocation (migration 36). Absent
    // leaves what the booking has, so re-allotting a room does not un-price a
    // booking already categorised.
    if (update.tariff_category !== undefined) b.tariff_category = update.tariff_category;
    // A hold exists exactly while the booking holds the room, so leaving
    // ROOM_HOLDING_STATUSES releases the rooms with no caller involvement.
    // The room *cards* are not a hold: they record which room the party was
    // actually given, which is what the invoice is priced from. A stay that
    // happened keeps them; one that was cancelled, rejected or never arrived
    // gives them up with the rooms.
    if (!ROOM_HOLDING_STATUSES.includes(update.status)) {
      db.room_holds = db.room_holds.filter((h) => h.booking_id !== id);
      if (update.status !== "VACATED") assignRoomsToCards(db, id, []);
    }
    b.updated_at = new Date().toISOString();
    db.booking_logs.push({
      ...log,
      id: randomUUID(),
      booking_id: id,
      previous_status: previous,
      timestamp: b.updated_at,
    });
    saveDb(db);
  }

  async updateBookingDetails(
    id: string,
    patch: BookingDetailsPatch,
    log: NewLogInput
  ): Promise<void> {
    const db = loadDb();
    const b = db.bookings.find((x) => x.id === id);
    if (!b) throw new Error("Booking not found");

    const checkIn = patch.check_in ?? b.check_in;
    const checkOut = patch.check_out ?? b.check_out;
    const movingDates = checkIn !== b.check_in || checkOut !== b.check_out;
    if (movingDates) {
      // The holds carry the period, so moving the stay moves them - and the
      // move has to be refused if the rooms are not free over the new dates.
      // Checked before anything is written, so a clash leaves the booking as
      // it was.
      const held = db.room_holds.filter((h) => h.booking_id === id).map((h) => h.room_id);
      assertNoClash(db, id, held, checkIn, checkOut);
      for (const hold of db.room_holds) {
        if (hold.booking_id !== id) continue;
        hold.check_in = checkIn;
        hold.check_out = checkOut;
        // A turnover the manager accepted was a judgement about the old
        // dates; `set_room_holds` rewrites the rows without it, and so does
        // this.
        hold.override_by = null;
      }
      b.check_in = checkIn;
      b.check_out = checkOut;
    }
    if (patch.purpose_of_visit !== undefined) b.purpose_of_visit = patch.purpose_of_visit;
    if (patch.tariff_category !== undefined) b.tariff_category = patch.tariff_category;
    // Written once, the first time the desk moves the dates - the action
    // decides whether to hand these over, and never hands them over twice.
    if (patch.original_check_in !== undefined) b.original_check_in = patch.original_check_in;
    if (patch.original_check_out !== undefined) b.original_check_out = patch.original_check_out;
    if (patch.meals !== undefined) b.meals = normalizeMeals(patch.meals);
    if (patch.meal_preference !== undefined) b.meal_preference = patch.meal_preference;
    if (patch.meal_diet_counts !== undefined) b.meal_diet_counts = patch.meal_diet_counts;
    if (patch.extension_request !== undefined) {
      b.extension_requested_until = patch.extension_request?.until ?? null;
      b.extension_reason = patch.extension_request?.reason ?? null;
      b.extension_requested_at = patch.extension_request ? new Date().toISOString() : null;
    }
    // A request the new check-out already satisfies is settled.
    if (movingDates && b.extension_requested_until && b.extension_requested_until <= b.check_out) {
      b.extension_requested_until = null;
      b.extension_reason = null;
      b.extension_requested_at = null;
    }

    b.updated_at = new Date().toISOString();
    db.booking_logs.push({
      ...log,
      id: randomUUID(),
      booking_id: id,
      previous_status: b.status,
      timestamp: b.updated_at,
    });
    saveDb(db);
  }

  async listBookingsWithMealsOn(day: string, guestHouseId?: string): Promise<BookingWithDetails[]> {
    const db = loadDb();
    return db.bookings
      .filter((b) => {
        if (guestHouseId && b.guest_house_id !== guestHouseId) return false;
        return mealsOn(normalizeMeals(b.meals, b), day).length > 0;
      })
      .sort((a, b) => a.check_in.localeCompare(b.check_in))
      .map((b) => this.hydrate(db, b));
  }

  async getOccupiedRoomIds(
    guestHouseId: string,
    checkIn: string,
    checkOut: string,
    excludeBookingId?: string
  ): Promise<string[]> {
    const db = loadDb();
    // Straight off the holds - no status filtering needed, because a hold row
    // only exists while the booking is actually holding the room.
    const roomsHere = new Set(
      db.rooms.filter((r) => r.guest_house_id === guestHouseId).map((r) => r.id)
    );
    // A room is taken when its guard meets the requested stay's guard - the
    // stay plus the turnaround buffer - which is what the constraint would
    // compare if the room were allocated.
    const buffer = currentBuffer(db);
    const wanted = holdGuard({ from: checkIn, to: checkOut }, false, buffer);
    const occupied = new Set<string>();
    for (const hold of db.room_holds) {
      if (hold.booking_id === excludeBookingId) continue;
      if (!roomsHere.has(hold.room_id)) continue;
      if (!rangesOverlap(wanted, guardOf(hold, buffer))) continue;
      occupied.add(hold.room_id);
    }
    // A room out of service is not free either.
    for (const block of db.room_blocks ?? []) {
      if (roomsHere.has(block.room_id) && rangesOverlap(wanted, { from: Date.parse(block.from), to: Date.parse(block.to) })) {
        occupied.add(block.room_id);
      }
    }
    return [...occupied];
  }

  async listRoomOccupancy(
    guestHouseId: string,
    from: string,
    to: string
  ): Promise<RoomOccupancySegment[]> {
    const db = loadDb();
    const roomsHere = new Set(
      db.rooms.filter((r) => r.guest_house_id === guestHouseId).map((r) => r.id)
    );
    const buffer = currentBuffer(db);
    const segments: RoomOccupancySegment[] = [];
    for (const hold of db.room_holds) {
      if (!roomsHere.has(hold.room_id)) continue;
      // The turnaround after a stay is drawn too, so a hold is wanted when
      // either the stay or its buffer falls in the window.
      const turnaroundUntil =
        !hold.override_by && buffer > 0
          ? new Date(Date.parse(hold.check_out) + buffer).toISOString()
          : null;
      if (!holdOverlaps(hold, from, to) && !(turnaroundUntil && hold.check_out < to && turnaroundUntil > from)) {
        continue;
      }
      const b = db.bookings.find((x) => x.id === hold.booking_id);
      if (!b) continue;
      const requester = db.profiles.find((p) => p.id === b.user_id);
      segments.push({
        room_id: hold.room_id,
        booking_id: b.id,
        booking_reference_id: b.booking_reference_id,
        status: b.status,
        check_in: hold.check_in,
        check_out: hold.check_out,
        turnaround_until: turnaroundUntil,
        requester_name: requester?.full_name ?? null,
        purpose_of_visit: b.purpose_of_visit,
      });
    }
    return segments;
  }

  async applyBookingBuffer(minutes: number): Promise<void> {
    const db = loadDb();
    const buffer = bufferMs(minutes);
    // `buffer_clashes()` from migration 17: every pair of holds on one room
    // whose guards would meet under the new buffer.
    const clashes: string[] = [];
    const holds = [...db.room_holds].sort((a, b) => a.check_in.localeCompare(b.check_in));
    holds.forEach((a, i) => {
      for (const b of holds.slice(i + 1)) {
        if (b.room_id !== a.room_id || b.booking_id === a.booking_id) continue;
        if (!rangesOverlap(guardOf(a, buffer), guardOf(b, buffer))) continue;
        const ref = (id: string) => db.bookings.find((x) => x.id === id)?.booking_reference_id ?? id;
        const room = db.rooms.find((r) => r.id === a.room_id)?.room_number ?? a.room_id;
        clashes.push(`${room}: ${ref(a.booking_id)} and ${ref(b.booking_id)}`);
      }
    });
    if (clashes.length > 0) {
      throw new BufferClashError(clashes.length, clashes.slice(0, 10).join("; "));
    }
    // Guards are computed from the setting on every read here, so saving it
    // *is* the rebuild.
    const current = parseRuleGroup("booking", db.app_settings?.["rules.booking"]);
    db.app_settings = {
      ...(db.app_settings ?? {}),
      "rules.booking": { ...current, buffer_minutes: minutes },
    };
    saveDb(db);
  }

  async saveDocument(file: PreparedUpload, folder: string): Promise<string> {
    // Outside `public/`: an ID document must never be served by filename
    // (Phase 8). `/api/documents/<path>` checks who is asking and streams it.
    const dir = path.join(UPLOAD_DIR, folder);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, file.name), Buffer.from(file.bytes));
    return `${folder}/${file.name}`;
  }

  /** The mock serves its own files, so the "signed link" is the route itself. */
  async documentUrl(storedPath: string, _seconds: number): Promise<string | null> {
    void _seconds;
    const onDisk = path.join(UPLOAD_DIR, storedPath);
    return fs.existsSync(/*turbopackIgnore: true*/ onDisk) ? `/api/documents/${storedPath}` : null;
  }

  async findDocumentOwner(storedPath: string): Promise<{ bookingId: string } | null> {
    const db = loadDb();
    const guest = db.booking_guests.find((g) => g.id_document_url === storedPath);
    if (guest) return { bookingId: guest.booking_id };
    const booking = db.bookings.find(
      (b) => b.alumni_id_url === storedPath || b.debit_document_url === storedPath
    );
    return booking ? { bookingId: booking.id } : null;
  }

  async deleteDocument(storedPath: string): Promise<void> {
    const onDisk = path.join(UPLOAD_DIR, storedPath);
    try {
      fs.rmSync(/*turbopackIgnore: true*/ onDisk, { force: true });
    } catch {
      // Already gone; nothing to do.
    }
  }

  // ---- developer / admin operations ----------------------------------

  async createProfile(input: NewProfileInput): Promise<Profile> {
    const db = loadDb();
    if (db.profiles.some((p) => p.email.toLowerCase() === input.email.toLowerCase())) {
      throw new Error("A user with this email already exists");
    }
    const stored = { ...input, id: randomUUID() };
    db.profiles.push(stored as Profile);
    saveDb(db);
    return withComputed(db, stored);
  }

  async updateProfile(id: string, patch: Partial<NewProfileInput>): Promise<void> {
    const db = loadDb();
    const p = db.profiles.find((x) => x.id === id);
    if (!p) throw new Error("User not found");
    if (
      patch.email &&
      db.profiles.some((x) => x.id !== id && x.email.toLowerCase() === patch.email!.toLowerCase())
    ) {
      throw new Error("A user with this email already exists");
    }
    Object.assign(p, patch);
    saveDb(db);
  }

  async createProfiles(inputs: SeededProfileInput[]): Promise<void> {
    if (inputs.length === 0) return;
    const db = loadDb();
    // Checked against the state being built, not just the stored one, so two
    // lines of one paste cannot both claim an email or a username. The
    // database does this with its unique indexes; here it is one pass before
    // a single write, which is also what makes the batch all or nothing.
    for (const input of inputs) {
      if (db.profiles.some((p) => p.email.toLowerCase() === input.email.toLowerCase())) {
        throw new Error(`A user with the email ${input.email} already exists`);
      }
      db.profiles.push({ ...input } as Profile);
    }
    saveDb(db);
  }

  async bulkUpdateAccountStatus(emails: string[], status: import("@/lib/types").AccountStatus): Promise<number> {
    const db = loadDb();
    const lower = new Set(emails.map((e) => e.toLowerCase()));
    let count = 0;
    for (const p of db.profiles) {
      if (lower.has(p.email.toLowerCase())) {
        (p as Record<string, unknown>).account_status = status;
        count++;
      }
    }
    if (count > 0) saveDb(db);
    return count;
  }

  async deleteProfile(id: string): Promise<void> {
    const db = loadDb();
    if (db.bookings.some((b) => b.user_id === id)) {
      throw new Error("This user has bookings - delete or reassign those first");
    }
    db.profiles = db.profiles.filter((p) => p.id !== id);
    saveDb(db);
  }

  // ---- user import batches (migration 32) ------------------------------

  async recordUserImport(input: NewUserImportBatch): Promise<UserImportBatch> {
    const db = loadDb();
    const batch: UserImportBatch = {
      ...input,
      id: randomUUID(),
      at: new Date().toISOString(),
      reverted_at: null,
      reverted_by: null,
      reverted_actor_name: null,
    };
    (db.user_import_batches ??= []).push(batch);
    saveDb(db);
    return batch;
  }

  async settleUserImport(id: string, patch: UserImportSettlement): Promise<void> {
    const db = loadDb();
    const batch = (db.user_import_batches ?? []).find((b) => b.id === id);
    if (!batch) throw new Error("That import is no longer on record");
    batch.status = patch.status;
    if (patch.error !== undefined) batch.error = patch.error;
    if (patch.status === "reverted") {
      batch.reverted_at = new Date().toISOString();
      batch.reverted_by = patch.reverted_by ?? null;
      batch.reverted_actor_name = patch.reverted_actor_name ?? null;
    }
    saveDb(db);
  }

  async listUserImports(limit = 20): Promise<UserImportBatch[]> {
    return [...(loadDb().user_import_batches ?? [])]
      .sort((a, b) => b.at.localeCompare(a.at))
      .slice(0, limit);
  }

  async getUserImport(id: string): Promise<UserImportBatch | null> {
    return (loadDb().user_import_batches ?? []).find((b) => b.id === id) ?? null;
  }

  async listUnits(): Promise<Unit[]> {
    return [...(loadDb().units ?? [])].sort((a, b) => a.name.localeCompare(b.name));
  }

  async createUnit(input: Omit<Unit, "id">): Promise<Unit> {
    const db = loadDb();
    const units = db.units ?? (db.units = []);
    if (units.some((u) => u.name.toLowerCase() === input.name.toLowerCase())) {
      throw new Error("A unit with this name already exists");
    }
    const unit: Unit = { ...input, id: randomUUID() };
    units.push(unit);
    saveDb(db);
    return unit;
  }

  async updateUnit(id: string, patch: Partial<Omit<Unit, "id">>): Promise<void> {
    const db = loadDb();
    const unit = (db.units ?? []).find((u) => u.id === id);
    if (!unit) throw new Error("Unit not found");
    Object.assign(unit, patch);
    saveDb(db);
  }

  async deleteUnit(id: string): Promise<void> {
    const db = loadDb();
    if (db.profiles.some((p) => p.unit_id === id)) {
      throw new Error("People still belong to this unit - move them first");
    }
    if ((db.units ?? []).some((u) => u.parent_department_id === id)) {
      throw new Error("Other units sit under this one - move them first");
    }
    db.units = (db.units ?? []).filter((u) => u.id !== id);
    saveDb(db);
  }

  async createGuestHouse(name: string): Promise<GuestHouse> {
    const db = loadDb();
    if (db.guest_houses.some((g) => g.name.toLowerCase() === name.toLowerCase())) {
      throw new Error("A guest house with this name already exists");
    }
    const gh: GuestHouse = { id: randomUUID(), name, total_rooms: 0, serves_meals: false };
    db.guest_houses.push(gh);
    saveDb(db);
    return gh;
  }

  async updateGuestHouse(
    id: string,
    patch: { name?: string; serves_meals?: boolean }
  ): Promise<void> {
    const db = loadDb();
    const gh = db.guest_houses.find((g) => g.id === id);
    if (!gh) throw new Error("Guest house not found");
    if (patch.name) gh.name = patch.name;
    if (patch.serves_meals !== undefined) gh.serves_meals = patch.serves_meals;
    saveDb(db);
  }

  async deleteGuestHouse(id: string): Promise<void> {
    const db = loadDb();
    if (db.bookings.some((b) => b.guest_house_id === id)) {
      throw new Error("Bookings reference this guest house - delete those first");
    }
    db.guest_houses = db.guest_houses.filter((g) => g.id !== id);
    db.rooms = db.rooms.filter((r) => r.guest_house_id !== id);
    saveDb(db);
  }

  private static recountRooms(db: Db, guestHouseId: string) {
    const gh = db.guest_houses.find((g) => g.id === guestHouseId);
    if (gh) gh.total_rooms = db.rooms.filter((r) => r.guest_house_id === guestHouseId && r.is_active).length;
  }

  async listAllRooms(guestHouseId: string): Promise<Room[]> {
    return loadDb()
      .rooms.filter((r) => r.guest_house_id === guestHouseId)
      .sort((a, b) => a.room_number.localeCompare(b.room_number));
  }

  async createRoom(guestHouseId: string, roomNumber: string, roomType: RoomType): Promise<Room> {
    const db = loadDb();
    if (!db.guest_houses.some((g) => g.id === guestHouseId)) throw new Error("Guest house not found");
    if (db.rooms.some((r) => r.guest_house_id === guestHouseId && r.room_number === roomNumber)) {
      throw new Error(`Room ${roomNumber} already exists in this guest house`);
    }
    const room: Room = {
      id: randomUUID(),
      guest_house_id: guestHouseId,
      room_number: roomNumber,
      room_type: roomType,
      is_active: true,
      // A new room joins the general inventory; the console moves it from there.
      room_class: "general",
      reservation_note: null,
      reserved_until: null,
    };
    db.rooms.push(room);
    MockStore.recountRooms(db, guestHouseId);
    saveDb(db);
    return room;
  }

  async updateRoom(
    id: string,
    patch: {
      is_active?: boolean;
      room_number?: string;
      room_type?: RoomType;
      /** Migration 36: who the room may be allotted to. */
      room_class?: RoomClass;
      reservation_note?: string | null;
      reserved_until?: string | null;
    }
  ): Promise<void> {
    const db = loadDb();
    const room = db.rooms.find((r) => r.id === id);
    if (!room) throw new Error("Room not found");
    Object.assign(room, patch);
    MockStore.recountRooms(db, room.guest_house_id);
    saveDb(db);
  }

  async deleteRoom(id: string): Promise<void> {
    const db = loadDb();
    const room = db.rooms.find((r) => r.id === id);
    if (!room) return;
    if (db.room_holds.some((h) => h.room_id === id)) {
      throw new Error(`Room ${room.room_number} is assigned to a booking - deactivate it instead`);
    }
    db.rooms = db.rooms.filter((r) => r.id !== id);
    MockStore.recountRooms(db, room.guest_house_id);
    saveDb(db);
  }

  async getFormConfig(role: Role): Promise<RoleFormConfig | null> {
    return loadDb().form_configs.find((c) => c.role === role) ?? null;
  }

  async saveFormConfig(config: RoleFormConfig): Promise<void> {
    const db = loadDb();
    db.form_configs = db.form_configs.filter((c) => c.role !== config.role);
    db.form_configs.push(config);
    saveDb(db);
  }

  async deleteFormConfig(role: Role): Promise<void> {
    const db = loadDb();
    db.form_configs = db.form_configs.filter((c) => c.role !== role);
    saveDb(db);
  }

  async getSetting(key: string): Promise<string | null> {
    const value = loadDb().app_settings?.[key];
    return typeof value === "string" ? value : null;
  }

  async getJsonSetting(key: string): Promise<unknown | null> {
    return loadDb().app_settings?.[key] ?? null;
  }

  async setJsonSetting(key: string, value: unknown): Promise<void> {
    const db = loadDb();
    db.app_settings = { ...(db.app_settings ?? {}), [key]: value };
    saveDb(db);
  }

  async listHostels(): Promise<string[]> {
    return [...(loadDb().institute_hostels ?? [])]
      .map((h) => h.hostel_name)
      .sort((a, b) => a.localeCompare(b));
  }

  async addHostel(name: string): Promise<void> {
    const db = loadDb();
    const hostels = (db.institute_hostels ??= []);
    if (hostels.some((h) => h.hostel_name.toLowerCase() === name.toLowerCase())) {
      throw new Error(`${name} is already on the list`);
    }
    const baseId = name.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16) || 'HOS';
    let hostelId = baseId;
    let counter = 1;
    while (hostels.some((h) => h.hostel_id.toLowerCase() === hostelId.toLowerCase())) {
      counter++;
      hostelId = `${baseId}${counter}`;
    }
    const now = new Date().toISOString();
    hostels.push({
      id: randomUUID(),
      hostel_id: hostelId,
      hostel_name: name,
      created_at: now,
      updated_at: now,
    });
    saveDb(db);
  }

  async renameHostel(from: string, to: string): Promise<void> {
    const db = loadDb();
    const hostels = (db.institute_hostels ??= []);
    const target = hostels.find((h) => h.hostel_name === from);
    if (!target) throw new Error(`${from} is not on the list`);
    if (hostels.some((h) => h !== target && h.hostel_name.toLowerCase() === to.toLowerCase())) {
      throw new Error(`${to} is already on the list`);
    }
    target.hostel_name = to;
    target.updated_at = new Date().toISOString();
    // Cascade to institute_students (emulates ON UPDATE CASCADE on the FK)
    for (const s of db.institute_students ?? []) {
      if (s.hostel === from) s.hostel = to;
    }
    saveDb(db);
  }

  async removeHostel(name: string): Promise<void> {
    const db = loadDb();
    const students = (db.institute_students ?? []).filter((s) => s.hostel === name);
    const wardens = (db.institute_wardens ?? []).filter((w) => {
      const ih = (db.institute_hostels ?? []).find((h) => h.hostel_id === w.hostel_id);
      return ih?.hostel_name === name;
    });
    const inUse = students.length + wardens.length;
    if (inUse > 0) {
      throw new Error(
        `${inUse} record${inUse === 1 ? '' : 's'} still reference ${name} - move ${inUse === 1 ? 'it' : 'them'} first`
      );
    }
    db.institute_hostels = (db.institute_hostels ?? []).filter((h) => h.hostel_name !== name);
    saveDb(db);
  }

  async listOfficialEmails(): Promise<string[]> {
    return [...(loadDb().official_emails ?? [])].sort();
  }

  async addOfficialEmail(email: string): Promise<void> {
    const db = loadDb();
    const list = (db.official_emails ??= []);
    const wanted = email.trim().toLowerCase();
    if (list.includes(wanted)) throw new Error(`${wanted} is already on the list`);
    list.push(wanted);
    saveDb(db);
  }

  async removeOfficialEmail(email: string): Promise<void> {
    const db = loadDb();
    const wanted = email.trim().toLowerCase();
    db.official_emails = (db.official_emails ?? []).filter((e) => e !== wanted);
    saveDb(db);
  }

  async listProjects(): Promise<Project[]> {
    return [...(loadDb().projects ?? [])].sort((a, b) => a.project_number.localeCompare(b.project_number));
  }

  async createProjects(inputs: NewProjectInput[]): Promise<void> {
    const db = loadDb();
    const projects = (db.projects ??= []);
    const taken = new Set(projects.map((p) => p.project_number.toLowerCase()));
    for (const input of inputs) {
      // The unique index on lower(project_number), emulated.
      const key = input.project_number.toLowerCase();
      if (taken.has(key)) throw new Error(`Project ${input.project_number} is already on the list`);
      taken.add(key);
    }
    for (const input of inputs) projects.push({ ...input, id: randomUUID() });
    saveDb(db);
  }

  // ---- institute data tables (migration 35) --------------------------------

  private mockFind<T extends Record<string, unknown>>(
    key: keyof Db,
    emailCol: string,
    email: string
  ): T | null {
    const rows = (loadDb()[key] as T[] | undefined) ?? [];
    const needle = email.trim().toLowerCase();
    return rows.find((r) => String(r[emailCol] ?? "").trim().toLowerCase() === needle) ?? null;
  }

  private mockList<T>(key: keyof Db): T[] {
    return ((loadDb()[key] as T[] | undefined) ?? []);
  }

  private mockSave<T extends { id: string; created_at: string; updated_at: string }>(
    key: keyof Db,
    emailCol: string,
    added: T[],
    updated: { id: string; input: Omit<T, "id" | "created_at" | "updated_at"> }[],
    toRow: (input: Omit<T, "id" | "created_at" | "updated_at">, id: string, now: string) => T
  ): void {
    const db = loadDb();
    const rows = ((db[key] as T[] | undefined) ?? []) as T[];
    const now = new Date().toISOString();
    const taken = new Set(rows.map((r) => String((r as Record<string, unknown>)[emailCol] ?? "").trim().toLowerCase()));
    for (const input of added) {
      const emailVal = String((input as unknown as Record<string, unknown>)[emailCol] ?? "").trim().toLowerCase();
      if (taken.has(emailVal)) throw new Error(`A record with that ${emailCol} is already stored`);
      taken.add(emailVal);
      rows.push(toRow(input as Omit<T, "id" | "created_at" | "updated_at">, randomUUID(), now));
    }
    for (const { id, input } of updated) {
      const row = rows.find((r) => r.id === id);
      if (!row) throw new Error("That record is no longer stored");
      const fresh = toRow(input, id, now);
      Object.assign(row, fresh, { updated_at: now });
    }
    (db as unknown as Record<string, unknown>)[key] = rows;
    saveDb(db);
  }

  private mockDelete(key: keyof Db, id: string): void {
    const db = loadDb();
    const rows = ((db[key] as { id: string }[] | undefined) ?? []);
    const at = rows.findIndex((r) => r.id === id);
    if (at < 0) throw new Error("That record is already gone");
    rows.splice(at, 1);
    (db as unknown as Record<string, unknown>)[key] = rows;
    saveDb(db);
  }

  private mockDeleteAll(key: keyof Db): number {
    const db = loadDb();
    const rows = ((db[key] as unknown[] | undefined) ?? []);
    const count = rows.length;
    (db as unknown as Record<string, unknown>)[key] = [];
    saveDb(db);
    return count;
  }

  async findStudent(email: string): Promise<InstituteStudent | null> {
    return this.mockFind<InstituteStudent>("institute_students", "email", email);
  }

  async listStudents(): Promise<InstituteStudent[]> {
    return this.mockList<InstituteStudent>("institute_students");
  }

  async saveStudents(
    added: NewStudentInput[],
    updated: { id: string; input: NewStudentInput }[]
  ): Promise<void> {
    this.mockSave<InstituteStudent>(
      "institute_students", "email", added as unknown as InstituteStudent[], updated,
      (input, id, now) => ({ ...input, id, created_at: now, updated_at: now } as InstituteStudent)
    );
  }

  async deleteStudent(id: string): Promise<void> {
    this.mockDelete("institute_students", id);
  }

  async deleteAllStudents(): Promise<number> {
    return this.mockDeleteAll("institute_students");
  }

  async findEmployee(email: string): Promise<InstituteEmployee | null> {
    return this.mockFind<InstituteEmployee>("institute_employees", "email", email);
  }

  async listEmployees(): Promise<InstituteEmployee[]> {
    return this.mockList<InstituteEmployee>("institute_employees");
  }

  async saveEmployees(
    added: NewEmployeeInput[],
    updated: { id: string; input: NewEmployeeInput }[]
  ): Promise<void> {
    this.mockSave<InstituteEmployee>(
      "institute_employees", "email", added as unknown as InstituteEmployee[], updated,
      (input, id, now) => ({ ...input, id, created_at: now, updated_at: now } as InstituteEmployee)
    );
  }

  async deleteEmployee(id: string): Promise<void> {
    this.mockDelete("institute_employees", id);
  }

  async deleteAllEmployees(): Promise<number> {
    return this.mockDeleteAll("institute_employees");
  }

  async findOffice(email: string): Promise<InstituteOffice | null> {
    return this.mockFind<InstituteOffice>("institute_offices", "office_email", email);
  }

  async listOffices(): Promise<InstituteOffice[]> {
    return this.mockList<InstituteOffice>("institute_offices");
  }

  async saveOffices(
    added: NewOfficeInput[],
    updated: { id: string; input: NewOfficeInput }[]
  ): Promise<void> {
    this.mockSave<InstituteOffice>(
      "institute_offices", "office_email", added as unknown as InstituteOffice[], updated,
      (input, id, now) => ({ ...input, id, created_at: now, updated_at: now } as InstituteOffice)
    );
  }

  async deleteOffice(id: string): Promise<void> {
    this.mockDelete("institute_offices", id);
  }

  async deleteAllOffices(): Promise<number> {
    return this.mockDeleteAll("institute_offices");
  }

  async findFCC(email: string): Promise<InstituteFCC | null> {
    return this.mockFind<InstituteFCC>("institute_fcc", "council_email", email);
  }

  async listFCCs(): Promise<InstituteFCC[]> {
    return this.mockList<InstituteFCC>("institute_fcc");
  }

  async saveFCCs(
    added: NewFCCInput[],
    updated: { id: string; input: NewFCCInput }[]
  ): Promise<void> {
    this.mockSave<InstituteFCC>(
      "institute_fcc", "council_email", added as unknown as InstituteFCC[], updated,
      (input, id, now) => ({ ...input, id, created_at: now, updated_at: now } as InstituteFCC)
    );
  }

  async deleteFCC(id: string): Promise<void> {
    this.mockDelete("institute_fcc", id);
  }

  async deleteAllFCCs(): Promise<number> {
    return this.mockDeleteAll("institute_fcc");
  }

  async listInstituteHostels(): Promise<InstituteHostel[]> {
    return this.mockList<InstituteHostel>("institute_hostels");
  }

  async saveInstituteHostels(
    added: NewHostelInput[],
    updated: { id: string; input: NewHostelInput }[]
  ): Promise<void> {
    this.mockSave<InstituteHostel>(
      "institute_hostels", "hostel_id", added as unknown as InstituteHostel[], updated,
      (input, id, now) => ({ ...input, id, created_at: now, updated_at: now } as InstituteHostel)
    );
  }

  async deleteInstituteHostel(id: string): Promise<void> {
    const db = loadDb();
    const item = (db.institute_hostels ?? []).find((h) => h.id === id);
    if (item) {
      const students = (db.institute_students ?? []).filter((s) => s.hostel === item.hostel_name);
      const wardens = (db.institute_wardens ?? []).filter((w) => w.hostel_id === item.hostel_id);
      const inUse = students.length + wardens.length;
      if (inUse > 0) {
        throw new Error(`Records still reference ${item.hostel_name} - move them first`);
      }
    }
    this.mockDelete("institute_hostels", id);
  }

  async deleteAllInstituteHostels(): Promise<number> {
    const db = loadDb();
    const studentsWithHostel = (db.institute_students ?? []).filter((s) => Boolean(s.hostel));
    const wardensWithHostel = (db.institute_wardens ?? []).filter((w) => Boolean(w.hostel_id));
    const inUse = studentsWithHostel.length + wardensWithHostel.length;
    if (inUse > 0) {
      const hostelNames = [
        ...new Set(studentsWithHostel.map((s) => s.hostel)),
        ...new Set(wardensWithHostel.map((w) => {
          const ih = (db.institute_hostels ?? []).find((h) => h.hostel_id === w.hostel_id);
          return ih?.hostel_name ?? w.hostel_id;
        })),
      ].join(", ");
      throw new Error(`Cannot clear hostels: records still reference ${hostelNames}`);
    }
    return this.mockDeleteAll("institute_hostels");
  }

  async findWarden(email: string): Promise<InstituteWarden | null> {
    return this.mockFind<InstituteWarden>("institute_wardens", "warden_email", email);
  }

  async listWardens(): Promise<InstituteWarden[]> {
    return this.mockList<InstituteWarden>("institute_wardens");
  }

  async saveWardens(
    added: NewWardenInput[],
    updated: { id: string; input: NewWardenInput }[]
  ): Promise<void> {
    this.mockSave<InstituteWarden>(
      "institute_wardens", "warden_email", added as unknown as InstituteWarden[], updated,
      (input, id, now) => ({ ...input, id, created_at: now, updated_at: now } as InstituteWarden)
    );
  }

  async deleteWarden(id: string): Promise<void> {
    this.mockDelete("institute_wardens", id);
  }

  async deleteAllWardens(): Promise<number> {
    return this.mockDeleteAll("institute_wardens");
  }

  async updateProject(id: string, patch: Partial<NewProjectInput>): Promise<void> {
    const db = loadDb();
    const project = (db.projects ?? []).find((p) => p.id === id);
    if (!project) throw new Error("Project not found");
    if (
      patch.project_number &&
      (db.projects ?? []).some(
        (p) => p.id !== id && p.project_number.toLowerCase() === patch.project_number!.toLowerCase()
      )
    ) {
      throw new Error(`Project ${patch.project_number} is already on the list`);
    }
    Object.assign(project, patch);
    saveDb(db);
  }

  async deleteProject(id: string): Promise<void> {
    const db = loadDb();
    // `on delete restrict`, as the foreign key does.
    if (db.bookings.some((b) => b.project_id === id)) {
      throw new Error("A booking is debited to this project - deactivate it instead");
    }
    db.projects = (db.projects ?? []).filter((p) => p.id !== id);
    saveDb(db);
  }

  async appendAudit(event: NewAuditEvent): Promise<void> {
    const db = loadDb();
    (db.security_audit ??= []).push({
      ...event,
      id: randomUUID(),
      at: new Date().toISOString(),
    });
    saveDb(db);
  }

  async listAudit(filter: AuditFilter): Promise<AuditEvent[]> {
    return (loadDb().security_audit ?? [])
      .filter((e) => auditMatches(e, filter))
      .sort((a, b) => b.at.localeCompare(a.at))
      .slice(0, filter.limit ?? 200);
  }

  async setSetting(key: string, value: string): Promise<void> {
    const db = loadDb();
    db.app_settings = { ...(db.app_settings ?? {}), [key]: value };
    saveDb(db);
  }

  async purgeGuestIdentities(before: string): Promise<{ bookings: number; documents: string[] }> {
    const db = loadDb();
    const over = new Set(
      db.bookings.filter((b) => b.check_out < before).map((b) => b.id)
    );
    const documents: string[] = [];
    const touched = new Set<string>();
    for (const guest of db.booking_guests) {
      if (!over.has(guest.booking_id)) continue;
      if (guest.id_number === null && guest.passport_number === null && guest.id_document_url === null) continue;
      if (guest.id_document_url) documents.push(guest.id_document_url);
      guest.id_number = null;
      guest.passport_number = null;
      guest.id_document_url = null;
      touched.add(guest.booking_id);
    }
    for (const booking of db.bookings) {
      if (!over.has(booking.id) || !booking.alumni_id_url) continue;
      documents.push(booking.alumni_id_url);
      booking.alumni_id_url = null;
      touched.add(booking.id);
    }
    if (touched.size > 0) saveDb(db);
    return { bookings: touched.size, documents };
  }

  async purgeAudit(days: number): Promise<number> {
    const db = loadDb();
    const cutoff = new Date(Date.now() - Math.max(180, days) * 86_400_000).toISOString();
    const before = (db.security_audit ?? []).length;
    db.security_audit = (db.security_audit ?? []).filter((e) => e.at >= cutoff);
    saveDb(db);
    return before - db.security_audit.length;
  }

  // ---- sessions, 2FA and throttles (migration 21) ---------------------

  async createSession(input: NewSessionInput): Promise<Session> {
    const db = loadDb();
    const now = new Date().toISOString();
    const session: Session = { ...input, id: randomUUID(), created_at: now, last_seen_at: now };
    (db.sessions ??= []).push(session);
    saveDb(db);
    return session;
  }

  async getSessionByToken(tokenHash: string): Promise<Session | null> {
    return (loadDb().sessions ?? []).find((s) => s.token_hash === tokenHash) ?? null;
  }

  async touchSession(id: string, lastSeenAt: string, idleExpiresAt: string): Promise<void> {
    const db = loadDb();
    const session = (db.sessions ?? []).find((s) => s.id === id);
    if (!session) return;
    session.last_seen_at = lastSeenAt;
    session.idle_expires_at = idleExpiresAt;
    saveDb(db);
  }

  async revokeSession(id: string): Promise<void> {
    const db = loadDb();
    const session = (db.sessions ?? []).find((s) => s.id === id);
    if (!session || session.revoked_at) return;
    session.revoked_at = new Date().toISOString();
    saveDb(db);
  }

  async revokeUserSessions(userId: string): Promise<number> {
    const db = loadDb();
    const now = new Date().toISOString();
    let count = 0;
    for (const session of db.sessions ?? []) {
      if (session.user_id === userId && !session.revoked_at) {
        session.revoked_at = now;
        count++;
      }
    }
    if (count > 0) saveDb(db);
    return count;
  }

  async markSessionVerified(id: string, at: string): Promise<void> {
    const db = loadDb();
    const session = (db.sessions ?? []).find((s) => s.id === id);
    if (!session) return;
    session.verified_at = at;
    saveDb(db);
  }

  async listUserSessions(userId: string): Promise<Session[]> {
    const now = Date.now();
    return (loadDb().sessions ?? [])
      .filter((s) => s.user_id === userId && !s.revoked_at && Date.parse(s.absolute_expires_at) > now)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }

  async purgeExpiredSessions(): Promise<number> {
    const db = loadDb();
    const cutoff = Date.now() - 86_400_000;
    const before = (db.sessions ?? []).length;
    db.sessions = (db.sessions ?? []).filter(
      (s) => Date.parse(s.absolute_expires_at) > cutoff && !(s.revoked_at && Date.parse(s.revoked_at) < cutoff)
    );
    saveDb(db);
    return before - db.sessions.length;
  }

  async getUserMfa(userId: string): Promise<UserMfa | null> {
    return (loadDb().user_mfa ?? []).find((m) => m.user_id === userId) ?? null;
  }

  async saveUserMfa(record: UserMfa): Promise<void> {
    const db = loadDb();
    const list = (db.user_mfa ??= []);
    const at = list.findIndex((m) => m.user_id === record.user_id);
    if (at === -1) list.push(record);
    else list[at] = record;
    saveDb(db);
  }

  async deleteUserMfa(userId: string): Promise<void> {
    const db = loadDb();
    db.user_mfa = (db.user_mfa ?? []).filter((m) => m.user_id !== userId);
    saveDb(db);
  }

  async hitRateLimit(key: string, limit: number, windowSeconds: number): Promise<RateLimitResult> {
    // `hit_rate_limit()` in one process: read, count, write, with no await in
    // between, so two requests cannot interleave.
    const db = loadDb();
    const limits = (db.rate_limits ??= {});
    const now = Date.now();
    const entry = limits[key];
    const fresh = !entry || now - Date.parse(entry.window_start) > windowSeconds * 1000;
    const next = fresh ? { window_start: new Date(now).toISOString(), count: 1 } : { ...entry, count: entry.count + 1 };
    limits[key] = next;
    saveDb(db);
    return {
      allowed: next.count <= limit,
      attempts: next.count,
      retryAfter: Math.max(0, Math.ceil((Date.parse(next.window_start) + windowSeconds * 1000 - now) / 1000)),
    };
  }

  // ---- privacy requests (migration 21) --------------------------------

  async createPrivacyRequest(input: NewPrivacyRequest): Promise<PrivacyRequest> {
    const db = loadDb();
    const row: PrivacyRequest = {
      ...input,
      id: randomUUID(),
      status: "open",
      response: null,
      created_at: new Date().toISOString(),
      handled_at: null,
      handled_by: null,
    };
    (db.privacy_requests ??= []).push(row);
    saveDb(db);
    return row;
  }

  async listPrivacyRequests(filter: { userId?: string; status?: PrivacyRequest["status"] }): Promise<PrivacyRequest[]> {
    return (loadDb().privacy_requests ?? [])
      .filter((r) => (!filter.userId || r.user_id === filter.userId) && (!filter.status || r.status === filter.status))
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }

  async resolvePrivacyRequest(
    id: string,
    patch: { status: PrivacyRequest["status"]; response: string; handledBy: string }
  ): Promise<void> {
    const db = loadDb();
    const row = (db.privacy_requests ?? []).find((r) => r.id === id);
    if (!row) return;
    row.status = patch.status;
    row.response = patch.response;
    row.handled_at = new Date().toISOString();
    row.handled_by = patch.handledBy;
    saveDb(db);
  }

  // ---- maintenance blocks and bulk rooms (migration 20) ----------------

  async listRoomBlocks(guestHouseId: string): Promise<RoomBlock[]> {
    const db = loadDb();
    const here = new Set(db.rooms.filter((r) => r.guest_house_id === guestHouseId).map((r) => r.id));
    return (db.room_blocks ?? []).filter((b) => here.has(b.room_id)).sort((a, b) => a.from.localeCompare(b.from));
  }

  async createRoomBlock(input: NewRoomBlockInput): Promise<RoomBlock> {
    const db = loadDb();
    const room = db.rooms.find((r) => r.id === input.room_id);
    if (!room) throw new Error("Room not found");
    const blocks = (db.room_blocks ??= []);
    // `room_blocks_no_overlap` and `room_blocks_respect_holds`.
    if (blocks.some((b) => b.room_id === input.room_id && blockOverlaps(b, input.from, input.to))) {
      throw new RoomClashError(`Room ${room.room_number} is already blocked for part of that time`);
    }
    const buffer = currentBuffer(db);
    const clash = db.room_holds.find(
      (h) => h.room_id === input.room_id && rangesOverlap(guardOf(h, buffer), { from: Date.parse(input.from), to: Date.parse(input.to) })
    );
    if (clash) {
      const ref = db.bookings.find((b) => b.id === clash.booking_id)?.booking_reference_id ?? "a booking";
      throw new RoomClashError(
        `Room ${room.room_number} is held for ${ref} during that time - move that stay first, or block a different period.`
      );
    }
    const block: RoomBlock = { ...input, id: randomUUID(), created_at: new Date().toISOString() };
    blocks.push(block);
    saveDb(db);
    return block;
  }

  async deleteRoomBlock(id: string): Promise<void> {
    const db = loadDb();
    db.room_blocks = (db.room_blocks ?? []).filter((b) => b.id !== id);
    saveDb(db);
  }

  async createRooms(guestHouseId: string, rooms: { room_number: string; room_type: RoomType }[]): Promise<number> {
    const db = loadDb();
    if (!db.guest_houses.some((g) => g.id === guestHouseId)) throw new Error("Guest house not found");
    const taken = new Set(db.rooms.filter((r) => r.guest_house_id === guestHouseId).map((r) => r.room_number.toUpperCase()));
    const dup = rooms.find((r) => taken.has(r.room_number.toUpperCase()));
    if (dup) throw new Error(`Room ${dup.room_number} already exists in this guest house`);
    for (const r of rooms) {
      db.rooms.push({ id: randomUUID(), guest_house_id: guestHouseId, room_number: r.room_number, room_type: r.room_type, is_active: true });
    }
    MockStore.recountRooms(db, guestHouseId);
    saveDb(db);
    return rooms.length;
  }

  // ---- tariffs and invoices (migration 19) ----------------------------

  async listTariffs(): Promise<Tariff[]> {
    return [...(loadDb().tariffs ?? [])];
  }

  async createTariff(input: NewTariffInput): Promise<Tariff> {
    const db = loadDb();
    const tariffs = (db.tariffs ??= []);
    // The unique index on (scope, effective_from).
    const clash = tariffs.find(
      (t) =>
        t.guest_house_id === input.guest_house_id &&
        t.item === input.item &&
        t.room_type === input.room_type &&
        t.booking_type === input.booking_type &&
        t.requester_role === input.requester_role &&
        t.effective_from === input.effective_from
    );
    if (clash) throw new Error("A rate for exactly this scope already starts on that date");
    const row: Tariff = { ...input, id: randomUUID(), created_at: new Date().toISOString() };
    tariffs.push(row);
    saveDb(db);
    return row;
  }

  async deleteTariff(id: string): Promise<void> {
    const db = loadDb();
    const row = (db.tariffs ?? []).find((t) => t.id === id);
    if (!row) return;
    // `tariffs_guard`: a rate in force has priced stays.
    const locked = tariffLockedError(row, toInstituteDateValue(new Date()));
    if (locked) throw new InvoiceStateError(locked);
    db.tariffs = (db.tariffs ?? []).filter((t) => t.id !== id);
    saveDb(db);
  }

  async listInvoices(filter: InvoiceFilter): Promise<InvoiceRecord[]> {
    const within = (at: string | null, from?: string, to?: string) =>
      (!from || (at !== null && at >= from)) && (!to || (at !== null && at < to));
    return (loadDb().invoices ?? [])
      .filter(
        (i) =>
          (!filter.bookingId || i.booking_id === filter.bookingId) &&
          (!filter.bookingIds || filter.bookingIds.includes(i.booking_id)) &&
          (!filter.statuses || filter.statuses.includes(i.status)) &&
          (!(filter.issuedFrom || filter.issuedTo) || within(i.issued_at, filter.issuedFrom, filter.issuedTo)) &&
          (!(filter.paidFrom || filter.paidTo) || within(i.paid_at, filter.paidFrom, filter.paidTo))
      )
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }

  async getInvoice(id: string): Promise<InvoiceRecord | null> {
    return (loadDb().invoices ?? []).find((i) => i.id === id) ?? null;
  }

  async saveInvoiceDraft(
    bookingId: string,
    mealCounts: MealCounts | null,
    userId: string,
    extraCharges?: ExtraCharge[]
  ): Promise<InvoiceRecord> {
    const db = loadDb();
    const invoices = (db.invoices ??= []);
    const live = invoices.find((i) => i.booking_id === bookingId && i.status !== "cancelled");
    if (live && live.status !== "draft") {
      throw new InvoiceStateError(`This booking already has invoice ${live.invoice_number} - cancel it first to issue a corrected one.`);
    }
    const now = new Date().toISOString();
    const draft = live ?? blankInvoice(bookingId, userId, now);
    draft.meal_counts = mealCounts;
    if (extraCharges !== undefined) draft.extra_charges = extraCharges;
    draft.extra_charges ??= [];
    draft.updated_at = now;
    if (!live) invoices.push(draft);
    saveDb(db);
    return draft;
  }

  async issueInvoice(input: IssueInvoiceInput): Promise<InvoiceRecord> {
    // `issue_invoice()`: check, count and write with no await in between, so
    // this single-threaded process cannot interleave two issues.
    const db = loadDb();
    const invoices = (db.invoices ??= []);
    const counters = (db.invoice_counters ??= {});
    const live = invoices.find((i) => i.booking_id === input.bookingId && i.status !== "cancelled");
    if (live && live.status !== "draft") {
      throw new InvoiceStateError(`This booking already has invoice ${live.invoice_number} - cancel it first to issue a corrected one.`);
    }
    const seq = (counters[input.fy] ?? 0) + 1;
    counters[input.fy] = seq;
    const number = `${input.prefix}/${input.fy}/${String(seq).padStart(input.digits, "0")}`;
    const document = { ...input.document, invoice_number: number };
    const now = new Date().toISOString();
    const row: InvoiceRecord = live ?? blankInvoice(input.bookingId, input.issuedBy, now);
    Object.assign(row, {
      status: "issued",
      invoice_number: number,
      fy: input.fy,
      seq,
      document,
      meal_counts: input.mealCounts,
      extra_charges: input.extraCharges ?? [],
      ...invoiceColumnsFrom(document),
      issued_at: document.invoice_date,
      issued_by: input.issuedBy,
      replaces_invoice_id: input.replaces,
      updated_at: now,
    } satisfies Partial<InvoiceRecord>);
    if (!live) invoices.push(row);
    saveDb(db);
    return row;
  }

  async markInvoicePaid(
    id: string,
    payment: { mode: PaymentMode; reference: string | null; paidAt: string; paidBy: string }
  ): Promise<void> {
    const db = loadDb();
    const row = (db.invoices ?? []).find((i) => i.id === id);
    if (!row) throw new InvoiceStateError("Invoice not found");
    if (row.status !== "issued") {
      throw new InvoiceStateError(`Invoice ${row.invoice_number ?? ""} cannot go from ${row.status} to paid.`);
    }
    if (payment.mode !== "cash" && !payment.reference?.trim()) {
      throw new InvoiceStateError("A UPI or transfer payment needs its reference");
    }
    Object.assign(row, {
      status: "paid",
      payment_mode: payment.mode,
      payment_reference: payment.reference?.trim() || null,
      paid_at: payment.paidAt,
      paid_by: payment.paidBy,
      updated_at: new Date().toISOString(),
    });
    saveDb(db);
  }

  async cancelInvoice(id: string, cancel: { reason: string; by: string }): Promise<void> {
    const db = loadDb();
    const row = (db.invoices ?? []).find((i) => i.id === id);
    if (!row) throw new InvoiceStateError("Invoice not found");
    if (row.status !== "issued" && row.status !== "paid") {
      throw new InvoiceStateError(`Invoice ${row.invoice_number ?? ""} is ${row.status} and cannot be cancelled.`);
    }
    if (!cancel.reason.trim()) throw new InvoiceStateError("Give a reason for cancelling the invoice");
    const now = new Date().toISOString();
    Object.assign(row, {
      status: "cancelled",
      cancelled_at: now,
      cancelled_by: cancel.by,
      cancel_reason: cancel.reason.trim(),
      updated_at: now,
    });
    saveDb(db);
  }

  async deleteBooking(id: string): Promise<void> {
    const db = loadDb();
    // `invoices.booking_id ... on delete restrict`, with drafts removed first.
    const issued = (db.invoices ?? []).find((i) => i.booking_id === id && i.status !== "draft");
    if (issued) {
      throw new InvoiceStateError(
        `Invoice ${issued.invoice_number} was issued for this booking, so it cannot be deleted - cancel the booking instead.`
      );
    }
    db.invoices = (db.invoices ?? []).filter((i) => i.booking_id !== id);
    db.bookings = db.bookings.filter((b) => b.id !== id);
    db.booking_guests = db.booking_guests.filter((g) => g.booking_id !== id);
    db.booking_logs = db.booking_logs.filter((l) => l.booking_id !== id);
    // Matches `on delete cascade` on room_holds.booking_id.
    db.room_holds = db.room_holds.filter((h) => h.booking_id !== id);
    // Matches `on delete set null` on email_outbox.booking_id: the mail was
    // still sent, so the record of it outlives the booking.
    for (const mail of db.email_outbox ?? []) {
      if (mail.booking_id === id) mail.booking_id = null;
    }
    saveDb(db);
  }

  // ---- email outbox ------------------------------------------------

  async enqueueEmails(inputs: NewEmailInput[]): Promise<number> {
    if (inputs.length === 0) return 0;
    const db = loadDb();
    const outbox = (db.email_outbox ??= []);
    const seen = new Set(outbox.map((m) => m.idempotency_key));
    const nowIso = new Date().toISOString();
    let added = 0;
    for (const input of inputs) {
      // The mock's stand-in for the unique index on idempotency_key.
      if (seen.has(input.idempotency_key)) continue;
      seen.add(input.idempotency_key);
      outbox.push({
        ...input,
        id: randomUUID(),
        status: "QUEUED",
        attempts: 0,
        last_error: null,
        scheduled_for: input.scheduled_for ?? nowIso,
        sent_at: null,
        created_at: nowIso,
        updated_at: nowIso,
      });
      added++;
    }
    if (added > 0) saveDb(db);
    return added;
  }

  async claimQueuedEmails(limit: number, staleAfterMs: number): Promise<EmailMessage[]> {
    const db = loadDb();
    const outbox = (db.email_outbox ??= []);
    const now = Date.now();
    const nowIso = new Date(now).toISOString();
    // Single-threaded and `saveDb` is synchronous, so selecting and marking
    // here is genuinely atomic - the same reason `assertNoClash` is safe.
    const claimed = outbox
      .filter((m) => {
        if (new Date(m.scheduled_for).getTime() > now) return false;
        if (m.status === "QUEUED") return true;
        // Reclaim a row whose worker died mid-send.
        return m.status === "SENDING" && now - new Date(m.updated_at).getTime() > staleAfterMs;
      })
      .sort((a, b) => a.scheduled_for.localeCompare(b.scheduled_for))
      .slice(0, limit);
    for (const mail of claimed) {
      mail.status = "SENDING";
      mail.attempts += 1;
      mail.updated_at = nowIso;
    }
    if (claimed.length > 0) saveDb(db);
    // Copies, so a caller mutating what it got cannot corrupt the store.
    return claimed.map((m) => ({ ...m }));
  }

  async settleEmail(id: string, result: EmailSettlement): Promise<void> {
    const db = loadDb();
    const mail = (db.email_outbox ??= []).find((m) => m.id === id);
    if (!mail) return;
    const nowIso = new Date().toISOString();
    if (result.ok) {
      mail.status = "SENT";
      mail.sent_at = nowIso;
      // `note` records a row that was settled without being delivered - a
      // recipient ruled out by MAIL_ALLOWED_RECIPIENTS. Not an error.
      mail.last_error = result.note ?? null;
    } else {
      // A retry is still QUEUED, due later; only giving up is FAILED.
      mail.status = result.retryAt ? "QUEUED" : "FAILED";
      mail.last_error = result.error;
      if (result.retryAt) mail.scheduled_for = result.retryAt;
    }
    mail.updated_at = nowIso;
    saveDb(db);
  }

  async listEmails(filter: EmailOutboxFilter): Promise<EmailMessage[]> {
    const outbox = loadDb().email_outbox ?? [];
    return outbox
      .filter((m) => {
        if (filter.status && m.status !== filter.status) return false;
        if (filter.bookingId && m.booking_id !== filter.bookingId) return false;
        if (filter.threadRoot && m.thread_root !== filter.threadRoot) return false;
        return true;
      })
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, filter.limit ?? 100);
  }

  async countEmailsByStatus(): Promise<Record<MailStatus, number>> {
    const outbox = loadDb().email_outbox ?? [];
    const counts = Object.fromEntries(MAIL_STATUSES.map((s) => [s, 0])) as Record<MailStatus, number>;
    for (const mail of outbox) counts[mail.status] += 1;
    return counts;
  }

  async listMailTemplates(): Promise<MailTemplateOverride[]> {
    return loadDb().mail_templates ?? [];
  }

  async saveMailTemplate(override: MailTemplateOverride): Promise<void> {
    const db = loadDb();
    const rows = db.mail_templates ?? (db.mail_templates = []);
    const at = rows.findIndex((r) => r.event_key === override.event_key);
    const row = { ...override, updated_at: new Date().toISOString() };
    if (at >= 0) rows[at] = row;
    else rows.push(row);
    saveDb(db);
  }

  async resetMailTemplate(key: MailEventKey): Promise<void> {
    const db = loadDb();
    db.mail_templates = (db.mail_templates ?? []).filter((r) => r.event_key !== key);
    saveDb(db);
  }

  async requeueEmail(id: string): Promise<void> {
    const db = loadDb();
    const mail = (db.email_outbox ??= []).find((m) => m.id === id);
    if (!mail) return;
    mail.status = "QUEUED";
    mail.attempts = 0;
    mail.last_error = null;
    mail.scheduled_for = new Date().toISOString();
    mail.updated_at = mail.scheduled_for;
    saveDb(db);
  }

  // ---- on-behalf config (migration 37) ----------------------------------

  async listOnBehalfConfig(): Promise<OnBehalfEntry[]> {
    return loadDb().on_behalf_config ?? [];
  }

  async onBehalfTargetIds(bookerProfileId: string): Promise<string[]> {
    return (loadDb().on_behalf_config ?? [])
      .filter((e) => e.booker_profile_id === bookerProfileId)
      .map((e) => e.target_profile_id);
  }

  async addOnBehalfEntry(
    targetProfileId: string,
    bookerProfileId: string,
    createdBy: string,
  ): Promise<OnBehalfEntry> {
    const db = loadDb();
    const rows = db.on_behalf_config ?? (db.on_behalf_config = []);
    const entry: OnBehalfEntry = {
      id: randomUUID(),
      target_profile_id: targetProfileId,
      booker_profile_id: bookerProfileId,
      created_at: new Date().toISOString(),
      created_by: createdBy,
    };
    rows.push(entry);
    saveDb(db);
    return entry;
  }

  async removeOnBehalfEntry(id: string): Promise<void> {
    const db = loadDb();
    const rows = db.on_behalf_config ?? [];
    db.on_behalf_config = rows.filter((e) => e.id !== id);
    saveDb(db);
  }

  // ---- error log --------------------------------------------------------

  async appendErrorLog(entry: NewErrorLogEntry): Promise<void> {
    const db = loadDb();
    (db.error_log ??= []).push({
      ...entry,
      id: randomUUID(),
      timestamp: new Date().toISOString(),
    });
    saveDb(db);
  }

  async listErrorLog(filter: ErrorLogFilter): Promise<ErrorLogEntry[]> {
    return (loadDb().error_log ?? [])
      .filter((e) => errorLogMatches(e, filter))
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
      .slice(0, filter.limit ?? 200);
  }

  async clearErrorLog(): Promise<number> {
    const db = loadDb();
    const count = (db.error_log ?? []).length;
    db.error_log = [];
    saveDb(db);
    return count;
  }
}

function makeReference(): string {
  const year = new Date().getFullYear();
  const rand = Array.from({ length: 5 }, () =>
    "ABCDEFGHJKLMNPQRSTUVWXYZ23456789".charAt(Math.floor(Math.random() * 32))
  ).join("");
  return `IITPKD-GH-${year}-${rand}`;
}

/**
 * Resolve computed profile fields from the institute tables.
 * Mirrors the `profiles_v` SQL view: hostel_name, department_or_club,
 * roll_number and staff_category are no longer stored on profiles.
 */
function resolveComputed(db: Db, p: { email: string; role: string; unit_id?: string | null }): {
  hostel_name: string | null;
  department_or_club: string | null;
  roll_number: string | null;
  staff_category: string | null;
} {
  let hostel_name: string | null = null;
  let roll_number: string | null = null;
  let staff_category: string | null = null;

  const emailLower = p.email.toLowerCase();

  if (p.role === "student") {
    const s = (db.institute_students ?? []).find(
      (r) => r.email.toLowerCase() === emailLower
    );
    hostel_name = s?.hostel ?? null;
    roll_number = s?.roll_number ?? null;
  } else if (isHostelWardenRole(p.role as Role)) {
    // All three ranks are hostel-scoped, not just `warden`.
    const w = (db.institute_wardens ?? []).find(
      (r) => r.warden_email.toLowerCase() === emailLower
    );
    if (w?.hostel_id) {
      const ih = (db.institute_hostels ?? []).find((h) => h.hostel_id === w.hostel_id);
      hostel_name = ih?.hostel_name ?? null;
    }
  }

  if (p.role === "employee") {
    const e = (db.institute_employees ?? []).find(
      (r) => r.email.toLowerCase() === emailLower
    );
    if (e?.employee_type) {
      const lower = e.employee_type.toLowerCase();
      staff_category = (lower.includes("non") && lower.includes("teaching")) ? "staff" : "faculty";
    }
  }

  const unit = p.unit_id
    ? (db.units ?? []).find((u) => u.id === p.unit_id)
    : null;
  const department_or_club = unit?.name ?? null;

  return { hostel_name, department_or_club, roll_number, staff_category };
}

/** Return a Profile with computed fields resolved from institute tables. */
function withComputed(db: Db, p: Record<string, unknown>): Profile {
  const computed = resolveComputed(db, p as { email: string; role: string; unit_id?: string | null });
  return { account_status: "active", ...p, ...computed } as Profile;
}


/** A fresh draft row, as the table's defaults would make it. */
function blankInvoice(bookingId: string, userId: string, now: string): InvoiceRecord {
  return {
    id: randomUUID(),
    booking_id: bookingId,
    status: "draft",
    invoice_number: null,
    fy: null,
    seq: null,
    document: null,
    meal_counts: null,
    extra_charges: [],
    debit_head: null,
    project_number: null,
    subtotal_rooms: 0,
    subtotal_dining: 0,
    total: 0,
    gst_percent: 0,
    gst_amount: 0,
    grand_total: 0,
    payment_mode: null,
    payment_reference: null,
    paid_at: null,
    paid_by: null,
    issued_at: null,
    issued_by: null,
    cancelled_at: null,
    cancelled_by: null,
    cancel_reason: null,
    replaces_invoice_id: null,
    created_by: userId,
    created_at: now,
    updated_at: now,
  };
}
