'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, Clock } from 'lucide-react';
import Button from '@/components/Participant/Button';
import Header from '@/components/Participant/Header';
import Image from 'next/image';

type ScheduleItem = {
  id: string;
  time: string;
  duration: string;
  activity: string;
  description: string;
};

const MOCK_SCHEDULE: ScheduleItem[] = [
  {
    id: '1',
    time: '09:00',
    duration: '1h',
    activity: 'Accueil des participants',
    description: 'Arriver tôt',
  },
  {
    id: '2',
    time: '10:00',
    duration: '2h',
    activity: 'Conférence principale',
    description: 'Salle A - Bâtiment principal',
  },
  {
    id: '3',
    time: '12:00',
    duration: '1h',
    activity: 'Pause déjeuner',
    description: 'Buffet inclus',
  },
  {
    id: '4',
    time: '13:00',
    duration: '1h30',
    activity: 'Ateliers en groupe',
    description: "Choisir votre atelier à l'avance",
  },
  {
    id: '5',
    time: '14:30',
    duration: '1h',
    activity: 'Table ronde',
    description: 'Échanges avec les intervenants',
  },
];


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


function ProgrammeSidebar({ eventId }: { eventId: string }) {
  const router = useRouter();

  return (
    <div className="w-80 flex-shrink-0 sticky top-24">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col items-center gap-5">
        <h3 className="text-xl font-extrabold text-gray-900 text-center">
          S&apos;inscrire à l&apos;événement
        </h3>

        <Image
          src="/illustration-inscription.png"
          alt="Inscription illustration"
          className="w-full max-w-[220px] mx-auto"
        />

        <Button
          label="Inscription"
          variant="gradient"
          fullWidth
          onClick={() => router.push(`/participant/inscription/${eventId}`)}
        />

        <Button
          label="Détails de l'événement"
          variant="outline"
          fullWidth
          onClick={() => router.push(`/participant/DetailsEvent/${eventId}`)}
        />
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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setTimeout(() => {
      setSchedule(MOCK_SCHEDULE);
      setLoading(false);
    }, 300);
  }, [eventId]);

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
            ) : schedule.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-12 text-center text-gray-400">
                Aucun programme disponible pour cet événement.
              </div>
            ) : (
              <ProgrammeTimeline schedule={schedule} />
            )}
          </div>

          {/* Colonne droite : sidebar */}
          <ProgrammeSidebar eventId={eventId} />
        </div>
      </div>
    </div>
  );
}