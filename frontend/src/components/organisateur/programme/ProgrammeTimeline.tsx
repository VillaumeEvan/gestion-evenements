import { Clock, Trash2 } from "lucide-react";
import { type ScheduleItem } from "./types";

export function ProgrammeTimeline({
  schedule,
  onDeleteItem,
  readOnly = false,
}: Readonly<{
  schedule: ScheduleItem[];
  onDeleteItem: (id: string) => void;
  readOnly?: boolean;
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

                  {!readOnly && (
                    <button
                      onClick={() => onDeleteItem(item.id)}
                      className="p-2 text-gray-400 transition-colors hover:text-red-500"
                      aria-label="Supprimer l'activité"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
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