import type { NodeProps } from "reactflow";
import { Handle, Position } from "reactflow";
import type { AutomationNodeData } from "../types/workflow";

export const AutomationNode = ({ data }: NodeProps<AutomationNodeData>) => {
  return (
    <div className="node-card node-automation">
      <div className="node-title">Automation</div>
      <div className="node-sub">{data.title || "System action"}</div>
      <div className="node-meta">
        Action: {data.actionId || "Not configured"}
      </div>
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
    </div>
  );
};
