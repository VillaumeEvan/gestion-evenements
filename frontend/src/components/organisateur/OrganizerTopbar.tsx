"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Bell, Calendar, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { buildBackendUrl } from "@/lib/backend";
import {
  getRoleLabel,
  useOrganizerAuth,
} from "./auth/OrganizerAuthState";
import { useOrganizerNotifications } from "./notifications/useOrganizerNotifications";

type OrganizerTopbarProps = {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
};

export function OrganizerTopbar({
  sidebarOpen,
  onToggleSidebar,
}: Readonly<OrganizerTopbarProps>) {
  const router = useRouter();
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const eventId = searchParams.get("id");
  const {
    session: { userId, userName, role },
  } = useOrganizerAuth();
  const {
  items,
  unreadCount,
  isLoading,
  error,
  markAllAsRead,
  refresh,
} = useOrganizerNotifications(userId, eventId);

  const handleLogout = async () => {
    setLogoutError(null);

    try {
      const response = await fetch(buildBackendUrl("/api/auth/logout"), {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(
          typeof payload?.message === "string"
            ? payload.message
            : "La déconnexion a échoué."
        );
      }

      localStorage.removeItem("userEmail");
      sessionStorage.removeItem("userEmail");

      localStorage.removeItem("authToken");
      localStorage.removeItem("organizerSession");
      sessionStorage.removeItem("authToken");
      sessionStorage.removeItem("organizerSession");

      router.push("/");
      router.refresh();
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : "La déconnexion a échoué."
      );
    }
  };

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

            <Link href="/organisateur" className="flex items-center gap-3 rounded-lg px-1 py-1">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500">
                <span className="text-lg font-bold text-white"><Calendar className="h-5 w-5 text-white-600" /></span>
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">EventFlow</h1>
                <p className="text-xs text-gray-500">Organisez votre Evenement</p>
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <details
              className="relative"
              onToggle={(event) => {
                const target = event.currentTarget;
                if (target.open && unreadCount > 0) {
                  markAllAsRead();
                }
              }}
            >
              <summary
                className="group list-none rounded-lg p-2 transition-colors hover:bg-cyan-50 cursor-pointer"
                title="Notifications"
                aria-label="Notifications"
              >
                <div className="relative">
                  <Bell className="h-5 w-5 text-gray-400 group-hover:text-cyan-600" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
                      {unreadCount}
                    </span>
                  )}
                </div>
              </summary>

              <div className="absolute right-0 mt-2 w-72 rounded-xl border border-cyan-100 bg-white p-3 shadow-xl">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-sm font-semibold text-gray-900">Notifications</p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={refresh}
                      className="text-[11px] font-medium text-cyan-700 hover:underline"
                    >
                      Rafraichir
                    </button>
                  </div>
                </div>

                {isLoading && (
                  <p className="rounded-lg bg-gray-50 p-2 text-xs text-gray-600">
                    Chargement des notifications...
                  </p>
                )}

                {!isLoading && error && (
                  <p className="rounded-lg bg-rose-50 p-2 text-xs text-rose-700">
                    {error}
                  </p>
                )}

                {!isLoading && !error && items.length === 0 && (
                  <p className="rounded-lg bg-gray-50 p-2 text-xs text-gray-600">
                    Aucune notification pour cet événement.
                  </p>
                )}

                {!isLoading && !error && items.length > 0 && (
                  <div className="space-y-2">
                    {items.map((item) => {
                      const cardClasses = item.read ? "bg-gray-50" : "bg-cyan-50";
                      return (
                        <Link
                          key={item.id}
                          href={item.targetUrl ?? "/organisateur"}
                          className={`block rounded-lg p-2 transition-colors hover:bg-cyan-100 ${cardClasses}`}
                        >
                          <p className="text-xs font-semibold text-gray-800">{item.title}</p>
                          <p className="mt-0.5 text-xs text-gray-700">{item.body}</p>
                          <p className="mt-1 text-[11px] text-gray-500">
                            {new Date(item.createdAt).toLocaleString("fr-FR", {
                              hour: "2-digit",
                              minute: "2-digit",
                              day: "2-digit",
                              month: "2-digit",
                            })}
                          </p>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </details>

            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-gray-900">{userName}</p>
              <p className="text-xs text-gray-500">{getRoleLabel(role)}</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="group rounded-lg p-2 transition-colors hover:bg-red-50"
              title="Deconnexion"
              aria-label="Deconnexion"
            >
              <LogOut className="h-5 w-5 text-gray-400 group-hover:text-red-500" />
            </button>
            {logoutError && (
              <span className="ml-2 text-xs text-red-600">{logoutError}</span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
