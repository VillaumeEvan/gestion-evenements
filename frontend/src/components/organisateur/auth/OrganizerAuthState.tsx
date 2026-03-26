"use client";

import { createContext, useContext } from "react";

export type OrganizerRole = "event_manager" | "channel_chief" | "staff";

export type OrganizerAuthSession = {
  userId: string;
  userName: string;
  role: OrganizerRole;
  accessibleChannelIds: number[];
};

type OrganizerAuthState = {
  session: OrganizerAuthSession;
};

// Mocked session used until backend auth/roles endpoints are ready.
// Change role and accessibleChannelIds to simulate each profile.
export const MOCK_ORGANIZER_SESSION: OrganizerAuthSession = {
  userId: "u-2",
  userName: "Utilisateur 2",
  role: "event_manager",
  accessibleChannelIds: [1, 2],
};

const OrganizerAuthContext = createContext<OrganizerAuthState | null>(null);

export function OrganizerAuthProvider({
  value,
  children,
}: Readonly<{
  value: OrganizerAuthState;
  children: React.ReactNode;
}>) {
  return (
    <OrganizerAuthContext.Provider value={value}>
      {children}
    </OrganizerAuthContext.Provider>
  );
}

export function useOrganizerAuth(): OrganizerAuthState {
  const context = useContext(OrganizerAuthContext);

  if (!context) {
    return {
      session: MOCK_ORGANIZER_SESSION,
    };
  }

  return context;
}

export function getRoleLabel(role: OrganizerRole): string {
  if (role === "event_manager") {
    return "Responsable d'evenement";
  }

  if (role === "channel_chief") {
    return "Chef de channel";
  }

  return "Staff";
}
