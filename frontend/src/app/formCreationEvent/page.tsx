'use client';

import { EventCreationForm } from '@/components/event-creation-form';
import Navbar from '@/components/navbar';

export default function Form3Page() {
  const handleSubmit = (data: any) => {
    console.log('Form submitted:', data);
    // TODO: Send to backend
  };

  const handleSaveDraft = (data: any) => {
    console.log('Draft saved:', data);
    // TODO: Save draft to backend or localStorage
  };

  const handleClose = () => {
    // TODO: Handle close action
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
