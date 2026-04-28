'use client';

import { useRouter } from 'next/navigation';
import { useSearchParams } from 'next/navigation';
import { CheckCircle } from 'lucide-react';
import Header from '@/components/Participant/Header';
import { Suspense } from 'react';

function SuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const guest_name    = searchParams.get('name')    ?? '';
  const guest_surname = searchParams.get('surname') ?? '';

  return (
    <div className="max-w-lg mx-auto px-6 py-16 flex flex-col items-center gap-6">

      <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
        <CheckCircle className="w-10 h-10 text-green-500" />
      </div>

      <div className="text-center flex flex-col gap-2">
        <h1 className="text-2xl font-extrabold text-gray-900">Inscription confirmée !</h1>
        <p className="text-sm text-gray-500 leading-relaxed">
          Votre inscription à cet événement a bien été enregistrée au nom de{' '}
          <span
            className="font-bold"
            style={{ background: 'linear-gradient(to right, #00B8DB, #2B7FFF)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
          >
            {guest_surname} {guest_name}
          </span>
          .
        </p>
      </div>

      <div className="w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-bold text-blue-500">
              {guest_surname.charAt(0).toUpperCase()}{guest_name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <p className="text-xs text-gray-400">Participant enregistré</p>
            <p className="text-sm font-bold text-gray-800">{guest_surname} {guest_name}</p>
          </div>
        </div>
      </div>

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
  );
}

export default function InscriptionSuccessPage() {
  return (
    <div className="min-h-screen bg-[#EDFBFF]">
      <Header />
      <Suspense fallback={
        <div className="flex items-center justify-center py-16">
          <p className="text-gray-500 text-sm">Chargement...</p>
        </div>
      }>
        <SuccessContent />
      </Suspense>
    </div>
  );
}