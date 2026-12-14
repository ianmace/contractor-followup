"use client";

import { useState } from "react";

// A delete button that asks "are you sure?" before doing anything.
export function DeleteButton({
  label,
  question,
  action,
}: {
  label: string;
  question: string;
  action: () => Promise<void>;
}) {
  const [confirming, setConfirming] = useState(false);
  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="rounded-lg px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
      >
        {label}
      </button>
    );
  }
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-slate-700">{question}</span>
      <button className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700">
        Yes, delete
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
      >
        Cancel
      </button>
    </form>
  );
}
