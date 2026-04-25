import { type DashboardActivity } from "./types";

export function OrganizerDashboardActivity({
  activities,
}: Readonly<{ activities: DashboardActivity[] }>) {
  return (
    <div className="rounded-xl border border-cyan-100 bg-white p-6 shadow-sm">
      <h3 className="mb-4 font-semibold text-gray-900">Prochaines activités</h3>
      <div className="space-y-3">
        {activities.map((item, index) => (
          <div
            key={`${item.action}-${index}`}
            className="flex items-start gap-3 border-l-2 border-cyan-200 p-3 pl-4"
          >
            <div className="flex-1">
              <p className="text-sm text-gray-900">{item.action}</p>
              <p className="mt-1 text-xs text-gray-500">{item.time}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}