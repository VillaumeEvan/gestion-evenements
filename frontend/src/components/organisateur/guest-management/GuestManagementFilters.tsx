import { Plus, Search } from "lucide-react";
import { OrganizerPrimaryButton } from "../common/OrganizerPrimaryButton";
import { type InviteFilter } from "./types";

export function GuestManagementFilters({
  searchTerm,
  filterStatus,
  showAddForm,
  readOnly = false,
  onSearchChange,
  onFilterChange,
  onOpenAddForm,
}: Readonly<{
  searchTerm: string;
  filterStatus: InviteFilter;
  showAddForm: boolean;
  readOnly?: boolean;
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
            className="w-full rounded-lg text-gray-700 border border-gray-200 py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={filterStatus}
            onChange={(e) => onFilterChange(e.target.value as InviteFilter)}
            className="rounded-lg text-gray-700 border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500"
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

          {!readOnly && !showAddForm && (
            <OrganizerPrimaryButton
              onClick={onOpenAddForm}
              fullWidth={false}
              className="whitespace-nowrap rounded-lg px-4 py-2"
            >
              <span className="inline-flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Ajouter
              </span>
            </OrganizerPrimaryButton>
          )}
        </div>
      </div>
    </div>
  );
}