'use client';

import { useRouter } from 'next/navigation';
import { Calendar, Clock, MapPin, Users, ArrowLeft } from 'lucide-react';
import Header from '@/components/Participant/Header';
import SidebarInscription from '@/components/Participant/SidebarInscription';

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

function getEventStatus(event: Event): 'open' | 'closed' | 'full' {
  const now = new Date();
  const registrationEnd = new Date(event.registration_date_end);
  const isFull = event.event_max_regist_number !== -1 &&
                 event.registeredCount >= event.event_max_regist_number;
  if (isFull) return 'full';
  if (now > registrationEnd) return 'closed';
  return 'open';
}


const MOCK_EVENT: Event = {
  event_id: 1,
  event_name: "Conférence IA & Société",
  event_description: "Une description détaillée de l'événement, le thème, les objectifs, le public concerné ainsi que les activités prévues et les intervenants. Cette conférence réunira des experts de renom pour explorer l'impact grandissant de l'intelligence artificielle sur notre quotidien, nos métiers et nos sociétés.",
  event_date_start: '2026-03-23',
  event_date_end: '2026-03-24',
  event_place: 'Blablabala, Lyon',
  event_max_regist_number: 100,
  registration_date_start: '2026-02-01',
  registration_date_end: '2026-03-30',
  registeredCount: 65,
};

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  }).replace(/^\w/, c => c.toUpperCase());
}

export default function EventDetailsPage() {
  const router = useRouter();
  const event = MOCK_EVENT;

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