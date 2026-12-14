// The wording of follow-up emails, and how placeholders get filled in.

export const DEFAULT_SUBJECT = "Following up on your estimate from {business_name}";

export const DEFAULT_BODY = `Hi {customer_name},

I wanted to follow up on the estimate I sent for {job} ({amount}). Do you have any questions, or would you like to get it on the schedule?

Just reply to this email or give me a call at {phone}.

Thanks,
{business_name}`;

export const PLACEHOLDERS = [
  { key: "{customer_name}", help: "the customer's name" },
  { key: "{job}", help: "the job description" },
  { key: "{amount}", help: "the estimate amount" },
  { key: "{business_name}", help: "your business name" },
  { key: "{phone}", help: "your phone number" },
];

export function fillTemplate(template: string, values: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? values[key] : match,
  );
}
