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
