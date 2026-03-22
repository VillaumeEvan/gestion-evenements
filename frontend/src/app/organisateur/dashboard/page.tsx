import { useMemo } from "react";
import { CheckSquare, DollarSign, Store, Users } from "lucide-react";
import {
  type DashboardActivity,
  type DashboardStat,
  type DashboardTask,
  type OrganizerEvent,
  OrganizerDashboardActivity,
  OrganizerDashboardProgress,
  OrganizerDashboardStats,
  OrganizerDashboardTasks,
  OrganizerDashboardWelcome,
} from "@/components/organisateur/OrganizerDashboardSections";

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
  { channel_id: 1, event_id: 1, channel_name: "Channel 1", isClosed: false, channel_created_at: "2026-01-01T00:00:00Z", channel_modified_at: "2026-01-01T00:00:00Z" },
  { channel_id: 2, event_id: 1, channel_name: "Channel 2", isClosed: false, channel_created_at: "2026-01-01T00:00:00Z", channel_modified_at: "2026-01-01T00:00:00Z" },
  { channel_id: 3, event_id: 1, channel_name: "Channel 3", isClosed: false, channel_created_at: "2026-01-01T00:00:00Z", channel_modified_at: "2026-01-01T00:00:00Z" },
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
    const doneTasks = taskRows.filter((row) => row.task_status === "validated").length;
    const usedBudget = taskRows
      .filter((row) => row.task_status === "validated")
      .reduce((sum, row) => sum + row.task_budget, 0);
    const totalBudget = taskRows.reduce((sum, row) => sum + row.task_budget, 0);

    return [
      {
        label: "Invites",
        value: String(eventRegistrations.length),
        subtext: `${confirmedCount} confirmes`,
        icon: Users,
        color: "from-cyan-400 to-cyan-500",
      },
      {
        label: "Taches en attente",
        value: String(pendingTasks),
        subtext: `${doneTasks} completees`,
        icon: CheckSquare,
        color: "from-blue-400 to-blue-500",
      },
      {
        label: "Budget utilise",
        value: `${totalBudget > 0 ? Math.round((usedBudget / totalBudget) * 100) : 0}%`,
        subtext: `${usedBudget.toLocaleString("fr-FR")}EUR sur ${totalBudget.toLocaleString("fr-FR")}EUR`,
        icon: DollarSign,
        color: "from-sky-400 to-sky-500",
      },
      {
        label: "Prestataires",
        value: String(channelRows.length),
        subtext: `${channelRows.filter((row) => !row.isClosed).length} actifs`,
        icon: Store,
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
    const totalBudget = taskRows.reduce((sum, row) => sum + row.task_budget, 0);
    const usedBudget = taskRows
      .filter((row) => row.task_status === "validated")
      .reduce((sum, row) => sum + row.task_budget, 0);

    const planningPercent = taskRows.length > 0 ? Math.round((completedTasks / taskRows.length) * 100) : 0;
    const registrationPercent =
      registrationRows.length > 0
        ? Math.round((acceptedRegistrations / registrationRows.length) * 100)
        : 0;
    const budgetPercent = totalBudget > 0 ? Math.round((usedBudget / totalBudget) * 100) : 0;

    const planningWidth = `w-[${Math.min(100, Math.max(0, planningPercent))}%]`;
    const registrationWidth = `w-[${Math.min(100, Math.max(0, registrationPercent))}%]`;
    const budgetWidth = `w-[${Math.min(100, Math.max(0, budgetPercent))}%]`;

    return [
      {
        label: "Planification generale",
        value: `${planningPercent}%`,
        widthClass: planningWidth,
      },
      {
        label: "Confirmation des invites",
        value: `${registrationPercent}%`,
        widthClass: registrationWidth,
      },
      {
        label: "Budget",
        value: `${budgetPercent}%`,
        widthClass: budgetWidth,
      },
    ];
  }, []);

  const currentUserName = useMemo(() => {
    const link = userEventRows.find(
      (row) => row.user_uuid === activeUserRow.uuid && row.event_id === currentEventRow.event_id
    );

    if (!link) {
      return activeUserRow.user_name;
    }

    const suffix = link.user_role === "manager" ? "(manager)" : "(member)";
    return `${activeUserRow.user_name} ${suffix}`;
  }, []);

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
