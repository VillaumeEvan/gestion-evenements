import { useMemo } from "react";
import { CircleStar, IdCardLanyard, SquareCheckBig, Users } from "lucide-react";
import { OrganizerDashboardActivity } from "@/components/organisateur/dashboard/OrganizerDashboardActivity";
import { OrganizerDashboardProgress } from "@/components/organisateur/dashboard/OrganizerDashboardProgress";
import { OrganizerDashboardStats } from "@/components/organisateur/dashboard/OrganizerDashboardStats";
import { OrganizerDashboardTasks } from "@/components/organisateur/dashboard/OrganizerDashboardTasks";
import { OrganizerDashboardWelcome } from "@/components/organisateur/dashboard/OrganizerDashboardWelcome";
import {
  type DashboardActivity,
  type DashboardStat,
  type DashboardTask,
  type OrganizerEvent,
} from "@/components/organisateur/dashboard/types";

type RequestEnum = "accepted" | "pending" | "refused";
type TaskEnum = "open" | "cancelled" | "validated";
type RoleEnum = "manager" | "member";

type UserRow = {
  uuid: string;
  user_email: string;
  user_name: string;
  user_pwd: string;
  user_profile_pic: string;
  isAdmin: boolean;
  user_created_at: string;
  user_modified_at: string;
};

type UserEventRow = {
  user_uuid: string;
  event_id: number;
  user_role: RoleEnum;
};

type EventRow = {
  event_id: number;
  event_name: string;
  event_date_start: string;
  event_date_end: string;
  event_place: string;
  event_description: string;
  isCancelled: boolean;
  isPublished: boolean;
  registration_date_start: string;
  registration_date_end: string;
  event_max_regist_number: number;
  event_created_at: string;
  event_modified_at: string;
};

type ChannelRow = {
  channel_id: number;
  event_id: number;
  channel_name: string;
  isClosed: boolean;
  channel_created_at: string;
  channel_modified_at: string;
};

type TaskRow = {
  task_id: number;
  channel_id: number;
  task_name: string;
  task_description: string;
  task_status: TaskEnum;
  task_deadline: string;
  task_created_at: string;
  task_modified_at: string;
  task_budget: number;
};

type RegistrationRow = {
  registration_id: number;
  event_id: number;
  guest_uuid: string;
  registration_doc_path: string;
  registration_message: string;
  registration_status: RequestEnum;
  registration_modified_at: string;
  registration_created_at: string;
};

type ActivityRow = {
  activity_id: number;
  event_id: number;
  activity_name: string;
  activity_description: string;
  activity_start: string;
  activity_end: string;
  activity_created_at: string;
  activity_modified_at: string;
};

const activeUserRow: UserRow = {
  uuid: "u-1",
  user_email: "utilisateur@example.com",
  user_name: "Nom utilisateur",
  user_pwd: "hashed",
  user_profile_pic: "",
  isAdmin: false,
  user_created_at: "2026-01-01T00:00:00Z",
  user_modified_at: "2026-01-01T00:00:00Z",
};

const currentEventRow: EventRow = {
  event_id: 1,
  event_name: "Nom de l'evenement",
  event_date_start: "2026-06-15",
  event_date_end: "2026-06-16",
  event_place: "Lieu de l'evenement",
  event_description: "Description de l'evenement",
  isCancelled: false,
  isPublished: true,
  registration_date_start: "2026-01-01",
  registration_date_end: "2026-05-31",
  event_max_regist_number: 200,
  event_created_at: "2026-01-01T00:00:00Z",
  event_modified_at: "2026-01-01T00:00:00Z",
};

const userEventRows: UserEventRow[] = [
  { user_uuid: "u-1", event_id: 1, user_role: "manager" },
];

const channelRows: ChannelRow[] = [
  { channel_id: 1, event_id: 1, channel_name: "Team 1", isClosed: false, channel_created_at: "2026-01-01T00:00:00Z", channel_modified_at: "2026-01-01T00:00:00Z" },
  { channel_id: 2, event_id: 1, channel_name: "Team 2", isClosed: false, channel_created_at: "2026-01-01T00:00:00Z", channel_modified_at: "2026-01-01T00:00:00Z" },
  { channel_id: 3, event_id: 1, channel_name: "Team 3", isClosed: false, channel_created_at: "2026-01-01T00:00:00Z", channel_modified_at: "2026-01-01T00:00:00Z" },
];

