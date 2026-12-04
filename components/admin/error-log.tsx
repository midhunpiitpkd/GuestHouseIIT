"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { formatDateTime } from "@/lib/format";
import { EmptyState } from "@/components/section-heading";
import { clearErrorLogAction } from "@/app/actions/error-log";
import type { ErrorLogEntry } from "@/lib/error-log";
import { toast } from "sonner";

export function ErrorLog({
  entries,
  q,
  action,
  actions,
}: {
  entries: ErrorLogEntry[];
  q: string;
  action: string;
  actions: string[];
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearing, startClear] = useTransition();

  const apply = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    router.push(`/admin/errors?${next.toString()}`);
  };

  const handleClear = () => {
    startClear(async () => {
      const res = await clearErrorLogAction();
      if (res.ok) {
        toast.success(`Cleared ${res.reference ?? 0} entries`);
        router.refresh();
      } else {
        toast.error(res.error);
      }
    });
  };

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Error log</h2>
        <p className="text-sm text-muted-foreground">
          Failed server actions: the error each user saw as &ldquo;Something went wrong&rdquo;, with
          the full stack trace.
        </p>
      </div>

      <form
        className="flex flex-wrap items-end gap-3 rounded-lg border p-3"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          apply({
            q: String(form.get("q") ?? ""),
            action: String(form.get("action") ?? ""),
          });
        }}
      >
        <div className="space-y-1">
          <Label htmlFor="error-action">Action</Label>
          <NativeSelect id="error-action" name="action" defaultValue={action} className="w-64">
            <option value="">All actions</option>
            {actions.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </NativeSelect>
        </div>
        <div className="space-y-1">
          <Label htmlFor="error-q">Search</Label>
          <Input
            id="error-q"
            name="q"
            defaultValue={q}
            placeholder="Email, error message or stack"
            className="w-64"
          />
        </div>
        <Button type="submit">Show</Button>
        {(action || q) && (
          <Button type="button" variant="outline" onClick={() => router.push("/admin/errors")}>
            Clear filter
          </Button>
        )}
        {entries.length > 0 && (
          <Button
            type="button"
            variant="destructive"
            disabled={clearing}
            onClick={() => setConfirmClear(true)}
          >
            Clear all
          </Button>
        )}
      </form>

      {entries.length === 0 ? (
        <EmptyState>No errors recorded.</EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[48rem] text-sm">
            <thead className="bg-muted/40 text-left">
              <tr>
                <th className="p-2 font-medium">When</th>
                <th className="p-2 font-medium">User</th>
                <th className="p-2 font-medium">Action</th>
                <th className="p-2 font-medium">Error</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e) => (
                <tr
                  key={e.id}
                  className="border-t align-top cursor-pointer hover:bg-muted/30"
                  onClick={() => setExpanded(expanded === e.id ? null : e.id)}
                >
                  <td className="p-2 whitespace-nowrap">{formatDateTime(e.timestamp)}</td>
                  <td className="p-2">{e.user_email ?? "-"}</td>
                  <td className="p-2 font-mono text-xs">{e.action}</td>
                  <td className="p-2">
                    <span className="block">{e.error_message}</span>
                    {expanded === e.id && e.error_stack && (
                      <pre className="mt-2 max-h-64 overflow-auto rounded bg-muted p-2 text-xs whitespace-pre-wrap">
                        {e.error_stack}
                      </pre>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmDialog
        open={confirmClear}
        onOpenChange={setConfirmClear}
        title="Clear the entire error log?"
        description={`This removes all ${entries.length} entries. It cannot be undone.`}
        confirmLabel="Clear all"
        pending={clearing}
        onConfirm={handleClear}
      />
    </section>
  );
}
