export type NodeKind = "start" | "task" | "approval" | "automation" | "end";

export type KeyValuePair = {
  key: string;
  value: string;
};

export type StartNodeData = {
  nodeType: "start";
  title: string;
  metadata: KeyValuePair[];
};

export type TaskNodeData = {
  nodeType: "task";
  title: string;
  description: string;
  assignee: string;
  dueDate: string;
  customFields: KeyValuePair[];
  summary: boolean;
};

export type ApprovalNodeData = {
  nodeType: "approval";
  title: string;
  approverRole: string;
  threshold: number;
};

export type AutomationNodeData = {
  nodeType: "automation";
  title: string;
  actionId: string;
  actionParams: Record<string, string>;
};

export type EndNodeData = {
  nodeType: "end";
  endMessage: string;
  summary: boolean;
};

export type WorkflowNodeData =
  | StartNodeData
  | TaskNodeData
  | ApprovalNodeData
  | AutomationNodeData
  | EndNodeData;

export type AutomationAction = {
  id: string;
  label: string;
  params: string[];
};

export type WorkflowNodeSnapshot = {
  id: string;
  type: string;
  data: WorkflowNodeData;
};

export type WorkflowEdgeSnapshot = {
  id: string;
  source: string;
  target: string;
};

export type WorkflowSnapshot = {
  nodes: WorkflowNodeSnapshot[];
  edges: WorkflowEdgeSnapshot[];
};

export type SimulationStep = {
  id: string;
  label: string;
  status: "pending" | "running" | "done" | "failed";
  notes?: string;
};

export type SimulationResult = {
  startedAt: string;
  finishedAt: string;
  steps: SimulationStep[];
};
