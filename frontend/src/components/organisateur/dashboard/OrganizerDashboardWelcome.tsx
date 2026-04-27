import { Calendar, MapPin } from "lucide-react";
import { type OrganizerEvent } from "./types";
import { formatDate, getDaysUntilEvent } from "./utils";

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
