import type { NodeProps } from "reactflow";
import { Handle, Position } from "reactflow";
import type { StartNodeData } from "../types/workflow";

export const StartNode = ({ data }: NodeProps<StartNodeData>) => {
  return (
    <div className="node-card node-start">
      <div className="node-title">Start</div>
      <div className="node-sub">{data.title || "Workflow begins"}</div>
      <Handle type="source" position={Position.Right} />
    </div>
  );
};
