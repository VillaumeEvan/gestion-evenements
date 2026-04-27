export type Task = {
  id: string;
  channelId: number;
  title: string;
  description: string;
  completed: boolean;
  dueDate: string;
  stage: "before" | "during" | "after";
  taskBudget: number;
};

export type StageOption = {
  id: "before" | "during" | "after";
  label: string;
};

export const stageActiveClasses: Record<StageOption["id"], string> = {
  before: "border-cyan-300 bg-gradient-to-br from-cyan-50 to-cyan-100 text-cyan-700",
  during: "border-blue-300 bg-gradient-to-br from-blue-50 to-blue-100 text-blue-700",
  after: "border-sky-300 bg-gradient-to-br from-sky-50 to-sky-100 text-sky-700",
};
