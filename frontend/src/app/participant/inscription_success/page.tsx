'use client';

import { useRouter } from 'next/navigation';
import { CheckCircle, Calendar, MapPin } from 'lucide-react';
import Header from '@/components/Participant/Header';

const SUCCESS_DATA = {
  guest_name: 'test',
  guest_surname: 'test',
  event_title: 'Conférence IA & Société',
  event_date: '2026-03-23',
  event_location: 'Blablabala, Lyon',
};

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  }).replace(/^\w/, c => c.toUpperCase());
}

export default function InscriptionSuccessPage() {
  const router = useRouter();
  const { guest_name, guest_surname, event_title, event_date, event_location } = SUCCESS_DATA;

  return (
    <div className="min-h-screen bg-[#EDFBFF]">

      <Header />

      <div className="max-w-lg mx-auto px-6 py-16 flex flex-col items-center gap-6">

        {/* Icône succès */}
        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
          <CheckCircle className="w-10 h-10 text-green-500" />
        </div>

        {/* Titre */}
        <div className="text-center">
          <h1 className="text-2xl font-extrabold text-gray-900 mb-2">Inscription confirmée !</h1>
        </div>

        {/* Card récap */}
        <div className="w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col gap-4">
          <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wide">Récapitulatif</h2>

          <div className="flex flex-col gap-3">
            {/* Participant */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Participant</span>
              <span className="text-sm font-semibold text-gray-800">{guest_surname} {guest_name}</span>
            </div>

            <div className="border-t border-gray-100" />

            {/* Événement */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Événement</span>
              <span className="text-sm font-semibold text-gray-800">{event_title}</span>
            </div>

            <div className="border-t border-gray-100" />

            {/* Date */}
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Calendar className="w-4 h-4 text-blue-400 flex-shrink-0" />
              <span>{formatDate(event_date)}</span>
            </div>

            {/* Lieu */}
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <MapPin className="w-4 h-4 text-blue-400 flex-shrink-0" />
              <span>{event_location}</span>
            </div>
          </div>
        </div>

        {/* Bouton principal */}
        <div className="w-full flex flex-col gap-3">
          <button
            onClick={() => router.push('/participant/accueil')}
            style={{ background: 'linear-gradient(to right, #00B8DB, #2B7FFF)' }}
            className="w-full py-3 rounded-xl text-sm font-bold text-white shadow-md hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
          >
            Voir d&apos;autres événements
          </button>
        </div>

      </div>
    </div>
  );
}