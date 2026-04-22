"use client";

import { useMemo, useState } from "react";
import { GuestManagementAddForm } from "@/components/organisateur/guest-management/GuestManagementAddForm";
import { GuestManagementFilters } from "@/components/organisateur/guest-management/GuestManagementFilters";
import { GuestManagementHeader } from "@/components/organisateur/guest-management/GuestManagementHeader";
import { GuestManagementList } from "@/components/organisateur/guest-management/GuestManagementList";
import { GuestManagementStats } from "@/components/organisateur/guest-management/GuestManagementStats";
import { type Guest, type InviteFilter } from "@/components/organisateur/guest-management/types";

const initialGuests: Guest[] = [
  {
    id: "1",
    name: "Invite 1",
    email: "invite1@example.com",
    source: "participant",
    status: "participant_accepted",
    invitationSent: true,
  },
  {
    id: "2",
    name: "Invite 2",
    email: "invite2@example.com",
    source: "participant",
    status: "participant_pending",
    invitationSent: true,
  },
  {
    id: "3",
    name: "Invite 3",
    email: "invite3@example.com",
    source: "guest",
    status: "guest_pending",
    invitationSent: true,
  },
  {
    id: "4",
    name: "Invite 4",
    email: "invite4@example.com",
    source: "guest",
    status: "guest_accepted",
    invitationSent: true,
  },
  {
    id: "5",
    name: "Invite 5",
    email: "invite5@example.com",
    source: "guest",
    status: "guest_refused",
    invitationSent: true,
  },
];

export default function OrganizerGuestManagementPage() {
  const [guests, setGuests] = useState<Guest[]>(initialGuests);
  const [showAddForm, setShowAddForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<InviteFilter>("all");
  const [newGuest, setNewGuest] = useState({
    name: "",
    email: "",
  });

  const filteredGuests = useMemo(
    () =>
      guests.filter((guest) => {
        const matchesSearch =
          guest.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          guest.email.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus =
          filterStatus === "all" ||
          (filterStatus === "participants" && guest.source === "participant") ||
          (filterStatus === "guests" && guest.source === "guest") ||
          guest.status === filterStatus;

        return matchesSearch && matchesStatus;
      }),
    [filterStatus, guests, searchTerm]
  );

  const totals = useMemo(() => {
    const totalEntries = guests.length;
    const participantsCount = guests.filter((guest) => guest.source === "participant").length;
    const guestsCount = guests.filter((guest) => guest.source === "guest").length;
    const pendingCount = guests.filter(
      (guest) => guest.status === "participant_pending" || guest.status === "guest_pending"
    ).length;
    const pendingToHandleCount = guests.filter(
      (guest) => guest.status === "guest_pending"
    ).length;

    return {
      totalEntries,
      participantsCount,
      guestsCount,
      pendingCount,
      pendingToHandleCount,
    };
  }, [guests]);

  const handleAddGuest = (e: React.SyntheticEvent) => {
    e.preventDefault();

    const idSeed = Date.now();

    setGuests((prev) => [
      ...prev,
      {
        id: String(idSeed),
        name: newGuest.name.trim() || "Invite",
        email: newGuest.email,
        source: "participant",
        status: "participant_pending",
        invitationSent: true,
      },
    ]);

    setNewGuest({ name: "", email: "" });
    setShowAddForm(false);
  };

  const handleAccept = (guestId: string) => {
    setGuests((prev) =>
      prev.map((guest) =>
        guest.id === guestId
          ? {
              ...guest,
              status: guest.source === "participant" ? "participant_accepted" : "guest_accepted",
            }
          : guest
      )
    );
  };

  const handleRefuse = (guestId: string) => {
    setGuests((prev) =>
      prev.map((guest) =>
        guest.id === guestId
          ? {
              ...guest,
              status: "guest_refused",
            }
          : guest
      )
    );
  };

  const handleDeleteGuest = (guestId: string) => {
    const shouldDelete = globalThis.confirm(
      "Voulez-vous vraiment supprimer ce participant ?"
    );

    if (!shouldDelete) {
      return;
    }

    setGuests((prev) => prev.filter((guest) => guest.id !== guestId));
  };

  return (
    <div className="space-y-6">
      <GuestManagementHeader />

      <GuestManagementStats
        totalEntries={totals.totalEntries}
        participantsCount={totals.participantsCount}
        guestsCount={totals.guestsCount}
        pendingCount={totals.pendingCount}
        pendingToHandleCount={totals.pendingToHandleCount}
      />

      <GuestManagementFilters
        searchTerm={searchTerm}
        filterStatus={filterStatus}
        showAddForm={showAddForm}
        onSearchChange={setSearchTerm}
        onFilterChange={setFilterStatus}
        onOpenAddForm={() => setShowAddForm(true)}
      />

      {showAddForm && (
        <GuestManagementAddForm
          newGuest={newGuest}
          onNameChange={(value) => setNewGuest((prev) => ({ ...prev, name: value }))}
          onEmailChange={(value) => setNewGuest((prev) => ({ ...prev, email: value }))}
          onSubmit={handleAddGuest}
          onCancel={() => setShowAddForm(false)}
        />
      )}

      <GuestManagementList
        guests={filteredGuests}
        onAccept={handleAccept}
        onRefuse={handleRefuse}
        onDeleteGuest={handleDeleteGuest}
      />
    </div>
  );
}
