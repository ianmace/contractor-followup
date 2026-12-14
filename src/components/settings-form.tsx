"use client";

import { useActionState } from "react";
import type { SettingsFormState } from "@/app/(app)/settings/actions";
import { PLACEHOLDERS } from "@/lib/follow-up-template";
import { Alert, buttonClass } from "@/components/ui";

const inputClass =
  "mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-900 shadow-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200";

export type Settings = {
  business_name: string;
  phone: string;
  reply_to_email: string;
  email_subject: string;
  email_body: string;
};

export function SettingsForm({
  action,
  settings,
}: {
  action: (prev: SettingsFormState, formData: FormData) => Promise<SettingsFormState>;
  settings: Settings;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="space-y-6">
      {state.error && <Alert kind="error">{state.error}</Alert>}

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Your business</h2>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Business name</span>
          <input name="business_name" required defaultValue={settings.business_name} className={inputClass} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Phone</span>
            <input name="phone" type="tel" defaultValue={settings.phone} className={inputClass} />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Customer replies go to</span>
            <input name="reply_to_email" type="email" defaultValue={settings.reply_to_email} className={inputClass} />
          </label>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Follow-up email</h2>
          <p className="mt-1 text-sm text-slate-600">
            Sent 3 and 7 days after an estimate, until you mark it Won or Lost.
            These words get filled in automatically:
          </p>
          <ul className="mt-2 grid gap-1 text-sm text-slate-600 sm:grid-cols-2">
            {PLACEHOLDERS.map((p) => (
              <li key={p.key}>
                <code className="rounded bg-slate-100 px-1 font-semibold text-slate-800">{p.key}</code>{" "}
                {p.help}
              </li>
            ))}
          </ul>
        </div>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Subject</span>
          <input name="email_subject" required defaultValue={settings.email_subject} className={inputClass} />
        </label>
        <label className="block">
          <span className="text-sm font-medium text-slate-700">Message</span>
          <textarea name="email_body" required rows={10} defaultValue={settings.email_body} className={inputClass} />
        </label>
      </section>

      <button className={`${buttonClass} sm:w-auto`} disabled={pending}>
        {pending ? "Saving…" : "Save settings"}
      </button>
    </form>
  );
}
