"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isStatus, type EstimateStatus } from "@/lib/estimates";

export type EstimateFormState = { error?: string };

function readEstimate(formData: FormData) {
  const text = (name: string) => String(formData.get(name) ?? "").trim();
  const amountText = text("amount").replace(/[$,\s]/g, "");
  const amount = amountText === "" ? NaN : Number(amountText);
  return {
    customer_id: text("customer_id"),
    description: text("description"),
    amount,
    sent_on: text("sent_on"),
    follow_ups_enabled: formData.get("follow_ups_enabled") === "on",
  };
}

function validate(e: ReturnType<typeof readEstimate>) {
  if (!e.customer_id) return "Please choose a customer.";
  if (!e.description) return "Please describe the job.";
  if (!Number.isFinite(e.amount) || e.amount < 0) {
    return "Please enter the estimate amount as a number, like 2500 or 2,500.00.";
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(e.sent_on)) return "Please choose the date you sent it.";
  return null;
}

export async function createEstimate(
  _prev: EstimateFormState,
  formData: FormData,
): Promise<EstimateFormState> {
  const estimate = readEstimate(formData);
  const problem = validate(estimate);
  if (problem) return { error: problem };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("estimates")
    .insert(estimate)
    .select("id")
    .single();
  if (error) {
    console.error("createEstimate failed", error);
    return { error: `We couldn't save this estimate. (${error.code}: ${error.message})` };
  }
  redirect(`/estimates/${data.id}?saved=1`);
}

export async function updateEstimate(
  id: string,
  _prev: EstimateFormState,
  formData: FormData,
): Promise<EstimateFormState> {
  const estimate = readEstimate(formData);
  const problem = validate(estimate);
  if (problem) return { error: problem };
  const status = formData.get("status");

  const supabase = await createClient();
  const { error } = await supabase
    .from("estimates")
    .update({ ...estimate, ...(isStatus(status) ? { status } : {}) })
    .eq("id", id);
  if (error) {
    console.error("updateEstimate failed", error);
    return { error: `We couldn't save your changes. (${error.code}: ${error.message})` };
  }
  redirect(`/estimates/${id}?saved=1`);
}

export async function setEstimateStatus(id: string, status: EstimateStatus) {
  const supabase = await createClient();
  const { error } = await supabase.from("estimates").update({ status }).eq("id", id);
  if (error) console.error("setEstimateStatus failed", error);
  redirect(`/estimates/${id}?saved=1`);
}

export async function deleteEstimate(id: string) {
  const supabase = await createClient();
  await supabase.from("estimates").delete().eq("id", id);
  redirect("/estimates");
}
