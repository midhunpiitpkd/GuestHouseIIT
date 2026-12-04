"use server";

import { revalidatePath } from "next/cache";
import {
  canCancelInvoices,
  canExportCollections,
  canIssueInvoices,
  canUseConsoleSection,
  invoiceAuthorityError,
} from "@/lib/access";
import { isAdminUnlocked } from "@/lib/admin-lock";
import { recordAudit } from "@/lib/audit-server";
import { requireUser } from "@/lib/auth";
import { collectionsCsv, monthBounds } from "@/lib/collections";
import {
  buildInvoiceDocument,
  financialYear,
  invoiceBlocker,
  invoiceKind,
  invoicePrintsDining,
  InvoiceStateError,
  mealCovers,
  parseExtraCharges,
  type InvoiceShape,
  paymentModeError,
  paymentReferenceError,
  type ExtraCharge,
  type InvoiceDocument,
  type InvoiceRecord,
  type MealCounts,
  type PaymentMode,
} from "@/lib/invoice";
import { notifyInvoiceIssued } from "@/lib/mail/notify";
import { getRules } from "@/lib/settings-server";
import { getStore } from "@/lib/store";
import { tariffInputSchema, tariffLockedError, tariffStartError, type Tariff } from "@/lib/tariffs";
import { toInstituteDateValue } from "@/lib/tz";
import type { BookingWithDetails, Profile } from "@/lib/types";
import { logActionError } from "@/lib/error-log-server";
import type { ActionResult } from "./bookings";

/**
 * Invoices (Phase 5): preview → correct the meal counts and add any
 * additional charges → issue & print → mark paid, from the manager's and
 * caretaker's consoles.
 *
 * Every action re-checks the caller's role here; the buttons being hidden is
 * not the boundary. Issuing freezes the whole printed document as the
 * invoice's snapshot (`lib/invoice.ts`), and the database refuses any later
 * change to it (migration 19): a correction is a cancellation with a reason
 * and a new invoice, which records the one it replaces.
 */

const MIGRATION_HINT =
  "Invoices are not set up yet - apply scripts/init-postgres.sql (table: invoices).";
const EXTRA_CHARGES_HINT =
  "Additional charges are not set up yet - apply scripts/init-postgres.sql (column: invoices.extra_charges).";

function fail(e: unknown): { ok: false; error: string } {
  if (e instanceof InvoiceStateError) return { ok: false, error: e.message };
  const code = (e as { code?: string } | null)?.code;
  const message = (e as { message?: string } | null)?.message ?? "";
  // A missing column is migration 26, the only one that added to invoices since.
  if ((code === "42703" || code === "PGRST204") && message.includes("extra_charges")) {
    return { ok: false, error: EXTRA_CHARGES_HINT };
  }
  if (code === "42P01" || code === "PGRST205" || code === "PGRST202") return { ok: false, error: MIGRATION_HINT };
  console.error("[invoices]", e);
  logActionError(null, "invoices", e).catch(() => {});
  return { ok: false, error: e instanceof Error ? e.message : "Something went wrong" };
}

async function requireDesk(): Promise<Profile> {
  const user = await requireUser();
  if (!canIssueInvoices(user.role)) throw new InvoiceStateError("Only the guest house desk can work with invoices");
  return user;
}

function cleanCounts(counts: MealCounts | null | undefined): MealCounts | null {
  if (!counts) return null;
  const n = (v: unknown) => {
    const x = Math.floor(Number(v));
    if (!Number.isFinite(x) || x < 0 || x > 10_000) throw new InvoiceStateError("Meal counts must be whole numbers from 0");
    return x;
  };
  return { breakfast: n(counts.breakfast), lunch: n(counts.lunch), special_lunch: n(counts.special_lunch), dinner: n(counts.dinner) };
}

/** What this booking's invoice charges under: its kind, and whether there is a kitchen. */
function shapeOf(booking: BookingWithDetails): InvoiceShape {
  return {
    kind: booking.service_type === "meals_only" ? "dining" : "stay",
    servesMeals: booking.guest_house?.serves_meals !== false,
  };
}

/** The desk's additional charges, checked for this booking - or why they cannot be used. */
function cleanCharges(booking: BookingWithDetails, input: unknown): ExtraCharge[] {
  const parsed = parseExtraCharges(input, shapeOf(booking));
  if (!parsed.ok) throw new InvoiceStateError(parsed.error);
  return parsed.charges;
}