const registrationRows: RegistrationRow[] = [
  { registration_id: 1, event_id: 1, guest_uuid: "g-1", registration_doc_path: "", registration_message: "Invitation envoyee", registration_status: "accepted", registration_modified_at: "2026-02-01T10:00:00Z", registration_created_at: "2026-01-20T10:00:00Z" },
  { registration_id: 2, event_id: 1, guest_uuid: "g-2", registration_doc_path: "", registration_message: "Invitation envoyee", registration_status: "accepted", registration_modified_at: "2026-02-05T10:00:00Z", registration_created_at: "2026-01-22T10:00:00Z" },
  { registration_id: 3, event_id: 1, guest_uuid: "g-3", registration_doc_path: "", registration_message: "Invitation envoyee", registration_status: "pending", registration_modified_at: "2026-02-08T10:00:00Z", registration_created_at: "2026-01-25T10:00:00Z" },
  { registration_id: 4, event_id: 1, guest_uuid: "g-4", registration_doc_path: "", registration_message: "", registration_status: "pending", registration_modified_at: "2026-02-12T10:00:00Z", registration_created_at: "2026-02-10T10:00:00Z" },
  { registration_id: 5, event_id: 1, guest_uuid: "g-5", registration_doc_path: "", registration_message: "Invitation envoyee", registration_status: "accepted", registration_modified_at: "2026-02-15T10:00:00Z", registration_created_at: "2026-02-11T10:00:00Z" },
];

const taskRows: TaskRow[] = [
  { task_id: 1, channel_id: 1, task_name: "Tache 1", task_description: "Description tache 1", task_status: "validated", task_deadline: "2026-01-10", task_created_at: "2026-01-01T00:00:00Z", task_modified_at: "2026-01-10T00:00:00Z", task_budget: 2500 },
  { task_id: 2, channel_id: 1, task_name: "Tache 2", task_description: "Description tache 2", task_status: "validated", task_deadline: "2026-01-15", task_created_at: "2026-01-01T00:00:00Z", task_modified_at: "2026-01-15T00:00:00Z", task_budget: 5000 },
  { task_id: 3, channel_id: 1, task_name: "Tache 3", task_description: "Description tache 3", task_status: "validated", task_deadline: "2026-01-20", task_created_at: "2026-01-01T00:00:00Z", task_modified_at: "2026-01-20T00:00:00Z", task_budget: 2500 },
  { task_id: 4, channel_id: 1, task_name: "Tache 4", task_description: "Description tache 4", task_status: "open", task_deadline: "2026-03-01", task_created_at: "2026-01-01T00:00:00Z", task_modified_at: "2026-03-01T00:00:00Z", task_budget: 500 },
  { task_id: 5, channel_id: 1, task_name: "Tache 5", task_description: "Description tache 5", task_status: "open", task_deadline: "2026-02-15", task_created_at: "2026-01-01T00:00:00Z", task_modified_at: "2026-02-15T00:00:00Z", task_budget: 8000 },
  { task_id: 6, channel_id: 1, task_name: "Tache 6", task_description: "Description tache 6", task_status: "open", task_deadline: "2026-02-20", task_created_at: "2026-01-01T00:00:00Z", task_modified_at: "2026-02-20T00:00:00Z", task_budget: 3000 },
  { task_id: 7, channel_id: 2, task_name: "Tache 7", task_description: "Description tache 7", task_status: "open", task_deadline: "2026-06-15", task_created_at: "2026-01-01T00:00:00Z", task_modified_at: "2026-06-15T00:00:00Z", task_budget: 0 },
];

const activityRows: ActivityRow[] = [
  { activity_id: 1, event_id: 1, activity_name: "Activite 1", activity_description: "Description activite 1", activity_start: "2026-06-15T18:00:00Z", activity_end: "2026-06-15T19:30:00Z", activity_created_at: "2026-01-01T00:00:00Z", activity_modified_at: "2026-02-15T00:00:00Z" },
  { activity_id: 2, event_id: 1, activity_name: "Activite 2", activity_description: "Description activite 2", activity_start: "2026-06-15T19:45:00Z", activity_end: "2026-06-15T21:45:00Z", activity_created_at: "2026-01-01T00:00:00Z", activity_modified_at: "2026-02-20T00:00:00Z" },
];

