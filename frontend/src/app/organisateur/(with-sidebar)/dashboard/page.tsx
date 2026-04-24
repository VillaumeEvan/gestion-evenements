"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CircleStar, IdCardLanyard, SquareCheckBig, Users } from "lucide-react";
import { OrganizerDashboardActivity } from "@/components/organisateur/dashboard/OrganizerDashboardActivity";
import { OrganizerDashboardProgress } from "@/components/organisateur/dashboard/OrganizerDashboardProgress";
import { OrganizerDashboardStats } from "@/components/organisateur/dashboard/OrganizerDashboardStats";
import { OrganizerDashboardTasks } from "@/components/organisateur/dashboard/OrganizerDashboardTasks";
import { OrganizerDashboardWelcome } from "@/components/organisateur/dashboard/OrganizerDashboardWelcome";
import {
  type DashboardActivity,
  type DashboardStat,
  type DashboardTask,
  type OrganizerEvent,
} from "@/components/organisateur/dashboard/types";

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

type EventApiResponse = {
  success: boolean;
  data: EventApiData;
};

function OrganizerDashboardContent() {
  const searchParams = useSearchParams();
  const eventId = searchParams.get("id");

  const [eventData, setEventData] = useState<EventApiData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadEvent() {
      if (!eventId) {
        setError("Aucun événement sélectionné.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/project/${eventId}`);
        if (!response.ok) {
          throw new Error("Impossible de charger l'événement.");
        }

        const result: EventApiResponse = await response.json();
        setEventData(result.data);
      } catch (err) {
        console.error(err);
        setError("Erreur lors du chargement du dashboard.");
      } finally {
        setLoading(false);
      }
    }

    loadEvent();
  }, [eventId]);

  const currentEvent = useMemo<OrganizerEvent>(
    () => ({
      name: eventData?.event_name ?? "Nom de l'événement",
      date: eventData?.event_date_start ?? "Date inconnue",
      location: eventData?.event_place ?? "Lieu inconnu",
    }),
    [eventData]
  );

  const stats = useMemo<DashboardStat[]>(
    () => [
      {
        label: "Invites",
        value: "0",
        subtext: "A brancher",
        icon: Users,
        color: "from-cyan-400 to-cyan-500",
      },
      {
        label: "Rating",
        value: "0/5",
        subtext: "A brancher",
        icon: CircleStar,
        color: "from-sky-400 to-sky-500",
      },
      {
        label: "Staff totale",
        value: "0",
        subtext: "A brancher",
        icon: IdCardLanyard,
        color: "from-blue-400 to-blue-500",
      },
      {
        label: "Taches en attente",
        value: "0",
        subtext: "A brancher",
        icon: SquareCheckBig,
        color: "from-cyan-500 to-blue-500",
      },
    ],
    []
  );

  const recentActivity = useMemo<DashboardActivity[]>(
    () => [
      {
        action: "Activité récente à brancher",
        time: "Bientôt",
      },
    ],
    []
  );

  const upcomingTasks = useMemo<DashboardTask[]>(
    () => [
      {
        task: "Tâches à brancher",
        date: eventData?.event_date_start ?? "Date inconnue",
      },
    ],
    [eventData]
  );

  const progressItems = useMemo(
    () => [
      {
        label: "Planification generale",
        value: "0%",
        widthPercent: 0,
      },
      {
        label: "Confirmation des invites",
        value: "0%",
        widthPercent: 0,
      },
      {
        label: "Equipes en place",
        value: "0%",
        widthPercent: 0,
      },
    ],
    []
  );

  if (loading) {
    return (
      <div className="rounded-2xl border border-cyan-100 bg-white p-6 text-slate-500">
        Chargement du dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white p-6 text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <OrganizerDashboardWelcome userName="Nom utilisateur" event={currentEvent} />
      <OrganizerDashboardStats stats={stats} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <OrganizerDashboardTasks tasks={upcomingTasks} />
        <OrganizerDashboardActivity activities={recentActivity} />
      </div>

      <OrganizerDashboardProgress items={progressItems} />
    </div>
  );
}

export default function OrganizerDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-cyan-100 bg-white p-6 text-slate-500">
          Chargement du dashboard...
        </div>
      }
    >
      <OrganizerDashboardContent />
    </Suspense>
  );
}