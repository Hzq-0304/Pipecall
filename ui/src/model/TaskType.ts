import { LucideIcon } from "lucide-react";

export type TaskTypeId = "function-comm" | "io-interaction";

export interface TaskType {
  id: TaskTypeId;
  title: string;
  status: "available" | "disabled";
  description: string;
  route?: string;
  badge?: string;
  icon: LucideIcon;
}
