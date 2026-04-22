import type { Edge, Node } from "reactflow";
import type { WorkflowNodeData } from "../types/workflow";

export type ValidationResult = {
  errors: string[];
  nodeIssues: Record<string, string[]>;
};

export const validateWorkflowDetailed = (
  nodes: Node<WorkflowNodeData>[],
  edges: Edge[],
): ValidationResult => {
  const errors: string[] = [];
  const nodeIssues: Record<string, string[]> = {};
  const startNodes = nodes.filter((node) => node.data.nodeType === "start");
  const endNodes = nodes.filter((node) => node.data.nodeType === "end");

  if (startNodes.length !== 1) {
    errors.push("Workflow must include exactly one Start node.");
  }

  if (endNodes.length < 1) {
    errors.push("Workflow must include at least one End node.");
  }

  const incoming = new Map<string, number>();
  const outgoing = new Map<string, number>();

  nodes.forEach((node) => {
    incoming.set(node.id, 0);
    outgoing.set(node.id, 0);
  });

  edges.forEach((edge) => {
    incoming.set(edge.target, (incoming.get(edge.target) || 0) + 1);
    outgoing.set(edge.source, (outgoing.get(edge.source) || 0) + 1);
  });

  const labelFor = (node: Node<WorkflowNodeData>) => {
    const typeLabel = node.data.nodeType.toUpperCase();
    let title = "";
    if (node.data.nodeType === "start") {
      title = node.data.title;
    }
    if (node.data.nodeType === "task") {
      title = node.data.title;
    }
    if (node.data.nodeType === "approval") {
      title = node.data.title;
    }
    if (node.data.nodeType === "automation") {
      title = node.data.title;
    }
    if (node.data.nodeType === "end") {
      title = node.data.endMessage;
    }
    const suffix = title ? ` - ${title}` : "";
    return `${typeLabel}${suffix}`;
  };

  nodes.forEach((node) => {
    const inCount = incoming.get(node.id) || 0;
    const outCount = outgoing.get(node.id) || 0;
    const isIsolated = inCount === 0 && outCount === 0;

    if (isIsolated) {
      return;
    }

    if (node.data.nodeType === "start" && inCount > 0) {
      errors.push("Start node cannot have incoming connections.");
      nodeIssues[node.id] = [...(nodeIssues[node.id] || []), "Incoming edge not allowed."];
    }

    if (node.data.nodeType !== "start" && inCount === 0) {
      errors.push(`${labelFor(node)} has no incoming connection.`);
      nodeIssues[node.id] = [...(nodeIssues[node.id] || []), "Missing incoming edge."];
    }

    if (node.data.nodeType === "end" && outCount > 0) {
      errors.push("End node cannot have outgoing connections.");
      nodeIssues[node.id] = [...(nodeIssues[node.id] || []), "Outgoing edge not allowed."];
    }

    if (node.data.nodeType !== "end" && outCount === 0) {
      errors.push(`${labelFor(node)} has no outgoing connection.`);
      nodeIssues[node.id] = [...(nodeIssues[node.id] || []), "Missing outgoing edge."];
    }
  });

  if (hasCycle(nodes, edges)) {
    errors.push("Workflow contains a cycle.");
  }

  return { errors, nodeIssues };
};

export const validateWorkflow = (
  nodes: Node<WorkflowNodeData>[],
  edges: Edge[],
): string[] => {
  return validateWorkflowDetailed(nodes, edges).errors;
};

const hasCycle = (nodes: Node[], edges: Edge[]): boolean => {
  const graph = new Map<string, string[]>();

  nodes.forEach((node) => {
    graph.set(node.id, []);
  });

  edges.forEach((edge) => {
    const targets = graph.get(edge.source) || [];
    targets.push(edge.target);
    graph.set(edge.source, targets);
  });

  const visited = new Set<string>();
  const stack = new Set<string>();

  const visit = (nodeId: string): boolean => {
    if (stack.has(nodeId)) {
      return true;
    }
    if (visited.has(nodeId)) {
      return false;
    }

    visited.add(nodeId);
    stack.add(nodeId);

    const neighbors = graph.get(nodeId) || [];
    for (const neighbor of neighbors) {
      if (visit(neighbor)) {
        return true;
      }
    }

    stack.delete(nodeId);
    return false;
  };

  for (const node of nodes) {
    if (visit(node.id)) {
      return true;
    }
  }

  return false;
};
