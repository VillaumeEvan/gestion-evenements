"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  MOCK_ORGANIZER_SESSION,
  OrganizerAuthProvider,
} from "@/components/organisateur/auth/OrganizerAuthState";
import { OrganizerSidebar } from "@/components/organisateur/OrganizerSidebar";
import { OrganizerLayoutStateProvider } from "@/components/organisateur/OrganizerLayoutState";
import { OrganizerTopbar } from "@/components/organisateur/OrganizerTopbar";

export default function OrganisateurLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const pathname = usePathname();
  const router = useRouter();
  const session = MOCK_ORGANIZER_SESSION;
  const isEventManager = session.role === "event_manager";
  const isOrganizerHomeRoute = pathname === "/organisateur";
  const showGlobalSidebar = isEventManager && !isOrganizerHomeRoute;
  const isChecklistRoute = pathname.startsWith("/organisateur/checklist");
  const compactSidebar = isChecklistRoute;

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");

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

  useEffect(() => {
    if (!isEventManager && !isChecklistRoute) {
      router.replace("/organisateur/checklist");
    }
  }, [isChecklistRoute, isEventManager, router]);

  return (
    <OrganizerAuthProvider value={{ session }}>
      <div className="min-h-screen bg-gradient-to-br from-cyan-50 via-sky-50 to-blue-50">
        <OrganizerTopbar
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
        />

        <div className="flex">
          {showGlobalSidebar && (
            <OrganizerSidebar
              sidebarOpen={sidebarOpen}
              onNavigateMobile={() => setSidebarOpen(false)}
              compact={compactSidebar}
            />
          )}

          <main className={`flex-1 ${isChecklistRoute ? "p-0" : "p-4 sm:p-6 lg:p-8"}`}>
            <OrganizerLayoutStateProvider
              value={{
                sidebarOpen,
                setSidebarOpen: (value) => setSidebarOpen(value),
              }}
            >
              <div className={isChecklistRoute ? "" : "mx-auto max-w-7xl"}>{children}</div>
            </OrganizerLayoutStateProvider>
          </main>
        </div>

        {showGlobalSidebar && sidebarOpen && (
          <div
            className="fixed inset-0 z-20 bg-black/20 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </div>
    </OrganizerAuthProvider>
  );
}
