import { type DashboardTask } from "./types";

export function OrganizerDashboardTasks({
  tasks,
}: Readonly<{ tasks: DashboardTask[] }>) {
  return (
    <div className="rounded-xl border border-cyan-100 bg-white p-6 shadow-sm">
      <h3 className="mb-4 font-semibold text-gray-900">Taches a venir</h3>
      <div className="space-y-3">
        {tasks.map((item) => (
          <div key={item.task} className="flex items-start gap-3 rounded-lg bg-gray-50 p-3 transition-colors hover:bg-cyan-50/50">
            <div className="mt-2 h-2 w-2 rounded-full bg-cyan-400" />
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">{item.task}</p>
              <p className="mt-1 text-xs text-gray-500">
                {new Date(item.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
