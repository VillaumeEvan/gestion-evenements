import { type LucideIcon } from "lucide-react";

export type OrganizerEvent = {
  name: string;
  date: string;
  location: string;
};

export type DashboardStat = {
  label: string;
  value: string;
  subtext: string;
  icon: LucideIcon;
  color: string;
};

export type DashboardTask = {
  task: string;
  date: string;
};

export type DashboardActivity = {
  action: string;
  time: string;
};

export type ProgressItem = {
  label: string;
  value: string;
  widthPercent: number;
};
