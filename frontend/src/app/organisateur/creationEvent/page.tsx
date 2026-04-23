'use client';

import { useRouter } from 'next/navigation';
import { EventCreationForm, type EventFormData } from '@/components/event-creation-form';

export default function Form3Page() {
  const router = useRouter();

  const handleSubmit = async (data: EventFormData) => {
  console.log("Form submitted:", data);

  const payload = {
    name: data.name,
    place: data.location,
    date_start: data.eventStart ? data.eventStart.toISOString().split("T")[0] : null,
    date_end: data.eventEnd ? data.eventEnd.toISOString().split("T")[0] : null,
    registration_date_start: data.registrationStart
      ? data.registrationStart.toISOString().split("T")[0]
      : null,
    registration_date_end: data.registrationEnd
      ? data.registrationEnd.toISOString().split("T")[0]
      : null,
    event_max_regist_number: data.capacity,
    description: data.description,
  };

  console.log("Payload sent to backend:", payload);
    // Send form data to backend API
    fetch('/api/api/project', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }).catch((error) => console.error('Failed to submit form:', error));
  };

  const handleSaveDraft = (data: EventFormData) => {
    console.log('Draft saved:', data);
    // Save draft to localStorage
    localStorage.setItem('eventDraft', JSON.stringify(data));
  };

  const handleClose = () => {
    console.log('Form closed');
    router.push('/organisateur');
  };

  return (
    <div>
      <EventCreationForm
        onSubmit={handleSubmit}
        onSaveDraft={handleSaveDraft}
        onClose={handleClose}
      />
    </div>
  );
}
