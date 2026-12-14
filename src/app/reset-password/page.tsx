import { AuthCard } from "@/components/ui";
import { ResetPasswordForm } from "@/components/auth-forms";

export const metadata = { title: "Choose a new password · ContractorFollowUp" };

export default function ResetPasswordPage() {
  return (
    <AuthCard title="Choose a new password">
      <ResetPasswordForm />
    </AuthCard>
  );
}
