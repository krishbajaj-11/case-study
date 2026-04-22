import type { NodeProps } from "reactflow";
import { Handle, Position } from "reactflow";
import type { ApprovalNodeData } from "../types/workflow";

export const ApprovalNode = ({ data }: NodeProps<ApprovalNodeData>) => {
  return (
    <div className="node-card node-approval">
      <div className="node-title">Approval</div>
      <div className="node-sub">{data.title || "Manager sign-off"}</div>
      <div className="node-meta">Role: {data.approverRole || "Manager"}</div>
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
    </div>
  );
};
