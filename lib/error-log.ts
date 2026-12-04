/**
 * The developer's error log: every failed server action, with the user who
 * hit it, the action name, and the full error.
 *
 * Distinct from the security audit log (`security_audit`), which records
 * deliberate acts (sign-ins, role changes, exports). This records the
 * *accidents*: an unhandled throw in a catch block that the user sees as
 * "Something went wrong".
 */

export interface ErrorLogEntry {
  id: string;
  timestamp: string;
  user_id: string | null;
  user_email: string | null;
  action: string;
  error_message: string;
  error_stack: string | null;
}

export type NewErrorLogEntry = Omit<ErrorLogEntry, "id" | "timestamp">;

export interface ErrorLogFilter {
  q?: string;
  action?: string;
  limit?: number;
}

export function errorLogMatches(entry: ErrorLogEntry, filter: ErrorLogFilter): boolean {
  if (filter.action && entry.action !== filter.action) return false;
  if (filter.q) {
    const needle = filter.q.toLowerCase();
    const haystack = [
      entry.user_email ?? "",
      entry.action,
      entry.error_message,
      entry.error_stack ?? "",
    ]
      .join(" ")
      .toLowerCase();
    if (!haystack.includes(needle)) return false;
  }
  return true;
}
