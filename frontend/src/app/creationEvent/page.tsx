'use client';

import { EventCreationForm, type EventFormData } from '@/components/event-creation-form';
import Navbar from '@/components/navbar';

export default function Form3Page() {
  const handleSubmit = (data: EventFormData) => {
    console.log('Form submitted:', data);
    // Send form data to backend API
    fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).catch((error) => console.error('Failed to submit form:', error));
  };

  const handleSaveDraft = (data: EventFormData) => {
    console.log('Draft saved:', data);
    // Save draft to localStorage
    localStorage.setItem('eventDraft', JSON.stringify(data));
  };

  const handleClose = () => {
    console.log('Form closed');
  };

  return (
    <div>
      <Navbar showLoginButton={false} />
      <EventCreationForm
        onSubmit={handleSubmit}
        onSaveDraft={handleSaveDraft}
        onClose={handleClose}
      />
    </div>
  );
}
