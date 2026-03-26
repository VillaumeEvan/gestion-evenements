"use client"

import { useState } from "react"

const CalendarIcon = () => (
  <svg width="20" height="21" viewBox="0 0 20 21" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M5.5 0C6.05228 0 6.5 0.447715 6.5 1V2H13.5V1C13.5 0.447715 13.9477 0 14.5 0C15.0523 0 15.5 0.447715 15.5 1V2.02469C18.0267 2.27555 20 4.40733 20 7V16C20 18.7614 17.7614 21 15 21H5C2.23858 21 0 18.7614 0 16V7C0 4.40733 1.97334 2.27555 4.5 2.02469V1C4.5 0.447715 4.94772 0 5.5 0ZM2.17071 6H17.8293C17.4175 4.83481 16.3062 4 15 4H5C3.69378 4 2.58254 4.83481 2.17071 6ZM18 8H2V16C2 17.6569 3.34315 19 5 19H15C16.6569 19 18 17.6569 18 16V8ZM4 11C4 10.4477 4.44772 10 5 10H9C9.55229 10 10 10.4477 10 11V15C10 15.5523 9.55229 16 9 16H5C4.44772 16 4 15.5523 4 15V11ZM8 12H6V14H8V12Z"
      fill="black"
      fillOpacity="0.5"
    />
  </svg>
)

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

interface DateInputProps {
  readonly label: string
  readonly value: string
  readonly onChange: (value: string) => void
}

function DateInput({ label, value, onChange }: DateInputProps) {
  return (
    <div className="date-field">
      <label className="field-label">{label}</label>
      <div className="date-input-wrapper">
        <input
          type="text"
          placeholder="JJ/MM/AAAA"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="date-input"
        />
        <span className="calendar-icon">
          <CalendarIcon />
        </span>
      </div>
    </div>
  )
}

interface EventCreationFormProps {
  readonly onClose?: () => void
  readonly onSaveDraft?: (data: EventFormData) => void
  readonly onSubmit?: (data: EventFormData) => void
}

export interface EventFormData {
  readonly name: string
  readonly eventStart: string
  readonly eventEnd: string
  readonly registrationStart: string
  readonly registrationEnd: string
  readonly capacity: number
  readonly description: string
}

