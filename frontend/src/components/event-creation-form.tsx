"use client"

import { AlertCircle } from "lucide-react"
import { useMemo, useState } from "react"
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

type FormErrors = Partial<Record<keyof EventFormData, string>>

function FieldError({ message }: Readonly<{ message?: string }>) {
  if (!message) return null

  return (
    <p className="mt-1 flex items-center gap-1 text-xs font-medium text-red-600">
      <AlertCircle className="h-3.5 w-3.5" />
      {message}
    </p>
  )
}

function RequiredLabel({
  children,
  htmlFor,
}: Readonly<{
  children: React.ReactNode
  htmlFor?: string
}>) {
  return (
    <label
      htmlFor={htmlFor}
      className="text-sm font-semibold uppercase leading-5 tracking-wide text-slate-950"
    >
      {children} <span className="text-red-500">*</span>
    </label>
  )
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

  const [errors, setErrors] = useState<FormErrors>({})
  const [showErrors, setShowErrors] = useState(false)

  const errorCount = useMemo(() => Object.keys(errors).length, [errors])

  const inputClass = (hasError?: boolean) =>
    `h-14 w-full rounded-lg border bg-slate-50 px-4 py-4 text-base text-slate-700 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
      hasError
        ? "border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-100"
        : "border-slate-200 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
    }`

  const boxClass = (hasError?: boolean) =>
    `relative flex h-14 items-center overflow-hidden rounded-lg border bg-slate-50 px-4 ${
      hasError ? "border-red-300" : "border-slate-200"
    }`

  const validateForm = (data: EventFormData) => {
    const nextErrors: FormErrors = {}

    if (!data.name.trim()) {
      nextErrors.name = "Le nom de l'événement est obligatoire."
    }

    if (!data.location.trim()) {
      nextErrors.location = "Le lieu de l'événement est obligatoire."
    }

    if (!data.eventStart) {
      nextErrors.eventStart = "La date de début est obligatoire."
    }

    if (!data.eventEnd) {
      nextErrors.eventEnd = "La date de fin est obligatoire."
    }

    if (!data.registrationStart) {
      nextErrors.registrationStart = "La date de début des inscriptions est obligatoire."
    }

    if (!data.registrationEnd) {
      nextErrors.registrationEnd = "La date de fin des inscriptions est obligatoire."
    }

    if (!data.capacity || data.capacity <= 0) {
      nextErrors.capacity = "Le nombre de places doit être supérieur à 0."
    }

    if (!data.description.trim()) {
      nextErrors.description = "La description est obligatoire."
    }

    if (data.eventStart && data.eventEnd && data.eventEnd < data.eventStart) {
      nextErrors.eventEnd = "La fin de l'événement doit être après le début."
    }

    if (
      data.registrationStart &&
      data.registrationEnd &&
      data.registrationEnd < data.registrationStart
    ) {
      nextErrors.registrationEnd = "La fin des inscriptions doit être après le début."
    }

    if (
      data.registrationStart &&
      data.eventStart &&
      data.registrationStart > data.eventStart
    ) {
      nextErrors.registrationStart =
        "Les inscriptions doivent commencer avant le début de l'événement."
    }

    if (
      data.registrationEnd &&
      data.eventStart &&
      data.registrationEnd > data.eventStart
    ) {
      nextErrors.registrationEnd =
        "Les inscriptions doivent se terminer avant le début de l'événement."
    }

    return nextErrors
  }

  const handleChange = (field: keyof EventFormData, value: string | number | Date | undefined) => {
    const nextData = { ...formData, [field]: value }
    setFormData(nextData)

    if (showErrors) {
      setErrors(validateForm(nextData))
    }
  }

  const handleSubmit = () => {
    if (isSubmitting) return

    const nextErrors = validateForm(formData)
    setErrors(nextErrors)
    setShowErrors(true)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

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
            Enregistrer
          </button>
        </div>

        <div className="px-20 py-12">
          <h2 className="mb-3 text-3xl font-bold text-black">
            Création d&apos;un événement
          </h2>

          <p className="mb-8 text-sm text-slate-500">
            Les champs marqués d&apos;un{" "}
            <span className="font-semibold text-red-500">*</span> sont
            obligatoires.
          </p>

          {showErrors && errorCount > 0 && (
            <div className="mb-8 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800 shadow-sm">
              <div className="flex gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-100">
                  <AlertCircle className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-semibold">Formulaire incomplet</p>
                  <p className="mt-1 text-sm">
                    Corrigez {errorCount} champ{errorCount > 1 ? "s" : ""} avant
                    de créer l&apos;événement.
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-10 max-lg:flex-col">
            <div className="flex w-[576px] flex-col gap-6 max-lg:w-full">
              <div className="flex flex-col gap-2">
                <RequiredLabel htmlFor="event-name">
                  Nom de l&apos;événement
                </RequiredLabel>
                <input
                  id="event-name"
                  type="text"
                  placeholder="Ex : Forum IA 2026"
                  value={formData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  disabled={isSubmitting}
                  className={inputClass(Boolean(errors.name))}
                />
                <FieldError message={errors.name} />
              </div>

              <div className="flex flex-col gap-2">
                <RequiredLabel htmlFor="event-location">
                  Lieu de l&apos;événement
                </RequiredLabel>
                <input
                  id="event-location"
                  type="text"
                  placeholder="Ex : Lyon"
                  value={formData.location}
                  onChange={(e) => handleChange("location", e.target.value)}
                  disabled={isSubmitting}
                  className={inputClass(Boolean(errors.location))}
                />
                <FieldError message={errors.location} />
              </div>

              <div className="flex gap-6 max-lg:flex-col">
                <div className="flex flex-1 flex-col gap-2">
                  <RequiredLabel>Début de l&apos;événement</RequiredLabel>
                  <div
                    className={
                      errors.eventStart ? "rounded-lg ring-2 ring-red-100" : ""
                    }
                  >
                    <DateTimePicker
                      value={formData.eventStart}
                      onChange={(date) => handleChange("eventStart", date)}
                    />
                  </div>
                  <FieldError message={errors.eventStart} />
                </div>

                <div className="flex flex-1 flex-col gap-2">
                  <RequiredLabel>Fin de l&apos;événement</RequiredLabel>
                  <div
                    className={
                      errors.eventEnd ? "rounded-lg ring-2 ring-red-100" : ""
                    }
                  >
                    <DateTimePicker
                      value={formData.eventEnd}
                      onChange={(date) => handleChange("eventEnd", date)}
                    />
                  </div>
                  <FieldError message={errors.eventEnd} />
                </div>
              </div>

              <div className="flex gap-6 max-lg:flex-col">
                <div className="flex flex-1 flex-col gap-2">
                  <RequiredLabel>Début des inscriptions</RequiredLabel>
                  <div
                    className={
                      errors.registrationStart
                        ? "rounded-lg ring-2 ring-red-100"
                        : ""
                    }
                  >
                    <DateTimePicker
                      value={formData.registrationStart}
                      onChange={(date) =>
                        handleChange("registrationStart", date)
                      }
                    />
                  </div>
                  <FieldError message={errors.registrationStart} />
                </div>

                <div className="flex flex-1 flex-col gap-2">
                  <RequiredLabel>Fin des inscriptions</RequiredLabel>
                  <div
                    className={
                      errors.registrationEnd
                        ? "rounded-lg ring-2 ring-red-100"
                        : ""
                    }
                  >
                    <DateTimePicker
                      value={formData.registrationEnd}
                      onChange={(date) => handleChange("registrationEnd", date)}
                    />
                  </div>
                  <FieldError message={errors.registrationEnd} />
                </div>
              </div>

              <div className="flex max-w-xs flex-col gap-2">
                <RequiredLabel htmlFor="capacity-select">
                  Nombre de places
                </RequiredLabel>
                <div className={boxClass(Boolean(errors.capacity))}>
                  <span className="flex-1 text-base text-slate-600">
                    {formData.capacity}
                  </span>
                  <select
                    id="capacity-select"
                    value={formData.capacity}
                    onChange={(e) =>
                      handleChange("capacity", Number(e.target.value))
                    }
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
                <FieldError message={errors.capacity} />
              </div>
            </div>

            <div className="flex-1">
              <div className="flex h-full flex-col gap-2">
                <RequiredLabel htmlFor="event-description">
                  Description
                </RequiredLabel>
                <textarea
                  id="event-description"
                  placeholder="Décrivez votre événement"
                  value={formData.description}
                  onChange={(e) => handleChange("description", e.target.value)}
                  disabled={isSubmitting}
                  className={`min-h-96 w-full flex-1 resize-y rounded-lg border bg-slate-50 p-4 text-base text-slate-700 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
                    errors.description
                      ? "border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-100"
                      : "border-slate-200 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                  }`}
                />
                <FieldError message={errors.description} />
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