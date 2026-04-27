export function ChecklistProgress({
  completedCount,
  totalCount,
}: Readonly<{
  completedCount: number;
  totalCount: number;
}>) {
  const progressPercentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <div className="rounded-xl border border-cyan-100 bg-white p-6 shadow-sm">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-sm text-gray-600">Progression</span>
        <span className="text-sm font-semibold text-cyan-600">
          {completedCount} sur {totalCount} completees
        </span>
      </div>
      <div className="h-3 w-full rounded-full bg-gray-100">
        <div
          className="h-3 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>
    </div>
  );
}
