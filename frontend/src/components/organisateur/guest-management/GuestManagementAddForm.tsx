import { OrganizerFormActions } from "../common/OrganizerFormActions";

export function GuestManagementAddForm({
  newGuest,
  onEmailChange,
  onSubmit,
  onCancel,
}: Readonly<{
  newGuest: { email: string };
  onEmailChange: (value: string) => void;
  onSubmit: (e: React.SyntheticEvent) => void;
  onCancel: () => void;
}>) {
  return (
    <div className="rounded-xl border border-cyan-200 bg-cyan-50 p-6">
      <form onSubmit={onSubmit} className="space-y-4">
        <h3 className="font-semibold text-gray-900">Ajouter un participant</h3>
        <div>
          <label htmlFor="guest-email" className="mb-1 block text-sm font-medium text-gray-700">
            Email *
          </label>
          <input
            id="guest-email"
            type="email"
            required
            value={newGuest.email}
            onChange={(e) => onEmailChange(e.target.value)}
            className="w-full rounded-lg text-gray-700 border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
            placeholder="email@exemple.com"
          />
        </div>
        <OrganizerFormActions onCancel={onCancel} submitLabel="Ajouter participant" />
      </form>
    </div>
  );
}
