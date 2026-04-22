import type {
  AutomationAction,
  SimulationResult,
  SimulationStep,
  WorkflowSnapshot,
} from "../types/workflow";

const ACTIONS: AutomationAction[] = [
  { id: "send_email", label: "Send Email", params: ["to", "subject"] },
  {
    id: "generate_doc",
    label: "Generate Document",
    params: ["template", "recipient"],
  },
  {
    id: "sync_hris",
    label: "Sync HRIS",
    params: ["system", "recordId"],
  },
];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const getAutomations = async (): Promise<AutomationAction[]> => {
  await wait(300);
  return ACTIONS;
};

const orderNodes = (snapshot: WorkflowSnapshot) => {
  const nodeById = new Map(snapshot.nodes.map((node) => [node.id, node]));
  const indegree = new Map<string, number>();
  const adjacency = new Map<string, string[]>();

  snapshot.nodes.forEach((node) => {
    indegree.set(node.id, 0);
    adjacency.set(node.id, []);
  });

  snapshot.edges.forEach((edge) => {
    if (!adjacency.has(edge.source)) {
      adjacency.set(edge.source, []);
    }
    adjacency.get(edge.source)?.push(edge.target);
    indegree.set(edge.target, (indegree.get(edge.target) || 0) + 1);
  });

  const queue = snapshot.nodes
    .filter((node) => (indegree.get(node.id) || 0) === 0)
    .map((node) => node.id);

  const ordered: typeof snapshot.nodes = [];
  while (queue.length > 0) {
    const id = queue.shift();
    if (!id) {
      break;
    }
    const node = nodeById.get(id);
    if (node) {
      ordered.push(node);
    }
    const targets = adjacency.get(id) || [];
    targets.forEach((target) => {
      indegree.set(target, (indegree.get(target) || 0) - 1);
      if ((indegree.get(target) || 0) === 0) {
        queue.push(target);
      }
    });
  }

  if (ordered.length !== snapshot.nodes.length) {
    return snapshot.nodes;
  }

  return ordered;
};

const buildSteps = (snapshot: WorkflowSnapshot): SimulationStep[] => {
  const orderedNodes = orderNodes(snapshot);
  return orderedNodes.map((node, index) => {
    const baseLabel = `${index + 1}. ${node.data.nodeType.toUpperCase()}`;
    let title = baseLabel;
    if (node.data.nodeType === "start") {
      title = `${baseLabel} - ${node.data.title || "Start"}`;
    }
    if (node.data.nodeType === "task") {
      title = `${baseLabel} - ${node.data.title || "Task"}`;
    }
    if (node.data.nodeType === "approval") {
      title = `${baseLabel} - ${node.data.title || "Approval"}`;
    }
    if (node.data.nodeType === "automation") {
      title = `${baseLabel} - ${node.data.title || "Automation"}`;
    }
    if (node.data.nodeType === "end") {
      title = `${baseLabel} - ${node.data.endMessage || "End"}`;
    }
    return {
      id: node.id,
      label: title,
      status: "pending",
    };
  });
};

export const simulateWorkflow = async (
  snapshot: WorkflowSnapshot,
): Promise<SimulationResult> => {
  await wait(400);

  const startedAt = new Date().toISOString();
  const steps = buildSteps(snapshot).map(
    (step, index): SimulationStep => ({
      ...step,
      status: index === 0 ? "running" : "pending",
    }),
  );

  for (let i = 0; i < steps.length; i += 1) {
    await wait(200);
    steps[i] = { ...steps[i], status: "done" };
    if (steps[i + 1]) {
      steps[i + 1] = { ...steps[i + 1], status: "running" };
    }
  }

  return {
    startedAt,
    finishedAt: new Date().toISOString(),
    steps,
  };
};
