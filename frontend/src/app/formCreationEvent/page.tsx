'use client';

import { EventCreationForm, type EventFormData } from '@/components/event-creation-form';
import Navbar from '@/components/navbar';

export default function Form3Page() {
  const handleSubmit = (data: EventFormData) => {
    console.log('Form submitted:', data);
    // Map form data to backend API format
    const backendData = {
      name: data.name,
      date_start: data.eventStart?.toISOString(),
      date_end: data.eventEnd?.toISOString(),
      place: data.location,
      description: data.description,
      registration_date_start: data.registrationStart?.toISOString(),
      registration_date_end: data.registrationEnd?.toISOString(),
      event_max_regist_number: data.capacity,
    };
    
    // Send form data to backend API
    fetch('http://localhost:3001/api/project', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(backendData),
    })
      .then((res) => res.json())
      .then((result) => {
        console.log('Event created successfully:', result);
        alert('Event created successfully!');
      })
      .catch((error) => console.error('Failed to submit form:', error));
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
      <div className="p-6">
        <h2 className="text-xl font-semibold mb-6">Select Event Date & Time</h2>
      </div>
      <EventCreationForm
        onSubmit={handleSubmit}
        onSaveDraft={handleSaveDraft}
        onClose={handleClose}
      />
    </div>
  );
}
