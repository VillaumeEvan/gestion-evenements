import { Suspense } from "react";
import { OrganizerGuestManagementContent } from "./OrganizerGuestManagementContent";

export default function OrganizerGuestManagementPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-cyan-100 bg-white p-6 text-sm text-gray-700 shadow-sm">
          Chargement des invités...
        </div>
      }
    >
      <OrganizerGuestManagementContent />
    </Suspense>
  );
}