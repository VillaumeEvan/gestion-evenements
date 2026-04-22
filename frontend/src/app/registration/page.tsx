import { AuthForm } from "@/components/auth-form";

export default function RegistrationPage() {
  return (
    <main style={{ padding: '4rem', maxWidth: 480, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <AuthForm initialMode="signup" />
      </div>
    </main>
  );
}
