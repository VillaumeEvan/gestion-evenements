'use client';

import { useState } from 'react';

export default function ParticipantForm() {
  const [formData, setFormData] = useState({
    email: '',
    nom: '',
    prenom: '',
    message: '',
    file: null as File | null,
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData((prev) => ({ ...prev, file }));
    }
  };

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      console.log('Form submitted:', formData);
      setFormData({ email: '', nom: '', prenom: '', message: '', file: null });
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveDraft = () => {
    console.log('Draft saved:', formData);
  };

  return (
    <div className="page-wrapper">
      {/* Top Navbar */}
      <nav className="top-navbar">
        <div className="navbar-inner">
          <div className="brand-container">
            <div className="brand-icon">
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div className="brand-text">
              <span className="brand-name">EventFlow</span>
              <span className="brand-tagline">Organisez votre Evenement</span>
            </div>
          </div>
        </div>
      </nav>

      {/* Form Card */}
      <div className="form-card-wrapper">
        <div className="form-card">

          {/* Card Header */}
          <div className="card-header">
            <button type="button" className="close-btn" aria-label="Fermer">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M1.4 14L0 12.6L5.6 7L0 1.4L1.4 0L7 5.6L12.6 0L14 1.4L8.4 7L14 12.6L12.6 14L7 8.4L1.4 14Z" fill="#0F172A" />
              </svg>
            </button>
            <h2 className="card-title">Nouvelle inscription</h2>
            <button type="button" className="save-draft-btn" onClick={handleSaveDraft}>
              Save Draft
            </button>
          </div>

          {/* Form Body */}
          <form onSubmit={handleSubmit} className="form-body">
            <h3 className="form-heading">Formulaire d&apos;inscription</h3>

            {/* Email */}
            <div className="field-group">
              <label htmlFor="email" className="field-label">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="votre email"
                value={formData.email}
                onChange={handleInputChange}
                required
                className="field-input"
              />
            </div>

            {/* Nom + Prenom */}
            <div className="name-row">
              <div className="field-group">
                <label htmlFor="nom" className="field-label">Nom</label>
                <input
                  id="nom"
                  name="nom"
                  type="text"
                  value={formData.nom}
                  onChange={handleInputChange}
                  required
                  className="field-input"
                />
              </div>
              <div className="field-group">
                <label htmlFor="prenom" className="field-label">Prenom</label>
                <input
                  id="prenom"
                  name="prenom"
                  type="text"
                  value={formData.prenom}
                  onChange={handleInputChange}
                  required
                  className="field-input"
                />
              </div>
            </div>

            {/* Message */}
            <div className="field-group">
              <label htmlFor="message" className="field-label">Message</label>
              <textarea
                id="message"
                name="message"
                placeholder="Vous pouvez laisser un message si vous le souhaitez"
                value={formData.message}
                onChange={handleInputChange}
                rows={5}
                className="field-textarea"
              />
            </div>

            {/* File Upload */}
            <div className="field-group">
              <label htmlFor="file" className="field-label">Fichier Supplémentaire</label>
              <div className="file-upload-half">
                <input
                  id="file"
                  name="file"
                  type="file"
                  onChange={handleFileChange}
                  className="file-input-hidden"
                />
                <label htmlFor="file" className="file-upload-label">
                  <span className="file-upload-text">
                    {formData.file ? formData.file.name : 'Importez votre fichier'}
                  </span>
                  <svg width="20" height="19" viewBox="0 0 20 19" fill="none" className="file-upload-icon">
                    <path d="M10 12.5V0M10 12.5C9.125 12.5 7.489 10.007 6.875 9.375M10 12.5C10.875 12.5 12.511 10.007 13.125 9.375"
                      stroke="#141B34" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.5" />
                    <path d="M20 15C20 18.102 19.353 18.75 16.25 18.75H3.75C0.647 18.75 0 18.102 0 15"
                      stroke="#141B34" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.5" />
                  </svg>
                </label>
              </div>
            </div>

            {/* Submit */}
            <div className="submit-wrapper">
              <button type="submit" disabled={isLoading} className="submit-btn">
                {isLoading ? 'Inscription...' : "S'inscrire"}
              </button>
            </div>
          </form>
        </div>
      </div>

      <style jsx>{`
        .page-wrapper {
          min-height: 100vh;
          background: #EDFBFF;
        }

        /* Navbar */
        .top-navbar {
          background: #fff;
          border-bottom: 1px solid #E2E8F0;
        }
        .navbar-inner {
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 24px;
          height: 64px;
          display: flex;
          align-items: center;
        }
        .brand-container {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .brand-icon {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          background: linear-gradient(135deg, #22d3ee, #3b82f6);
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          flex-shrink: 0;
        }
        .brand-text {
          display: flex;
          flex-direction: column;
        }
        .brand-name {
          font-family: Inter, sans-serif;
          font-weight: 700;
          font-size: 20px;
          color: #333;
          line-height: 1.2;
        }
        .brand-tagline {
          font-family: Inter, sans-serif;
          font-weight: 500;
          font-size: 12px;
          color: rgba(51, 51, 51, 0.7);
        }

        /* Card */
        .form-card-wrapper {
          display: flex;
          justify-content: center;
          align-items: flex-start;
          padding: 40px 16px 60px;
        }
        .form-card {
          width: 100%;
          max-width: 768px;
          background: #fff;
          box-shadow: 0 20px 25px -5px rgba(0,0,0,0.10), 0 8px 10px -6px rgba(0,0,0,0.10);
        }

        /* Card Header */
        .card-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 24px;
          border-bottom: 1px solid #E2E8F0;
          height: 89px;
        }
        .close-btn {
          display: flex;
          width: 40px;
          height: 40px;
          align-items: center;
          justify-content: center;
          border-radius: 9999px;
          background: transparent;
          border: none;
          cursor: pointer;
          flex-shrink: 0;
        }
        .close-btn:hover {
          background: #F1F5F9;
        }
        .card-title {
          flex: 1;
          text-align: center;
          font-family: Inter, sans-serif;
          font-weight: 700;
          font-size: 20px;
          color: #0F172A;
          letter-spacing: -0.5px;
          line-height: 28px;
          margin: 0;
        }
        .save-draft-btn {
          font-family: Inter, sans-serif;
          font-weight: 700;
          font-size: 14px;
          color: #146CF0;
          letter-spacing: 0.35px;
          background: transparent;
          border: none;
          cursor: pointer;
          width: 74px;
          text-align: right;
          flex-shrink: 0;
        }
        .save-draft-btn:hover {
          color: #0f5cd6;
        }

        /* Form Body */
        .form-body {
          padding: 40px 40px 48px;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }
        .form-heading {
          font-family: Inter, sans-serif;
          font-weight: 700;
          font-size: 32px;
          color: #000;
          margin: 0 0 8px;
          line-height: normal;
        }

        /* Fields */
        .field-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .field-label {
          font-family: Inter, sans-serif;
          font-weight: 600;
          font-size: 14px;
          color: #0F172A;
          letter-spacing: 0.7px;
          text-transform: uppercase;
          line-height: 20px;
        }
        .field-input {
          height: 56px;
          padding: 17px 16px;
          border-radius: 8px;
          border: 1px solid #E2E8F0;
          background: #F8FAFC;
          font-family: Inter, sans-serif;
          font-size: 16px;
          color: #0F172A;
          width: 100%;
          box-sizing: border-box;
          outline: none;
        }
        .field-input::placeholder {
          color: #6B7280;
        }
        .field-input:focus {
          border-color: #146CF0;
        }
        .field-textarea {
          padding: 16px;
          border-radius: 8px;
          border: 1px solid #E2E8F0;
          background: #F8FAFC;
          font-family: Inter, sans-serif;
          font-size: 16px;
          color: #0F172A;
          width: 100%;
          box-sizing: border-box;
          resize: vertical;
          outline: none;
        }
        .field-textarea::placeholder {
          color: #6B7280;
        }
        .field-textarea:focus {
          border-color: #146CF0;
        }

        /* Name row */
        .name-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
        }

        /* File Upload */
        .file-upload-half {
          width: 50%;
        }
        .file-input-hidden {
          display: none;
        }
        .file-upload-label {
          display: flex;
          align-items: center;
          justify-content: space-between;
          height: 56px;
          padding: 15px 16px;
          border-radius: 8px;
          border: 1px solid #E2E8F0;
          background: #F8FAFC;
          cursor: pointer;
          box-sizing: border-box;
        }
        .file-upload-label:hover {
          background: #F1F5F9;
        }
        .file-upload-text {
          font-family: Inter, sans-serif;
          font-size: 16px;
          color: #6B7280;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .file-upload-icon {
          flex-shrink: 0;
          margin-left: 8px;
        }

        /* Submit */
        .submit-wrapper {
          display: flex;
          justify-content: center;
          padding-top: 16px;
        }
        .submit-btn {
          width: 300px;
          height: 56px;
          border-radius: 12px;
          background: linear-gradient(90deg, #06b6d4, #3b82f6);
          color: #fff;
          font-family: Inter, sans-serif;
          font-weight: 700;
          font-size: 20px;
          border: none;
          cursor: pointer;
          transition: box-shadow 0.2s;
        }
        .submit-btn:hover {
          box-shadow: 0 8px 20px rgba(59,130,246,0.4);
        }
        .submit-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @media (max-width: 640px) {
          .name-row {
            grid-template-columns: 1fr;
          }
          .file-upload-half {
            width: 100%;
          }
          .form-body {
            padding: 24px 20px 36px;
          }
          .submit-btn {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}
