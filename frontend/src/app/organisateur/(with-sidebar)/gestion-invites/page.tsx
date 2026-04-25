"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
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

function OrganizerGuestManagementContent() {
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
    name: "",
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

     const [eventResponse, registrationsResponse] = await Promise.all([
         fetch(`/api/project/${eventId}`),
         fetch(`/api/event/${eventId}/registration`),
     ]);

      if (!eventResponse.ok) {
        throw new Error("Impossible de charger l'événement.");
      }

      if (!registrationsResponse.ok) { 
       throw new Error("Impossible de charger les inscriptions.");
      }

      const eventResult = await eventResponse.json();
      setEventData(eventResult.data ?? null);

      const registrationsResult = await registrationsResponse.json();
      const registrations: RegistrationApiData[] = Array.isArray(registrationsResult.data)
        ? registrationsResult.data
        : [];

      const guestsDetailed = await Promise.all(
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
            name: [guestData.guest_name, guestData.guest_surname].filter(Boolean).join(" ").trim() || "Invite",
            email: guestData.guest_email ?? "",
            source: "guest" as const,
            status: mapRegistrationStatus(registration.registration_status),
            invitationSent: true,
          };
        })
      );

      setGuests(guestsDetailed);
    } catch (err) {
      console.error(err);
      setError("Erreur lors du chargement des invités.");
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    loadGuests();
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

  const handleAddGuest = async (e: React.SyntheticEvent) => {
    e.preventDefault();

    if (isPastEvent) {
       setError("Cet événement est terminé : la gestion des invités est en lecture seule.");
       return;
    }

    if (!eventId) {
      setError("Aucun événement sélectionné.");
      return;
    }

    const trimmedName = newGuest.name.trim();
    const trimmedEmail = newGuest.email.trim();

    if (!trimmedName || !trimmedEmail) {
      setError("Merci de remplir le nom et l'email.");
      return;
    }

    const [guest_name, ...rest] = trimmedName.split(/\s+/);
    const guest_surname = rest.join(" ") || "-";

    try {
      setError(null);

      const createGuestResponse = await fetch("/api/guest/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guest_email: trimmedEmail,
          guest_name,
          guest_surname,
        }),
      });

      if (!createGuestResponse.ok) {
        throw new Error("Impossible de créer le guest.");
      }

      const createGuestResult = await createGuestResponse.json();
      const guestUuid = createGuestResult?.data?.guest_uuid;

      if (!guestUuid) {
        throw new Error("guest_uuid manquant après création.");
      }

      const createRegistrationResponse = await fetch(
        `/api/event/${eventId}/registration/${guestUuid}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            registration_doc_path: "",
            registration_message: "",
          }),
        }
      );

      if (!createRegistrationResponse.ok) {
        throw new Error("Impossible de créer l'inscription.");
      }

      setNewGuest({ name: "", email: "" });
      setShowAddForm(false);
      await loadGuests();
    } catch (err) {
      console.error(err);
      setError("Erreur lors de l'ajout de l'invité.");
    }
  };

  const handleAccept = async (guestId: string) => {

    if (isPastEvent) {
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

   if (isPastEvent) {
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

  const handleDeleteGuest = async () => {

    if (isPastEvent) {
      setError("Cet événement est terminé : la gestion des invités est en lecture seule.");
      return;
    }

    setError("Suppression non branchée pour le moment : le backend supprime le guest globalement, pas seulement l'inscription de cet événement.");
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
        readOnly={isPastEvent}
        onSearchChange={setSearchTerm}
        onFilterChange={setFilterStatus}
        onOpenAddForm={() => setShowAddForm(true)}
       />

      {!isPastEvent && showAddForm && (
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
        readOnly={isPastEvent}
        onAccept={handleAccept}
        onRefuse={handleRefuse}
        onDeleteGuest={handleDeleteGuest}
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

export default function OrganizerGuestManagementPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-cyan-100 bg-white p-6 text-sm text-gray-700 shadow-sm">
          Chargement des invités...
        </div>
      }
    >
      <OrganizerGuestManagementContent />
    </Suspense>
  );
}