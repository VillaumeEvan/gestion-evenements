"use client";

import { useMemo, useState } from "react";
import { ProgrammeAddButton } from "@/components/organisateur/programme/ProgrammeAddButton";
import { ProgrammeAddForm } from "@/components/organisateur/programme/ProgrammeAddForm";
import { ProgrammeHeader } from "@/components/organisateur/programme/ProgrammeHeader";
import { ProgrammeTimeline } from "@/components/organisateur/programme/ProgrammeTimeline";
import { type ScheduleItem } from "@/components/organisateur/programme/types";

type ActivityRow = {
  activity_id: number;
  event_id: number;
  activity_name: string;
  activity_description: string;
  activity_start: string;
  activity_end: string;
  activity_created_at: string;
  activity_modified_at: string;
};

const ACTIVE_EVENT_ID = 1;
const ACTIVE_EVENT_DATE = "2026-06-15";

const initialActivityRows: ActivityRow[] = [
  makeActivityRow(1, "15:00", "16:00", "Activite 1", "Description activite 1"),
  makeActivityRow(2, "16:00", "16:30", "Activite 2", "Description activite 2"),
  makeActivityRow(3, "16:30", "17:15", "Activite 3", "Description activite 3"),
  makeActivityRow(4, "17:15", "18:00", "Activite 4", "Description activite 4"),
  makeActivityRow(5, "18:00", "19:30", "Activite 5", "Description activite 5"),
  makeActivityRow(6, "19:30", "19:45", "Activite 6", "Description activite 6"),
  makeActivityRow(7, "19:45", "21:45", "Activite 7", "Description activite 7"),
  makeActivityRow(8, "21:45", "21:50", "Activite 8", "Description activite 8"),
  makeActivityRow(9, "21:50", "22:05", "Activite 9", "Description activite 9"),
  makeActivityRow(10, "22:00", "01:00", "Activite 10", "Description activite 10"),
  makeActivityRow(11, "01:00", "01:30", "Activite 11", "Description activite 11"),
];

export default function OrganizerProgrammePage() {
  const [activityRows, setActivityRows] = useState<ActivityRow[]>(initialActivityRows);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState<Omit<ScheduleItem, "id">>({
    time: "",
    activity: "",
    duration: "",
    description: "",
  });

  const schedule = useMemo(() => {
    return [...activityRows]
      .sort(
        (a, b) =>
          new Date(a.activity_start).getTime() - new Date(b.activity_start).getTime()
      )
      .map((row) => ({
        id: String(row.activity_id),
        time: toHourMinute(row.activity_start),
        activity: row.activity_name,
        duration: formatDuration(row.activity_start, row.activity_end),
        description: row.activity_description,
      }));
  }, [activityRows]);

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();

    const idSeed = Date.now();
    const startIso = combineDateAndTime(ACTIVE_EVENT_DATE, newItem.time);
    const durationMinutes = parseDurationToMinutes(newItem.duration);
    const endIso = new Date(
      new Date(startIso).getTime() + durationMinutes * 60 * 1000
    ).toISOString();
    const nowIso = new Date().toISOString();

    const row: ActivityRow = {
      activity_id: idSeed,
      event_id: ACTIVE_EVENT_ID,
      activity_name: newItem.activity,
      activity_description: newItem.description,
      activity_start: startIso,
      activity_end: endIso,
      activity_created_at: nowIso,
      activity_modified_at: nowIso,
    };

    setActivityRows((prev) => [...prev, row]);
    setNewItem({ time: "", activity: "", duration: "", description: "" });
    setShowAddForm(false);
  };

  const handleDeleteItem = (id: string) => {
    setActivityRows((prev) => prev.filter((row) => String(row.activity_id) !== id));
  };

  return (
    <div className="space-y-6">
      <ProgrammeHeader />

      {!showAddForm && <ProgrammeAddButton onClick={() => setShowAddForm(true)} />}

      {showAddForm && (
        <ProgrammeAddForm
          newItem={newItem}
          onTimeChange={(value) => setNewItem((prev) => ({ ...prev, time: value }))}
          onDurationChange={(value) => setNewItem((prev) => ({ ...prev, duration: value }))}
          onActivityChange={(value) => setNewItem((prev) => ({ ...prev, activity: value }))}
          onDescriptionChange={(value) => setNewItem((prev) => ({ ...prev, description: value }))}
          onSubmit={handleAddItem}
          onCancel={() => setShowAddForm(false)}
        />
      )}

      <ProgrammeTimeline schedule={schedule} onDeleteItem={handleDeleteItem} />
    </div>
  );
}

function combineDateAndTime(dateIso: string, timeHHmm: string): string {
  const safeTime = timeHHmm || "00:00";
  return new Date(`${dateIso}T${safeTime}:00`).toISOString();
}

function toHourMinute(dateIso: string): string {
  const date = new Date(dateIso);
  return date.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function parseDurationToMinutes(value: string): number {
  const normalized = value.trim().toLowerCase();
  if (!normalized) {
    return 60;
  }

  const hours = /([0-9]+)\s*h/.exec(normalized);
  const minutes = /([0-9]+)\s*min/.exec(normalized);
  const onlyNumber = /^([0-9]+)$/.exec(normalized);

  const total = (hours ? Number(hours[1]) * 60 : 0) + (minutes ? Number(minutes[1]) : 0);

  if (total > 0) {
    return total;
  }

  if (onlyNumber) {
    return Number(onlyNumber[1]);
  }

  return 60;
}

function formatDuration(startIso: string, endIso: string): string {
  const diffMinutes = Math.max(
    1,
    Math.round((new Date(endIso).getTime() - new Date(startIso).getTime()) / 60000)
  );

  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;

  if (hours > 0 && minutes > 0) {
    return `${hours}h ${minutes}min`;
  }

  if (hours > 0) {
    return `${hours}h`;
  }

  return `${minutes} min`;
}

function makeActivityRow(
  id: number,
  startTime: string,
  endTime: string,
  name: string,
  description: string
): ActivityRow {
  const nowIso = new Date().toISOString();

  return {
    activity_id: id,
    event_id: ACTIVE_EVENT_ID,
    activity_name: name,
    activity_description: description,
    activity_start: combineDateAndTime(ACTIVE_EVENT_DATE, startTime),
    activity_end: combineDateAndTime(ACTIVE_EVENT_DATE, endTime),
    activity_created_at: nowIso,
    activity_modified_at: nowIso,
  };
}
