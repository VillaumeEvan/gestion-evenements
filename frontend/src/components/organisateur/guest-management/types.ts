export type InviteFilter =
  | "all"
  | "participants"
  | "guests"
  | "participant_pending"
  | "participant_accepted"
  | "guest_pending"
  | "guest_accepted"
  | "guest_refused";

export type InviteStatus =
  | "participant_pending"
  | "participant_accepted"
  | "guest_pending"
  | "guest_accepted"
  | "guest_refused";

export type Guest = {
  id: string;
  name: string;
  email: string;
  source: "participant" | "guest";
  status: InviteStatus;
  invitationSent: boolean;
};
