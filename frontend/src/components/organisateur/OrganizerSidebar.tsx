import Link from "next/link";
import { usePathname } from "next/navigation";
import { CheckSquare, Clock, LayoutDashboard, Users } from "lucide-react";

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

export function OrganizerSidebar({
  sidebarOpen,
  onNavigateMobile,
  compact = false,
}: Readonly<OrganizerSidebarProps>) {
  const pathname = usePathname();

  return (
    <aside
      className={`fixed left-0 top-[73px] z-30 h-[calc(100vh-73px)] border-r border-cyan-100 bg-white transition-all duration-300 lg:sticky ${
        sidebarOpen
          ? compact
            ? "w-16 translate-x-0 lg:w-64"
            : "w-64 translate-x-0"
          : "hidden lg:block lg:w-16 lg:translate-x-0"
      }`}
    >
      <nav className={`space-y-1 ${compact ? "p-2 lg:p-4" : "p-4"}`}>
        {organizerModules.map((module) => {
          const isActive = pathname === module.href;
          const Icon = module.icon;

          return (
            <Link
              key={module.href}
              href={module.href}
              onClick={() => {
                if (window.innerWidth < 1024) {
                  onNavigateMobile();
                }
              }}
              className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 transition-all ${
                isActive
                  ? "bg-gradient-to-r from-cyan-50 to-blue-50 text-cyan-600 shadow-sm"
                  : "text-gray-600 hover:bg-cyan-50/50"
              } ${
                !sidebarOpen
                  ? "justify-center px-2"
                  : compact
                  ? "justify-center px-2 lg:justify-start lg:px-4"
                  : ""
              }`}
              title={module.label}
            >
              <Icon className="h-5 w-5 flex-shrink-0" />
              <span
                className={`text-sm font-medium ${
                  !sidebarOpen
                    ? "hidden"
                    : compact
                    ? "hidden lg:inline"
                    : ""
                }`}
              >
                {module.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
