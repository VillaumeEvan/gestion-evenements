import { type ScheduleItem } from "./types";
import { OrganizerFormActions } from "../common/OrganizerFormActions";

export function ProgrammeAddForm({
  newItem,
  onTimeChange,
  onDurationChange,
  onActivityChange,
  onDescriptionChange,
  onSubmit,
  onCancel,
}: Readonly<{
  newItem: Omit<ScheduleItem, "id">;
  onTimeChange: (value: string) => void;
  onDurationChange: (value: string) => void;
  onActivityChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
}>) {
  return (
    <div className="rounded-xl border border-cyan-200 bg-cyan-50 p-6">
      <form onSubmit={onSubmit} className="space-y-4">
        <h3 className="font-semibold text-gray-900">Nouvelle activite</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Heure *</label>
            <input
              type="time"
              required
              value={newItem.time}
              onChange={(e) => onTimeChange(e.target.value)}
              className="w-full rounded-lg text-gray-700 border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Duree</label>
            <input
              type="text"
              value={newItem.duration}
              onChange={(e) => onDurationChange(e.target.value)}
              className="w-full rounded-lg text-gray-700 border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="Ex: 1h 30min"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-gray-700">Activite *</label>
            <input
              type="text"
              required
              value={newItem.activity}
              onChange={(e) => onActivityChange(e.target.value)}
              className="w-full rounded-lg text-gray-700 border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="Description de l'activite"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-gray-700">Description</label>
            <textarea
              value={newItem.description}
              onChange={(e) => onDescriptionChange(e.target.value)}
              className="w-full rounded-lg text-gray-700 border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              rows={3}
              placeholder="Description de l'activite"
            />
          </div>
        </div>
        <OrganizerFormActions onCancel={onCancel} />
      </form>
    </div>
  );
}
