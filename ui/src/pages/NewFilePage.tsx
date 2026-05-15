import { Cable, Terminal } from "lucide-react";
import { TaskType } from "../model/TaskType";
import { TaskTypeCard } from "../components/TaskTypeCard";

const taskTypes: TaskType[] = [
  {
    id: "function-comm",
    title: "通信题 - 函数式交互 / 函数式通信",
    status: "available",
    description: "适用于 Alice / Bob / 多角色函数调用式通信题，由 PipeCall 生成 fork + pipe 风格 grader。",
    route: "/editor/function-comm",
    icon: Cable,
  },
  {
    id: "io-interaction",
    title: "通信题 - IO 交互",
    status: "disabled",
    description: "适用于 stdin/stdout 交互题，后续版本支持。",
    badge: "Coming soon",
    icon: Terminal,
  },
];

export function NewFilePage() {
  return (
    <section className="page-content">
      <div className="page-header">
        <p className="eyebrow">Create</p>
        <h1>新建 PipeCall 文件</h1>
      </div>

      <div className="task-grid">
        {taskTypes.map((taskType) => (
          <TaskTypeCard key={taskType.id} taskType={taskType} />
        ))}
      </div>
    </section>
  );
}
