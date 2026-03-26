import { type OrganizerNotification } from "./types";

const MOCK_NOTIFICATIONS_BY_USER: Record<string, OrganizerNotification[]> = {
  "u-1": [
    {
      id: "n-1",
      title: "Invites en attente",
      body: "3 invites en attente de validation.",
      level: "warning",
      createdAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
      read: false,
      targetUrl: "/organisateur/gestion-invites",
    },
    {
      id: "n-2",
      title: "Checklist",
      body: "2 taches en retard sur vos channels.",
      level: "warning",
      createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
      read: false,
      targetUrl: "/organisateur/checklist",
    },
    {
      id: "n-3",
      title: "Programme",
      body: "Rappel programme a 18:00.",
      level: "info",
      createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      read: true,
      targetUrl: "/organisateur/programme",
    },
  ],
};

// Replace with backend integration later.
// Example target endpoint: GET /api/organizer/notifications?userId=<id>
export async function fetchOrganizerNotifications(
  userId: string
): Promise<OrganizerNotification[]> {
  await new Promise((resolve) => setTimeout(resolve, 150));
  return [...(MOCK_NOTIFICATIONS_BY_USER[userId] ?? MOCK_NOTIFICATIONS_BY_USER["u-1"])];
}
