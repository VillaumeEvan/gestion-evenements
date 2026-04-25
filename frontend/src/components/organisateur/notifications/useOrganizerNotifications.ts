"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchOrganizerNotifications } from "./mockNotifications";
import { type OrganizerNotification } from "./types";

function getCurrentEventId() {
  if (typeof window === "undefined") return null;

  const params = new URLSearchParams(window.location.search);
  return params.get("id");
}

export function useOrganizerNotifications(userId: string) {
  const [items, setItems] = useState<OrganizerNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const eventId = getCurrentEventId();
      const nextItems = await fetchOrganizerNotifications(userId, eventId);
      setItems(nextItems);
    } catch {
      setError("Impossible de charger les notifications.");
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void load();
  }, [load]);

  const unreadCount = useMemo(
    () => items.filter((item) => !item.read).length,
    [items]
  );

  const markAsRead = useCallback((notificationId: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === notificationId ? { ...item, read: true } : item
      )
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setItems((prev) => prev.map((item) => ({ ...item, read: true })));
  }, []);

  return {
    items,
    unreadCount,
    isLoading,
    error,
    refresh: load,
    markAsRead,
    markAllAsRead,
  };
}