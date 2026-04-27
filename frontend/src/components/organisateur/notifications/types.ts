export type OrganizerNotificationLevel = "info" | "warning" | "success";

export type OrganizerNotification = {
  id: string;
  title: string;
  body: string;
  level: OrganizerNotificationLevel;
  createdAt: string;
  read: boolean;
  targetUrl?: string;
};
