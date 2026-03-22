import {
  Calendar,
  MapPin,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

export type OrganizerEvent = {
  name: string;
  date: string;
  location: string;
};

export type DashboardStat = {
  label: string;
  value: string;
  subtext: string;
  icon: LucideIcon;
  color: string;
};

export type DashboardTask = {
  task: string;
  date: string;
};

export type DashboardActivity = {
  action: string;
  time: string;
};

type ProgressItem = {
  label: string;
  value: string;
  widthPercent: number;
};

export function OrganizerDashboardWelcome({
  userName,
  event,
}: Readonly<{ userName: string; event: OrganizerEvent }>) {
  const days = getDaysUntilEvent(event.date);

  return (
    <div className="rounded-2xl border border-cyan-100 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="mb-1 text-2xl font-bold text-gray-900">Bonjour, {userName}</h2>
          <p className="text-gray-600">{event.name}</p>
        </div>
        <div className="text-right">
          <div className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-50 to-blue-50 px-6 py-3">
            <Calendar className="h-5 w-5 text-cyan-600" />
            <div>
              <p className="text-3xl font-bold text-cyan-600">{days}</p>
              <p className="text-xs text-gray-600">jours restants</p>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-4 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4" />
          <span>{formatDate(event.date)}</span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4" />
          <span>{event.location}</span>
        </div>
      </div>
    </div>
  );
}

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

export function OrganizerDashboardActivity({
  activities,
}: Readonly<{ activities: DashboardActivity[] }>) {
  return (
    <div className="rounded-xl border border-cyan-100 bg-white p-6 shadow-sm">
      <h3 className="mb-4 font-semibold text-gray-900">Activite recente</h3>
      <div className="space-y-3">
        {activities.map((item) => (
          <div key={item.action} className="flex items-start gap-3 border-l-2 border-cyan-200 p-3 pl-4">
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

function formatDate(dateString: string) {
  const date = new Date(dateString);
  return date.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}

function getDaysUntilEvent(dateString: string) {
  const eventDate = new Date(dateString);
  const today = new Date();
  const diffTime = eventDate.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}
