'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Clock } from 'lucide-react';
import Button from '@/components/Participant/Button';
import Header from '@/components/Participant/Header';
import Image from 'next/image';
import SidebarInscription from '@/components/Participant/SidebarInscription';


type ScheduleItem = {
  id: string;
  time: string;
  duration: string;
  activity: string;
  description: string;
};


type Activity = {
  activity_id: number;
  event_id: number;
  activity_name: string;
  activity_description: string | null;
  activity_start: string | null; 
  activity_end: string | null;
  activity_created_at: string;
  activity_modified_at: string | null;
};

interface Event {
  event_id: number;
  event_name: string;
  event_description: string;
  event_date_start: string;
  event_date_end: string;
  event_place: string;
  event_max_regist_number: number;
  registration_date_start: string;
  registration_date_end: string;
  registeredCount: number;
}

function getEventStatus(event: Event): 'open' | 'closed' | 'full' {
  const now = new Date();
  const registrationEnd = new Date(event.registration_date_end);
  const registrationStart = new Date(event.registration_date_start);
  const isFull =
    event.event_max_regist_number !== -1 &&
    event.registeredCount >= event.event_max_regist_number;
  if (isFull) return 'full';
  if (now > registrationEnd || now < registrationStart) return 'closed';
  return 'open';
}

// Formate une date ISO en "HH:MM"
function formatTime(isoString: string | null): string {
  if (!isoString) return '—';
  const date = new Date(isoString);
  return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}
 
// Calcule la durée entre deux dates ISO 
function formatDuration(start: string | null, end: string | null): string {
  if (!start || !end) return '';
  const diffMs = new Date(end).getTime() - new Date(start).getTime();
  if (diffMs <= 0) return '';
  const totalMinutes = Math.round(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}min`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h${String(minutes).padStart(2, '0')}`;
}
 
// Convertit une Activity en ScheduleItem pour l'affichage
function mapActivityToScheduleItem(activity: Activity): ScheduleItem {
  return {
    id: String(activity.activity_id),
    time: formatTime(activity.activity_start),
    duration: formatDuration(activity.activity_start, activity.activity_end),
    activity: activity.activity_name,
    description: activity.activity_description ?? '',
  };
}


function ProgrammeTimeline({ schedule }: { schedule: ScheduleItem[] }) {
  return (
    <div className="rounded-2xl border border-cyan-100 bg-white p-6 shadow-sm w-full">
      <div className="relative">
        {schedule.map((item, index) => (
          <div key={item.id} className="relative flex gap-4 pb-6">

            {/* Icône + ligne verticale */}
            <div className="flex flex-col items-center">
              <div className="z-10 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 text-white shadow-md">
                <Clock className="h-4 w-4" />
              </div>
              {index < schedule.length - 1 && (
                <div className="mt-2 h-full w-0.5 bg-gradient-to-b from-cyan-300 to-blue-300" />
              )}
            </div>

            {/* Contenu */}
            <div className="-mt-1 flex-1">
              <div className="rounded-lg border border-cyan-200 bg-gradient-to-r from-cyan-50 to-blue-50 p-4">
                <div className="mb-2">
                  <div className="mb-1 flex items-center gap-2">
                    <span className="text-lg font-bold text-cyan-600">{item.time}</span>
                    {item.duration && (
                      <span className="rounded-full bg-white px-2 py-0.5 text-xs text-gray-600">
                        {item.duration}
                      </span>
                    )}
                  </div>
                  <h4 className="text-base font-semibold text-gray-900">{item.activity}</h4>
                </div>
                {item.description && (
                  <p className="text-xs text-gray-600">{item.description}</p>
                )}
              </div>
            </div>

          </div>
        ))}
      </div>
    </div>
  );
}

// Page principale
export default function ProgrammePage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params?.id as string;
 
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
 
  useEffect(() => {
    if (!eventId) return;
 
    const fetchAll = async () => {
      setLoading(true);
      setError(null);
 
      try {
        // 1. Activités
        const activitiesRes = await fetch(`/api/event/${eventId}/activity`);
        if (!activitiesRes.ok) {
          const body = await activitiesRes.json().catch(() => ({}));
          throw new Error(body.message ?? `Erreur ${activitiesRes.status}`);
        }
        const activitiesJson = await activitiesRes.json();
        const activities: Activity[] = activitiesJson.data ?? [];
        setSchedule(activities.map(mapActivityToScheduleItem));
 
        // 2. Données de l'event (pour le status du bouton)
        const eventRes = await fetch(`/api/project/${eventId}`);
        const eventJson = await eventRes.json();
        if (!eventRes.ok) {
          throw new Error(eventJson?.message ?? `Erreur ${eventRes.status}`);
        }
        const eventInfo = eventJson.data ?? eventJson;
 
        // 3. Nombre d'inscrits
        let registeredCount = 0;
        const regRes = await fetch(`/api/event/${eventId}/registration`);
        if (regRes.ok) {
          const regJson = await regRes.json();
          registeredCount = regJson.data ? regJson.data.length : 0;
        }
 
        setEvent({ ...eventInfo, registeredCount });
 
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Une erreur est survenue.');
      } finally {
        setLoading(false);
      }
    };
 
    fetchAll();
  }, [eventId]);
 
  const status = event ? getEventStatus(event) : 'closed';
 
  return (
    <div className="min-h-screen" style={{ backgroundColor: '#EDFBFF' }}>
      <Header />
 
      <div className="max-w-7xl mx-auto px-6 py-8">
 
        {/* Bouton Retour */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-6 font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour
        </button>
 
        {/* Layout principal */}
        <div className="flex gap-8 items-start">
 
          {/* Colonne gauche : en-tête + timeline */}
          <div className="flex-1 min-w-0">
 
            {/* En-tête */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
              <h2 className="text-xl font-bold text-gray-900">
                Programme de l&apos;événement
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Chronologie détaillée de l&apos;événement
              </p>
            </div>
 
            {/* Timeline */}
            {loading ? (
              <div className="flex justify-center py-16 text-gray-400">
                Chargement du programme...
              </div>
            ) : error ? (
              <div className="bg-white rounded-2xl border border-red-100 shadow-sm p-12 text-center text-red-400">
                {error}
              </div>
            ) : schedule.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center text-gray-400">
                Aucun programme disponible pour cet événement.
              </div>
            ) : (
              <ProgrammeTimeline schedule={schedule} />
            )}
          </div>
 
          {/* Colonne droite : sidebar avec status réel */}
          {event && (
            <SidebarInscription eventId={event.event_id} status={status} />
          )}
        </div>
      </div>
    </div>
  );
}