async function priceBooking(
  booking: BookingWithDetails,
  mealCounts: MealCounts | null,
  extraCharges: ExtraCharge[],
  extra: { invoiceNumber?: string; invoiceDate?: string } = {}
) {
  const [rules, tariffs] = await Promise.all([getRules(), getStore().listTariffs()]);
  return buildInvoiceDocument(booking, {
    tariffs,
    rules: rules.invoice,
    capacity: rules.capacity,
    mealCounts,
    extraCharges,
    ...extra,
  });
}

export type InvoicePanel = {
  bookingId: string;
  bookingReference: string;
  /** The invoice being worked on: the live issued/paid one, else the priced draft. */
  current: InvoiceRecord | null;
  /** What would be printed: the snapshot once issued, else priced now. */
  document: InvoiceDocument;
  /** The covers worked out from the booking, for "reset to computed". */
  computedCounts: MealCounts;
  /** The additional charges on the draft (or the issued invoice), as the desk typed them. */
  extraCharges: ExtraCharge[];
  /** For the charge editor's labels: whether amounts include GST, and each section's rate. */
  pricesIncludeGst: boolean;
  gstRoomPercent: number;
  gstMealPercent: number;
  kind: "stay" | "dining";
  /**
   * Whether this invoice has a dining section at all: a stay at a guest house
   * with no kitchen has none (16 Oct 2026), so the charge editor does not
   * offer "Dining charges" either.
   */
  servesMeals: boolean;
  /** Why it cannot be issued now, or null. */
  blocker: string | null;
  /** Earlier invoices, cancelled. */
  history: InvoiceRecord[];
  canCancel: boolean;
};

/** Everything the invoice dialog shows for one booking. */
export async function getInvoicePanel(
  bookingId: string
): Promise<{ ok: true; panel: InvoicePanel } | { ok: false; error: string }> {
  try {
    const user = await requireDesk();
    const store = getStore();
    const booking = await store.getBooking(bookingId);
    if (!booking) return { ok: false, error: "Booking not found" };
    const invoices = await store.listInvoices({ bookingId });
    const live = invoices.find((i) => i.status !== "cancelled") ?? null;
    const document =
      live?.document ?? (await priceBooking(booking, live?.meal_counts ?? null, live?.extra_charges ?? []));
    const rules = (await getRules()).invoice;
    return {
      ok: true,
      panel: {
        bookingId,
        bookingReference: booking.booking_reference_id,
        current: live,
        document,
        computedCounts: mealCovers(booking),
        extraCharges: live?.extra_charges ?? [],
        pricesIncludeGst: rules.prices_include_gst,
        gstRoomPercent: rules.gst_room_percent,
        gstMealPercent: rules.gst_meal_percent,
        kind: invoiceKind(document),
        servesMeals: invoicePrintsDining(document),
        // Who may issue *this* invoice comes first: the caretaker settles a
        // personal stay at the counter, and an official bill is a claim on a
        // department's budget, which the meeting of 9 Nov 2026 reserved to
        // the manager. Said here as well as refused in the action, so the
        // dialog explains it rather than failing on the button.
        blocker:
          live && live.status !== "draft"
            ? null
            : (invoiceAuthorityError(user.role, booking.booking_type) ??
              invoiceBlocker(booking, document)),
        history: invoices.filter((i) => i.status === "cancelled"),
        canCancel: canCancelInvoices(user.role),
      },
    };
  } catch (e) {
    return fail(e);
  }
}

/**
 * What the invoice would say with the counts and charges the desk has typed,
 * saved or not - so the figures on screen, and the total the Issue dialog
 * quotes, follow every change as it is made. Nothing is written.
 *
 * Before 25 Sep 2026 the preview repriced only after "Save counts": meals
 * the caretaker added showed the old amounts and the old grand total, which
 * read as the extra meals not being charged.
 */
export async function priceInvoiceDraft(
  bookingId: string,
  counts: MealCounts | null,
  charges: unknown
): Promise<{ ok: true; document: InvoiceDocument; blocker: string | null } | { ok: false; error: string }> {
  try {
    await requireDesk();
    const booking = await getStore().getBooking(bookingId);
    if (!booking) return { ok: false, error: "Booking not found" };
    const document = await priceBooking(booking, cleanCounts(counts), cleanCharges(booking, charges));
    return { ok: true, document, blocker: invoiceBlocker(booking, document) };
  } catch (e) {
    return fail(e);
  }
}

