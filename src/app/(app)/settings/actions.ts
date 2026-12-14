"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type SettingsFormState = { error?: string };

export async function saveSettings(
  _prev: SettingsFormState,
  formData: FormData,
): Promise<SettingsFormState> {
  const value = (name: string) => {
    const v = String(formData.get(name) ?? "").trim();
    return v === "" ? null : v;
  };
  const settings = {
    business_name: value("business_name"),
    phone: value("phone"),
    reply_to_email: value("reply_to_email"),
    email_subject: value("email_subject"),
    email_body: value("email_body"),
  };
  if (!settings.business_name) return { error: "Please enter your business name." };

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");

  const { error } = await supabase
    .from("contractor_settings")
    .upsert({ user_id: userId, ...settings });
  if (error) {
    console.error("saveSettings failed", error);
    return { error: `We couldn't save your settings. (${error.code}: ${error.message})` };
  }
  redirect("/settings?saved=1");
}
