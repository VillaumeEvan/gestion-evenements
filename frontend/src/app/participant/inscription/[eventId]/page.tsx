'use client';

import { useState, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { X, Upload } from 'lucide-react';
import Header from '@/components/Participant/Header';
import Button from '@/components/Participant/Button';


interface FormData {
  guest_email: string;
  guest_name: string;
  guest_surname: string;
  registration_message: string;
  registration_doc: File | null;
}

interface FormErrors {
  guest_email?: string;
  guest_name?: string;
  guest_surname?: string;
  registration_doc?: string;
}

function isValidEmail(email: string): boolean {
  const trimmedEmail = email.trim();

  if (trimmedEmail.length < 3 || trimmedEmail.length > 254) return false;
  if (trimmedEmail.includes(" ")) return false;

  const atIndex = trimmedEmail.indexOf("@");
  const lastDotIndex = trimmedEmail.lastIndexOf(".");

  return (
    atIndex > 0 &&
    lastDotIndex > atIndex + 1 &&
    lastDotIndex < trimmedEmail.length - 1
  );
}

export default function InscriptionPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params?.eventId as string; 
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<FormData>({
    guest_email: '',
    guest_name: '',
    guest_surname: '',
    registration_message: '',
    registration_doc: null,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  function validate(): boolean {
    const newErrors: FormErrors = {};
    if (!formData.guest_email.trim()) newErrors.guest_email = "L'email est requis";
    else if (!isValidEmail(formData.guest_email)) {newErrors.guest_email = "Email invalide";}
    if (!formData.guest_name.trim()) newErrors.guest_name = "Le nom est requis";
    if (!formData.guest_surname.trim()) newErrors.guest_surname = "Le prénom est requis";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleChange(field: keyof FormData, value: string) {
    setFormData(p => ({ ...p, [field]: value }));
    if (errors[field as keyof FormErrors]) setErrors(p => ({ ...p, [field]: undefined }));
  }

  function handleFile(file: File | null) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setErrors(p => ({ ...p, registration_doc: 'Fichier trop volumineux (max 5MB)' }));
      return;
    }
    setFormData(p => ({ ...p, registration_doc: file }));
    setErrors(p => ({ ...p, registration_doc: undefined }));
  }

  async function handleSubmit() {
    if (!validate()) return;
    setIsLoading(true);
    setSubmitError(null);

    try {
      const guestRes = await fetch('/api/guest/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guest_email: formData.guest_email,
          guest_name: formData.guest_name,
          guest_surname: formData.guest_surname,
        }),
      });

      let guest_uuid: string;

      if (guestRes.status === 201) {
        const guestData = await guestRes.json();
        guest_uuid = guestData.data.guest_uuid;
      } else if (guestRes.status === 400) {
        // Le guest existe déjà — on le retrouve via son email
        const searchRes = await fetch(`/api/guest/email/${encodeURIComponent(formData.guest_email)}`);
        if (!searchRes.ok) {
          const err = await searchRes.json().catch(() => ({}));
          throw new Error(err.details || 'Impossible de récupérer le guest existant.');
        }
        const searchData = await searchRes.json();
        guest_uuid = searchData.data.guest_uuid;
      } else {
        const err = await guestRes.json().catch(() => ({}));
        throw new Error(err.details || 'Erreur lors de la création du guest.');
      }

      // Étape 2 : uploader le fichier si présent (adapte l'endpoint à ton backend)
      let registration_doc_path: string | null = null;
      if (formData.registration_doc) {
        const fileForm = new FormData();
        fileForm.append('file', formData.registration_doc);
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: fileForm,
        });
        if (!uploadRes.ok) {
          const err = await uploadRes.json().catch(() => ({}));
          throw new Error(err.details || "Erreur lors de l'upload du fichier.");
        }
        const uploadData = await uploadRes.json();
        registration_doc_path = uploadData.path ?? uploadData.url ?? null;
      }

      // Étape 3 : créer la registration
      const regRes = await fetch(`/api/event/${eventId}/registration/${guest_uuid}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          registration_message: formData.registration_message || null,
          registration_doc_path: registration_doc_path,
        }),
      });

      if (!regRes.ok) {
        const err = await regRes.json().catch(() => ({}));
        throw new Error(err.details || "Erreur lors de l'inscription.");
      }

      const params = new URLSearchParams({
        name: formData.guest_name,
        surname: formData.guest_surname,
      });
      router.push(`/participant/inscription_success?${params.toString()}`);
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : 'Une erreur inattendue est survenue.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#EDFBFF]">
      <Header />

      <div className="flex items-start justify-center px-4 py-8">
        <div className="w-full max-w-xl bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">

          <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
            <button onClick={() => router.back()} className="p-1 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
              <X className="w-4 h-4 text-gray-500" />
            </button>
            <span className="text-sm font-semibold text-gray-800">Nouvelle inscription</span>
            <button className="text-xs font-semibold cursor-pointer hover:opacity-80" style={{ color: '#2B7FFF' }}>
              Save Draft
            </button>
          </div>

          <div className="px-6 py-5 flex flex-col gap-4">
            <h2 className="text-lg font-extrabold text-gray-900">Formulaire d&apos;inscription</h2>

            {submitError && (
              <div className="px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-600">
                {submitError}
              </div>
            )}

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide">Email</label>
              <input type="email" value={formData.guest_email} onChange={e => handleChange('guest_email', e.target.value)}
                className={`w-full px-3 py-2 bg-gray-50 border rounded-lg text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-300
                  ${errors.guest_email ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
              {errors.guest_email && <p className="text-[10px] text-red-500">{errors.guest_email}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide">Nom</label>
                <input type="text" value={formData.guest_name} onChange={e => handleChange('guest_name', e.target.value)}
                  className={`w-full px-3 py-2 bg-gray-50 border rounded-lg text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-300
                    ${errors.guest_name ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
                {errors.guest_name && <p className="text-[10px] text-red-500">{errors.guest_name}</p>}
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide">Prénom</label>
                <input type="text" value={formData.guest_surname} onChange={e => handleChange('guest_surname', e.target.value)}
                  className={`w-full px-3 py-2 bg-gray-50 border rounded-lg text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-300
                    ${errors.guest_surname ? 'border-red-400 bg-red-50' : 'border-gray-200'}`} />
                {errors.guest_surname && <p className="text-[10px] text-red-500">{errors.guest_surname}</p>}
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide">Message</label>
              <textarea value={formData.registration_message}
                onChange={e => handleChange('registration_message', e.target.value)} rows={3}
                placeholder="Vous pouvez laisser un message si vous le souhaitez"
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-300 resize-none" />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide">Fichier supplémentaire</label>
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={e => { e.preventDefault(); setIsDragging(false); handleFile(e.dataTransfer.files[0] ?? null); }}
                className={`flex items-center justify-between px-3 py-2 border rounded-lg cursor-pointer transition-all
                  ${isDragging ? 'border-blue-400 bg-blue-50' : errors.registration_doc ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50 hover:border-blue-300 hover:bg-blue-50'}`}
              >
                <span className={`text-xs ${formData.registration_doc ? 'text-gray-800' : 'text-gray-400'}`}>
                  {formData.registration_doc ? formData.registration_doc.name : 'Importez votre fichier'}
                </span>
                <Upload className="w-4 h-4 text-gray-400" />
              </div>
              {errors.registration_doc && <p className="text-[10px] text-red-500">{errors.registration_doc}</p>}
              {formData.registration_doc && (
                <div className="flex items-center justify-between text-[10px] text-gray-400">
                  <span>{(formData.registration_doc.size / 1024).toFixed(0)} KB</span>
                  <button onClick={() => setFormData(p => ({ ...p, registration_doc: null }))} className="text-red-400 hover:text-red-600 cursor-pointer">Supprimer</button>
                </div>
              )}
              <input ref={fileInputRef} type="file" className="hidden" onChange={e => handleFile(e.target.files?.[0] ?? null)} />
            </div>

            <Button label="S'inscrire" variant="gradient" loading={isLoading} onClick={handleSubmit} />
          </div>
        </div>
      </div>
    </div>
  );
}