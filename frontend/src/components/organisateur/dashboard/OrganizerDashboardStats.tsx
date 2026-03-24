import { TrendingUp } from "lucide-react";
import { type DashboardStat } from "./types";

export function OrganizerDashboardStats({
  stats,
}: Readonly<{ stats: DashboardStat[] }>) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-xl border border-cyan-100 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div className={`rounded-lg bg-gradient-to-br p-3 ${stat.color}`}>
              <stat.icon className="h-5 w-5 text-white" />
            </div>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </div>
          <p className="mb-1 text-2xl font-bold text-gray-900">{stat.value}</p>
          <p className="mb-1 text-sm text-gray-600">{stat.label}</p>
          <p className="text-xs text-gray-500">{stat.subtext}</p>
        </div>
      ))}
    </div>
  );
}
