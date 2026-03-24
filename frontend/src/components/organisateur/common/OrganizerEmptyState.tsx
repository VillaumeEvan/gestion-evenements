export function OrganizerEmptyState({
  message,
}: Readonly<{
  message: string;
}>) {
  return (
    <div className="rounded-xl border border-cyan-100 bg-white p-12 text-center shadow-sm">
      <p className="text-gray-500">{message}</p>
    </div>
  );
}
