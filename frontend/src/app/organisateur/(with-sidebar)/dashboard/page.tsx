"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CircleStar, IdCardLanyard, SquareCheckBig, Users } from "lucide-react";
import { OrganizerDashboardActivity } from "@/components/organisateur/dashboard/OrganizerDashboardActivity";
import { OrganizerDashboardProgress } from "@/components/organisateur/dashboard/OrganizerDashboardProgress";
import { OrganizerDashboardStats } from "@/components/organisateur/dashboard/OrganizerDashboardStats";
import { OrganizerDashboardTasks } from "@/components/organisateur/dashboard/OrganizerDashboardTasks";
import { OrganizerDashboardWelcome } from "@/components/organisateur/dashboard/OrganizerDashboardWelcome";
import { useOrganizerAuth } from "@/components/organisateur/auth/OrganizerAuthState";
import {
  type DashboardActivity,
  type DashboardStat,
  type DashboardTask,
  type OrganizerEvent,
} from "@/components/organisateur/dashboard/types";

type EventApiData = {
  event_id: number;
  event_name: string | null;
  event_date_start: string | null;
  event_date_end: string | null;
  event_place: string | null;
  event_description: string | null;
  is_cancelled: boolean;
  is_published: boolean;
  registration_date_start: string | null;
  registration_date_end: string | null;
  event_max_regist_number: number | null;
  event_created_at: string | null;
  event_modified_at: string | null;
};

type EventApiResponse = {
  success: boolean;
  data: EventApiData;
};

type TaskApiData = {
  task_id: number;
  task_name: string | null;
  task_status: boolean | string | number | null;
  task_description: string | null;
  task_budget: number | null;
  task_deadline: string | null;
};

type RegistrationApiData = {
  registration_id?: number;
  registration_status?: string | null;
  guest_uuid?: string;
  guest_name?: string | null;
  guest_surname?: string | null;
  guest_email?: string | null;
};

type ActivityApiData = {
  activity_id: number;
  activity_name: string | null;
  activity_description: string | null;
  activity_start: string | null;
  activity_end: string | null;
};

type ChannelApiData = {
  channel_id: number;
  channel_name?: string | null;
  name?: string | null;
};

function OrganizerDashboardContent() {
  const searchParams = useSearchParams();
  const eventId = searchParams.get("id");
  const {
    session: { userName },
  } = useOrganizerAuth();

  const [eventData, setEventData] = useState<EventApiData | null>(null);
  const [tasks, setTasks] = useState<TaskApiData[]>([]);
  const [registrations, setRegistrations] = useState<RegistrationApiData[]>([]);
  const [activities, setActivities] = useState<ActivityApiData[]>([]);
  const [channels, setChannels] = useState<ChannelApiData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
  async function loadDashboard() {
    if (!eventId) {
      setError("Aucun événement sélectionné.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const [
        eventResponse,
        tasksResponse,
        registrationsResponse,
        activitiesResponse,
        channelsResponse,
      ] = await Promise.all([
        fetch(`/api/project/${eventId}`),
        fetch(`/api/event/${eventId}/task`),
        fetch(`/api/event/${eventId}/registration`),
        fetch(`/api/event/${eventId}/activity`),
        fetch(`/api/project/${eventId}/channel`),
      ]);

      if (!eventResponse.ok) {
        throw new Error("Impossible de charger l'événement.");
      }

      const eventResult: EventApiResponse = await eventResponse.json();
      setEventData(eventResult.data);

      if (tasksResponse.ok) {
        const tasksResult = await tasksResponse.json();
        setTasks(Array.isArray(tasksResult.data) ? tasksResult.data : []);
      }

      if (registrationsResponse.ok) {
        const registrationsResult = await registrationsResponse.json();
        setRegistrations(
          Array.isArray(registrationsResult.data) ? registrationsResult.data : []
        );
      }

      if (activitiesResponse.ok) {
        const activitiesResult = await activitiesResponse.json();
        setActivities(
          Array.isArray(activitiesResult.data) ? activitiesResult.data : []
        );
      }

      if (channelsResponse.ok) {
        const channelsResult = await channelsResponse.json();
        setChannels(Array.isArray(channelsResult.data) ? channelsResult.data : []);
      }
    } catch (err) {
      console.error(err);
      setError("Erreur lors du chargement du dashboard.");
    } finally {
      setLoading(false);
    }
  }

  loadDashboard();
}, [eventId]);

  const currentEvent = useMemo<OrganizerEvent>(
    () => ({
      name: eventData?.event_name ?? "Nom de l'événement",
      date: eventData?.event_date_start ?? "Date inconnue",
      location: eventData?.event_place ?? "Lieu inconnu",
    }),
    [eventData]
  );

  const isTaskDone = (status: TaskApiData["task_status"]) => {
    if (status === true || status === 1) return true;
    if (status === false || status === 0 || status === null) return false;

    const normalizedStatus = String(status).toLowerCase();

    return ["validated", "done", "completed", "finished", "true"].includes(
      normalizedStatus
    );
  };

   const isRegistrationRefused = (status?: string | null) => {
    if (!status) return false;

    const normalizedStatus = status.toLowerCase();

    return (
      normalizedStatus.includes("refus") ||
      normalizedStatus.includes("reject") ||
      normalizedStatus.includes("declin")
    );
  };

  const refusedInvites = registrations.filter((registration) =>
    isRegistrationRefused(registration.registration_status)
  ).length;

