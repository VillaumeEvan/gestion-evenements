export function OrganizerFormActions({
  onCancel,
  submitLabel = "Ajouter",
  cancelLabel = "Annuler",
}: Readonly<{
  onCancel: () => void;
  submitLabel?: string;
  cancelLabel?: string;
}>) {
  return (
    <div className="flex gap-2">
      <button type="submit" className="flex-1 rounded-lg bg-cyan-500 px-4 py-2 text-white transition-colors hover:bg-cyan-600">
        {submitLabel}
      </button>
      <button type="button" onClick={onCancel} className="flex-1 rounded-lg bg-gray-200 px-4 py-2 text-gray-700 transition-colors hover:bg-gray-300">
        {cancelLabel}
      </button>
    </div>
  );
}
