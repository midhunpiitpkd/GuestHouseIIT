import "server-only";
import type { Profile } from "./types";
import { getStore } from "./store";

/**
 * Record a failed server action so the developer can see it from the console.
 *
 * **Never throws.** A logging failure must not mask the original error — the
 * user already sees the generic message, and a second throw here would replace
 * it with a 500.
 */
export async function logActionError(
  user: Pick<Profile, "id" | "email"> | null,
  action: string,
  error: unknown
): Promise<void> {
  try {
    const message =
      error instanceof Error ? error.message : String(error);
    const stack =
      error instanceof Error ? (error.stack ?? null) : null;
    await getStore().appendErrorLog({
      user_id: user?.id ?? null,
      user_email: user?.email ?? null,
      action,
      error_message: message,
      error_stack: stack,
    });
  } catch {
    // Swallow — logging must never throw.
  }
}
