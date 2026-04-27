import { type StageOption, stageActiveClasses, type Task } from "./types";

export function ChecklistStageTabs({
  stages,
  tasks,
  activeStage,
  onStageChange,
}: Readonly<{
  stages: StageOption[];
  tasks: Task[];
  activeStage: StageOption["id"];
  onStageChange: (stage: StageOption["id"]) => void;
}>) {
  return (
    <div className="rounded-2xl border border-cyan-100 bg-white p-2 shadow-sm">
      <div className="grid grid-cols-3 gap-2">
        {stages.map((stage) => {
          const stageTasks = tasks.filter((task) => task.stage === stage.id);
          const stageCompleted = stageTasks.filter((task) => task.completed).length;

          return (
            <button
              key={stage.id}
              onClick={() => onStageChange(stage.id)}
              className={`rounded-xl border-2 p-4 transition-all ${
                activeStage === stage.id
                  ? stageActiveClasses[stage.id]
                  : "border-transparent text-gray-700 hover:bg-gray-50"
              }`}
            >
              <p className="mb-1 font-semibold">{stage.label}</p>
              <p className="text-sm text-gray-600">
                {stageCompleted} sur {stageTasks.length} taches
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
