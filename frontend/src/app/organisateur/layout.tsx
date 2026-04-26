"use client";

import { Suspense, useState } from "react";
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
          Chargement...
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

  return (
    <OrganizerAuthProvider>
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