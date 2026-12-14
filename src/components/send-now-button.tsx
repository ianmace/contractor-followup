"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import type { RunState } from "@/app/(app)/dashboard/actions";
import { Alert } from "@/components/ui";

export function SendNowButton({ action }: { action: () => Promise<RunState> }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(async () => {
    const result = await action();
    router.refresh();
    return result;
  }, {} as RunState);
  return (
    <form action={formAction} className="space-y-2">
      <button
        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100 disabled:opacity-60"
        disabled={pending}
      >
        {pending ? "Checking…" : "Send due follow-ups now"}
      </button>
      {state.message && <Alert kind="success">{state.message}</Alert>}
      {state.error && <Alert kind="error">{state.error}</Alert>}
    </form>
  );
}
