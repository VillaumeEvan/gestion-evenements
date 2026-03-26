'use client';

import { EventCreationForm } from '@/components/event-creation-form';
import Navbar from '@/components/navbar';

export default function Form3Page() {
  const handleSubmit = (data: Record<string, unknown>) => {
    console.log('Form submitted:', data);
  };

  const handleSaveDraft = (data: Record<string, unknown>) => {
    console.log('Draft saved:', data);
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
