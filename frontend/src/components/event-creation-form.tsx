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

export function EventCreationForm({ onClose, onSaveDraft, onSubmit }: EventCreationFormProps) {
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
    onSubmit?.(formData)
  }

  const handleSaveDraft = () => {
    onSaveDraft?.(formData)
  }

  return (
    <div className="min-h-screen bg-cyan-50">
      {/* Modal Card */}
      <main className="flex justify-center px-5 py-10">
        <div className="w-full max-w-5xl bg-white shadow-2xl rounded-md overflow-hidden">
          {/* Modal Top Bar */}
          <div className="flex items-center justify-between p-6 border-b border-slate-200 h-[89px]">
            <button className="flex w-10 h-10 justify-center items-center rounded-full hover:bg-slate-100 flex-shrink-0 bg-transparent border-none cursor-pointer" onClick={onClose} aria-label="Fermer">
              <CloseIcon />
            </button>
            <h1 className="text-slate-950 text-xl font-bold -tracking-wide text-center flex-1">Nouvel événement</h1>
            <button className="text-blue-600 text-sm font-bold tracking-wide bg-transparent border-none cursor-pointer whitespace-nowrap hover:opacity-80" onClick={handleSaveDraft}>
              Save Draft
            </button>
          </div>

          {/* Form Body */}
          <div className="px-20 py-12">
            <h2 className="text-black text-3xl font-bold mb-8">Creation d&apos;un événement</h2>

            <div className="flex gap-10 max-lg:flex-col">
              {/* Left Column */}
              <div className="w-[576px] max-lg:w-full flex flex-col gap-6">
                {/* Event Name */}
                <div className="flex flex-col gap-2">
                  <label htmlFor="event-name" className="text-slate-950 text-sm font-semibold leading-5 tracking-wide uppercase">NOM DE L&apos;EVENEMENT</label>
                  <input
                    id="event-name"
                    type="text"
                    placeholder="NOM"
                    value={formData.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    className="h-14 px-4 py-4 rounded-lg border border-slate-200 bg-slate-50 text-gray-500 text-base w-full focus:border-slate-400 focus:outline-none"
                  />
                </div>

                {/* Event Location */}
                <div className="flex flex-col gap-2">
                  <label htmlFor="event-location" className="text-slate-950 text-sm font-semibold leading-5 tracking-wide uppercase">LIEU DE L&apos;EVENEMENT</label>
                  <input
                    id="event-location"
                    type="text"
                    placeholder="LIEU"
                    value={formData.location}
                    onChange={(e) => handleChange("location", e.target.value)}
                    className="h-14 px-4 py-4 rounded-lg border border-slate-200 bg-slate-50 text-gray-500 text-base w-full focus:border-slate-400 focus:outline-none"
                  />
                </div>

                {/* Event Dates */}
                <div className="flex gap-6 max-lg:flex-col">
                  <div className="flex-1 flex flex-col gap-2">
                    <label className="text-slate-950 text-sm font-semibold leading-5 tracking-wide uppercase">DEBUT DE L&apos;EVENEMENT</label>
                    <DateTimePicker
                      value={formData.eventStart}
                      onChange={(date) => handleChange("eventStart", date)}
                    />
                  </div>
                  <div className="flex-1 flex flex-col gap-2">
                    <label className="text-slate-950 text-sm font-semibold leading-5 tracking-wide uppercase">FIN DE L&apos;EVENEMENT</label>
                    <DateTimePicker
                      value={formData.eventEnd}
                      onChange={(date) => handleChange("eventEnd", date)}
                    />
                  </div>
                </div>

                {/* Registration Dates */}
                <div className="flex gap-6 max-lg:flex-col">
                  <div className="flex-1 flex flex-col gap-2">
                    <label className="text-slate-950 text-sm font-semibold leading-5 tracking-wide uppercase">DEBUT DES INSCRIPTIONS</label>
                    <DateTimePicker
                      value={formData.registrationStart}
                      onChange={(date) => handleChange("registrationStart", date)}
                    />
                  </div>
                  <div className="flex-1 flex flex-col gap-2">
                    <label className="text-slate-950 text-sm font-semibold leading-5 tracking-wide uppercase">FIN DES INSCRIPTIONS</label>
                    <DateTimePicker
                      value={formData.registrationEnd}
                      onChange={(date) => handleChange("registrationEnd", date)}
                    />
                  </div>
                </div>

                {/* Capacity */}
                <div className="flex flex-col gap-2 max-w-xs">
                  <label htmlFor="capacity-select" className="text-slate-950 text-sm font-semibold leading-5 tracking-wide uppercase">NOMBRE DE PLACES</label>
                  <div className="relative flex items-center h-14 px-4 rounded-lg border border-slate-200 bg-slate-50 overflow-hidden">
                    <span className="text-slate-600 text-base flex-1">{formData.capacity}</span>
                    <select
                      id="capacity-select"
                      value={formData.capacity}
                      onChange={(e) => handleChange("capacity", Number(e.target.value))}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full"
                      aria-label="Nombre de places"
                    >
                      {[0, 10, 25, 50, 100, 200, 500].map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                    <span className="flex items-center pointer-events-none">
                      <ChevronDownIcon />
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Column - Description */}
              <div className="flex-1">
                <div className="flex flex-col gap-2 h-full">
                  <label htmlFor="event-description" className="text-slate-950 text-sm font-semibold leading-5 tracking-wide uppercase">DESCRIPTION</label>
                  <textarea
                    id="event-description"
                    placeholder="Décrivez votre événement"
                    value={formData.description}
                    onChange={(e) => handleChange("description", e.target.value)}
                    className="flex-1 w-full min-h-96 p-4 rounded-lg border border-slate-200 bg-slate-50 text-gray-500 text-base resize-vertical focus:border-slate-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-center mt-10">
              <button className="w-80 h-16 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 border-none text-white text-2xl font-semibold cursor-pointer hover:opacity-90 transition-opacity" onClick={handleSubmit}>
                Créer
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
