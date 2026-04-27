'use client';

import { useRouter } from 'next/navigation';
import Button from '@/components/Participant/Button';
import Image from 'next/image';

interface InscriptionSidebarProps {
  eventId: number;
  status: 'open' | 'closed' | 'full';
}

export default function InscriptionSidebar({ eventId, status }: InscriptionSidebarProps) {
  const router = useRouter();

  const inscriptionLabel =
    status === 'full' ? 'Complet' :
    status === 'closed' ? 'Inscriptions fermées' :
    'Inscription';

  return (
    <div className="w-80 flex-shrink-0 sticky top-24">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex flex-col items-center gap-5">
        <h3 className="text-xl font-extrabold text-gray-900 text-center">
          S&apos;inscrire à l&apos;événement
        </h3>

        {/* Illustration */}
        <Image
          src="/illustration-inscription.png"
          alt="Inscription illustration"
          className="w-full max-w-[220px] mx-auto"
        />

        {/* Bouton Inscription */}
        <Button
          label={inscriptionLabel}
          variant="gradient"
          disabled={status !== 'open'}
          onClick={() => router.push(`/participant/inscription/${eventId}`)}
        />

        {/* Bouton Programme */}
        <Button
          label="Programme de l'événement"
          variant="outline"
          onClick={() => router.push(`/participant/programme/${eventId}`)}
        />
      </div>
    </div>
  );
}