"use client"

import { MultiStepForm } from "@/components/multi-step-form"

export default function InscriptionFormPage() {
  // You can get eventId from URL params if needed
  // Example: /inscriptionForm?eventId=EVENT_123
  const eventId = "EVENT_DEFAULT"

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4 w-full">
      <MultiStepForm
        eventId={eventId}
        onComplete={(userData) => {
          console.log("Registration completed:", userData)
        }}
      />
    </div>
  )
}
