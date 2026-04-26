"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { OrganizerAuthProvider } from "@/components/organisateur/auth/OrganizerAuthState";
import { OrganizerLayoutStateProvider } from "@/components/organisateur/OrganizerLayoutState";
import { OrganizerTopbar } from "@/components/organisateur/OrganizerTopbar";

export default function OrganisateurRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-cyan-50 p-6 text-sm text-gray-600">
          Chargement de votre espace organisateur...
        </div>
      }
    >
      <OrganisateurRootLayoutContent>{children}</OrganisateurRootLayoutContent>
    </Suspense>
  );
}

function OrganisateurRootLayoutContent({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const searchParams = useSearchParams();
  const eventId = searchParams.get("id");

  return (
    <OrganizerAuthProvider eventId={eventId}>
      <OrganizerLayoutStateProvider
        value={{
          sidebarOpen,
          setSidebarOpen,
        }}
      >
        <div className="min-h-screen bg-cyan-50">
          <OrganizerTopbar
            sidebarOpen={sidebarOpen}
            onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          />

          {children}
        </div>
      </OrganizerLayoutStateProvider>
    </OrganizerAuthProvider>
  );
}