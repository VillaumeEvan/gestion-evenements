import { type Task } from "./types";
import { OrganizerFormActions } from "../common/OrganizerFormActions";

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
            className="w-full rounded-lg text-gray-700 border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            placeholder="Nom de la tache"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">Description</label>
          <textarea
            value={newTask.description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            className="w-full rounded-lg text-gray-700 border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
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
              className="w-full rounded-lg text-gray-700 border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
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
              className="w-full rounded-lg text-gray-700 border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="0"
            />
          </div>
        </div>
        <OrganizerFormActions onCancel={onCancel} />
      </form>
    </div>
  );
}
