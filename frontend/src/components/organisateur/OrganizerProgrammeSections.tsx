import { Clock, Plus, Trash2 } from "lucide-react";

export type ScheduleItem = {
  id: string;
  time: string;
  activity: string;
  duration: string;
  description: string;
};

export function ProgrammeHeader() {
  return (
    <div className="rounded-2xl border border-cyan-100 bg-white p-6 shadow-sm">
      <h2 className="mb-2 text-2xl font-bold text-gray-900">Programme de l'evenement</h2>
      <p className="text-gray-600">Chronologie detaillee du jour de l'evenement</p>
    </div>
  );
}

export function ProgrammeAddButton({
  onClick,
}: Readonly<{ onClick: () => void }>) {
  return (
    <button
      onClick={onClick}
      className="w-full rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 px-6 py-3 text-white transition-all hover:shadow-lg"
    >
      <span className="inline-flex items-center justify-center gap-2">
        <Plus className="h-5 w-5" />
        Ajouter une activite
      </span>
    </button>
  );
}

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
              className="w-full rounded-lg border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Duree</label>
            <input
              type="text"
              value={newItem.duration}
              onChange={(e) => onDurationChange(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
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
              className="w-full rounded-lg border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="Description de l'activite"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-gray-700">Description</label>
            <textarea
              value={newItem.description}
              onChange={(e) => onDescriptionChange(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              rows={3}
              placeholder="Description de l'activite"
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

export function ProgrammeTimeline({
  schedule,
  onDeleteItem,
}: Readonly<{
  schedule: ScheduleItem[];
  onDeleteItem: (id: string) => void;
}>) {
  return (
    <div className="rounded-xl border border-cyan-100 bg-white p-6 shadow-sm">
      <div className="relative">
        {schedule.map((item, index) => (
          <div key={item.id} className="relative flex gap-6 pb-8">
            <div className="flex flex-col items-center">
              <div className="z-10 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 font-semibold text-white shadow-lg">
                <Clock className="h-5 w-5" />
              </div>
              {index < schedule.length - 1 && (
                <div className="mt-2 h-full w-0.5 bg-gradient-to-b from-cyan-300 to-blue-300" />
              )}
            </div>

            <div className="-mt-2 flex-1">
              <div className="rounded-xl border border-cyan-200 bg-gradient-to-r from-cyan-50 to-blue-50 p-6">
                <div className="mb-3 flex items-start justify-between">
                  <div>
                    <div className="mb-1 flex items-center gap-3">
                      <span className="text-2xl font-bold text-cyan-600">{item.time}</span>
                      {item.duration && (
                        <span className="rounded-full bg-white px-3 py-1 text-sm text-gray-600">
                          {item.duration}
                        </span>
                      )}
                    </div>
                    <h4 className="text-lg font-semibold text-gray-900">{item.activity}</h4>
                  </div>
                  <button
                    onClick={() => onDeleteItem(item.id)}
                    className="p-2 text-gray-400 transition-colors hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {item.description && (
                  <p className="text-sm text-gray-600">{item.description}</p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