const totalTasks = tasks.length;
const doneTasks = tasks.filter((task) => isTaskDone(task.task_status)).length;
const pendingTasks = totalTasks - doneTasks;

const planningProgress =
  totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

const isRegistrationAccepted = (status?: string | null) => {
  if (!status) return false;

  const normalizedStatus = status.toLowerCase();

  return (
    normalizedStatus.includes("accept") ||
    normalizedStatus.includes("valid") ||
    normalizedStatus.includes("confirm")
  );
};

const totalInvites = registrations.length;
const acceptedInvites = registrations.filter((registration) =>
  isRegistrationAccepted(registration.registration_status)
).length;

const inviteProgress =
  totalInvites > 0 ? Math.round((acceptedInvites / totalInvites) * 100) : 0;

  const formatSmallDate = (date?: string | null) => {
    if (!date) return "Date inconnue";

    const value = String(date);

    if (value === "Invalid Date") return "Date inconnue";

    const parsedDate = new Date(value);

    if (Number.isNaN(parsedDate.getTime())) {
      const timeMatch = value.match(/(\d{4})-(\d{2})-(\d{2})/);
      if (timeMatch) {
        return `${timeMatch[3]}/${timeMatch[2]}`;
      }

      return "Date inconnue";
    }

    return parsedDate.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "short",
    });
  };

  const formatActivityTime = (date?: string | null) => {
    if (!date) return "Horaire inconnu";

    const value = String(date);

    const timeMatch = value.match(/(\d{2}:\d{2})/);
    if (timeMatch) return timeMatch[1];

    return value;
  };

  const stats = useMemo<DashboardStat[]>(
    () => [
      {
        label: "Invites",
        value: String(totalInvites),
        subtext: `${acceptedInvites} acceptés / ${refusedInvites} refusés / ${totalInvites - acceptedInvites - refusedInvites} en attente`,
        icon: Users,
        color: "from-cyan-400 to-cyan-500",
      },
      {
        label: "Rating",
        value: "0/5",
        subtext: "A brancher plus tard",
        icon: CircleStar,
        color: "from-sky-400 to-sky-500",
      },
      {
        label: "Channels",
        value: String(channels.length),
        subtext: channels.length > 1 ? "channels créés" : "channel créé",
        icon: IdCardLanyard,
        color: "from-blue-400 to-blue-500",
      },
      {
        label: "Taches en attente",
        value: String(pendingTasks),
        subtext: `${doneTasks}/${totalTasks} terminées`,
        icon: SquareCheckBig,
        color: "from-cyan-500 to-blue-500",
      },
    ],
    [
      totalInvites,
      acceptedInvites,
      refusedInvites,
      channels.length,
      pendingTasks,
      doneTasks,
      totalTasks,
   ]
  );

  const upcomingPendingTasks = useMemo(
  () =>
    tasks
      .filter((task) => !isTaskDone(task.task_status))
      .sort((a, b) => {
        const dateA = a.task_deadline
          ? new Date(a.task_deadline).getTime()
          : Infinity;
        const dateB = b.task_deadline
          ? new Date(b.task_deadline).getTime()
          : Infinity;
        return dateA - dateB;
      })
      .slice(0, 3),
  [tasks]
);

const upcomingActivities = useMemo(
  () =>
    activities
      .filter((activity) => activity.activity_start)
      .sort((a, b) => {
        const dateA = a.activity_start
          ? new Date(a.activity_start).getTime()
          : Infinity;
        const dateB = b.activity_start
          ? new Date(b.activity_start).getTime()
          : Infinity;
        return dateA - dateB;
      })
      .slice(0, 3),
  [activities]
);

const upcomingTasks = useMemo<DashboardTask[]>(() => {
  if (upcomingPendingTasks.length === 0) {
    return [
      {
        task: "Aucune tâche en attente",
        date: "",
      },
    ];
  }

  return upcomingPendingTasks.map((task) => ({
    task: task.task_name ?? "Tâche sans nom",
    date: task.task_deadline
      ? formatSmallDate(task.task_deadline)
      : "Date inconnue",
  }));
}, [upcomingPendingTasks]);

const recentActivity = useMemo<DashboardActivity[]>(() => {
  if (upcomingActivities.length === 0) {
    return [
      {
        action: "Aucune activité prévue",
        time: "Programme vide",
      },
    ];
  }

  return upcomingActivities.map((activity) => ({
    action: activity.activity_name ?? "Activité sans nom",
    time: formatActivityTime(activity.activity_start),
  }));
}, [upcomingActivities]);

  const progressItems = useMemo(
    () => [
      {
        label: "Planification generale",
        value: `${planningProgress}%`,
        widthPercent: planningProgress,
      },
      {
        label: "Confirmation des invites",
        value: `${inviteProgress}%`,
        widthPercent: inviteProgress,
      },
    ],
    [planningProgress, inviteProgress]
  );

  if (loading) {
    return (
      <div className="rounded-2xl border border-cyan-100 bg-white p-6 text-slate-500">
        Chargement du dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white p-6 text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <OrganizerDashboardWelcome userName={userName} event={currentEvent} />
      <OrganizerDashboardStats stats={stats} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <OrganizerDashboardTasks tasks={upcomingTasks} />
        <OrganizerDashboardActivity activities={recentActivity} />
      </div>

      <OrganizerDashboardProgress items={progressItems} />
    </div>
  );
}

export default function OrganizerDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-cyan-100 bg-white p-6 text-slate-500">
          Chargement du dashboard...
        </div>
      }
    >
      <OrganizerDashboardContent />
    </Suspense>
  );
}