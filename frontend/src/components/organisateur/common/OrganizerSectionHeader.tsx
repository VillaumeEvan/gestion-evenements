export function OrganizerSectionHeader({
  title,
  description,
}: Readonly<{
  title: string;
  description: string;
}>) {
  return (
    <div className="rounded-2xl border border-cyan-100 bg-white p-6 shadow-sm">
      <h2 className="mb-2 text-2xl font-bold text-gray-900">{title}</h2>
      <p className="text-gray-600">{description}</p>
    </div>
  );
}
