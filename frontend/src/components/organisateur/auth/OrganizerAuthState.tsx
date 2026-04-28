"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type OrganizerRole = "event_manager" | "channel_chief" | "staff";

export type OrganizerAuthSession = {
  userId: string;
  userName: string;
  role: OrganizerRole;
  accessibleChannelIds: number[];
};

type OrganizerAuthState = {
  session: OrganizerAuthSession;
  isLoading: boolean;
  refreshSession: () => Promise<void>;
};

const FALLBACK_SESSION: OrganizerAuthSession = {
  userId: "",
  userName: "Utilisateur",
  role: "staff",
  accessibleChannelIds: [],
};

const OrganizerAuthContext = createContext<OrganizerAuthState | null>(null);

function getCurrentEventId() {
  if (typeof window === "undefined") return null;

  const params = new URLSearchParams(window.location.search);
  return params.get("id");
}

async function getAuthenticatedEmail(): Promise<string | null> {
  const res = await fetch("/api/auth/me");
  if (!res.ok) return null;
  const data = await res.json();
  return typeof data.email === "string" ? data.email : null;
}

async function fetchOrganizerSession(
  providedEventId?: string | null
): Promise<OrganizerAuthSession> {
  const eventId = providedEventId ?? getCurrentEventId();
  const userEmail = await getAuthenticatedEmail();

  if (!userEmail) {
    return FALLBACK_SESSION;
  }

  const url = eventId
    ? `/api/organizer/session?eventId=${eventId}&email=${encodeURIComponent(userEmail)}`
    : `/api/organizer/session?email=${encodeURIComponent(userEmail)}`;

  const response = await fetch(url);

  if (!response.ok) {
    return FALLBACK_SESSION;
  }

  const result = await response.json();

  const apiRole = result.data?.role;

const safeRole: OrganizerRole =
  apiRole === "event_manager" ||
  apiRole === "channel_chief" ||
  apiRole === "staff"
    ? apiRole
    : "staff";

return {
  userId: result.data?.userId ?? "",
  userName: result.data?.userName ?? "Utilisateur",
  role: safeRole,
  accessibleChannelIds: Array.isArray(result.data?.accessibleChannelIds)
    ? result.data.accessibleChannelIds.map(Number)
    : [],
};
}

export function OrganizerAuthProvider({
  eventId = null,
  children,
}: Readonly<{
  eventId?: string | null;
  children: React.ReactNode;
}>) {
  const [session, setSession] = useState<OrganizerAuthSession>(FALLBACK_SESSION);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSession = useCallback(async () => {
    try {
      setIsLoading(true);
      const nextSession = await fetchOrganizerSession(eventId);
      setSession(nextSession);
    } catch (error) {
      console.error("Erreur session organisateur:", error);
      setSession(FALLBACK_SESSION);
    } finally {
      setIsLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  return (
    <OrganizerAuthContext.Provider
      value={{
        session,
        isLoading,
        refreshSession,
      }}
    >
      {children}
    </OrganizerAuthContext.Provider>
  );
}

export function useOrganizerAuth(): OrganizerAuthState {
  const context = useContext(OrganizerAuthContext);

  if (!context) {
    return {
      session: FALLBACK_SESSION,
      isLoading: false,
      refreshSession: async () => {},
    };
  }

  return context;
}

export function getRoleLabel(role: OrganizerRole): string {
  if (role === "event_manager") {
    return "Responsable d'événement";
  }

  if (role === "channel_chief") {
    return "Chef de channel";
  }

  return "Staff";
}