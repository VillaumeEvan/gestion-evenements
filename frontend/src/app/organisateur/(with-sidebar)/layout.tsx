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
  const isProgrammeRoute = pathname.startsWith("/organisateur/programme");

  const compactSidebar = isChecklistRoute;

  // Auto-open sidebar on non-checklist routes, auto-close on checklist route
  useEffect(() => {
    if (isChecklistRoute) {
      setSidebarOpen(false);
    } else {
      setSidebarOpen(true);
    }
  }, [isChecklistRoute, setSidebarOpen]);

  useEffect(() => {
    if (isLoading) return;

    const search = globalThis.location.search;

    if (!isEventManager && !isChecklistRoute && !isProgrammeRoute) {
      router.replace(`/organisateur/checklist${search}`);
    }
  }, [isLoading, isChecklistRoute, isProgrammeRoute, isEventManager, router]);

  if (isLoading) {
    return (
      <div className="p-6 text-sm text-gray-600">
        Chargement de votre espace organisateur...
      </div>
    );
  }

  return (
    <>
      <div className="flex">
        <OrganizerSidebar
          sidebarOpen={sidebarOpen}
          onNavigateMobile={() => setSidebarOpen(false)}
          compact={compactSidebar}
        />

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

      {sidebarOpen && (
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