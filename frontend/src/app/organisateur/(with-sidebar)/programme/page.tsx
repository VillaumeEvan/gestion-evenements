"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ProgrammeAddButton } from "@/components/organisateur/programme/ProgrammeAddButton";
import { ProgrammeAddForm } from "@/components/organisateur/programme/ProgrammeAddForm";
import { ProgrammeHeader } from "@/components/organisateur/programme/ProgrammeHeader";
import { ProgrammeTimeline } from "@/components/organisateur/programme/ProgrammeTimeline";
import { type ScheduleItem } from "@/components/organisateur/programme/types";
import { useOrganizerAuth } from "@/components/organisateur/auth/OrganizerAuthState";

type EventApiData = {
  event_id: number;
  event_name: string | null;
  event_date_start: string | null;
  event_date_end: string | null;
  event_place: string | null;
  event_description: string | null;
  is_cancelled: boolean;
  is_published: boolean;
  registration_date_start: string | null;
  registration_date_end: string | null;
  event_max_regist_number: number | null;
  event_created_at: string | null;
  event_modified_at: string | null;
};

type ActivityRow = {
  activity_id: number;
  event_id: number;
  activity_name: string;
  activity_description: string | null;
  activity_start: string | null;
  activity_end: string | null;
  activity_created_at: string | null;
  activity_modified_at: string | null;
};

