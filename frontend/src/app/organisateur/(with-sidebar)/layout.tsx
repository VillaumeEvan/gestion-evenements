"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useOrganizerAuth } from "@/components/organisateur/auth/OrganizerAuthState";
import { OrganizerSidebar } from "@/components/organisateur/OrganizerSidebar";
import { useOrganizerLayoutState } from "@/components/organisateur/OrganizerLayoutState";

export default function OrganisateurLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { sidebarOpen, setSidebarOpen } = useOrganizerLayoutState();
  const pathname = usePathname();
  const router = useRouter();

  const { session, isLoading } = useOrganizerAuth();

  const isEventManager = session.role === "event_manager";
  const isChecklistRoute = pathname.startsWith("/organisateur/checklist");

  const showGlobalSidebar = isEventManager;
  const compactSidebar = isChecklistRoute;

  useEffect(() => {
    if (isLoading) return;

    if (!isEventManager && !isChecklistRoute) {
      const search = window.location.search;
      router.replace(`/organisateur/checklist${search}`);
    }
  }, [isLoading, isEventManager, isChecklistRoute, router]);

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-73px)] bg-cyan-50 p-6 text-sm text-gray-600">
        Chargement de votre espace organisateur...
      </div>
    );
  }

  return (
    <>
      <div className="flex">
        {showGlobalSidebar && (
          <OrganizerSidebar
            sidebarOpen={sidebarOpen}
            onNavigateMobile={() => setSidebarOpen(false)}
            compact={compactSidebar}
          />
        )}

        <main
          className={`flex-1 ${
            isChecklistRoute ? "p-0" : "p-4 sm:p-6 lg:p-8"
          }`}
        >
          <div className={isChecklistRoute ? "" : "mx-auto max-w-7xl"}>
            {children}
          </div>
        </main>
      </div>

      {showGlobalSidebar && sidebarOpen && (
        <button
          type="button"
          aria-label="Fermer le menu"
          className="fixed inset-0 z-20 bg-black/20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </>
  );
}