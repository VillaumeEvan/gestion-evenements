"use client";

import { createContext, useContext } from "react";

type OrganizerLayoutState = {
  sidebarOpen: boolean;
  setSidebarOpen: (value: boolean) => void;
};

const OrganizerLayoutStateContext = createContext<OrganizerLayoutState | null>(null);

export function OrganizerLayoutStateProvider({
  value,
  children,
}: Readonly<{
  value: OrganizerLayoutState;
  children: React.ReactNode;
}>) {
  return (
    <OrganizerLayoutStateContext.Provider value={value}>
      {children}
    </OrganizerLayoutStateContext.Provider>
  );
}

export function useOrganizerLayoutState(): OrganizerLayoutState {
  const context = useContext(OrganizerLayoutStateContext);

  if (!context) {
    return {
      sidebarOpen: true,
      setSidebarOpen: () => {
        // no-op fallback when used outside organizer layout
      },
    };
  }

  return context;
}