function OrganizerProgrammeContent() {
  const searchParams = useSearchParams();
  const eventId = searchParams.get("id");
  const {
    session: { role },
  } = useOrganizerAuth();

  const [eventData, setEventData] = useState<EventApiData | null>(null);
  const [activityRows, setActivityRows] = useState<ActivityRow[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activitiesLoading, setActivitiesLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [newItem, setNewItem] = useState<Omit<ScheduleItem, "id">>({
    time: "",
    activity: "",
    duration: "",
    description: "",
  });

  const loadActivities = useCallback(async () => {
    if (!eventId) {
      setError("Aucun événement sélectionné.");
      setLoading(false);
      return;
    }

    try {
      setActivitiesLoading(true);
      setError(null);

      const response = await fetch(`/api/event/${eventId}/activity`);
      if (!response.ok) {
        throw new Error("Impossible de charger le programme.");
      }

      const result = await response.json();
      setActivityRows(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      console.error(err);
      setError("Erreur lors du chargement du programme.");
    } finally {
      setActivitiesLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    async function loadBase() {
      if (!eventId) {
        setError("Aucun événement sélectionné.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const [eventResponse, activitiesResponse] = await Promise.all([
          fetch(`/api/project/${eventId}`),
          fetch(`/api/event/${eventId}/activity`),
        ]);

        if (!eventResponse.ok) {
          throw new Error("Impossible de charger l'événement.");
        }

        if (!activitiesResponse.ok) {
          throw new Error("Impossible de charger le programme.");
        }

        const eventResult = await eventResponse.json();
        const activitiesResult = await activitiesResponse.json();

        setEventData(eventResult.data ?? null);
        setActivityRows(Array.isArray(activitiesResult.data) ? activitiesResult.data : []);
      } catch (err) {
        console.error(err);
        setError("Erreur lors du chargement du programme.");
      } finally {
        setLoading(false);
      }
    }

    loadBase();
  }, [eventId]);

  const schedule = useMemo(() => {
    return [...activityRows]
      .sort((a, b) => {
        const aTime = a.activity_start ? new Date(a.activity_start).getTime() : 0;
        const bTime = b.activity_start ? new Date(b.activity_start).getTime() : 0;
        return aTime - bTime;
      })
      .map((row) => ({
        id: String(row.activity_id),
        time: row.activity_start ? toHourMinute(row.activity_start) : "Heure inconnue",
        activity: row.activity_name ?? "Activité",
        duration: formatDuration(row.activity_start, row.activity_end),
        description: row.activity_description ?? "",
      }));
  }, [activityRows]);

  const formattedEventDate = eventData?.event_date_start
    ? new Date(eventData.event_date_start).toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : "Date inconnue";

  const formattedEventPlace = eventData?.event_place ?? "Lieu inconnu";

  const isPastEvent = useMemo(() => {
   const referenceDate = eventData?.event_date_end ?? eventData?.event_date_start;

   if (!referenceDate) return false;

   const parsedDate = new Date(referenceDate);

   if (Number.isNaN(parsedDate.getTime())) return false;

   return parsedDate < new Date();
  }, [eventData]);

  const canManageProgram = role === "event_manager" && !isPastEvent;

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!canManageProgram) {
       setError("Vous n'avez pas les droits pour modifier le programme.");
     return;
    }

    if (!eventId) {
      setError("Aucun événement sélectionné.");
      return;
    }

    if (!newItem.activity.trim()) {
      setError("Le nom de l'activité est obligatoire.");
      return;
    }

    try {
      setError(null);

      const eventDate = getEventDateForProgramme(eventData?.event_date_start);
      const startIso = combineDateAndTime(eventDate, newItem.time);
      const durationMinutes = parseDurationToMinutes(newItem.duration);
      const endIso = addMinutesToLocalDateTime(startIso, durationMinutes);

      const response = await fetch(`/api/event/${eventId}/activity`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          activity_name: newItem.activity,
          activity_description: newItem.description || null,
          activity_start: startIso,
          activity_end: endIso,
        }),
      });

      if (!response.ok) {
        throw new Error("Impossible d'ajouter l'activité.");
      }

      setNewItem({ time: "", activity: "", duration: "", description: "" });
      setShowAddForm(false);
      await loadActivities();
    } catch (err) {
      console.error(err);
      setError("Erreur lors de la création de l'activité.");
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (!canManageProgram) {
      setError("Vous n'avez pas les droits pour modifier le programme.");
    return;
   }
    try {
      setError(null);

      const response = await fetch(`/api/activity/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Impossible de supprimer l'activité.");
      }

      await loadActivities();
    } catch (err) {
      console.error(err);
      setError("Erreur lors de la suppression de l'activité.");
    }
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-cyan-100 bg-white p-6 text-sm text-gray-700 shadow-sm">
        Chargement du programme...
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
      <ProgrammeHeader />

      {eventData && (
        <div className="rounded-xl border border-cyan-100 bg-white p-4 text-sm text-gray-700 shadow-sm">
          <p className="font-semibold text-gray-900">
            {eventData.event_name ?? "Événement"}
          </p>
          <p>
            {formattedEventPlace} · {formattedEventDate}
          </p>
        </div>
      )}

      {isPastEvent && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 shadow-sm">
           Cet événement est terminé.
        </div>
      )}

    {canManageProgram && !showAddForm && (
  <ProgrammeAddButton onClick={() => setShowAddForm(true)} />
)}

{canManageProgram && showAddForm && (
  <ProgrammeAddForm
    newItem={newItem}
    onTimeChange={(value) => setNewItem((prev) => ({ ...prev, time: value }))}
    onDurationChange={(value) =>
      setNewItem((prev) => ({ ...prev, duration: value }))
    }
    onActivityChange={(value) =>
      setNewItem((prev) => ({ ...prev, activity: value }))
    }
    onDescriptionChange={(value) =>
      setNewItem((prev) => ({ ...prev, description: value }))
    }
    onSubmit={handleAddItem}
    onCancel={() => setShowAddForm(false)}
  />
)}

      {activitiesLoading ? (
        <div className="rounded-xl border border-cyan-100 bg-white p-6 text-sm text-gray-700 shadow-sm">
          Chargement des activités...
        </div>
      ) : schedule.length === 0 ? (
        <div className="rounded-xl border border-cyan-100 bg-white p-6 text-sm text-gray-700 shadow-sm">
          Aucune activité pour cet événement pour le moment.
        </div>
      ) : (
        <ProgrammeTimeline schedule={schedule} onDeleteItem={handleDeleteItem} readOnly={!canManageProgram} />
      )}
    </div>
  );
}

function combineDateAndTime(dateIso: string, timeHHmm: string): string {
  const safeTime = timeHHmm || "00:00";
  return `${dateIso}T${safeTime}:00`;
}

function getEventDateForProgramme(eventDateStart: string | null | undefined): string {
  if (!eventDateStart) {
    return new Date().toISOString().slice(0, 10);
  }

  return new Date(eventDateStart).toISOString().slice(0, 10);
}

function toHourMinute(dateIso: string): string {
  if (!dateIso) {
    return "Heure inconnue";
  }

  const normalized = dateIso.replace(" ", "T");
  return normalized.slice(11, 16);
}

function isPositiveIntegerText(value: string): boolean {
  return value.length > 0 && [...value].every((char) => char >= "0" && char <= "9");
}

function parseDurationToMinutes(value: string): number {
  const normalized = value.trim().toLowerCase();

  if (!normalized) {
    return 60;
  }

  const compactValue = normalized.replaceAll(" ", "");

  if (isPositiveIntegerText(compactValue)) {
    return Number(compactValue);
  }

  let remaining = compactValue;
  let total = 0;

  const hourIndex = remaining.indexOf("h");
  if (hourIndex > 0) {
    const hourPart = remaining.slice(0, hourIndex);

    if (isPositiveIntegerText(hourPart)) {
      total += Number(hourPart) * 60;
      remaining = remaining.slice(hourIndex + 1);
    }
  }

  const minuteIndex = remaining.indexOf("min");
  if (minuteIndex > 0) {
    const minutePart = remaining.slice(0, minuteIndex);

    if (isPositiveIntegerText(minutePart)) {
      total += Number(minutePart);
    }
  }

  return total > 0 ? total : 60;
}

function formatDuration(
  startIso: string | null | undefined,
  endIso: string | null | undefined
): string {
  if (!startIso || !endIso) {
    return "Durée inconnue";
  }

  const diffMinutes = Math.max(
    1,
    Math.round((new Date(endIso).getTime() - new Date(startIso).getTime()) / 60000)
  );

  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;

  if (hours > 0 && minutes > 0) {
    return `${hours}h ${minutes}min`;
  }

  if (hours > 0) {
    return `${hours}h`;
  }

  return `${minutes} min`;
}

export default function OrganizerProgrammePage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-cyan-100 bg-white p-6 text-sm text-gray-700 shadow-sm">
          Chargement du programme...
        </div>
      }
    >
      <OrganizerProgrammeContent />
    </Suspense>
  );  
}
function addMinutesToLocalDateTime(dateTimeIso: string, minutesToAdd: number): string {
  const date = new Date(dateTimeIso);
  date.setMinutes(date.getMinutes() + minutesToAdd);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
}