export function EventCreationForm({ onClose, onSaveDraft, onSubmit }: EventCreationFormProps) {
  const [formData, setFormData] = useState<EventFormData>({
    name: "",
    eventStart: "",
    eventEnd: "",
    registrationStart: "",
    registrationEnd: "",
    capacity: 0,
    description: "",
  })

  const handleChange = (field: keyof EventFormData, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = () => {
    onSubmit?.(formData)
  }

  const handleSaveDraft = () => {
    onSaveDraft?.(formData)
  }

  return (
    <div className="ecf-page-bg">
      {/* Modal Card */}
      <main className="ecf-modal-wrapper mt-5">
        <div className="ecf-modal-card">
          {/* Modal Top Bar */}
          <div className="ecf-modal-topbar">
            <button className="ecf-close-btn" onClick={onClose} aria-label="Fermer">
              <CloseIcon />
            </button>
            <h1 className="ecf-modal-title">Nouvel événement</h1>
            <button className="ecf-save-draft-btn" onClick={handleSaveDraft}>
              Save Draft
            </button>
          </div>

          {/* Form Body */}
          <div className="ecf-form-body">
            <h2 className="ecf-form-heading">Creation d&apos;un événement</h2>

            <div className="ecf-form-layout">
              {/* Left Column */}
              <div className="ecf-form-left">
                {/* Event Name */}
                <div className="ecf-field">
                  <label htmlFor="event-name" className="field-label">NOM DE L&apos;EVENEMENT</label>
                  <input
                    id="event-name"
                    type="text"
                    placeholder="NOM"
                    value={formData.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    className="ecf-text-input"
                  />
                </div>

                {/* Event Dates */}
                <div className="ecf-date-row">
                  <DateInput
                    label="DEBUT DE L'EVENEMENT"
                    value={formData.eventStart}
                    onChange={(v) => handleChange("eventStart", v)}
                  />
                  <DateInput
                    label="FIN DE L'EVENEMENT"
                    value={formData.eventEnd}
                    onChange={(v) => handleChange("eventEnd", v)}
                  />
                </div>

                {/* Registration Dates */}
                <div className="ecf-date-row">
                  <DateInput
                    label="DEBUT DES INSCRIPTIONS"
                    value={formData.registrationStart}
                    onChange={(v) => handleChange("registrationStart", v)}
                  />
                  <DateInput
                    label="FIN DES INSCRIPTIONS"
                    value={formData.registrationEnd}
                    onChange={(v) => handleChange("registrationEnd", v)}
                  />
                </div>

                {/* Capacity */}
                <div className="ecf-field ecf-capacity-field">
                  <label htmlFor="capacity-select" className="field-label">NOMBRE DE PLACES</label>
                  <div className="ecf-select-wrapper">
                    <span className="ecf-select-value">{formData.capacity}</span>
                    <select
                      id="capacity-select"
                      value={formData.capacity}
                      onChange={(e) => handleChange("capacity", Number(e.target.value))}
                      className="ecf-select"
                      aria-label="Nombre de places"
                    >
                      {[0, 10, 25, 50, 100, 200, 500].map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                    <span className="ecf-chevron">
                      <ChevronDownIcon />
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Column - Description */}
              <div className="ecf-form-right">
                <div className="ecf-field ecf-description-field">
                  <label htmlFor="event-description" className="field-label">DESCRIPTION</label>
                  <textarea
                    id="event-description"
                    placeholder="Décrivez votre événement"
                    value={formData.description}
                    onChange={(e) => handleChange("description", e.target.value)}
                    className="ecf-textarea"
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="ecf-submit-row">
              <button className="ecf-submit-btn" onClick={handleSubmit}>
                Créer
              </button>
            </div>
          </div>
        </div>
      </main>

      <style jsx>{`
        .ecf-page-bg {
          min-height: 100vh;
          background: #edfbff;
          font-family: Inter, -apple-system, Roboto, Helvetica, sans-serif;
        }

        /* Top Bar */
        .ecf-topbar {
          width: 100%;
          height: 77px;
          background: #fff;
          border-bottom: 1px solid #cefafe;
          display: flex;
          align-items: center;
        }

        .ecf-topbar-inner {
          padding: 0 34px;
        }

        .ecf-brand {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .ecf-logo {
          width: 40px;
          height: 40px;
          border-radius: 8.333px;
          background: linear-gradient(135deg, #00ccf4 -0.39%, #2487ff 99.61%);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .ecf-brand-text {
          display: flex;
          flex-direction: column;
        }

        .ecf-brand-name {
          color: #333;
          font-size: 20px;
          font-weight: 700;
          line-height: 1.2;
        }

        .ecf-brand-tagline {
          color: rgba(51, 51, 51, 0.7);
          font-size: 12px;
          font-weight: 500;
        }

        /* Modal */
        .ecf-modal-wrapper {
          display: flex;
          justify-content: center;
          padding: 40px 20px 60px;
        }

        .ecf-modal-card {
          width: 100%;
          max-width: 1342px;
          background: #fff;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
          border-radius: 4px;
          overflow: hidden;
        }

        /* Modal Top Bar */
        .ecf-modal-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 24px;
          border-bottom: 1px solid #e2e8f0;
          height: 89px;
        }

        .ecf-close-btn {
          display: flex;
          width: 40px;
          height: 40px;
          justify-content: center;
          align-items: center;
          border-radius: 9999px;
          background: none;
          border: none;
          cursor: pointer;
          flex-shrink: 0;
        }

        .ecf-close-btn:hover {
          background: #f1f5f9;
        }

        .ecf-modal-title {
          color: #0f172a;
          font-size: 20px;
          font-weight: 700;
          letter-spacing: -0.5px;
          line-height: 28px;
          text-align: center;
          flex: 1;
          margin: 0;
        }

        .ecf-save-draft-btn {
          color: #146cf0;
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.35px;
          background: none;
          border: none;
          cursor: pointer;
          white-space: nowrap;
          width: 74.25px;
          text-align: right;
        }

        .ecf-save-draft-btn:hover {
          opacity: 0.8;
        }

        /* Form Body */
        .ecf-form-body {
          padding: 36px 75px 48px 74px;
        }

        .ecf-form-heading {
          color: #000;
          font-size: 32px;
          font-weight: 700;
          margin: 0 0 32px;
          line-height: normal;
        }

        .ecf-form-layout {
          display: flex;
          gap: 40px;
        }

        .ecf-form-left {
          flex: 0 0 576px;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .ecf-form-right {
          flex: 1;
        }

        /* Fields */
        .ecf-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .field-label {
          color: #0f172a;
          font-size: 14px;
          font-weight: 600;
          line-height: 20px;
          letter-spacing: 0.7px;
          text-transform: uppercase;
        }

        .ecf-text-input {
          height: 56px;
          padding: 17px 16px;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          background: #f8fafc;
          color: #6b7280;
          font-size: 16px;
          font-family: inherit;
          width: 100%;
          box-sizing: border-box;
          outline: none;
        }

        .ecf-text-input:focus {
          border-color: #94a3b8;
        }

        .ecf-text-input::placeholder {
          color: #6b7280;
        }

        /* Date Row */
        .ecf-date-row {
          display: flex;
          gap: 24px;
        }

        .date-field {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .date-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
          height: 56px;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          background: #f8fafc;
          overflow: hidden;
        }

        .date-input {
          flex: 1;
          height: 100%;
          padding: 15px 16px;
          border: none;
          background: transparent;
          color: rgba(0, 0, 0, 0.5);
          font-size: 16px;
          font-weight: 600;
          letter-spacing: 0.7px;
          text-transform: uppercase;
          font-family: inherit;
          outline: none;
          width: 100%;
        }

        .date-input::placeholder {
          color: rgba(0, 0, 0, 0.5);
          font-weight: 600;
          letter-spacing: 0.7px;
          text-transform: uppercase;
        }

        .calendar-icon {
          position: absolute;
          right: 16px;
          display: flex;
          align-items: center;
          pointer-events: none;
        }

        /* Capacity Select */
        .ecf-capacity-field {
          max-width: 197px;
        }

        .ecf-select-wrapper {
          position: relative;
          display: flex;
          align-items: center;
          height: 56px;
          padding: 15px 16px;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          background: #f8fafc;
          overflow: hidden;
        }

        .ecf-select-value {
          color: rgba(0, 0, 0, 0.5);
          font-size: 16px;
          font-family: inherit;
          flex: 1;
        }

        .ecf-select {
          position: absolute;
          inset: 0;
          opacity: 0;
          cursor: pointer;
          width: 100%;
        }

        .ecf-chevron {
          display: flex;
          align-items: center;
          pointer-events: none;
        }

        /* Description */
        .ecf-description-field {
          height: 100%;
        }

        .ecf-textarea {
          flex: 1;
          width: 100%;
          min-height: 386px;
          padding: 16px;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          background: #f8fafc;
          color: #6b7280;
          font-size: 16px;
          font-family: inherit;
          resize: vertical;
          outline: none;
          box-sizing: border-box;
          line-height: 24px;
        }

        .ecf-textarea:focus {
          border-color: #94a3b8;
        }

        .ecf-textarea::placeholder {
          color: #6b7280;
        }

        /* Submit */
        .ecf-submit-row {
          display: flex;
          justify-content: center;
          margin-top: 40px;
        }

        .ecf-submit-btn {
          width: 304px;
          height: 64px;
          border-radius: 10px;
          background: linear-gradient(90deg, #00b8db 0%, #2b7fff 100%);
          border: none;
          color: #fff;
          font-size: 24px;
          font-weight: 600;
          font-family: inherit;
          cursor: pointer;
          transition: opacity 0.2s;
        }

        .ecf-submit-btn:hover {
          opacity: 0.92;
        }

        @media (max-width: 900px) {
          .ecf-form-layout {
            flex-direction: column;
          }

          .ecf-form-left {
            flex: none;
            width: 100%;
          }

          .ecf-form-body {
            padding: 24px;
          }

          .ecf-date-row {
            flex-direction: column;
          }

          .ecf-capacity-field {
            max-width: 100%;
          }

          .ecf-textarea {
            min-height: 200px;
          }
        }
      `}</style>
    </div>
  )
}
