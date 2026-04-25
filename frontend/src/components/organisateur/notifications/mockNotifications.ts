import { type OrganizerNotification } from "./types";

type RegistrationApiData = {
  registration_status?: string | null;
};

type TaskApiData = {
  task_name?: string | null;
  task_status?: boolean | string | number | null;
  task_deadline?: string | null;
};

type ActivityApiData = {
  activity_name?: string | null;
  activity_start?: string | null;
};

type ChannelApiData = {
  channel_id?: number;
};

type EventApiData = {
  event_id: number;
  event_name: string | null;
  event_date_start: string | null;
  event_date_end: string | null;
};

async function fetchOne<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url);

    if (!response.ok) return null;

    const result = await response.json();
    return result.data ?? null;
  } catch {
    return null;
  }
}

function isPastEvent(event?: EventApiData | null) {
  if (!event) return false;

  const referenceDate = event.event_date_end ?? event.event_date_start;
  if (!referenceDate) return false;

  const parsedDate = new Date(referenceDate);
  if (Number.isNaN(parsedDate.getTime())) return false;

  return parsedDate < new Date();
}

function buildTargetUrl(path: string, eventId?: string | null) {
  if (!eventId) return "/organisateur";
  return `${path}?id=${eventId}`;
}

async function fetchData<T>(url: string): Promise<T[]> {
  try {
    const response = await fetch(url);

    if (!response.ok) return [];

    const result = await response.json();
    return Array.isArray(result.data) ? result.data : [];
  } catch {
    return [];
  }
}

function isAccepted(status?: string | null) {
  if (!status) return false;

  const value = status.toLowerCase();

  return (
    value.includes("accept") ||
    value.includes("valid") ||
    value.includes("confirm")
  );
}

function isRefused(status?: string | null) {
  if (!status) return false;

  const value = status.toLowerCase();

  return (
    value.includes("refus") ||
    value.includes("reject") ||
    value.includes("declin")
  );
}

function isTaskDone(status?: boolean | string | number | null) {
  if (status === true || status === 1) return true;
  if (status === false || status === 0 || status === null) return false;

  const value = String(status).toLowerCase();

  return ["validated", "done", "completed", "finished", "true"].includes(value);
}

function formatTime(date?: string | null) {
  if (!date) return null;

  const value = String(date);
  const match = value.match(/(\d{2}:\d{2})/);

  return match ? match[1] : null;
}

function createNotification(
  id: string,
  title: string,
  body: string,
  level: OrganizerNotification["level"],
  targetUrl: string,
  minutesAgo: number
): OrganizerNotification {
  return {
    id,
    title,
    body,
    level,
    createdAt: new Date(Date.now() - minutesAgo * 60 * 1000).toISOString(),
    read: false,
    targetUrl,
  };
}

export async function fetchOrganizerNotifications(
  _userId: string,
  eventId?: string | null
): Promise<OrganizerNotification[]> {
  await new Promise((resolve) => setTimeout(resolve, 150));

  if (!eventId) {
    return [
      createNotification(
        "no-event",
        "Aucun événement sélectionné",
        "Sélectionnez un événement pour afficher ses notifications.",
        "info",
        "/organisateur",
        5
      ),
    ];
  }

  const event = await fetchOne<EventApiData>(`/api/project/${eventId}`);

  if (isPastEvent(event)) {
     return [];
  }

  const [registrations, tasks, activities, channels] = await Promise.all([
    fetchData<RegistrationApiData>(`/api/event/${eventId}/registration`),
    fetchData<TaskApiData>(`/api/event/${eventId}/task`),
    fetchData<ActivityApiData>(`/api/event/${eventId}/activity`),
    fetchData<ChannelApiData>(`/api/project/${eventId}/channel`),
  ]);

  const notifications: OrganizerNotification[] = [];

  const acceptedInvites = registrations.filter((item) =>
    isAccepted(item.registration_status)
  ).length;

  const refusedInvites = registrations.filter((item) =>
    isRefused(item.registration_status)
  ).length;

  const pendingInvites =
    registrations.length - acceptedInvites - refusedInvites;

  if (pendingInvites > 0) {
    notifications.push(
      createNotification(
        `pending-invites-${eventId}`,
        "Invités en attente",
        `${pendingInvites} invité${pendingInvites > 1 ? "s" : ""} à accepter ou refuser.`,
        "warning",
        buildTargetUrl("/organisateur/gestion-invites", eventId),
        20
      )
    );
  }

  const pendingTasks = tasks.filter((task) => !isTaskDone(task.task_status));

  if (pendingTasks.length > 0) {
    notifications.push(
      createNotification(
        `pending-tasks-${eventId}`,
        "Checklist",
        `${pendingTasks.length} tâche${pendingTasks.length > 1 ? "s" : ""} reste${pendingTasks.length > 1 ? "nt" : ""} à réaliser.`,
        "warning",
        buildTargetUrl("/organisateur/checklist", eventId),
        45
      )
    );
  }

  if (channels.length === 0) {
    notifications.push(
      createNotification(
        `no-channel-${eventId}`,
        "Channels",
        "Aucun channel n’a encore été créé pour cet événement.",
        "info",
        buildTargetUrl("/organisateur/checklist", eventId),
        60
      )
    );
  }

  const nextActivity = activities
    .filter((activity) => activity.activity_start)
    .sort((a, b) => {
      const dateA = a.activity_start
        ? new Date(a.activity_start).getTime()
        : Infinity;
      const dateB = b.activity_start
        ? new Date(b.activity_start).getTime()
        : Infinity;

      return dateA - dateB;
    })[0];

  if (nextActivity) {
    const time = formatTime(nextActivity.activity_start);

    notifications.push(
      createNotification(
        `next-activity-${eventId}`,
        "Programme",
        time
          ? `Prochaine activité : ${nextActivity.activity_name ?? "activité"} à ${time}.`
          : `Prochaine activité : ${nextActivity.activity_name ?? "activité"}.`,
        "info",
        buildTargetUrl("/organisateur/programme", eventId),
        90
      )
    );
  } else {
    notifications.push(
      createNotification(
        `no-activity-${eventId}`,
        "Programme vide",
        "Aucune activité n’est encore planifiée pour cet événement.",
        "info",
        buildTargetUrl("/organisateur/programme", eventId),
        90
      )
    );
  }

  if (notifications.length === 0) {
    notifications.push(
      createNotification(
        `all-good-${eventId}`,
        "Tout est à jour",
        "Aucune action urgente pour cet événement.",
        "success",
        buildTargetUrl("/organisateur/dashboard", eventId),
        10
      )
    );
  }

  return notifications;
}