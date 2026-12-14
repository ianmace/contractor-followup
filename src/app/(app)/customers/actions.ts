"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type CustomerFormState = { error?: string };

function readCustomer(formData: FormData) {
  const value = (name: string) => {
    const v = String(formData.get(name) ?? "").trim();
    return v === "" ? null : v;
  };
  return {
    name: value("name"),
    phone: value("phone"),
    email: value("email"),
    address: value("address"),
    notes: value("notes"),
  };
}

export async function createCustomer(
  _prev: CustomerFormState,
  formData: FormData,
): Promise<CustomerFormState> {
  const customer = readCustomer(formData);
  if (!customer.name) return { error: "Please enter the customer's name." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("customers")
    .insert(customer)
    .select("id")
    .single();
  if (error) {
    console.error("createCustomer failed", error);
    return { error: `We couldn't save this customer. (${error.code}: ${error.message})` };
  }
  redirect(`/customers/${data.id}?saved=1`);
}

export async function updateCustomer(
  id: string,
  _prev: CustomerFormState,
  formData: FormData,
): Promise<CustomerFormState> {
  const customer = readCustomer(formData);
  if (!customer.name) return { error: "Please enter the customer's name." };

  const supabase = await createClient();
  const { error } = await supabase.from("customers").update(customer).eq("id", id);
  if (error) {
    console.error("updateCustomer failed", error);
    return { error: `We couldn't save your changes. (${error.code}: ${error.message})` };
  }
  redirect(`/customers/${id}?saved=1`);
}

export async function deleteCustomer(id: string) {
  const supabase = await createClient();
  await supabase.from("customers").delete().eq("id", id);
  redirect("/customers");
}
