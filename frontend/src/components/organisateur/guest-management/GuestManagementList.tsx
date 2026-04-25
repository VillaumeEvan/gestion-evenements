import {
  CircleCheckBig,
  CheckCircle,
  Clock3,
  Mail,
  Trash2,
  XCircle,
} from "lucide-react";
import { OrganizerEmptyState } from "../common/OrganizerEmptyState";
import { type Guest } from "./types";

export function GuestManagementList({
  guests,
  readOnly = false,
  onAccept,
  onRefuse,
  onDeleteGuest,
}: Readonly<{
  guests: Guest[];
  readOnly?: boolean;
  onAccept: (guestId: string) => void;
  onRefuse: (guestId: string) => void;
  onDeleteGuest: (guestId: string) => void;
}>) {
  return (
    <div className="space-y-3">
      {guests.length === 0 ? (
        <OrganizerEmptyState message="Aucun invite trouve" />
      ) : (
        guests.map((guest) => (
          <div
            key={guest.id}
            className="rounded-xl border border-cyan-100 bg-white p-4 shadow-sm transition-all hover:border-cyan-300"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="mb-2 flex items-center gap-2">
                  <h4 className="font-semibold text-gray-900">{guest.name}</h4>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${
                      guest.source === "participant"
                        ? "bg-blue-100 text-blue-700"
                        : "bg-indigo-100 text-indigo-700"
                    }`}
                  >
                    {guest.source === "participant" ? "Participant" : "Guest"}
                  </span>
                </div>

                <div className="space-y-1 text-sm text-gray-600">
                  {guest.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      <span>{guest.email}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-end gap-2 sm:flex-row sm:items-center">
                {!readOnly && guest.status === "guest_pending" && (
                  <button
                    onClick={() => onAccept(guest.id)}
                    className="rounded-lg bg-green-100 px-3 py-1 text-sm text-green-700 transition-colors hover:bg-green-200"
                  >
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle className="h-4 w-4" />
                      Accepter
                    </span>
                  </button>
                )}

                {!readOnly && guest.status === "guest_pending" && (
                  <button
                    onClick={() => onRefuse(guest.id)}
                    className="rounded-lg bg-rose-100 px-3 py-1 text-sm text-rose-700 transition-colors hover:bg-rose-200"
                  >
                    <span className="inline-flex items-center gap-1">
                      <XCircle className="h-4 w-4" />
                      Refuser
                    </span>
                  </button>
                )}

                {guest.status === "participant_pending" && (
                  <span className="rounded-lg bg-gray-100 px-3 py-1 text-sm text-gray-700">
                    <span className="inline-flex items-center gap-1">
                      <Clock3 className="h-4 w-4" />
                      En attente
                    </span>
                  </span>
                )}

                {guest.status === "participant_accepted" && (
                  <span className="rounded-lg bg-green-100 px-3 py-1 text-sm text-green-700">
                    <span className="inline-flex items-center gap-1">
                      <CircleCheckBig className="h-4 w-4" />
                      Confirmé
                    </span>
                  </span>
                )}

                {guest.status === "guest_accepted" && (
                  <span className="rounded-lg bg-green-100 px-3 py-1 text-sm text-green-700">
                    <span className="inline-flex items-center gap-1">
                      <CircleCheckBig className="h-4 w-4" />
                      Accepté
                    </span>
                  </span>
                )}

                {guest.status === "guest_refused" && (
                  <span className="rounded-lg bg-rose-100 px-3 py-1 text-sm text-rose-700">
                    <span className="inline-flex items-center gap-1">
                      <XCircle className="h-4 w-4" />
                      Refusé
                    </span>
                  </span>
                )}

                {readOnly && guest.status === "guest_pending" && (
                  <span className="rounded-lg bg-gray-100 px-3 py-1 text-sm text-gray-700">
                    <span className="inline-flex items-center gap-1">
                      <Clock3 className="h-4 w-4" />
                      En attente
                    </span>
                  </span>
                )}

                {!readOnly && (
                  <button
                    onClick={() => onDeleteGuest(guest.id)}
                    className="p-2 text-gray-400 transition-colors hover:text-red-500"
                    aria-label="Supprimer l'invité"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}