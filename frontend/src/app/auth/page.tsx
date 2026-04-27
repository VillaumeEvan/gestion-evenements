"use client";

import { useRouter } from "next/navigation";
import { AuthForm } from "@/components/auth-form";

export default function RegistrationPage() {
  const router = useRouter();

  return (
    <main style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <AuthForm
        initialMode="login"
        onSuccess={() => {
          router.push('/organisateur');
          router.refresh();
        }}
      />
    </main>
  );
}
