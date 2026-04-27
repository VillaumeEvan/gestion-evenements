import { OrganizerFormActions } from "../common/OrganizerFormActions";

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
              className="w-full rounded-lg text-gray-700 border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="Nom de l'invite"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              value={newGuest.email}
              onChange={(e) => onEmailChange(e.target.value)}
              className="w-full rounded-lg text-gray-700 border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="email@exemple.com"
            />
          </div>
        </div>
        <OrganizerFormActions onCancel={onCancel} submitLabel="Ajouter invite" />
      </form>
    </div>
  );
}
