import { Bell, Calendar, LogOut, Menu, X } from "lucide-react";

type OrganizerTopbarProps = {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
};

export function OrganizerTopbar({
  sidebarOpen,
  onToggleSidebar,
}: Readonly<OrganizerTopbarProps>) {
  return (
    <header className="sticky top-0 z-40 border-b border-cyan-100 bg-white">
      <div className="px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onToggleSidebar}
              className="rounded-lg p-2 transition-colors hover:bg-cyan-50 lg:hidden"
              aria-label="Ouvrir ou fermer le menu"
            >
              {sidebarOpen ? (
                <X className="h-5 w-5 text-cyan-600" />
              ) : (
                <Menu className="h-5 w-5 text-cyan-600" />
              )}
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500">
                <span className="text-lg font-bold text-white"><Calendar className="h-5 w-5 text-white-600" /></span>
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">EventFlow</h1>
                <p className="text-xs text-gray-500">Organisez votre Evenement</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <details className="relative">
              <summary
                className="group list-none rounded-lg p-2 transition-colors hover:bg-cyan-50 cursor-pointer"
                title="Notifications"
                aria-label="Notifications"
              >
                <div className="relative">
                  <Bell className="h-5 w-5 text-gray-400 group-hover:text-cyan-600" />
                  <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
                    3
                  </span>
                </div>
              </summary>

              <div className="absolute right-0 mt-2 w-72 rounded-xl border border-cyan-100 bg-white p-3 shadow-xl">
                <p className="mb-2 text-sm font-semibold text-gray-900">Notifications</p>
                <div className="space-y-2">
                  <div className="rounded-lg bg-cyan-50 p-2">
                    <p className="text-xs font-medium text-gray-800">3 invites en attente</p>
                    <p className="text-[11px] text-gray-500">Il y a 20 min</p>
                  </div>
                  <div className="rounded-lg bg-gray-50 p-2">
                    <p className="text-xs font-medium text-gray-800">Checklist: 2 taches en retard</p>
                    <p className="text-[11px] text-gray-500">Il y a 1 h</p>
                  </div>
                  <div className="rounded-lg bg-gray-50 p-2">
                    <p className="text-xs font-medium text-gray-800">Rappel programme a 18:00</p>
                    <p className="text-[11px] text-gray-500">Aujourd'hui</p>
                  </div>
                </div>
              </div>
            </details>

            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-gray-900">Nom Utilisateur</p>
              <p className="text-xs text-gray-500">Organisateur</p>
            </div>
            <button
              className="group rounded-lg p-2 transition-colors hover:bg-red-50"
              title="Deconnexion"
              aria-label="Deconnexion"
            >
              <LogOut className="h-5 w-5 text-gray-400 group-hover:text-red-500" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
