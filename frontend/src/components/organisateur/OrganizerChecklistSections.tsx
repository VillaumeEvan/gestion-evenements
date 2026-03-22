import { AlertCircle, Calendar, Plus, Trash2 } from "lucide-react";

export type Task = {
  id: string;
  channelId: number;
  title: string;
  description: string;
  completed: boolean;
  dueDate: string;
  stage: "before" | "during" | "after";
  taskBudget: number;
};

type StageOption = {
  id: "before" | "during" | "after";
  label: string;
};

const stageActiveClasses: Record<StageOption["id"], string> = {
  before: "border-cyan-300 bg-gradient-to-br from-cyan-50 to-cyan-100 text-cyan-700",
  during: "border-blue-300 bg-gradient-to-br from-blue-50 to-blue-100 text-blue-700",
  after: "border-sky-300 bg-gradient-to-br from-sky-50 to-sky-100 text-sky-700",
};

export function ChecklistHeader() {
  return (
    <div className="rounded-2xl border border-cyan-100 bg-white p-6 shadow-sm">
      <h2 className="mb-2 text-2xl font-bold text-gray-900">Checklist de planification</h2>
      <p className="text-gray-600">Organise les taches par etapes de l&apos;evenement</p>
    </div>
  );
}

export function ChecklistStageTabs({
  stages,
  tasks,
  activeStage,
  onStageChange,
}: Readonly<{
  stages: StageOption[];
  tasks: Task[];
  activeStage: StageOption["id"];
  onStageChange: (stage: StageOption["id"]) => void;
}>) {
  return (
    <div className="rounded-2xl border border-cyan-100 bg-white p-2 shadow-sm">
      <div className="grid grid-cols-3 gap-2">
        {stages.map((stage) => {
          const stageTasks = tasks.filter((task) => task.stage === stage.id);
          const stageCompleted = stageTasks.filter((task) => task.completed).length;

          return (
            <button
              key={stage.id}
              onClick={() => onStageChange(stage.id)}
              className={`rounded-xl border-2 p-4 transition-all ${
                activeStage === stage.id
                  ? stageActiveClasses[stage.id]
                  : "border-transparent text-gray-700 hover:bg-gray-50"
              }`}
            >
              <p className="mb-1 font-semibold">{stage.label}</p>
              <p className="text-sm text-gray-600">
                {stageCompleted} sur {stageTasks.length} taches
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ChecklistProgress({
  completedCount,
  totalCount,
}: Readonly<{
  completedCount: number;
  totalCount: number;
}>) {
  const progressPercentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="rounded-xl border border-cyan-100 bg-white p-6 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm text-gray-600">Progression</span>
        <span className="text-sm font-semibold text-cyan-600">
          {completedCount} sur {totalCount} completees
        </span>
      </div>
      <div className="h-3 w-full rounded-full bg-gray-100">
        <div
          className="h-3 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>
    </div>
  );
}

export function ChecklistAddButton({
  onClick,
}: Readonly<{ onClick: () => void }>) {
  return (
    <button
      onClick={onClick}
      className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 px-6 py-3 text-white transition-all hover:shadow-lg"
    >
      <span className="inline-flex items-center justify-center gap-2">
        <Plus className="h-5 w-5" />
        Ajouter une tache
      </span>
    </button>
  );
}

export function ChecklistAddForm({
  newTask,
  onTitleChange,
  onDescriptionChange,
  onDueDateChange,
  onBudgetChange,
  onSubmit,
  onCancel,
}: Readonly<{
  newTask: Omit<Task, "id">;
  onTitleChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onDueDateChange: (value: string) => void;
  onBudgetChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
}>) {
  return (
    <div className="rounded-xl border border-cyan-200 bg-cyan-50 p-6">
      <form onSubmit={onSubmit} className="space-y-4">
        <h3 className="font-semibold text-gray-900">Nouvelle tache</h3>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Titre *</label>
          <input
            type="text"
            required
            value={newTask.title}
            onChange={(e) => onTitleChange(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            placeholder="Nom de la tache"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Description</label>
          <textarea
            value={newTask.description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            rows={2}
            placeholder="Details supplementaires"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Date limite</label>
            <input
              type="date"
              value={newTask.dueDate}
              onChange={(e) => onDueDateChange(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Budget</label>
            <input
              type="number"
              min="0"
              step="1"
              value={newTask.taskBudget}
              onChange={(e) => onBudgetChange(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="0"
            />
          </div>
        </div>
        <div className="flex gap-2">
          <button type="submit" className="flex-1 rounded-lg bg-cyan-500 px-4 py-2 text-white transition-colors hover:bg-cyan-600">
            Ajouter
          </button>
          <button type="button" onClick={onCancel} className="flex-1 rounded-lg bg-gray-200 px-4 py-2 text-gray-700 transition-colors hover:bg-gray-300">
            Annuler
          </button>
        </div>
      </form>
    </div>
  );
}

export function ChecklistTaskList({
  tasks,
  onToggleComplete,
  onDeleteTask,
}: Readonly<{
  tasks: Task[];
  onToggleComplete: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
}>) {
  return (
    <div className="space-y-3">
      {tasks.length === 0 ? (
        <div className="rounded-xl border border-cyan-100 bg-white p-12 text-center shadow-sm">
          <p className="text-gray-500">Aucune tache dans cette etape. Ajoutes-en une.</p>
        </div>
      ) : (
        tasks.map((task) => {
          const isOverdue = !task.completed && task.dueDate && new Date(task.dueDate) < new Date();

          return (
            <div
              key={task.id}
              className={`rounded-xl border bg-white p-4 shadow-sm transition-all ${
                task.completed ? "border-gray-200 opacity-60" : "border-cyan-100"
              }`}
            >
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => onToggleComplete(task.id)}
                  className="mt-1 h-5 w-5 rounded text-cyan-500 focus:ring-cyan-500"
                />
                <div className="flex-1">
                  <h4 className={`mb-1 font-semibold ${task.completed ? "text-gray-500 line-through" : "text-gray-900"}`}>
                    {task.title}
                  </h4>
                  {task.description && (
                    <p className={`mb-2 text-sm ${task.completed ? "text-gray-400" : "text-gray-600"}`}>
                      {task.description}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-cyan-100 px-2 py-1 text-xs text-cyan-700">
                      Budget: {task.taskBudget.toLocaleString("fr-FR")} EUR
                    </span>

                    {task.dueDate && (
                      <div className="flex items-center gap-1 text-xs text-gray-600">
                        <Calendar className="h-3 w-3" />
                        {new Date(task.dueDate).toLocaleDateString("fr-FR", {
                          day: "numeric",
                          month: "short",
                        })}
                      </div>
                    )}

                    {isOverdue && (
                      <div className="flex items-center gap-1 text-xs text-red-600">
                        <AlertCircle className="h-3 w-3" />
                        En retard
                      </div>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => onDeleteTask(task.id)}
                  className="p-2 text-gray-400 transition-colors hover:text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
