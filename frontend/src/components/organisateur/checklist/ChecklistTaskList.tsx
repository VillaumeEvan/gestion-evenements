import { AlertCircle, Calendar, Trash2 } from "lucide-react";
import { OrganizerEmptyState } from "../common/OrganizerEmptyState";
import { type Task } from "./types";

export function ChecklistTaskList({
  tasks,
  onToggleComplete,
  onDeleteTask,
  canToggle = true,
  canDelete = true,
}: Readonly<{
  tasks: Task[];
  onToggleComplete: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  canToggle?: boolean;
  canDelete?: boolean;
}>) {
  return (
    <div className="space-y-3">
      {tasks.length === 0 ? (
        <OrganizerEmptyState message="Aucune tache dans cette etape. Ajoutes-en une." />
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
                  disabled={!canToggle}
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

                {canDelete && (
                  <button
                    onClick={() => onDeleteTask(task.id)}
                    className="p-2 text-gray-400 transition-colors hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
