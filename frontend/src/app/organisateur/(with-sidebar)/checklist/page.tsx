"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { UserCheck, Users } from "lucide-react";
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
type Stage = "before" | "during" | "after";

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

type ChannelApiData = {
  channel_id: number;
  event_id: number;
  channel_name: string;
  is_closed?: boolean;
  isClosed?: boolean;
  channel_created_at?: string;
  channel_modified_at?: string;
};

type ChannelMemberApiData = {
  user_uuid: string;
  user_name: string;
  user_email: string;
  user_role: string;
};

type TaskApiData = {
  task_id: number;
  task_name: string;
  task_status: TaskEnum;
  task_description: string | null;
  task_deadline: string | null;
  task_created_at: string | null;
  task_modified_at: string | null;
  task_budget: number | null;
};

const stages = [
  { id: "before" as const, label: "Avant l'evenement" },
  { id: "during" as const, label: "Pendant l'evenement" },
  { id: "after" as const, label: "Apres l'evenement" },
];

function OrganizerChecklistContent() {
  const searchParams = useSearchParams();
  const eventId = searchParams.get("id");

  const { sidebarOpen } = useOrganizerLayoutState();
  const {
    session: { role, accessibleChannelIds },
  } = useOrganizerAuth();

  const [eventData, setEventData] = useState<EventApiData | null>(null);
  const [channelRows, setChannelRows] = useState<ChannelApiData[]>([]);
  const [showChannelForm, setShowChannelForm] = useState(false);
  const [newChannelName, setNewChannelName] = useState("");
  const [channelMembers, setChannelMembers] = useState<ChannelMemberApiData[]>([]);
  const [taskRows, setTaskRows] = useState<TaskApiData[]>([]);

  const [selectedChannelId, setSelectedChannelId] = useState<number | null>(null);
  const [activeStage, setActiveStage] = useState<Stage>("before");
  const [showAddForm, setShowAddForm] = useState(false);

  const [loading, setLoading] = useState(true);
  const [channelLoading, setChannelLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [newTask, setNewTask] = useState<Omit<Task, "id">>({
    title: "",
    description: "",
    completed: false,
    dueDate: "",
    stage: "before",
    channelId: 0,
    taskBudget: 0,
  });

  const canManageAllChannels = role === "event_manager";

  const accessibleChannelRows = useMemo(
    () =>
      channelRows.filter(
        (channel) =>
          canManageAllChannels || accessibleChannelIds.includes(channel.channel_id)
      ),
    [channelRows, canManageAllChannels, accessibleChannelIds]
  );

  const selectedChannel = useMemo(
    () =>
      accessibleChannelRows.find((channel) => channel.channel_id === selectedChannelId) ??
      accessibleChannelRows[0] ??
      null,
    [accessibleChannelRows, selectedChannelId]
  );

  const loadChannelDetails = useCallback(async (channelId: number) => {
    setChannelLoading(true);

    try {
      const [tasksResponse, usersResponse] = await Promise.all([
        fetch(`/api/channel/${channelId}/task`),
        fetch(`/api/channel/${channelId}/user`),
      ]);

      if (!tasksResponse.ok) {
        throw new Error("Impossible de charger les tâches du channel.");
      }

      if (!usersResponse.ok) {
        throw new Error("Impossible de charger les membres du channel.");
      }

      const tasksResult = await tasksResponse.json();
      const usersResult = await usersResponse.json();

      setTaskRows(Array.isArray(tasksResult.data) ? tasksResult.data : []);
      setChannelMembers(Array.isArray(usersResult.members) ? usersResult.members : []);
    } catch (err) {
      console.error(err);
      setError("Erreur lors du chargement du checklist.");
    } finally {
      setChannelLoading(false);
    }
  }, []);

  const loadChecklistBase = useCallback(async () => {
    if (!eventId) {
     setError("Aucun événement sélectionné.");
     setLoading(false);
     return;
    }

    try {
      setLoading(true);
      setError(null);

    const [eventResponse, channelsResponse] = await Promise.all([
      fetch(`/api/project/${eventId}`),
      fetch(`/api/project/${eventId}/channel`),
    ]);

    if (!eventResponse.ok) {
      throw new Error("Impossible de charger l'événement.");
    }

    if (!channelsResponse.ok) {
      throw new Error("Impossible de charger les channels.");
    }

    const eventResult = await eventResponse.json();
    const channelsResult = await channelsResponse.json();

    const fetchedChannels = Array.isArray(channelsResult.data)
      ? channelsResult.data
      : [];

    setEventData(eventResult.data ?? null);
    setChannelRows(fetchedChannels);
    } catch (err) {
      console.error(err);
      setError("Erreur lors du chargement du checklist.");
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    loadChecklistBase();
  }, [loadChecklistBase]);

  useEffect(() => {
    if (!accessibleChannelRows.length) {
      setSelectedChannelId(null);
      setTaskRows([]);
      setChannelMembers([]);
      return;
    }

    const currentStillExists = accessibleChannelRows.some(
      (channel) => channel.channel_id === selectedChannelId
    );

    if (!currentStillExists) {
      setSelectedChannelId(accessibleChannelRows[0].channel_id);
    }
  }, [accessibleChannelRows, selectedChannelId]);

  useEffect(() => {
    if (!selectedChannel) {
      setTaskRows([]);
      setChannelMembers([]);
      return;
    }

    loadChannelDetails(selectedChannel.channel_id);
  }, [selectedChannel, loadChannelDetails]);

  const chef = useMemo(
    () =>
      channelMembers.find((member) => {
        const roleValue = member.user_role?.toLowerCase() ?? "";
        return (
          roleValue.includes("chief") ||
          roleValue.includes("chef") ||
          roleValue.includes("manager")
        );
      }) ?? null,
    [channelMembers]
  );

  const teamMembers = useMemo(
    () =>
      chef
        ? channelMembers.filter((member) => member.user_uuid !== chef.user_uuid)
        : channelMembers,
    [channelMembers, chef]
  );

  const tasks = useMemo(() => {
    return taskRows.map((row) => ({
      id: String(row.task_id),
      channelId: selectedChannel?.channel_id ?? 0,
      title: row.task_name,
      description: row.task_description ?? "",
      completed: row.task_status === "validated",
      dueDate: row.task_deadline ?? "",
      stage: deriveStageFromDeadline(
        row.task_deadline,
        eventData?.event_date_start,
        eventData?.event_date_end
      ),
      taskBudget: row.task_budget ?? 0,
    }));
  }, [taskRows, selectedChannel, eventData]);

  const filteredTasks = useMemo(
    () => tasks.filter((task) => task.stage === activeStage),
    [tasks, activeStage]
  );

  const completedCount = filteredTasks.filter((task) => task.completed).length;
  const totalCount = filteredTasks.length;

  const formattedEventDate = eventData?.event_date_start
    ? new Date(eventData.event_date_start).toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "Date inconnue";

  const formattedEventPlace = eventData?.event_place ?? "Lieu inconnu";

  const isPastEvent = useMemo(() => {
   const referenceDate = eventData?.event_date_end ?? eventData?.event_date_start;

   if (!referenceDate) return false;

   const parsedDate = new Date(referenceDate);

   if (Number.isNaN(parsedDate.getTime())) return false;

   return parsedDate < new Date();
  }, [eventData]);

  const isEditableEvent = !isPastEvent;

  const canManageTasks =
   isEditableEvent && (role === "event_manager" || role === "channel_chief");

  const canManageChannelSettings = isEditableEvent && role === "event_manager";

  const handleToggleComplete = async (taskId: string) => {
    if (isPastEvent || !canManageTasks) return;

    const currentTask = taskRows.find((task) => String(task.task_id) === taskId);
    if (!currentTask || !selectedChannel) return;

    const nextStatus = currentTask.task_status === "validated" ? "open" : "validated";

    try {
      const response = await fetch(`/api/task/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task_status: nextStatus }),
      });

      if (!response.ok) {
        throw new Error("Impossible de modifier la tâche.");
      }

      await loadChannelDetails(selectedChannel.channel_id);
    } catch (err) {
      console.error(err);
      setError("Erreur lors de la modification de la tâche.");
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    if (isPastEvent || !canManageTasks || !selectedChannel) return;

    try {
      const response = await fetch(`/api/task/${taskId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Impossible de supprimer la tâche.");
      }

      await loadChannelDetails(selectedChannel.channel_id);
    } catch (err) {
      console.error(err);
      setError("Erreur lors de la suppression de la tâche.");
    }
  };

  const handleAddTask = async (e: React.SyntheticEvent) => {
    e.preventDefault();

    if (isPastEvent || !canManageTasks || !selectedChannel) return;

    try {
      const response = await fetch(`/api/channel/${selectedChannel.channel_id}/task`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task_name: newTask.title,
          task_description: newTask.description,
          task_deadline:
            newTask.dueDate ||
            defaultDeadlineForStage(activeStage, eventData?.event_date_start, eventData?.event_date_end),
          task_budget: newTask.taskBudget,
        }),
      });

      if (!response.ok) {
        throw new Error("Impossible d'ajouter la tâche.");
      }

      setNewTask({
        title: "",
        description: "",
        completed: false,
        dueDate: "",
        stage: "before",
        channelId: selectedChannel.channel_id,
        taskBudget: 0,
      });
      setShowAddForm(false);

      await loadChannelDetails(selectedChannel.channel_id);
    } catch (err) {
      console.error(err);
      setError("Erreur lors de la création de la tâche.");
    }
  };

  const showChannelListAside =
    canManageChannelSettings || accessibleChannelRows.length > 0;

  const handleCreateChannel = async (e: React.FormEvent) => {
   e.preventDefault();

   if (isPastEvent) {
     setError("Cet événement est terminé : la checklist est en lecture seule.");
     return;
   }

  if (!eventId) {
    setError("Aucun événement sélectionné.");
    return;
  }

  if (!newChannelName.trim()) {
    setError("Le nom du channel est obligatoire.");
    return;
  }

  try {
    setError(null);

    const response = await fetch("/api/channel/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newChannelName.trim(),
        eventId: Number(eventId),
      }),
    });

    if (!response.ok) {
      throw new Error("Impossible de créer le channel.");
    }

    const result = await response.json();

    setNewChannelName("");
    setShowChannelForm(false);

    await loadChecklistBase();

    if (result?.data?.channel_id) {
      setSelectedChannelId(Number(result.data.channel_id));
    }
    } catch (err) {
      console.error(err);
      setError("Erreur lors de la création du channel.");
    }
 };  

  if (loading) {
    return (
      <div className="rounded-xl border border-cyan-100 bg-white p-6 text-sm text-gray-700 shadow-sm">
        Chargement du checklist...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6 text-sm text-red-600 shadow-sm">
        {error}
      </div>
    );
  }

  return (
    <div
      className={
        showChannelListAside
          ? "xl:flex xl:min-h-[calc(100vh-73px)]"
          : "min-h-[calc(100vh-73px)]"
      }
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
                onClick={() => setShowChannelForm((prev) => !prev)}
                className="rounded-md bg-cyan-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-cyan-600"
            >
                {showChannelForm ? "Fermer" : "Ajouter"}
            </button>
           )}
          </div>
          {canManageChannelSettings && showChannelForm && (
          <form onSubmit={handleCreateChannel} className="space-y-2 px-4 pb-4">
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
          Créer le channel
        </button>
       </form>
     )}

          <nav className="space-y-1 px-2 pb-3">
            {accessibleChannelRows.map((channel) => {
              const count = channel.channel_id === selectedChannel?.channel_id ? taskRows.length : 0;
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
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs text-gray-500">
                    {count}
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>
      )}

      <div className="w-full p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl space-y-6">
          <ChecklistHeader />

          {eventData && (
            <div className="rounded-xl border border-cyan-100 bg-white p-4 text-sm text-gray-700 shadow-sm">
              <p className="font-semibold text-gray-900">{eventData.event_name ?? "Événement"}</p>
              <p>
                 {formattedEventPlace} · {formattedEventDate}
              </p>
            </div>
          )}

          {isPastEvent && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 shadow-sm">
              Cet événement est terminé.
            </div>
          )}

          {!selectedChannel && (
            <div className="rounded-xl border border-cyan-100 bg-white p-6 text-sm text-gray-700 shadow-sm">
              Aucun channel pour cet événement pour le moment.
            </div>
          )}

          {selectedChannel && (
            <>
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

              <ChecklistStageTabs
                stages={stages}
                tasks={tasks}
                activeStage={activeStage}
                onStageChange={setActiveStage}
              />

              <ChecklistProgress
                completedCount={completedCount}
                totalCount={totalCount}
              />

              {canManageTasks && !showAddForm && (
                <ChecklistAddButton onClick={() => setShowAddForm(true)} />
              )}

              {canManageTasks && showAddForm && (
                <ChecklistAddForm
                  newTask={newTask}
                  onTitleChange={(value) =>
                    setNewTask((prev) => ({ ...prev, title: value }))
                  }
                  onDescriptionChange={(value) =>
                    setNewTask((prev) => ({ ...prev, description: value }))
                  }
                  onDueDateChange={(value) =>
                    setNewTask((prev) => ({ ...prev, dueDate: value }))
                  }
                  onBudgetChange={(value) =>
                    setNewTask((prev) => ({
                      ...prev,
                      taskBudget: Math.max(0, Number(value)),
                      channelId: selectedChannel.channel_id,
                    }))
                  }
                  onSubmit={handleAddTask}
                  onCancel={() => setShowAddForm(false)}
                />
              )}

              {channelLoading ? (
                <div className="rounded-xl border border-cyan-100 bg-white p-6 text-sm text-gray-700 shadow-sm">
                  Chargement des données du channel...
                </div>
              ) : (
                <ChecklistTaskList
                  tasks={filteredTasks}
                  onToggleComplete={handleToggleComplete}
                  onDeleteTask={handleDeleteTask}
                  canToggle={canManageTasks}
                  canDelete={canManageTasks}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function deriveStageFromDeadline(
  deadlineIso: string | null | undefined,
  eventStartIso: string | null | undefined,
  eventEndIso: string | null | undefined
): Stage {
  if (!deadlineIso || !eventStartIso || !eventEndIso) {
    return "before";
  }

  const deadline = new Date(deadlineIso).getTime();
  const eventStart = new Date(eventStartIso).getTime();
  const eventEnd = new Date(eventEndIso).getTime();

  if (Number.isNaN(deadline) || Number.isNaN(eventStart) || Number.isNaN(eventEnd)) {
    return "before";
  }

  if (deadline < eventStart) {
    return "before";
  }

  if (deadline > eventEnd) {
    return "after";
  }

  return "during";
}

function defaultDeadlineForStage(
  stage: Stage,
  eventStartIso: string | null | undefined,
  eventEndIso: string | null | undefined
): string {
  const eventStart = eventStartIso ? new Date(eventStartIso) : new Date();

  if (stage === "before") {
    eventStart.setDate(eventStart.getDate() - 7);
    return eventStart.toISOString().slice(0, 10);
  }

  if (stage === "during") {
    return (eventStartIso ?? new Date().toISOString()).slice(0, 10);
  }

  const eventEnd = eventEndIso ? new Date(eventEndIso) : new Date();
  eventEnd.setDate(eventEnd.getDate() + 7);
  return eventEnd.toISOString().slice(0, 10);
}

export default function OrganizerChecklistPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-cyan-100 bg-white p-6 text-sm text-gray-700 shadow-sm">
          Chargement du checklist...
        </div>
      }
    >
      <OrganizerChecklistContent />
    </Suspense>
  );
}