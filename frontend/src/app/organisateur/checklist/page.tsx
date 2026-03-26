"use client";

import { useEffect, useMemo, useState } from "react";
import { Settings, UserCheck, Users } from "lucide-react";
import { useOrganizerAuth } from "@/components/organisateur/auth/OrganizerAuthState";
import { ChecklistAddButton } from "@/components/organisateur/checklist/ChecklistAddButton";
import { ChecklistAddForm } from "@/components/organisateur/checklist/ChecklistAddForm";
import { ChecklistHeader } from "@/components/organisateur/checklist/ChecklistHeader";
import { ChecklistProgress } from "@/components/organisateur/checklist/ChecklistProgress";
import { ChecklistStageTabs } from "@/components/organisateur/checklist/ChecklistStageTabs";
import { ChecklistTaskList } from "@/components/organisateur/checklist/ChecklistTaskList";
import { type Task } from "@/components/organisateur/checklist/types";
import { useOrganizerLayoutState } from "@/components/organisateur/OrganizerLayoutState";

type TaskEnum = "open" | "cancelled" | "validated";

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

const eventRow: EventRow = {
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

const initialChannelRows: ChannelRow[] = [
  {
    channel_id: 1,
    event_id: 1,
    channel_name: "Channel 1",
    isClosed: false,
    channel_created_at: "2026-01-01T00:00:00Z",
    channel_modified_at: "2026-01-01T00:00:00Z",
  },
  {
    channel_id: 2,
    event_id: 1,
    channel_name: "Channel 2",
    isClosed: false,
    channel_created_at: "2026-01-01T00:00:00Z",
    channel_modified_at: "2026-01-01T00:00:00Z",
  },
  {
    channel_id: 3,
    event_id: 1,
    channel_name: "Channel 3",
    isClosed: false,
    channel_created_at: "2026-01-01T00:00:00Z",
    channel_modified_at: "2026-01-01T00:00:00Z",
  },
];

const initialTaskRows: TaskRow[] = [
  { task_id: 1, channel_id: 1, task_name: "Tache 1", task_description: "Description tache 1", task_status: "validated", task_deadline: "2026-01-10", task_created_at: "2026-01-01T00:00:00Z", task_modified_at: "2026-01-10T00:00:00Z", task_budget: 2500 },
  { task_id: 2, channel_id: 1, task_name: "Tache 2", task_description: "Description tache 2", task_status: "validated", task_deadline: "2026-01-15", task_created_at: "2026-01-01T00:00:00Z", task_modified_at: "2026-01-15T00:00:00Z", task_budget: 5000 },
  { task_id: 3, channel_id: 1, task_name: "Tache 3", task_description: "Description tache 3", task_status: "validated", task_deadline: "2026-01-20", task_created_at: "2026-01-01T00:00:00Z", task_modified_at: "2026-01-20T00:00:00Z", task_budget: 2500 },
  { task_id: 4, channel_id: 1, task_name: "Tache 4", task_description: "Description tache 4", task_status: "open", task_deadline: "2026-03-01", task_created_at: "2026-01-01T00:00:00Z", task_modified_at: "2026-03-01T00:00:00Z", task_budget: 500 },
  { task_id: 5, channel_id: 1, task_name: "Tache 5", task_description: "Description tache 5", task_status: "open", task_deadline: "2026-02-15", task_created_at: "2026-01-01T00:00:00Z", task_modified_at: "2026-02-15T00:00:00Z", task_budget: 8000 },
  { task_id: 6, channel_id: 1, task_name: "Tache 6", task_description: "Description tache 6", task_status: "open", task_deadline: "2026-05-01", task_created_at: "2026-01-01T00:00:00Z", task_modified_at: "2026-05-01T00:00:00Z", task_budget: 3000 },
  { task_id: 7, channel_id: 1, task_name: "Tache 7", task_description: "Description tache 7", task_status: "open", task_deadline: "2026-03-15", task_created_at: "2026-01-01T00:00:00Z", task_modified_at: "2026-03-15T00:00:00Z", task_budget: 2000 },
  { task_id: 8, channel_id: 1, task_name: "Tache 8", task_description: "Description tache 8", task_status: "open", task_deadline: "2026-05-15", task_created_at: "2026-01-01T00:00:00Z", task_modified_at: "2026-05-15T00:00:00Z", task_budget: 700 },
  { task_id: 9, channel_id: 2, task_name: "Tache 9", task_description: "Description tache 9", task_status: "open", task_deadline: "2026-06-15", task_created_at: "2026-01-01T00:00:00Z", task_modified_at: "2026-06-15T00:00:00Z", task_budget: 0 },
  { task_id: 10, channel_id: 2, task_name: "Tache 10", task_description: "Description tache 10", task_status: "open", task_deadline: "2026-06-15", task_created_at: "2026-01-01T00:00:00Z", task_modified_at: "2026-06-15T00:00:00Z", task_budget: 0 },
  { task_id: 11, channel_id: 2, task_name: "Tache 11", task_description: "Description tache 11", task_status: "open", task_deadline: "2026-06-15", task_created_at: "2026-01-01T00:00:00Z", task_modified_at: "2026-06-15T00:00:00Z", task_budget: 0 },
  { task_id: 12, channel_id: 3, task_name: "Tache 12", task_description: "Description tache 12", task_status: "open", task_deadline: "2026-07-15", task_created_at: "2026-01-01T00:00:00Z", task_modified_at: "2026-07-15T00:00:00Z", task_budget: 0 },
  { task_id: 13, channel_id: 3, task_name: "Tache 13", task_description: "Description tache 13", task_status: "open", task_deadline: "2026-07-01", task_created_at: "2026-01-01T00:00:00Z", task_modified_at: "2026-07-01T00:00:00Z", task_budget: 150 },
  { task_id: 14, channel_id: 3, task_name: "Tache 14", task_description: "Description tache 14", task_status: "open", task_deadline: "2026-06-30", task_created_at: "2026-01-01T00:00:00Z", task_modified_at: "2026-06-30T00:00:00Z", task_budget: 1200 },
];

const stages = [
  { id: "before" as const, label: "Avant l'evenement" },
  { id: "during" as const, label: "Pendant l'evenement" },
  { id: "after" as const, label: "Apres l'evenement" },
];

const participantRows: UserRow[] = [
  {
    uuid: "u-1",
    user_email: "utilisateur1@example.com",
    user_name: "Utilisateur 1",
    user_pwd: "hashed",
    user_profile_pic: "",
    isAdmin: false,
    user_created_at: "2026-01-01T00:00:00Z",
    user_modified_at: "2026-01-01T00:00:00Z",
  },
  {
    uuid: "u-2",
    user_email: "utilisateur2@example.com",
    user_name: "Utilisateur 2",
    user_pwd: "hashed",
    user_profile_pic: "",
    isAdmin: false,
    user_created_at: "2026-01-01T00:00:00Z",
    user_modified_at: "2026-01-01T00:00:00Z",
  },
  {
    uuid: "u-3",
    user_email: "utilisateur3@example.com",
    user_name: "Utilisateur 3",
    user_pwd: "hashed",
    user_profile_pic: "",
    isAdmin: false,
    user_created_at: "2026-01-01T00:00:00Z",
    user_modified_at: "2026-01-01T00:00:00Z",
  },
  {
    uuid: "u-4",
    user_email: "utilisateur4@example.com",
    user_name: "Utilisateur 4",
    user_pwd: "hashed",
    user_profile_pic: "",
    isAdmin: false,
    user_created_at: "2026-01-01T00:00:00Z",
    user_modified_at: "2026-01-01T00:00:00Z",
  },
  {
    uuid: "u-5",
    user_email: "utilisateur5@example.com",
    user_name: "Utilisateur 5",
    user_pwd: "hashed",
    user_profile_pic: "",
    isAdmin: false,
    user_created_at: "2026-01-01T00:00:00Z",
    user_modified_at: "2026-01-01T00:00:00Z",
  },
];

const initialChannelTeamRows: Array<{
  channel_id: number;
  chef_user_uuid: string;
  member_user_uuids: string[];
}> = [
  { channel_id: 1, chef_user_uuid: "u-2", member_user_uuids: ["u-1", "u-3"] },
  { channel_id: 2, chef_user_uuid: "u-3", member_user_uuids: ["u-2", "u-4"] },
  { channel_id: 3, chef_user_uuid: "u-4", member_user_uuids: ["u-1", "u-5"] },
];

export default function OrganizerChecklistPage() {
  const { sidebarOpen } = useOrganizerLayoutState();
  const {
    session: { role, accessibleChannelIds },
  } = useOrganizerAuth();
  const [taskRows, setTaskRows] = useState<TaskRow[]>(initialTaskRows);
  const [channelRows, setChannelRows] = useState<ChannelRow[]>(initialChannelRows);
  const [channelTeamRows, setChannelTeamRows] = useState(initialChannelTeamRows);
  const [activeStage, setActiveStage] = useState<"before" | "during" | "after">("before");
  const [showAddForm, setShowAddForm] = useState(false);
  const [showChannelSettings, setShowChannelSettings] = useState(false);
  const [selectedChannelId, setSelectedChannelId] = useState<number>(initialChannelRows[0]?.channel_id ?? 0);
  const [newChannelName, setNewChannelName] = useState("");
  const [newTask, setNewTask] = useState<Omit<Task, "id">>({
    title: "",
    description: "",
    completed: false,
    dueDate: "",
    stage: "before",
    channelId: channelRows[0]?.channel_id ?? 1,
    taskBudget: 0,
  });

  const channelsForEvent = useMemo(
    () => channelRows.filter((channel) => channel.event_id === eventRow.event_id),
    [channelRows]
  );

  const canManageAllChannels = role === "event_manager";
  const canManageTasks = role === "event_manager" || role === "channel_chief";
  const canManageChannelSettings = role === "event_manager";

  const accessibleChannelRows = useMemo(
    () =>
      channelsForEvent.filter(
        (channel) =>
          canManageAllChannels || accessibleChannelIds.includes(channel.channel_id)
      ),
    [accessibleChannelIds, canManageAllChannels, channelsForEvent]
  );

  const selectedChannel = useMemo(
    () =>
      accessibleChannelRows.find((channel) => channel.channel_id === selectedChannelId) ??
      accessibleChannelRows[0],
    [accessibleChannelRows, selectedChannelId]
  );

  useEffect(() => {
    if (!selectedChannel && accessibleChannelRows[0]) {
      setSelectedChannelId(accessibleChannelRows[0].channel_id);
    }
  }, [accessibleChannelRows, selectedChannel]);

  const selectedTeam = useMemo(
    () => channelTeamRows.find((row) => row.channel_id === selectedChannel?.channel_id),
    [channelTeamRows, selectedChannel]
  );

  const chef = useMemo(
    () => participantRows.find((user) => user.uuid === selectedTeam?.chef_user_uuid),
    [selectedTeam]
  );

  const teamMembers = useMemo(
    () =>
      participantRows.filter((user) =>
        selectedTeam?.member_user_uuids.includes(user.uuid)
      ),
    [selectedTeam]
  );

  const channelTaskRows = useMemo(
    () => taskRows.filter((task) => task.channel_id === selectedChannel?.channel_id),
    [selectedChannel, taskRows]
  );

  const tasks = useMemo(() => {
    return channelTaskRows.map((row) => {
      const stage = deriveStageFromDeadline(
        row.task_deadline,
        eventRow.event_date_start,
        eventRow.event_date_end
      );

      return {
        id: String(row.task_id),
        channelId: row.channel_id,
        title: row.task_name,
        description: row.task_description,
        completed: row.task_status === "validated",
        dueDate: row.task_deadline,
        stage,
        taskBudget: row.task_budget,
      };
    });
  }, [channelTaskRows]);

  const filteredTasks = useMemo(
    () => tasks.filter((task) => task.stage === activeStage),
    [activeStage, tasks]
  );

  const completedCount = filteredTasks.filter((task) => task.completed).length;
  const totalCount = filteredTasks.length;

  const handleToggleComplete = (taskId: string) => {
    setTaskRows((prev) =>
      prev.map((task) =>
        String(task.task_id) === taskId
          ? {
              ...task,
              task_status: task.task_status === "validated" ? "open" : "validated",
              task_modified_at: new Date().toISOString(),
            }
          : task
      )
    );
  };

  const handleDeleteTask = (taskId: string) => {
    if (!canManageTasks) {
      return;
    }

    setTaskRows((prev) => prev.filter((task) => String(task.task_id) !== taskId));
  };

  const handleAddTask = (e: React.FormEvent) => {
    if (!canManageTasks) {
      return;
    }

    e.preventDefault();
    const nowIso = new Date().toISOString();
    const nextTaskId = Date.now();
    const stageNameById: Record<typeof activeStage, string> = {
      before: "Preparation",
      during: "Jour J",
      after: "Post-evenement",
    };
    const fallbackChannelId =
      accessibleChannelRows.find(
        (channel) => channel.channel_name === stageNameById[activeStage]
      )?.channel_id ?? 1;

    const taskRow: TaskRow = {
      task_id: nextTaskId,
      channel_id: selectedChannel?.channel_id ?? fallbackChannelId,
      task_name: newTask.title,
      task_description: newTask.description,
      task_status: newTask.completed ? "validated" : "open",
      task_deadline:
        newTask.dueDate || defaultDeadlineForStage(activeStage, eventRow),
      task_created_at: nowIso,
      task_modified_at: nowIso,
      task_budget: newTask.taskBudget,
    };

    setTaskRows((prev) => [...prev, taskRow]);
    setNewTask({
      title: "",
      description: "",
      completed: false,
      dueDate: "",
      stage: "before",
      channelId: selectedChannel?.channel_id ?? 1,
      taskBudget: 0,
    });
    setShowAddForm(false);
  };

  const handleCreateChannel = (e: React.FormEvent) => {
    if (!canManageChannelSettings) {
      return;
    }

    e.preventDefault();
    const trimmedName = newChannelName.trim();

    if (!trimmedName) {
      return;
    }

    const nowIso = new Date().toISOString();
    const nextChannelId = Date.now();

    const row: ChannelRow = {
      channel_id: nextChannelId,
      event_id: eventRow.event_id,
      channel_name: trimmedName,
      isClosed: false,
      channel_created_at: nowIso,
      channel_modified_at: nowIso,
    };

    setChannelRows((prev) => [...prev, row]);
    setChannelTeamRows((prev) => [
      ...prev,
      {
        channel_id: nextChannelId,
        chef_user_uuid: "",
        member_user_uuids: [],
      },
    ]);
    setSelectedChannelId(nextChannelId);
    setNewChannelName("");
  };

  const handleChefChange = (chefUuid: string) => {
    if (!canManageChannelSettings) {
      return;
    }

    if (!selectedChannel) {
      return;
    }

    setChannelTeamRows((prev) => {
      const exists = prev.some((row) => row.channel_id === selectedChannel.channel_id);

      if (!exists) {
        return [
          ...prev,
          {
            channel_id: selectedChannel.channel_id,
            chef_user_uuid: chefUuid,
            member_user_uuids: [],
          },
        ];
      }

      return prev.map((row) =>
        row.channel_id === selectedChannel.channel_id
          ? { ...row, chef_user_uuid: chefUuid }
          : row
      );
    });
  };

  const handleMemberToggle = (memberUuid: string) => {
    if (!canManageChannelSettings) {
      return;
    }

    if (!selectedChannel) {
      return;
    }

    setChannelTeamRows((prev) => {
      const current = prev.find((row) => row.channel_id === selectedChannel.channel_id);

      if (!current) {
        return [
          ...prev,
          {
            channel_id: selectedChannel.channel_id,
            chef_user_uuid: "",
            member_user_uuids: [memberUuid],
          },
        ];
      }

      const hasMember = current.member_user_uuids.includes(memberUuid);
      const nextMembers = hasMember
        ? current.member_user_uuids.filter((uuid) => uuid !== memberUuid)
        : [...current.member_user_uuids, memberUuid];

      return prev.map((row) =>
        row.channel_id === selectedChannel.channel_id
          ? {
              ...row,
              member_user_uuids: nextMembers,
            }
          : row
      );
    });
  };

  const showChannelListAside =
    canManageAllChannels || accessibleChannelRows.length > 1;

  return (
    <div
      className={showChannelListAside ? "xl:flex xl:min-h-[calc(100vh-73px)]" : "min-h-[calc(100vh-73px)]"}
    >
      {showChannelListAside && (
        <aside
          className={`fixed left-16 top-[73px] z-30 h-[calc(100vh-73px)] overflow-y-auto border-r border-cyan-100 bg-white transition-all duration-300 xl:sticky xl:left-0 xl:top-0 xl:h-[calc(100vh-73px)] xl:shrink-0 ${
            sidebarOpen
              ? "block w-72 translate-x-0 xl:w-72"
              : "hidden -translate-x-full xl:block xl:w-0 xl:border-r-0"
          }`}
        >
        <div className="flex items-center justify-between px-4 py-4">
          <p className="text-sm font-semibold text-gray-900">Channels</p>
          {canManageChannelSettings && (
            <button
              type="button"
              onClick={() => setShowChannelSettings((prev) => !prev)}
              className={`rounded-lg p-2 transition-colors ${
                showChannelSettings
                  ? "bg-cyan-100 text-cyan-700"
                  : "text-gray-500 hover:bg-cyan-50 hover:text-cyan-700"
              }`}
              title="Parametres channels"
            >
              <Settings className="h-4 w-4" />
            </button>
          )}
        </div>

        <nav className="space-y-1 px-2 pb-3">
          {accessibleChannelRows.map((channel) => {
            const count = taskRows.filter((task) => task.channel_id === channel.channel_id).length;
            const active = channel.channel_id === selectedChannel?.channel_id;

            return (
              <button
                key={channel.channel_id}
                onClick={() => {
                  setSelectedChannelId(channel.channel_id);
                  setShowAddForm(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-3 text-left transition-all ${
                  active
                    ? "bg-gradient-to-r from-cyan-50 to-blue-50 text-cyan-700"
                    : "text-gray-600 hover:bg-cyan-50/50"
                }`}
              >
                <span className="text-sm font-medium">{channel.channel_name}</span>
                <span className="rounded-full bg-white px-2 py-0.5 text-xs text-gray-500">{count}</span>
              </button>
            );
          })}
        </nav>

        {canManageChannelSettings && showChannelSettings && selectedChannel && (
          <div className="space-y-3 border-t border-cyan-100 px-4 py-4 text-xs text-gray-700">
            <form onSubmit={handleCreateChannel} className="space-y-2">
              <p className="text-sm font-semibold text-gray-900">Creer un channel</p>
              <input
                type="text"
                value={newChannelName}
                onChange={(e) => setNewChannelName(e.target.value)}
                placeholder="Nom du channel"
                className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
              <button
                type="submit"
                className="w-full rounded-md bg-cyan-500 px-3 py-2 text-sm font-medium text-white hover:bg-cyan-600"
              >
                Ajouter channel
              </button>
            </form>

            <div className="space-y-2 border-t border-cyan-100 pt-3">
              <p className="text-sm font-semibold text-gray-900">Affectation equipe</p>
              <p className="text-xs text-gray-500">Channel: {selectedChannel.channel_name}</p>

              <label className="block text-xs font-medium text-gray-700">Chef de channel</label>
              <select
                value={selectedTeam?.chef_user_uuid ?? ""}
                onChange={(e) => handleChefChange(e.target.value)}
                className="w-full rounded-md border border-gray-200 px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
              >
                <option value="">Non assigne</option>
                {participantRows.map((user) => (
                  <option key={user.uuid} value={user.uuid}>
                    {user.user_name}
                  </option>
                ))}
              </select>

              <div className="space-y-2">
                <p className="text-xs font-medium text-gray-700">Membres du channel</p>
                {participantRows.map((user) => {
                  const checked = selectedTeam?.member_user_uuids.includes(user.uuid) ?? false;

                  return (
                    <label key={user.uuid} className="flex items-center gap-2 rounded-md border border-gray-200 bg-white px-2 py-1.5">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleMemberToggle(user.uuid)}
                        className="h-4 w-4 rounded border-gray-300 text-cyan-600 focus:ring-cyan-500"
                      />
                      <span className="text-xs text-gray-700">{user.user_name}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </aside>
      )}

      <div className="w-full p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl space-y-6">
          <ChecklistHeader />

          {!selectedChannel && (
            <div className="rounded-xl border border-cyan-100 bg-white p-6 text-sm text-gray-700 shadow-sm">
              Vous n'avez acces a aucun channel pour le moment.
            </div>
          )}

          {selectedChannel && (
            <div className="rounded-xl border border-cyan-100 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center gap-3 text-sm text-gray-700">
                <span className="inline-flex items-center gap-1 rounded-full bg-cyan-100 px-3 py-1 text-cyan-700">
                  <UserCheck className="h-4 w-4" />
                  Chef: {chef?.user_name ?? "Non assigne"}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-blue-700">
                  <Users className="h-4 w-4" />
                  Membres: {teamMembers.length}
                </span>
              </div>
            </div>
          )}

          <ChecklistStageTabs
            stages={stages}
            tasks={tasks}
            activeStage={activeStage}
            onStageChange={setActiveStage}
          />

          <ChecklistProgress completedCount={completedCount} totalCount={totalCount} />

          {canManageTasks && !showAddForm && (
            <ChecklistAddButton onClick={() => setShowAddForm(true)} />
          )}

          {canManageTasks && showAddForm && (
            <ChecklistAddForm
              newTask={newTask}
              onTitleChange={(value) => setNewTask((prev) => ({ ...prev, title: value }))}
              onDescriptionChange={(value) => setNewTask((prev) => ({ ...prev, description: value }))}
              onDueDateChange={(value) => setNewTask((prev) => ({ ...prev, dueDate: value }))}
              onBudgetChange={(value) =>
                setNewTask((prev) => ({
                  ...prev,
                  taskBudget: Number(value) >= 0 ? Number(value) : 0,
                  channelId: selectedChannel?.channel_id ?? prev.channelId,
                }))
              }
              onSubmit={handleAddTask}
              onCancel={() => setShowAddForm(false)}
            />
          )}

          <ChecklistTaskList
            tasks={filteredTasks}
            onToggleComplete={handleToggleComplete}
            onDeleteTask={handleDeleteTask}
            canToggle
            canDelete={canManageTasks}
          />
        </div>
      </div>

    </div>
  );
}

function deriveStageFromDeadline(
  deadlineIso: string,
  eventStartIso: string,
  eventEndIso: string
): "before" | "during" | "after" {
  const deadline = new Date(deadlineIso).getTime();
  const eventStart = new Date(eventStartIso).getTime();
  const eventEnd = new Date(eventEndIso).getTime();

  if (deadline < eventStart) {
    return "before";
  }

  if (deadline > eventEnd) {
    return "after";
  }

  return "during";
}

function defaultDeadlineForStage(
  stage: "before" | "during" | "after",
  event: EventRow
): string {
  const eventStart = new Date(event.event_date_start);

  if (stage === "before") {
    eventStart.setDate(eventStart.getDate() - 7);
    return eventStart.toISOString().slice(0, 10);
  }

  if (stage === "during") {
    return event.event_date_start;
  }

  eventStart.setDate(eventStart.getDate() + 7);
  return eventStart.toISOString().slice(0, 10);
}
