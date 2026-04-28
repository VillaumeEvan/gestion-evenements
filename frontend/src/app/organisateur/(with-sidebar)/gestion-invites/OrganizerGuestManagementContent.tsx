"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { GuestManagementAddForm } from "@/components/organisateur/guest-management/GuestManagementAddForm";
import { GuestManagementFilters } from "@/components/organisateur/guest-management/GuestManagementFilters";
import { GuestManagementHeader } from "@/components/organisateur/guest-management/GuestManagementHeader";
import { GuestManagementList } from "@/components/organisateur/guest-management/GuestManagementList";
import { GuestManagementStats } from "@/components/organisateur/guest-management/GuestManagementStats";
import {
  type Guest,
  type InviteFilter,
  type InviteStatus,
} from "@/components/organisateur/guest-management/types";

type RegistrationApiData = {
  registration_id: number;
  event_id: number;
  guest_uuid: string;
  registration_doc_path: string | null;
  registration_message: string | null;
  registration_status: string | null;
  registration_modified_at: string | null;
  registration_created_at: string | null;
};

type GuestApiData = {
  guest_uuid: string;
  guest_email: string;
  guest_name: string | null;
  guest_surname: string | null;
};

type EventMemberApiData = {
  user_uuid: string;
  user_email: string;
  user_name: string | null;
  user_role: string;
};

type UserApiData = {
  user_uuid: string;
  user_email: string;
  user_name: string | null;
};

type GuestListItem = Guest & {
  registrationId: number;
  guestUuid: string;
};

type EventApiData = {
  event_id: number;
  event_name: string | null;
  event_date_start: string | null;
  event_date_end: string | null;
  event_place: string | null;
};

