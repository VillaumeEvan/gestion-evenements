"use client"

import { useState } from "react"
import DateTimePicker from "@/components/ui/date-time-picker"

const ChevronDownIcon = () => (
  <svg width="20" height="10" viewBox="0 0 20 10" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M0 0L10 10L20 0" stroke="#151515" strokeWidth="1" />
  </svg>
)

const CloseIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M1.4 14L0 12.6L5.6 7L0 1.4L1.4 0L7 5.6L12.6 0L14 1.4L8.4 7L14 12.6L12.6 14L7 8.4L1.4 14Z"
      fill="#0F172A"
    />
  </svg>
)

interface EventCreationFormProps {
  readonly onClose?: () => void
  readonly onSaveDraft?: (data: EventFormData) => void
  readonly onSubmit?: (data: EventFormData) => void
  readonly isSubmitting?: boolean
}

export interface EventFormData {
  readonly name: string
  readonly location: string
  readonly eventStart: Date | undefined
  readonly eventEnd: Date | undefined
  readonly registrationStart: Date | undefined
  readonly registrationEnd: Date | undefined
  readonly capacity: number
  readonly description: string
}

export function EventCreationForm({
  onClose,
  onSaveDraft,
  onSubmit,
  isSubmitting = false,
}: EventCreationFormProps) {
  const [formData, setFormData] = useState<EventFormData>({
    name: "",
    location: "",
    eventStart: undefined,
    eventEnd: undefined,
    registrationStart: undefined,
    registrationEnd: undefined,
    capacity: 0,
    description: "",
  })

  const handleChange = (field: keyof EventFormData, value: string | number | Date | undefined) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = () => {
    if (isSubmitting) return
    onSubmit?.(formData)
  }

  const handleSaveDraft = () => {
    if (isSubmitting) return
    onSaveDraft?.(formData)
  }

  return (
    <div className="min-h-screen bg-cyan-50">
      <main className="flex justify-center px-5 py-10">
        <div className="w-full max-w-5xl overflow-hidden rounded-md bg-white shadow-2xl">
          <div className="flex h-[89px] items-center justify-between border-b border-slate-200 p-6">
            <button
              className="flex h-10 w-10 flex-shrink-0 cursor-pointer items-center justify-center rounded-full border-none bg-transparent hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
              onClick={onClose}
              aria-label="Fermer"
              disabled={isSubmitting}
            >
              <CloseIcon />
            </button>

            <h1 className="flex-1 text-center text-xl font-bold -tracking-wide text-slate-950">
              Nouvel événement
            </h1>

            <button
              className="whitespace-nowrap border-none bg-transparent text-sm font-bold tracking-wide text-blue-600 hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
              onClick={handleSaveDraft}
              disabled={isSubmitting}
            >
              Save Draft
            </button>
          </div>

          <div className="px-20 py-12">
            <h2 className="mb-8 text-3xl font-bold text-black">Creation d&apos;un événement</h2>

            <div className="flex gap-10 max-lg:flex-col">
              <div className="flex w-[576px] flex-col gap-6 max-lg:w-full">
                <div className="flex flex-col gap-2">
                  <label htmlFor="event-name" className="text-sm font-semibold uppercase leading-5 tracking-wide text-slate-950">
                    NOM DE L&apos;EVENEMENT
                  </label>
                  <input
                    id="event-name"
                    type="text"
                    placeholder="NOM"
                    value={formData.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    disabled={isSubmitting}
                    className="h-14 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-4 text-base text-gray-500 focus:border-slate-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="event-location" className="text-sm font-semibold uppercase leading-5 tracking-wide text-slate-950">
                    LIEU DE L&apos;EVENEMENT
                  </label>
                  <input
                    id="event-location"
                    type="text"
                    placeholder="LIEU"
                    value={formData.location}
                    onChange={(e) => handleChange("location", e.target.value)}
                    disabled={isSubmitting}
                    className="h-14 w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-4 text-base text-gray-500 focus:border-slate-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </div>

                <div className="flex gap-6 max-lg:flex-col">
                  <div className="flex flex-1 flex-col gap-2">
                    <label className="text-sm font-semibold uppercase leading-5 tracking-wide text-slate-950">
                      DEBUT DE L&apos;EVENEMENT
                    </label>
                    <DateTimePicker
                      value={formData.eventStart}
                      onChange={(date) => handleChange("eventStart", date)}
                    />
                  </div>

                  <div className="flex flex-1 flex-col gap-2">
                    <label className="text-sm font-semibold uppercase leading-5 tracking-wide text-slate-950">
                      FIN DE L&apos;EVENEMENT
                    </label>
                    <DateTimePicker
                      value={formData.eventEnd}
                      onChange={(date) => handleChange("eventEnd", date)}
                    />
                  </div>
                </div>

                <div className="flex gap-6 max-lg:flex-col">
                  <div className="flex flex-1 flex-col gap-2">
                    <label className="text-sm font-semibold uppercase leading-5 tracking-wide text-slate-950">
                      DEBUT DES INSCRIPTIONS
                    </label>
                    <DateTimePicker
                      value={formData.registrationStart}
                      onChange={(date) => handleChange("registrationStart", date)}
                    />
                  </div>

                  <div className="flex flex-1 flex-col gap-2">
                    <label className="text-sm font-semibold uppercase leading-5 tracking-wide text-slate-950">
                      FIN DES INSCRIPTIONS
                    </label>
                    <DateTimePicker
                      value={formData.registrationEnd}
                      onChange={(date) => handleChange("registrationEnd", date)}
                    />
                  </div>
                </div>

                <div className="max-w-xs flex flex-col gap-2">
                  <label htmlFor="capacity-select" className="text-sm font-semibold uppercase leading-5 tracking-wide text-slate-950">
                    NOMBRE DE PLACES
                  </label>
                  <div className="relative flex h-14 items-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 px-4">
                    <span className="flex-1 text-base text-slate-600">{formData.capacity}</span>
                    <select
                      id="capacity-select"
                      value={formData.capacity}
                      onChange={(e) => handleChange("capacity", Number(e.target.value))}
                      disabled={isSubmitting}
                      className="absolute inset-0 w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
                      aria-label="Nombre de places"
                    >
                      {[0, 10, 25, 50, 100, 200, 500].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                    <span className="pointer-events-none flex items-center">
                      <ChevronDownIcon />
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex-1">
                <div className="flex h-full flex-col gap-2">
                  <label htmlFor="event-description" className="text-sm font-semibold uppercase leading-5 tracking-wide text-slate-950">
                    DESCRIPTION
                  </label>
                  <textarea
                    id="event-description"
                    placeholder="Décrivez votre événement"
                    value={formData.description}
                    onChange={(e) => handleChange("description", e.target.value)}
                    disabled={isSubmitting}
                    className="min-h-96 w-full flex-1 resize-vertical rounded-lg border border-slate-200 bg-slate-50 p-4 text-base text-gray-500 focus:border-slate-400 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </div>
              </div>
            </div>

            <div className="mt-10 flex justify-center">
              <button
                className="h-16 w-80 cursor-pointer rounded-xl border-none bg-gradient-to-r from-cyan-400 to-blue-500 text-2xl font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? "Création..." : "Créer"}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}