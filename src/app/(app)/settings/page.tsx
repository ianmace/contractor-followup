import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { saveSettings } from "./actions";
import { SettingsForm } from "@/components/settings-form";
import { Alert } from "@/components/ui";
import { DEFAULT_BODY, DEFAULT_SUBJECT } from "@/lib/follow-up-template";

export const metadata = { title: "Settings · ContractorFollowUp" };

async function SettingsContent({ searchParams }: PageProps<"/settings">) {
  const { saved } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims) redirect("/login");

  const { data: settings } = await supabase
    .from("contractor_settings")
    .select("business_name, phone, reply_to_email, email_subject, email_body")
    .eq("user_id", claims.sub)
    .maybeSingle();

  return (
    <>
      {saved && (
        <div className="mb-4">
          <Alert kind="success">Settings saved.</Alert>
        </div>
      )}
      <SettingsForm
        key={JSON.stringify(settings)}
        action={saveSettings}
        settings={{
          business_name:
            settings?.business_name ?? (claims.user_metadata?.business_name as string) ?? "",
          phone: settings?.phone ?? "",
          reply_to_email: settings?.reply_to_email ?? claims.email ?? "",
          email_subject: settings?.email_subject ?? DEFAULT_SUBJECT,
          email_body: settings?.email_body ?? DEFAULT_BODY,
        }}
      />
    </>
  );
}

export default function SettingsPage(props: PageProps<"/settings">) {
  return (
    <div className="max-w-2xl">
      <h1 className="mb-4 text-2xl font-bold text-slate-900">Settings</h1>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-slate-200" />}>
        <SettingsContent {...props} />
      </Suspense>
    </div>
  );
}
