"use client";

import { useEffect, useState } from "react";
import {
  MOCK_ORGANIZER_SESSION,
  OrganizerAuthProvider,
} from "@/components/organisateur/auth/OrganizerAuthState";
import { OrganizerLayoutStateProvider } from "@/components/organisateur/OrganizerLayoutState";
import { OrganizerTopbar } from "@/components/organisateur/OrganizerTopbar";

export default function OrganisateurLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const session = MOCK_ORGANIZER_SESSION;

  useEffect(() => {
    const mediaQuery = globalThis.matchMedia("(min-width: 1024px)");

    const syncSidebarForDesktop = (event: MediaQueryListEvent | MediaQueryList) => {
      if (event.matches) {
        setSidebarOpen(true);
      }
    };

    syncSidebarForDesktop(mediaQuery);

    const listener = (event: MediaQueryListEvent) => syncSidebarForDesktop(event);
    mediaQuery.addEventListener("change", listener);

    return () => {
      mediaQuery.removeEventListener("change", listener);
    };
  }, []);

  return (
    <OrganizerAuthProvider value={{ session }}>
      <OrganizerLayoutStateProvider
        value={{
          sidebarOpen,
          setSidebarOpen: (value) => setSidebarOpen(value),
        }}
      >
        <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-sky-50 to-blue-50">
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
