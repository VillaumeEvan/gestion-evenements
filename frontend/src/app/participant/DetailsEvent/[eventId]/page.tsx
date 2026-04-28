'use client';

import { useRouter, useParams } from 'next/navigation';
import { Calendar, Clock, MapPin, Users, ArrowLeft } from 'lucide-react';
import Header from '@/components/Participant/Header';
import SidebarInscription from '@/components/Participant/SidebarInscription';
import { useState, useEffect } from 'react';

// ─── Types alignés sur le schéma BD ──────────────────────────────────────────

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

function parseLocalDate(dateStr: string): Date {
  const clean = dateStr.replace('Z', '').split('.')[0];
  const [datePart, timePart] = clean.split('T');
  const [year, month, day] = datePart.split('-').map(Number);
  const [hours, minutes, seconds] = (timePart || '00:00:00').split(':').map(Number);
  return new Date(year, month - 1, day, hours, minutes, seconds);
}

function getEventStatus(event: Event): 'open' | 'closed' | 'full' {
  const now = new Date();
  const registrationEnd = parseLocalDate(event.registration_date_end);
  const registrationStart = parseLocalDate(event.registration_date_start);
  const isFull = event.event_max_regist_number !== -1 &&
                 event.registeredCount >= event.event_max_regist_number;
  if (isFull) return 'full';
  if (now > registrationEnd) return 'closed';
  if (now < registrationStart) return 'closed';
  return 'open';
}

function formatDate(dateStr: string): string {
  const date = parseLocalDate(dateStr);
  return date.toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  }).replace(/^\w/, c => c.toUpperCase());
}

export default function EventDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = Array.isArray(params?.eventId)
    ? params.eventId[0]
    : params.eventId;

  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchEventData() {
      try {
        setLoading(true);
        setError(null);

        const eventRes = await fetch(`/api/project/${eventId}`);
        const rawData = await eventRes.json();

        console.log("Réponse brute du serveur (Project):", rawData);

        if (!eventRes.ok) {
          throw new Error(rawData?.message || rawData?.details || "Erreur API événement");
        }

        const eventInfo = rawData.data ?? rawData;
        console.log("registration_date_end:", eventInfo.registration_date_end);

        if (!eventInfo || Object.keys(eventInfo).length === 0) {
          throw new Error("L'événement n'existe pas dans la base de données.");
        }

        // 2. Récupération du nombre d'inscriptions
        const regRes = await fetch(`/api/event/${eventId}/registration`);
        let count = 0;
        if (regRes.ok) {
          const regJson = await regRes.json();
          count = regJson.data ? regJson.data.length : 0;
        }

        // 3. Mise à jour de l'état avec fusion
        setEvent({
          ...eventInfo,
          registeredCount: count,
        });

      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Erreur';
        setError(message);
      } finally {
        setLoading(false);
      }
    }

    if (eventId) fetchEventData();
  }, [eventId]);



  if (error) return (
    <div className="min-h-screen flex items-center justify-center bg-[#EDFBFF]">
      <p className="text-red-500 font-bold">Erreur : {error}</p>
    </div>
  );

  if (!event) return (
    <div className="min-h-screen flex items-center justify-center bg-[#EDFBFF]">
      <p className="text-red-500 font-bold">Événement introuvable</p>
    </div>
  );

  const status = getEventStatus(event);
  const pct = event.event_max_regist_number === -1 ? 0
    : Math.round((event.registeredCount / event.event_max_regist_number) * 100);

  return (
    <div className="min-h-screen bg-[#EDFBFF]">
      <Header />

      <div className="max-w-7xl mx-auto px-6 py-8">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-6 cursor-pointer group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-medium">Retour</span>
        </button>

        <div className="flex gap-6 items-start">

          <div className="flex-1 flex flex-col gap-4">

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h1 className="text-xl font-extrabold text-gray-900 mb-2">{event.event_name}</h1>
              <p className="text-sm text-gray-500 leading-relaxed">{event.event_description}</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
              <h2 className="text-base font-extrabold text-gray-900 mb-5">Détails de l&apos;événement</h2>

              <div className="grid grid-cols-2 gap-x-6 gap-y-5">
                {[
                  { icon: <Calendar className="w-4 h-4 text-blue-500" />, label: 'Date',                         value: formatDate(event.event_date_start) },
                  { icon: <Clock    className="w-4 h-4 text-blue-500" />, label: "Fin de l'événement",           value: formatDate(event.event_date_end) },
                  { icon: <MapPin   className="w-4 h-4 text-blue-500" />, label: 'Adresse',                      value: event.event_place },
                  { icon: <Users    className="w-4 h-4 text-blue-500" />, label: 'Date limite des inscriptions', value: formatDate(event.registration_date_end) },
                ].map(({ icon, label, value }) => (
                  <div key={label} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 bg-blue-50">
                      {icon}
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                      <p className="text-sm font-bold text-gray-800">{value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {event.event_max_regist_number !== -1 && (
                <div className="mt-6">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs text-gray-400">Places réservées</p>
                    <p className="text-xs font-semibold text-gray-700">{event.registeredCount}/{event.event_max_regist_number}</p>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${Math.min(pct, 100)}%`, background: 'linear-gradient(to right, #00B8DB, #2B7FFF)' }} />
                  </div>
                </div>
              )}
            </div>
          </div>

          <SidebarInscription eventId={event.event_id} status={status} />
        </div>
      </div>
    </div>
  );
}