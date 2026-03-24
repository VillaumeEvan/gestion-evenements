import { type ProgressItem } from "./types";

export function OrganizerDashboardProgress({
  items,
}: Readonly<{ items: ProgressItem[] }>) {
  return (
    <div className="rounded-xl border border-cyan-100 bg-white p-6 shadow-sm">
      <h3 className="mb-4 font-semibold text-gray-900">Progression generale</h3>
      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.label}>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-gray-600">{item.label}</span>
              <span className="font-medium text-cyan-600">{item.value}</span>
            </div>
            <div className="h-2 w-full rounded-full bg-gray-100">
              <div
                className="h-2 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500"
                style={{ width: `${Math.min(100, Math.max(0, item.widthPercent))}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
