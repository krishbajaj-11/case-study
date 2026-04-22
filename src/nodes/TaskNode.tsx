import type { NodeProps } from "reactflow";
import { Handle, Position } from "reactflow";
import type { TaskNodeData } from "../types/workflow";

export const TaskNode = ({ data }: NodeProps<TaskNodeData>) => {
  return (
    <div className="node-card node-task">
      <div className="node-title">Task</div>
      <div className="node-sub">{data.title || "Collect documents"}</div>
      <div className="node-meta">Assignee: {data.assignee || "Unassigned"}</div>
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
    </div>
  );
};