/** Keep the desk's meal-count correction and additional charges on the draft. */
export async function saveInvoiceDraftAction(
  bookingId: string,
  counts: MealCounts | null,
  charges: unknown
): Promise<ActionResult> {
  try {
    const user = await requireDesk();
    const store = getStore();
    const booking = await store.getBooking(bookingId);
    if (!booking) return { ok: false, error: "Booking not found" };
    // The draft is the invoice being drawn up, so the same authority applies
    // to it as to issuing it.
    const authority = invoiceAuthorityError(user.role, booking.booking_type);
    if (authority) return { ok: false, error: authority };
    await store.saveInvoiceDraft(bookingId, cleanCounts(counts), user.id, cleanCharges(booking, charges));
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

/**
 * Issue the invoice: number it (next in the financial year), freeze the
 * snapshot, and - for an official booking - mail it to Accounts. After a
 * cancellation the new invoice records the one it replaces.
 */
export async function issueInvoiceAction(
  bookingId: string,
  counts: MealCounts | null,
  charges: unknown = []
): Promise<{ ok: true; invoiceId: string; number: string } | { ok: false; error: string }> {
  try {
    const user = await requireDesk();
    const store = getStore();
    const booking = await store.getBooking(bookingId);
    if (!booking) return { ok: false, error: "Booking not found" };
    /**
     * **Only the manager invoices an official booking** (9 Nov 2026, the
     * meeting). Checked here, in the server action, not only in the dialog -
     * the UI hiding a button is never the security boundary.
     */
    const authority = invoiceAuthorityError(user.role, booking.booking_type);
    if (authority) return { ok: false, error: authority };
    const mealCounts = cleanCounts(counts);
    const extraCharges = cleanCharges(booking, charges);
    const now = new Date().toISOString();
    const document = await priceBooking(booking, mealCounts, extraCharges, { invoiceDate: now });
    const blocker = invoiceBlocker(booking, document);
    if (blocker) return { ok: false, error: blocker };

    const rules = (await getRules()).invoice;
    const previous = await store.listInvoices({ bookingId });
    const replaced = previous
      .filter((i) => i.status === "cancelled" && !previous.some((p) => p.replaces_invoice_id === i.id))
      .sort((a, b) => (b.cancelled_at ?? "").localeCompare(a.cancelled_at ?? ""))[0];

    const invoice = await store.issueInvoice({
      bookingId,
      fy: financialYear(now),
      prefix: rules.serial_prefix,
      digits: rules.serial_digits,
      document,
      mealCounts,
      extraCharges,
      issuedBy: user.id,
      replaces: replaced?.id ?? null,
    });
    await recordAudit(user, "invoice.issued", invoice.invoice_number, {
      booking: booking.booking_reference_id,
      grand_total: invoice.grand_total,
      replaces: replaced?.invoice_number ?? null,
      additional_charges: extraCharges.length,
    });
    await notifyInvoiceIssued(invoice.id);
    revalidatePath("/manager");
    revalidatePath("/caretaker");
    revalidatePath("/dashboard");
    return { ok: true, invoiceId: invoice.id, number: invoice.invoice_number ?? "" };
  } catch (e) {
    return fail(e);
  }
}

export async function markInvoicePaidAction(
  invoiceId: string,
  mode: PaymentMode,
  reference: string | null,
  paidOn: string | null
): Promise<ActionResult> {
  try {
    const user = await requireDesk();
    // Cash is retired (7 Oct 2026), and says so rather than reading as an
    // unanswered question - a stored cash payment still displays.
    const modeError = paymentModeError(mode);
    if (modeError) return { ok: false, error: modeError };
    const refError = paymentReferenceError(mode, reference);
    if (refError) return { ok: false, error: refError };
    const now = new Date();
    let paidAt = now.toISOString();
    if (paidOn) {
      // A date typed at the desk: payments are recorded the day they come in,
      // or later - never in the future.
      if (!/^\d{4}-\d{2}-\d{2}$/.test(paidOn) || paidOn > toInstituteDateValue(now)) {
        return { ok: false, error: "The payment date cannot be in the future" };
      }
      if (paidOn !== toInstituteDateValue(now)) paidAt = `${paidOn}T06:30:00.000Z`; // noon IST
    }
    const store = getStore();
    const invoice = await store.getInvoice(invoiceId);
    if (!invoice) return { ok: false, error: "Invoice not found" };
    if (invoice.issued_at && toInstituteDateValue(new Date(paidAt)) < toInstituteDateValue(new Date(invoice.issued_at))) {
      return { ok: false, error: "The payment date is before the invoice was issued" };
    }
    await store.markInvoicePaid(invoiceId, { mode, reference: reference?.trim() || null, paidAt, paidBy: user.id });
    await recordAudit(user, "invoice.paid", invoice.invoice_number, { mode, reference: reference?.trim() || null });
    revalidatePath("/manager");
    revalidatePath("/caretaker");
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

export async function cancelInvoiceAction(invoiceId: string, reason: string): Promise<ActionResult> {
  try {
    const user = await requireUser();
    if (!canCancelInvoices(user.role)) return { ok: false, error: "Only the Guest House Manager can cancel an invoice" };
    const why = reason?.trim() ?? "";
    if (why.length < 5) return { ok: false, error: "Say why the invoice is being cancelled" };
    const store = getStore();
    const invoice = await store.getInvoice(invoiceId);
    if (!invoice) return { ok: false, error: "Invoice not found" };
    await store.cancelInvoice(invoiceId, { reason: why.slice(0, 500), by: user.id });
    await recordAudit(user, "invoice.cancelled", invoice.invoice_number, { reason: why.slice(0, 500) });
    revalidatePath("/manager");
    revalidatePath("/caretaker");
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

// ------------------------------------------------------------------ tariffs

async function requireBillingConsole(): Promise<Profile> {
  const user = await requireUser();
  if (!canUseConsoleSection(user.role, "billing")) {
    throw new InvoiceStateError("Only the Guest House Manager or a developer can change tariffs");
  }
  if (!(await isAdminUnlocked())) {
    throw new InvoiceStateError("The console is locked - enter the console password again");
  }
  return user;
}

export async function listTariffsForConsole(): Promise<{ ok: true; tariffs: Tariff[] } | { ok: false; error: string }> {
  try {
    await requireBillingConsole();
    return { ok: true, tariffs: await getStore().listTariffs() };
  } catch (e) {
    return fail(e);
  }
}

/**
 * A new rate. Rates already in force are never edited - this is how a price
 * changes - and a new one starts **in the future** (`tariffStartError`,
 * 16 Oct 2026), so the office prices the bookings still to come and never a
 * night it has already quoted or charged for.
 */
export async function createTariffAction(input: unknown): Promise<ActionResult> {
  try {
    const user = await requireBillingConsole();
    const parsed = tariffInputSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid rate" };
    const starts = tariffStartError(parsed.data.effective_from, toInstituteDateValue(new Date()));
    if (starts) return { ok: false, error: starts };
    const store = getStore();
    if (parsed.data.guest_house_id && !(await store.getGuestHouse(parsed.data.guest_house_id))) {
      return { ok: false, error: "That guest house no longer exists" };
    }
    const row = await store.createTariff({ ...parsed.data, created_by: user.id });
    await recordAudit(user, "settings.changed", "tariffs", { added: row });
    revalidatePath("/admin/billing");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

/** Only a rate that has not come into force yet can be removed. */
export async function deleteTariffAction(id: string): Promise<ActionResult> {
  try {
    const user = await requireBillingConsole();
    const store = getStore();
    const row = (await store.listTariffs()).find((t) => t.id === id);
    if (!row) return { ok: false, error: "That rate is already gone" };
    const locked = tariffLockedError(row, toInstituteDateValue(new Date()));
    if (locked) return { ok: false, error: locked };
    await store.deleteTariff(id);
    await recordAudit(user, "settings.changed", "tariffs", { removed: row });
    revalidatePath("/admin/billing");
    return { ok: true };
  } catch (e) {
    return fail(e);
  }
}

// ------------------------------------------------------------- collections

/** The month's invoices and payments as CSV, with totals by mode and head. */
export async function exportCollectionsCsv(
  month: string
): Promise<{ ok: true; csv: string; filename: string; rows: number } | { ok: false; error: string }> {
  try {
    const user = await requireUser();
    if (!canExportCollections(user.role)) return { ok: false, error: "Only the guest house desk can export collections" };
    const bounds = monthBounds(month);
    if (!bounds) return { ok: false, error: "Choose a month" };
    const store = getStore();
    const [issued, paid] = await Promise.all([
      store.listInvoices({ issuedFrom: bounds.from, issuedTo: bounds.to }),
      store.listInvoices({ paidFrom: bounds.from, paidTo: bounds.to }),
    ]);
    const all = [...new Map([...issued, ...paid].map((i) => [i.id, i])).values()];
    await recordAudit(user, "export.collections", month, { invoices: all.length });
    return {
      ok: true,
      csv: collectionsCsv(all, month, bounds),
      filename: `collections-${month}.csv`,
      rows: all.length,
    };
  } catch (e) {
    return fail(e);
  }
}
