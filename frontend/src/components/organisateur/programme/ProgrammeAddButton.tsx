import { Plus } from "lucide-react";
import { OrganizerPrimaryButton } from "../common/OrganizerPrimaryButton";

export function ProgrammeAddButton({
  onClick,
}: Readonly<{ onClick: () => void }>) {
  return (
    <OrganizerPrimaryButton onClick={onClick} className="px-6 py-3">
      <span className="inline-flex items-center justify-center gap-2">
        <Plus className="h-5 w-5" />
        Ajouter une activite
      </span>
    </OrganizerPrimaryButton>
  );
}
