"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { CheckSquare, Clock, LayoutDashboard, Users } from "lucide-react";
import { useOrganizerAuth } from "@/components/organisateur/auth/OrganizerAuthState";

type OrganizerSidebarProps = {
  sidebarOpen: boolean;
  onNavigateMobile: () => void;
  compact?: boolean;
};

type OrganizerModule = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
};

const organizerModules: OrganizerModule[] = [
  {
    href: "/organisateur/dashboard",
    label: "Tableau de bord",
    icon: LayoutDashboard,
  },
  {
    href: "/organisateur/checklist",
    label: "Checklist",
    icon: CheckSquare,
  },
  {
    href: "/organisateur/gestion-invites",
    label: "Invites",
    icon: Users,
  },
  {
    href: "/organisateur/programme",
    label: "Programme",
    icon: Clock,
  },
];

function OrganizerSidebarContent({
  sidebarOpen,
  onNavigateMobile,
  compact = false,
}: Readonly<OrganizerSidebarProps>) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const eventId = searchParams.get("id");
  const sidebarClosed = !sidebarOpen;

  const {
    session: { role },
  } = useOrganizerAuth();

  const visibleModules =
    role === "event_manager"
      ? organizerModules
      : organizerModules.filter((module) =>
          ["/organisateur/checklist", "/organisateur/programme"].includes(
            module.href
          )
        );

  let asideStateClasses = "hidden lg:block lg:w-16 lg:translate-x-0";

  if (sidebarOpen) {
    asideStateClasses = compact
      ? "w-16 translate-x-0 lg:w-64"
      : "w-64 translate-x-0";
  }

  return (
    <aside
      className={`fixed left-0 top-[73px] z-30 h-[calc(100vh-73px)] border-r border-cyan-100 bg-white transition-all duration-300 lg:sticky ${asideStateClasses}`}
    >
      <nav className={`space-y-1 ${compact ? "p-2 lg:p-4" : "p-4"}`}>
        {visibleModules.map((module) => {
          const isActive = pathname === module.href;
          const Icon = module.icon;
          const moduleHref = eventId
            ? `${module.href}?id=${eventId}`
            : module.href;

          let itemLayoutClasses = "";

          if (sidebarClosed) {
            itemLayoutClasses = "justify-center px-2";
          } else if (compact) {
            itemLayoutClasses = "justify-center px-2 lg:justify-start lg:px-4";
          }

          let itemLabelClasses = "";

          if (sidebarClosed) {
            itemLabelClasses = "hidden";
          } else if (compact) {
            itemLabelClasses = "hidden lg:inline";
          }

          return (
            <Link
              key={module.href}
              href={moduleHref}
              onClick={() => {
                if (window.innerWidth < 1024) {
                  onNavigateMobile();
                }
              }}
              className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 transition-all ${
                isActive
                  ? "bg-gradient-to-r from-cyan-50 to-blue-50 text-cyan-600 shadow-sm"
                  : "text-gray-600 hover:bg-cyan-50/50"
              } ${itemLayoutClasses}`}
              title={module.label}
            >
              <Icon className="h-5 w-5 flex-shrink-0" />

              <span className={`text-sm font-medium ${itemLabelClasses}`}>
                {module.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

export function OrganizerSidebar(props: Readonly<OrganizerSidebarProps>) {
  return (
    <Suspense fallback={null}>
      <OrganizerSidebarContent {...props} />
    </Suspense>
  );
}