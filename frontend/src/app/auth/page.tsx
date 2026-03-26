import { AuthForm } from "@/components/auth-form";

export default function RegistrationPage() {
  return (
    <main style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <AuthForm initialMode="login" />
    </main>
  );
}
