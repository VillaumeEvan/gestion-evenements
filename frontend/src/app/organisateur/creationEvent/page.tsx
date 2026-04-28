"use client";

import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  EventCreationForm,
  type EventFormData,
} from "@/components/event-creation-form";
import { fetchBackendJson } from "@/lib/backend";

type FormNotice = {
  type: "error" | "success";
  title: string;
  messages: string[];
};
async function getAuthenticatedEmail(): Promise<string | null> {
  const res = await fetch("/api/auth/me");
  if (!res.ok) return null;
  const data = await res.json();
  return typeof data.email === "string" ? data.email : null;
}
function formatDateForApi(date?: Date | null) {
  if (!date) return null;
  return date.toISOString().split("T")[0];
}

function validateEventForm(data: EventFormData) {
  const errors: string[] = [];
  const addError = (condition: boolean, message: string) => {
    if (condition) {
      errors.push(message);
    }
  };

  addError(!data.name.trim(), "Le nom de l'événement est obligatoire.");
  addError(!data.location.trim(), "Le lieu de l'événement est obligatoire.");
  addError(!data.description.trim(), "La description est obligatoire.");
  addError(!data.eventStart, "La date de début de l'événement est obligatoire.");
  addError(!data.eventEnd, "La date de fin de l'événement est obligatoire.");
  addError(!data.registrationStart, "La date de début des inscriptions est obligatoire.");
  addError(!data.registrationEnd, "La date de fin des inscriptions est obligatoire.");
  addError(!data.capacity || data.capacity <= 0, "Le nombre de places doit être supérieur à 0.");

  addError(
    Boolean(data.eventStart && data.eventEnd && data.eventEnd < data.eventStart),
    "La date de fin de l'événement doit être après la date de début."
  );
  addError(
    Boolean(
      data.registrationStart &&
        data.registrationEnd &&
        data.registrationEnd < data.registrationStart
    ),
    "La fin des inscriptions doit être après le début des inscriptions."
  );
  addError(
    Boolean(
      data.registrationStart &&
        data.eventStart &&
        data.registrationStart > data.eventStart
    ),
    "Le début des inscriptions doit être avant le début de l'événement."
  );
  addError(
    Boolean(data.registrationEnd && data.eventStart && data.registrationEnd > data.eventStart),
    "La fin des inscriptions doit être avant le début de l'événement."
  );

  return errors;
}

function FormNoticeBox({ notice }: Readonly<{ notice: FormNotice }>) {
  const isError = notice.type === "error";

  return (
    <div
      className={`rounded-2xl border p-4 shadow-sm ${
        isError
          ? "border-red-200 bg-red-50 text-red-800"
          : "border-green-200 bg-green-50 text-green-800"
      }`}
    >
      <div className="flex gap-3">
        <div
          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
            isError ? "bg-red-100" : "bg-green-100"
          }`}
        >
          {isError ? (
            <AlertCircle className="h-5 w-5" />
          ) : (
            <CheckCircle2 className="h-5 w-5" />
          )}
        </div>

        <div className="flex-1">
          <p className="font-semibold">{notice.title}</p>

          {notice.messages.length === 1 ? (
            <p className="mt-1 text-sm">{notice.messages[0]}</p>
          ) : (
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {notice.messages.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Form3Page() {
  const router = useRouter();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notice, setNotice] = useState<FormNotice | null>(null);

  const handleSubmit = async (data: EventFormData) => {
    setNotice(null);

    const validationErrors = validateEventForm(data);

    if (validationErrors.length > 0) {
      setNotice({
        type: "error",
        title: "Impossible de créer l'événement",
        messages: validationErrors,
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const organizerEmail = await getAuthenticatedEmail();

      if (!organizerEmail) {
        throw new Error("Impossible d'identifier l'utilisateur connecté.");
      }

      const organizerSession = await fetchBackendJson<{ data?: { userId?: string } }>(
        `/api/organizer/session?email=${encodeURIComponent(organizerEmail)}`
      );

       const payload = {
        user_uuid : organizerSession.data?.userId, //????
        name: data.name.trim(),
        place: data.location.trim(),
        date_start: formatDateForApi(data.eventStart),
        date_end: formatDateForApi(data.eventEnd),
        registration_date_start: formatDateForApi(data.registrationStart),
        registration_date_end: formatDateForApi(data.registrationEnd),
        event_max_regist_number: data.capacity,
        description: data.description.trim(),
      };

      const response = await fetch("/api/project/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          result?.details ||
            result?.message ||
            "Erreur lors de la création de l'événement."
        );
      }

      const createdEventId = result?.data?.event_id;

      if (!createdEventId || !organizerEmail) {
        throw new Error("Impossible d'identifier l'event créé ou l'utilisateur connecté.");
      }
     
      if (!organizerSession.data?.userId) {
        throw new Error("Impossible d'identifier l'organisateur connecté.");
      }

      // const addMemberResponse = await fetchBackendJson(`/api/project/${createdEventId}/member`, {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify({
      //     userUuid: organizerSession.data.userId,
      //     role: "owner",
      //   }),
      // });

      // if (!addMemberResponse) {
      //   throw new Error("Impossible d'ajouter l'organisateur à l'événement.");
      // }

      setNotice({
        type: "success",
        title: "Événement créé avec succès",
        messages: ["Redirection vers votre espace organisateur..."],
      });

      setTimeout(() => {
        if (createdEventId) {
          router.push(`/organisateur/dashboard?id=${createdEventId}`);
        } else {
          router.push("/organisateur");
        }
      }, 900);
    } catch (error) {
      console.error("Failed to submit form:", error);

      setNotice({
        type: "error",
        title: "Erreur serveur",
        messages: [
          error instanceof Error
            ? error.message
            : "Impossible de créer l'événement.",
        ],
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveDraft = (data: EventFormData) => {
    localStorage.setItem("eventDraft", JSON.stringify(data));

    setNotice({
      type: "success",
      title: "Brouillon enregistré",
      messages: ["Vous pourrez reprendre la création plus tard."],
    });
  };

  const handleClose = () => {
    router.push("/organisateur");
  };

  return (
    <div className="space-y-4">
      {notice && <FormNoticeBox notice={notice} />}

      {isSubmitting && (
        <div className="flex items-center gap-2 rounded-xl border border-cyan-100 bg-white px-4 py-3 text-sm text-cyan-700 shadow-sm">
          <Loader2 className="h-4 w-4 animate-spin" />
           {"Création de l'événement en cours..."}
        </div>
      )}

      <EventCreationForm
        onSubmit={handleSubmit}
        onSaveDraft={handleSaveDraft}
        onClose={handleClose}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}