export default function OrganizerDashboardPage() {
  const currentEvent = useMemo<OrganizerEvent>(
    () => ({
      name: currentEventRow.event_name,
      date: currentEventRow.event_date_start,
      location: currentEventRow.event_place,
    }),
    []
  );

  const stats = useMemo<DashboardStat[]>(() => {
    const eventRegistrations = registrationRows.filter(
      (row) => row.event_id === currentEventRow.event_id
    );
    const confirmedCount = eventRegistrations.filter(
      (row) => row.registration_status === "accepted"
    ).length;

    const pendingTasks = taskRows.filter((row) => row.task_status === "open").length;
    const staffTotal = userEventRows.length;
    const completedTasks = taskRows.filter((row) => row.task_status === "validated").length;
    const ratingValue = eventRegistrations.length > 0
      ? (3 + (confirmedCount / eventRegistrations.length) * 2).toFixed(1)
      : "0.0";
    const ratingPercentage = eventRegistrations.length > 0
      ? Math.round((confirmedCount / eventRegistrations.length) * 100)
      : 0;

    return [
      {
        label: "Invites",
        value: String(eventRegistrations.length),
        subtext: `${confirmedCount} confirmes`,
        icon: Users,
        color: "from-cyan-400 to-cyan-500",
      },
      {
        label: "Rating",
        value: `${ratingValue}/5`,
        subtext: `${ratingPercentage}% des invites ont notes`,
        icon: CircleStar,
        color: "from-sky-400 to-sky-500",
      },
      {
        label: "Staff totale",
        value: String(staffTotal),
        subtext: `${staffTotal} managers de l'evenement`,
        icon: IdCardLanyard,
        color: "from-blue-400 to-blue-500",
      },
      {
        label: "Taches en attente",
        value: String(pendingTasks),
        subtext: `${completedTasks} completees`,
        icon: SquareCheckBig,
        color: "from-cyan-500 to-blue-500",
      },
    ];
  }, []);

  const recentActivity = useMemo<DashboardActivity[]>(() => {
    const acceptedRegistration = registrationRows.find(
      (row) => row.registration_status === "accepted"
    );
    const completedTask = taskRows.find((row) => row.task_status === "validated");
    const highestBudgetTask = [...taskRows].sort((a, b) => b.task_budget - a.task_budget)[0];
    const latestActivity = [...activityRows].sort(
      (a, b) =>
        new Date(b.activity_modified_at).getTime() -
        new Date(a.activity_modified_at).getTime()
    )[0];

    return [
      {
        action: acceptedRegistration
          ? `Inscription acceptee #${acceptedRegistration.registration_id}`
          : "Aucune inscription acceptee",
        time: "Il y a 2 heures",
      },
      {
        action: completedTask
          ? `Tache completee: ${completedTask.task_name}`
          : "Aucune tache completee",
        time: "Il y a 5 heures",
      },
      {
        action: highestBudgetTask
          ? `Budget alloue: ${highestBudgetTask.task_name} (${highestBudgetTask.task_budget.toLocaleString("fr-FR")}EUR)`
          : "Aucun budget renseigne",
        time: "Il y a 1 jour",
      },
      {
        action: latestActivity
          ? `Activite mise a jour: ${latestActivity.activity_name}`
          : "Aucune activite recente",
        time: "Il y a 2 jours",
      },
    ];
  }, []);

  const upcomingTasks = useMemo<DashboardTask[]>(() => {
    return [...taskRows]
      .filter((row) => row.task_status === "open")
      .sort(
        (a, b) =>
          new Date(a.task_deadline).getTime() - new Date(b.task_deadline).getTime()
      )
      .slice(0, 3)
      .map((row) => ({
        task: row.task_name,
        date: row.task_deadline,
      }));
  }, []);

  const progressItems = useMemo(() => {
    const completedTasks = taskRows.filter((row) => row.task_status === "validated").length;
    const acceptedRegistrations = registrationRows.filter(
      (row) => row.registration_status === "accepted"
    ).length;
    const activeChannels = channelRows.filter((row) => !row.isClosed).length;

    const planningPercent = taskRows.length > 0 ? Math.round((completedTasks / taskRows.length) * 100) : 0;
    const registrationPercent =
      registrationRows.length > 0
        ? Math.round((acceptedRegistrations / registrationRows.length) * 100)
        : 0;
    const equipsPercent = channelRows.length > 0 ? Math.round((activeChannels / channelRows.length) * 100) : 0;

    return [
      {
        label: "Planification generale",
        value: `${planningPercent}%`,
        widthPercent: planningPercent,
      },
      {
        label: "Confirmation des invites",
        value: `${registrationPercent}%`,
        widthPercent: registrationPercent,
      },
      {
        label: "Equipes en place",
        value: `${equipsPercent}%`,
        widthPercent: equipsPercent,
      },
    ];
  }, []);

  const currentUserName = activeUserRow.user_name;

  return (
    <div className="space-y-6">
      <OrganizerDashboardWelcome userName={currentUserName} event={currentEvent} />

      <OrganizerDashboardStats stats={stats} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <OrganizerDashboardTasks tasks={upcomingTasks} />
        <OrganizerDashboardActivity activities={recentActivity} />
      </div>

      <OrganizerDashboardProgress items={progressItems} />
    </div>
  );
}
