import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { TaskType } from "../model/TaskType";
import { DisabledBadge } from "./DisabledBadge";

export function TaskTypeCard({ taskType }: { taskType: TaskType }) {
  const navigate = useNavigate();
  const Icon = taskType.icon;
  const disabled = taskType.status === "disabled";

  const openTaskType = () => {
    if (disabled || !taskType.route) {
      return;
    }
    navigate(taskType.route);
  };

  return (
    <article className={`task-type-card${disabled ? " is-disabled" : ""}`}>
      <div className="task-type-head">
        <div className="task-type-icon" aria-hidden="true">
          <Icon size={22} />
        </div>
        <div>
          <h2>{taskType.title}</h2>
          {taskType.badge ? <DisabledBadge label={taskType.badge} /> : <span className="status-pill">可用</span>}
        </div>
      </div>
      <p>{taskType.description}</p>
      <button className="button secondary-button" disabled={disabled} onClick={openTaskType} type="button">
        打开
        <ArrowRight size={16} aria-hidden="true" />
      </button>
    </article>
  );
}
