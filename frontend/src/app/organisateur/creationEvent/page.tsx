'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { EventCreationForm, type EventFormData } from '@/components/event-creation-form';

export default function Form3Page() {
  const router = useRouter();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (data: EventFormData) => {
    setIsSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const payload = {
      name: data.name,
      place: data.location,
      date_start: data.eventStart ? data.eventStart.toISOString().split('T')[0] : null,
      date_end: data.eventEnd ? data.eventEnd.toISOString().split('T')[0] : null,
      registration_date_start: data.registrationStart
        ? data.registrationStart.toISOString().split('T')[0]
        : null,
      registration_date_end: data.registrationEnd
        ? data.registrationEnd.toISOString().split('T')[0]
        : null,
      event_max_regist_number: data.capacity,
      description: data.description,
    };

    if (
     !data.name.trim() ||
     !data.location.trim() ||
     !data.eventStart ||
     !data.eventEnd ||
     !data.description.trim()
   ) {
     setErrorMessage("Merci de remplir tous les champs obligatoires.");
     setIsSubmitting(false);
     return;
    }
    
    if (data.capacity <= 0) {
     setErrorMessage("Le nombre de places doit être supérieur à 0.");
     setIsSubmitting(false);
     return;
    }
     
    if (data.eventStart && data.eventEnd && data.eventEnd < data.eventStart) {
     setErrorMessage("La date de fin de l'événement doit être après la date de début.");
     setIsSubmitting(false);
    return;
    }

    if (
      data.registrationStart &&
      data.registrationEnd &&
      data.registrationEnd < data.registrationStart
    ) {
      setErrorMessage("La fin des inscriptions doit être après le début des inscriptions.");
      setIsSubmitting(false);
      return;
    }
    
    try {
      const response = await fetch('/api/project/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Erreur lors de la création de l'événement");
      }

      setSuccessMessage("Événement créé avec succès.");
      setTimeout(() => {
        router.push('/organisateur');
      }, 1000);
    } catch (error) {
      console.error('Failed to submit form:', error);
      setErrorMessage("Impossible de créer l'événement.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveDraft = (data: EventFormData) => {
    localStorage.setItem('eventDraft', JSON.stringify(data));
  };

  const handleClose = () => {
    router.push('/organisateur');
  };

  return (
    <div className="space-y-4">
      {errorMessage && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {successMessage}
        </div>
      )}

      <EventCreationForm
        onSubmit={handleSubmit}
        onSaveDraft={handleSaveDraft}
        onClose={handleClose}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}