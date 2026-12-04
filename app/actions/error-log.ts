"use server";

import { revalidateConsole } from "@/lib/revalidate";
import { requireUser } from "@/lib/auth";
import { canUseConsoleSection } from "@/lib/access";
import { isAdminUnlocked } from "@/lib/admin-lock";
import { getStore } from "@/lib/store";
import type { ErrorLogEntry, ErrorLogFilter } from "@/lib/error-log";
import type { ActionResult } from "./bookings";

async function requireErrorLogAccess() {
  const user = await requireUser();
  if (!canUseConsoleSection(user.role, "error_log")) {
    throw new Error("You do not have access to the Error Log");
  }
  if (!(await isAdminUnlocked())) {
    throw new Error("The console is locked");
  }
  return user;
}

export async function listErrorLogAction(filter: ErrorLogFilter): Promise<ErrorLogEntry[]> {
  try {
    await requireErrorLogAccess();
    return await getStore().listErrorLog(filter);
  } catch {
    return [];
  }
}

export async function clearErrorLogAction(): Promise<ActionResult> {
  try {
    await requireErrorLogAccess();
    const removed = await getStore().clearErrorLog();
    revalidateConsole();
    return { ok: true, reference: `${removed}` };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Something went wrong" };
  }
}
