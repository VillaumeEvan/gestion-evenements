"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, MapPin } from "lucide-react";

type EventStatus = "current" | "past";

type OrganizerEvent = {
  id: number;
  title: string;
  roleLabel: string;
  location: string;
  dateLabel: string;
  status: EventStatus;
  detailsHref: string;
};

const organizerEvents: OrganizerEvent[] = [
  {
    id: 1,
    title: "Nom de l'evenement",
    roleLabel: "Vous etes : Responsable d'evenement",
    location: "Lyon",
    dateLabel: "15 juin 2026",
    status: "current",
    detailsHref: "/organisateur/dashboard",
  },
  {
    id: 2,
    title: "Nom de l'evenement",
    roleLabel: "Vous etes : Chef de channel",
    location: "Paris",
    dateLabel: "21 juin 2026",
    status: "current",
    detailsHref: "/organisateur/checklist",
  },
  {
    id: 3,
    title: "Nom de l'evenement",
    roleLabel: "Vous etes : Responsable d'evenement",
    location: "Marseille",
    dateLabel: "03 juillet 2026",
    status: "current",
    detailsHref: "/organisateur/gestion-invites",
  },
  {
    id: 4,
    title: "Nom de l'evenement",
    roleLabel: "Vous etes : Staff",
    location: "Bordeaux",
    dateLabel: "19 avril 2025",
    status: "past",
    detailsHref: "/organisateur/programme",
  },
  {
    id: 5,
    title: "Nom de l'evenement",
    roleLabel: "Vous etes : Chef de channel",
    location: "Toulouse",
    dateLabel: "03 fevrier 2025",
    status: "past",
    detailsHref: "/organisateur/checklist",
  },
];

export default function OrganizerHomePage() {
  const [activeTab, setActiveTab] = useState<EventStatus>("current");

  const filteredEvents = useMemo(
    () => organizerEvents.filter((eventItem) => eventItem.status === activeTab),
    [activeTab]
  );

  return (
    <section className="min-h-[calc(100vh-90px)] bg-[#e9f8fd] px-4 py-8 sm:px-8 sm:py-10 lg:px-14">
      <div className="mx-auto w-full max-w-5xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-4xl font-extrabold tracking-tight text-slate-950">Vos evenements</h2>
          <Link
            href="/organisateur/creationEvent"
            className="inline-flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 px-6 text-sm font-bold text-white transition-opacity hover:opacity-90"
          >
            Cree un nouvel evenement
          </Link>
        </div>

        <div className="mt-8 border-b border-cyan-100">
          <div className="flex items-center gap-8 text-3xl">
            <button
              type="button"
              onClick={() => setActiveTab("current")}
              className={`cursor-pointer border-b-4 pb-2 text-lg font-bold transition-colors ${
                activeTab === "current"
                  ? "border-cyan-700 text-cyan-800"
                  : "border-transparent text-slate-500 hover:text-slate-700"
              }`}
            >
              Courants
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("past")}
              className={`cursor-pointer border-b-4 pb-2 text-lg font-bold transition-colors ${
                activeTab === "past"
                  ? "border-cyan-700 text-cyan-800"
                  : "border-transparent text-slate-500 hover:text-slate-700"
              }`}
            >
              Passes
            </button>
          </div>
        </div>

        <div className="mt-6 space-y-5">
          {filteredEvents.map((eventItem) => (
            <article
              key={eventItem.id}
              className="flex flex-col gap-5 rounded-2xl border border-cyan-100 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03)] md:flex-row md:items-center md:justify-between"
            >
              <div>
                <h3 className="text-3xl font-extrabold text-slate-950">{eventItem.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{eventItem.roleLabel}</p>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4" />
                    {eventItem.dateLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" />
                    {eventItem.location}
                  </span>
                </div>
              </div>

              <Link
                href={eventItem.detailsHref}
                className="inline-flex h-12 min-w-56 items-center justify-center rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 px-8 text-xl font-bold text-white transition-opacity hover:opacity-90"
              >
                Details
              </Link>
            </article>
          ))}

          {filteredEvents.length === 0 && (
            <div className="rounded-2xl border border-dashed border-cyan-200 bg-white/70 p-10 text-center text-slate-500">
              Aucun evenement dans cette categorie pour le moment.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}