import Link from "next/link";
import { AuthCard } from "@/components/ui";
import { ForgotPasswordForm } from "@/components/auth-forms";

export const metadata = { title: "Reset password · ContractorFollowUp" };

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you a link to choose a new one."
      footer={
        <Link href="/login" className="font-medium text-amber-700 hover:underline">
          Back to sign in
        </Link>
      }
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
