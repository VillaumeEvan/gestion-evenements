import {
  CircleCheckBig,
  CheckCircle,
  Clock3,
  Mail,
  Plus,
  Search,
  Trash2,
  XCircle,
} from "lucide-react";

export type InviteFilter =
  | "all"
  | "participants"
  | "guests"
  | "participant_pending"
  | "participant_accepted"
  | "guest_pending"
  | "guest_accepted"
  | "guest_refused";

export type InviteStatus =
  | "participant_pending"
  | "participant_accepted"
  | "guest_pending"
  | "guest_accepted"
  | "guest_refused";

export type Guest = {
  id: string;
  name: string;
  email: string;
  source: "participant" | "guest";
  status: InviteStatus;
  invitationSent: boolean;
};

export function GuestManagementHeader() {
  return (
    <div className="rounded-2xl border border-cyan-100 bg-white p-6 shadow-sm">
      <h2 className="mb-2 text-2xl font-bold text-gray-900">Gestion des Invites</h2>
      <p className="text-gray-600">Gerez la liste des invites et les confirmations</p>
    </div>
  );
}

export function GuestManagementStats({
  totalEntries,
  participantsCount,
  guestsCount,
  pendingCount,
  pendingToHandleCount,
}: Readonly<{
  totalEntries: number;
  participantsCount: number;
  guestsCount: number;
  pendingCount: number;
  pendingToHandleCount: number;
}>) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
      <div className="rounded-xl border border-cyan-100 bg-white p-6 shadow-sm">
        <p className="mb-1 text-sm text-gray-600">Total Entrees</p>
        <p className="text-3xl font-bold text-cyan-600">{totalEntries}</p>
        <p className="mt-1 text-xs text-gray-500">participants + guests</p>
      </div>
      <div className="rounded-xl border border-cyan-100 bg-white p-6 shadow-sm">
        <p className="mb-1 text-sm text-gray-600">Participants</p>
        <p className="text-3xl font-bold text-blue-600">{participantsCount}</p>
        <p className="mt-1 text-xs text-gray-500">invites par organisateur</p>
      </div>
      <div className="rounded-xl border border-cyan-100 bg-white p-6 shadow-sm">
        <p className="mb-1 text-sm text-gray-600">Guests</p>
        <p className="text-3xl font-bold text-indigo-600">{guestsCount}</p>
        <p className="mt-1 text-xs text-gray-500">demandes externes</p>
      </div>
      <div className="rounded-xl border border-cyan-100 bg-white p-6 shadow-sm">
        <p className="mb-1 text-sm text-gray-600">En attente</p>
        <p className="text-3xl font-bold text-amber-600">{pendingCount}</p>
        <p className="mt-1 text-xs text-gray-500">{pendingToHandleCount} a traiter</p>
      </div>
    </div>
  );
}

export function GuestManagementFilters({
  searchTerm,
  filterStatus,
  showAddForm,
  onSearchChange,
  onFilterChange,
  onOpenAddForm,
}: Readonly<{
  searchTerm: string;
  filterStatus: InviteFilter;
  showAddForm: boolean;
  onSearchChange: (value: string) => void;
  onFilterChange: (value: InviteFilter) => void;
  onOpenAddForm: () => void;
}>) {
  return (
    <div className="rounded-xl border border-cyan-100 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Rechercher par nom ou email..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full rounded-lg border border-gray-200 py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={filterStatus}
            onChange={(e) => onFilterChange(e.target.value as InviteFilter)}
            className="rounded-lg border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          >
            <option value="all">Tous</option>
            <option value="participants">Participants</option>
            <option value="guests">Guests</option>
            <option value="participant_pending">Participants en attente</option>
            <option value="participant_accepted">Participants confirmes</option>
            <option value="guest_pending">Guests en attente</option>
            <option value="guest_accepted">Guests acceptes</option>
            <option value="guest_refused">Guests refuses</option>
          </select>
          {!showAddForm && (
            <button
              onClick={onOpenAddForm}
              className="whitespace-nowrap rounded-lg bg-gradient-to-r from-cyan-500 to-blue-500 px-4 py-2 text-white transition-all hover:shadow-lg"
            >
              <span className="inline-flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Ajouter
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function GuestManagementAddForm({
  newGuest,
  onNameChange,
  onEmailChange,
  onSubmit,
  onCancel,
}: Readonly<{
  newGuest: { name: string; email: string };
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
}>) {
  return (
    <div className="rounded-xl border border-cyan-200 bg-cyan-50 p-6">
      <form onSubmit={onSubmit} className="space-y-4">
        <h3 className="font-semibold text-gray-900">Nouvel Invite</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Nom complet *</label>
            <input
              type="text"
              required
              value={newGuest.name}
              onChange={(e) => onNameChange(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="Nom de l'invite"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              value={newGuest.email}
              onChange={(e) => onEmailChange(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="email@exemple.com"
            />
          </div>
        </div>
        <div className="flex gap-2">
          <button type="submit" className="flex-1 rounded-lg bg-cyan-500 px-4 py-2 text-white transition-colors hover:bg-cyan-600">
            Ajouter invite
          </button>
          <button type="button" onClick={onCancel} className="flex-1 rounded-lg bg-gray-200 px-4 py-2 text-gray-700 transition-colors hover:bg-gray-300">
            Annuler
          </button>
        </div>
      </form>
    </div>
  );
}

export function GuestManagementList({
  guests,
  onAccept,
  onRefuse,
  onDeleteGuest,
}: Readonly<{
  guests: Guest[];
  onAccept: (guestId: string) => void;
  onRefuse: (guestId: string) => void;
  onDeleteGuest: (guestId: string) => void;
}>) {
  return (
    <div className="space-y-3">
      {guests.length === 0 ? (
        <div className="rounded-xl border border-cyan-100 bg-white p-12 text-center shadow-sm">
          <p className="text-gray-500">Aucun invite trouve</p>
        </div>
      ) : (
        guests.map((guest) => (
          <div key={guest.id} className="rounded-xl border border-cyan-100 bg-white p-4 shadow-sm transition-all hover:border-cyan-300">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="mb-2 flex items-center gap-2">
                  <h4 className="font-semibold text-gray-900">{guest.name}</h4>
                  <span className={`rounded-full px-2 py-0.5 text-xs ${
                    guest.source === "participant"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-indigo-100 text-indigo-700"
                  }`}>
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
                {guest.status === "guest_pending" && (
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

                {guest.status === "guest_pending" && (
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

                <button onClick={() => onDeleteGuest(guest.id)} className="p-2 text-gray-400 transition-colors hover:text-red-500">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
