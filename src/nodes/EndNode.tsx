import type { NodeProps } from "reactflow";
import { Handle, Position } from "reactflow";
import type { EndNodeData } from "../types/workflow";

export const EndNode = ({ data }: NodeProps<EndNodeData>) => {
  return (
    <div className="node-card node-end">
      <div className="node-title">End</div>
      <div className="node-sub">{data.endMessage || "Workflow complete"}</div>
      <Handle type="target" position={Position.Left} />
    </div>
  );
};