export function OrganizerGuestManagementContent() {
  const searchParams = useSearchParams();
  const eventId = searchParams.get("id");

  const [guests, setGuests] = useState<GuestListItem[]>([]);
  const [eventData, setEventData] = useState<EventApiData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<InviteFilter>("all");
  const [newGuest, setNewGuest] = useState({
    email: "",
  });

  const loadGuests = useCallback(async () => {
    if (!eventId) {
      setError("Aucun événement sélectionné.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const [eventResponse, registrationsResponse, membersResponse] = await Promise.all([
        fetch(`/api/project/${eventId}`),
        fetch(`/api/event/${eventId}/registration`),
        fetch(`/api/project/${eventId}/member`),
      ]);

      if (!eventResponse.ok) {
        throw new Error("Impossible de charger l'événement.");
      }

      if (!registrationsResponse.ok) {
        throw new Error("Impossible de charger les inscriptions.");
      }

      if (!membersResponse.ok) {
        throw new Error("Impossible de charger les membres de l'événement.");
      }

      const eventResult = await eventResponse.json();
      setEventData(eventResult.data ?? null);

      const registrationsResult = await registrationsResponse.json();
      const registrations: RegistrationApiData[] = Array.isArray(registrationsResult.data)
        ? registrationsResult.data
        : [];

      const membersResult = await membersResponse.json();
      const eventMembers: EventMemberApiData[] = Array.isArray(membersResult.data)
        ? membersResult.data
        : [];

      const memberEntries: GuestListItem[] = eventMembers.map((member) => ({
        id: `member-${member.user_uuid}`,
        registrationId: 0,
        guestUuid: member.user_uuid,
        name: member.user_name?.trim() || member.user_email,
        email: member.user_email,
        source: "participant",
        status: "participant_accepted",
        invitationSent: false,
      }));

      const guestEntries: GuestListItem[] = await Promise.all(
        registrations.map(async (registration) => {
          const guestResponse = await fetch(`/api/guest/${registration.guest_uuid}`);

          if (!guestResponse.ok) {
            throw new Error(`Impossible de charger le guest ${registration.guest_uuid}.`);
          }

          const guestResult = await guestResponse.json();
          const guestData: GuestApiData = guestResult.data;

          return {
            id: String(registration.registration_id),
            registrationId: registration.registration_id,
            guestUuid: registration.guest_uuid,
            name:
              [guestData.guest_name, guestData.guest_surname]
                .filter(Boolean)
                .join(" ")
                .trim() || "Invite",
            email: guestData.guest_email ?? "",
            source: "guest" as const,
            status: mapRegistrationStatus(registration.registration_status),
            invitationSent: true,
          };
        })
      );

      setGuests([...memberEntries, ...guestEntries]);
    } catch (err) {
      console.error(err);
      setError("Erreur lors du chargement des invités.");
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    void loadGuests();
  }, [loadGuests]);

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

  const isPastEvent = useMemo(() => {
    const referenceDate = eventData?.event_date_end ?? eventData?.event_date_start;

    if (!referenceDate) return false;

    const parsedDate = new Date(referenceDate);

    if (Number.isNaN(parsedDate.getTime())) return false;

    return parsedDate < new Date();
  }, [eventData]);

  const canManageGuests = !isPastEvent;

  const handleAddGuest = async (e: React.SyntheticEvent) => {
    e.preventDefault();

    if (!canManageGuests) {
      setError("Cet événement est terminé : la gestion des invités est en lecture seule.");
      return;
    }

    if (!eventId) {
      setError("Aucun événement sélectionné.");
      return;
    }

    const trimmedEmail = newGuest.email.trim();

    if (!trimmedEmail) {
      setError("Merci de remplir l'email.");
      return;
    }

    try {
      setError(null);

      const usersResponse = await fetch("/api/user/");
      if (!usersResponse.ok) {
        throw new Error("Impossible de charger la liste des utilisateurs.");
      }

      const usersResult = await usersResponse.json();
      const users: UserApiData[] = Array.isArray(usersResult.data) ? usersResult.data : [];
      const existingUser = users.find(
        (user) => user.user_email.toLowerCase() === trimmedEmail.toLowerCase()
      );

      if (!existingUser) {
        setError(
          "Cet utilisateur n'existe pas dans la base de données. Seuls les utilisateurs enregistrés peuvent être ajoutés."
        );
        return;
      }

      const addMemberResponse = await fetch(`/api/project/${eventId}/member`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userUuid: existingUser.user_uuid,
          role: "member",
        }),
      });

      if (!addMemberResponse.ok) {
        const errorData = await addMemberResponse.json().catch(() => null);
        const errorMessage =
          errorData?.message || "Impossible d'ajouter l'utilisateur comme participant.";
        throw new Error(errorMessage);
      }

      setNewGuest({ email: "" });
      setShowAddForm(false);
      await loadGuests();
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Erreur lors de l'ajout du participant.");
    }
  };

  const handleAccept = async (guestId: string) => {
    if (!canManageGuests) {
      setError("Cet événement est terminé : la gestion des invités est en lecture seule.");
      return;
    }

    const guest = guests.find((item) => item.id === guestId);
    if (!guest) return;

    try {
      setError(null);

      const response = await fetch(`/api/registration/${guest.registrationId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registration_status: "accepted",
        }),
      });

      if (!response.ok) {
        throw new Error("Impossible d'accepter l'invité.");
      }

      await loadGuests();
    } catch (err) {
      console.error(err);
      setError("Erreur lors de l'acceptation.");
    }
  };

  const handleRefuse = async (guestId: string) => {
    if (!canManageGuests) {
      setError("Cet événement est terminé : la gestion des invités est en lecture seule.");
      return;
    }

    const guest = guests.find((item) => item.id === guestId);
    if (!guest) return;

    try {
      setError(null);

      const response = await fetch(`/api/registration/${guest.registrationId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registration_status: "refused",
        }),
      });

      if (!response.ok) {
        throw new Error("Impossible de refuser l'invité.");
      }

      await loadGuests();
    } catch (err) {
      console.error(err);
      setError("Erreur lors du refus.");
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-cyan-100 bg-white p-6 text-sm text-gray-700 shadow-sm">
        Chargement des invités...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-6 text-sm text-red-600 shadow-sm">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <GuestManagementHeader />

      {isPastEvent && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 shadow-sm">
          Cet événement est terminé.
        </div>
      )}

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
        readOnly={!canManageGuests}
        onSearchChange={setSearchTerm}
        onFilterChange={setFilterStatus}
        onOpenAddForm={() => setShowAddForm(true)}
      />

      {canManageGuests && showAddForm && (
        <GuestManagementAddForm
          newGuest={newGuest}
          onEmailChange={(value) => setNewGuest((prev) => ({ ...prev, email: value }))}
          onSubmit={handleAddGuest}
          onCancel={() => setShowAddForm(false)}
        />
      )}

      <GuestManagementList
        guests={filteredGuests}
        readOnly={!canManageGuests}
        onAccept={handleAccept}
        onRefuse={handleRefuse}
      />
    </div>
  );
}

function mapRegistrationStatus(status: string | null | undefined): InviteStatus {
  const normalized = (status ?? "").toLowerCase();

  if (normalized.includes("accept")) {
    return "guest_accepted";
  }

  if (normalized.includes("refus")) {
    return "guest_refused";
  }

  return "guest_pending";
}
