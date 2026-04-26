"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchOrganizerNotifications } from "./mockNotifications";
import { type OrganizerNotification } from "./types";

export function useOrganizerNotifications(userId: string, eventId: string | null) {
  const [items, setItems] = useState<OrganizerNotification[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!userId || !eventId) {
      setItems([]);
      setError(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const nextItems = await fetchOrganizerNotifications(userId, eventId);
      setItems(nextItems);
    } catch (err) {
      console.error("Erreur notifications:", err);
      setError("Impossible de charger les notifications.");
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }, [userId, eventId]);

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