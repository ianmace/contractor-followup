"use client";

import Link from "next/link";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import {
  signIn,
  signUp,
  sendPasswordReset,
  updatePassword,
  type FormState,
} from "@/app/auth/actions";
import { Alert, Field, buttonClass } from "@/components/ui";

const initial: FormState = {};

function Messages({ state }: { state: FormState }) {
  if (state.error) return <Alert kind="error">{state.error}</Alert>;
  if (state.message) return <Alert kind="success">{state.message}</Alert>;
  return null;
}

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, initial);
  const linkError = useSearchParams().get("error") === "link";
  return (
    <form action={action} className="space-y-4">
      {linkError && !state.error && (
        <Alert kind="error">
          That link has expired or was already used. Please try again.
        </Alert>
      )}
      <Messages state={state} />
      <Field label="Email" name="email" type="email" autoComplete="email" />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
      />
      <div className="text-right text-sm">
        <Link href="/forgot-password" className="font-medium text-amber-700 hover:underline">
          Forgot password?
        </Link>
      </div>
      <button className={buttonClass} disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUp, initial);
  if (state.message) return <Alert kind="success">{state.message}</Alert>;
  return (
    <form action={action} className="space-y-4">
      <Messages state={state} />
      <Field
        label="Business name"
        name="businessName"
        autoComplete="organization"
      />
      <Field label="Email" name="email" type="email" autoComplete="email" />
      <Field
        label="Password (at least 8 characters)"
        name="password"
        type="password"
        autoComplete="new-password"
      />
      <button className={buttonClass} disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(sendPasswordReset, initial);
  if (state.message) return <Alert kind="success">{state.message}</Alert>;
  return (
    <form action={action} className="space-y-4">
      <Messages state={state} />
      <Field label="Email" name="email" type="email" autoComplete="email" />
      <button className={buttonClass} disabled={pending}>
        {pending ? "Sending…" : "Send reset link"}
      </button>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, initial);
  return (
    <form action={action} className="space-y-4">
      <Messages state={state} />
      <Field
        label="New password (at least 8 characters)"
        name="password"
        type="password"
        autoComplete="new-password"
      />
      <Field
        label="Type it again"
        name="confirm"
        type="password"
        autoComplete="new-password"
      />
      <button className={buttonClass} disabled={pending}>
        {pending ? "Saving…" : "Save new password"}
      </button>
    </form>
  );
}
