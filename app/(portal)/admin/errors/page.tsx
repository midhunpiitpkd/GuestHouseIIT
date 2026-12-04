import { redirect } from "next/navigation";
import { ErrorLog } from "@/components/admin/error-log";
import { canUseConsoleSection } from "@/lib/access";
import { isAdminUnlocked } from "@/lib/admin-lock";
import { getCurrentUser } from "@/lib/auth";
import { SIGN_IN_PATH } from "@/lib/routes";
import { getStore } from "@/lib/store";

export default async function AdminErrorLogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; action?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect(SIGN_IN_PATH);
  if (!canUseConsoleSection(user.role, "error_log")) redirect("/admin/users");
  if (!(await isAdminUnlocked())) redirect("/admin/users");

  const { q, action } = await searchParams;
  const entries = await getStore()
    .listErrorLog({ q: q?.trim() || undefined, action: action?.trim() || undefined, limit: 300 })
    .catch(() => []);

  const actions = [...new Set(entries.map((e) => e.action))].sort();

  return <ErrorLog entries={entries} q={q ?? ""} action={action ?? ""} actions={actions} />;
}
