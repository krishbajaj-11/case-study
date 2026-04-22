import { useCallback, useEffect, useMemo, useState } from "react";
import ReactFlow, {
  addEdge,
  Background,
  type Connection,
  Controls,
  MiniMap,
  type Edge,
  type Node,
  type ReactFlowInstance,
  useEdgesState,
  useNodesState,
} from "reactflow";
import "reactflow/dist/style.css";
import { getAutomations, simulateWorkflow } from "./api/mockApi";
import { NodeFormPanel } from "./components/NodeFormPanel";
import { NodePalette } from "./components/NodePalette";
import { SandboxPanel } from "./components/SandboxPanel";
import { AutomationNode } from "./nodes/AutomationNode";
import { ApprovalNode } from "./nodes/ApprovalNode";
import { EndNode } from "./nodes/EndNode";
import { StartNode } from "./nodes/StartNode";
import { TaskNode } from "./nodes/TaskNode";
import type {
  AutomationAction,
  NodeKind,
  WorkflowNodeData,
  WorkflowSnapshot,
} from "./types/workflow";
import { validateWorkflowDetailed } from "./utils/validation";
import "./App.css";

const createId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `node_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

const buildNodeData = (type: NodeKind): WorkflowNodeData => {
  switch (type) {
    case "start":
      return { nodeType: "start", title: "", metadata: [] };
    case "task":
      return {
        nodeType: "task",
        title: "",
        description: "",
        assignee: "",
        dueDate: "",
        customFields: [],
        summary: false,
      };
    case "approval":
      return {
        nodeType: "approval",
        title: "",
        approverRole: "",
        threshold: 0,
      };
    case "automation":
      return {
        nodeType: "automation",
        title: "",
        actionId: "",
        actionParams: {},
      };
    case "end":
      return { nodeType: "end", endMessage: "", summary: false };
    default:
      return {
        nodeType: "task",
        title: "",
        description: "",
        assignee: "",
        dueDate: "",
        customFields: [],
        summary: false,
      };
  }
};

const initialNodes: Node<WorkflowNodeData>[] = [
  {
    id: "start-1",
    type: "start",
    position: { x: 120, y: 140 },
    data: { nodeType: "start", title: "Onboard Employee", metadata: [] },
  },
  {
    id: "end-1",
    type: "end",
    position: { x: 640, y: 140 },
    data: { nodeType: "end", endMessage: "Onboarding complete", summary: true },
  },
];

const initialEdges: Edge[] = [
  { id: "edge-start-end", source: "start-1", target: "end-1" },
];

const nodeTypes = {
  start: StartNode,
  task: TaskNode,
  approval: ApprovalNode,
  automation: AutomationNode,
  end: EndNode,
};

function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const hasStart = nodes.some((node) => node.data.nodeType === "start");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [actions, setActions] = useState<AutomationAction[]>([]);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [nodeIssues, setNodeIssues] = useState<Record<string, string[]>>({});
  const [simulationResult, setSimulationResult] = useState<
    Awaited<ReturnType<typeof simulateWorkflow>> | undefined
  >(undefined);
  const [isRunning, setIsRunning] = useState(false);
  const [hasRun, setHasRun] = useState(false);
  const [flowInstance, setFlowInstance] = useState<ReactFlowInstance | null>(
    null,
  );
  const [historyPast, setHistoryPast] = useState<WorkflowSnapshot[]>([]);
  const [historyFuture, setHistoryFuture] = useState<WorkflowSnapshot[]>([]);
  const [isRestoring, setIsRestoring] = useState(false);

  useEffect(() => {
    getAutomations().then(setActions);
  }, []);

  useEffect(() => {
    const result = validateWorkflowDetailed(nodes, edges);
    setValidationErrors(result.errors);
    setNodeIssues(result.nodeIssues);
  }, [nodes, edges]);

  useEffect(() => {
    if (isRestoring) {
      setIsRestoring(false);
      return;
    }
    const snapshot: WorkflowSnapshot = {
      nodes: nodes.map((node) => ({
        id: node.id,
        type: node.type || "",
        data: node.data,
      })),
      edges: edges.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
      })),
    };
    setHistoryPast((prev) => {
      const next = [...prev, snapshot];
      return next.length > 50 ? next.slice(next.length - 50) : next;
    });
    setHistoryFuture([]);
  }, [edges, nodes, isRestoring]);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges],
  );

  const createNode = useCallback(
    (type: NodeKind, position?: { x: number; y: number }) => {
      if (type === "start" && hasStart) {
        const existing = nodes.find((node) => node.data.nodeType === "start");
        if (existing) {
          setSelectedId(existing.id);
        }
        return;
      }
      const id = createId();
      const nextNode: Node<WorkflowNodeData> = {
        id,
        type,
        position: position ?? { x: 260, y: 220 },
        data: buildNodeData(type),
      };
      setNodes((prev) => [...prev, nextNode]);
      setSelectedId(id);
    },
    [hasStart, nodes, setNodes],
  );

  const onDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      const type = event.dataTransfer.getData("application/reactflow") as NodeKind;
      if (!type) {
        return;
      }
      const position = flowInstance?.screenToFlowPosition
        ? flowInstance.screenToFlowPosition({
            x: event.clientX,
            y: event.clientY,
          })
        : flowInstance?.project
          ? flowInstance.project({ x: event.clientX, y: event.clientY })
          : { x: event.clientX, y: event.clientY };
      createNode(type, position);
    },
    [createNode, flowInstance],
  );

  const onDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const selectedNode = useMemo(
    () => nodes.find((node) => node.id === selectedId)?.data,
    [nodes, selectedId],
  );

  const updateSelectedNode = useCallback(
    (next: WorkflowNodeData) => {
      setNodes((prev) =>
        prev.map((node) =>
          node.id === selectedId ? { ...node, data: next } : node,
        ),
      );
    },
    [selectedId, setNodes],
  );

  const deleteSelectedNode = useCallback(() => {
    if (!selectedId) {
      return;
    }
    const target = nodes.find((node) => node.id === selectedId);
    if (target?.data.nodeType === "start") {
      return;
    }
    setNodes((prev) => prev.filter((node) => node.id !== selectedId));
    setEdges((prev) =>
      prev.filter(
        (edge) => edge.source !== selectedId && edge.target !== selectedId,
      ),
    );
    setSelectedId(null);
  }, [nodes, selectedId, setEdges, setNodes]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const tagName = target?.tagName?.toLowerCase();
      const isEditable =
        tagName === "input" ||
        tagName === "textarea" ||
        target?.isContentEditable === true;

      if (isEditable) {
        return;
      }

      if (event.key === "Delete" || event.key === "Backspace") {
        deleteSelectedNode();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [deleteSelectedNode]);

  const runSimulation = useCallback(async () => {
    setHasRun(true);
    const validation = validateWorkflowDetailed(nodes, edges);
    setValidationErrors(validation.errors);
    setNodeIssues(validation.nodeIssues);
    if (validation.errors.length > 0) {
      return;
    }

    const snapshot: WorkflowSnapshot = {
      nodes: nodes.map((node) => ({
        id: node.id,
        type: node.type || "",
        data: node.data,
      })),
      edges: edges.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
      })),
    };

    setIsRunning(true);
    const simulation = await simulateWorkflow(snapshot);
    setSimulationResult(simulation);
    setIsRunning(false);
  }, [edges, nodes]);

  const exportWorkflow = () => {
    const payload = {
      nodes: nodes.map((node) => ({
        id: node.id,
        type: node.type,
        position: node.position,
        data: node.data,
      })),
      edges,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "workflow.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  const importWorkflow = async (file: File) => {
    const text = await file.text();
    const parsed = JSON.parse(text) as {
      nodes: Array<{
        id: string;
        type: string;
        position?: { x: number; y: number };
        data: WorkflowNodeData;
      }>;
      edges: Edge[];
    };
    const nextNodes: Node<WorkflowNodeData>[] = parsed.nodes.map((node, index) => ({
      id: node.id,
      type: node.type,
      position: node.position || { x: 140 + index * 220, y: 180 },
      data: node.data,
    }));
    setIsRestoring(true);
    setNodes(nextNodes);
    setEdges(parsed.edges || []);
    setSelectedId(null);
  };

  const undo = () => {
    setHistoryPast((prev) => {
      if (prev.length < 2) {
        return prev;
      }
      const next = [...prev];
      const current = next.pop();
      const previous = next[next.length - 1];
      if (current && previous) {
        setHistoryFuture((future) => [current, ...future]);
        setIsRestoring(true);
        setNodes(
          previous.nodes.map((node, index) => ({
            id: node.id,
            type: node.type,
            position: nodes[index]?.position || { x: 140 + index * 220, y: 180 },
            data: node.data,
          })),
        );
        setEdges(
          previous.edges.map((edge) => ({
            id: edge.id,
            source: edge.source,
            target: edge.target,
          })),
        );
        setSelectedId(null);
      }
      return next;
    });
  };

  const redo = () => {
    setHistoryFuture((prev) => {
      if (prev.length === 0) {
        return prev;
      }
      const [next, ...rest] = prev;
      setHistoryPast((past) => [...past, next]);
      setIsRestoring(true);
      setNodes(
        next.nodes.map((node, index) => ({
          id: node.id,
          type: node.type,
          position: nodes[index]?.position || { x: 140 + index * 220, y: 180 },
          data: node.data,
        })),
      );
      setEdges(
        next.edges.map((edge) => ({
          id: edge.id,
          source: edge.source,
          target: edge.target,
        })),
      );
      setSelectedId(null);
      return rest;
    });
  };

  const autoLayout = () => {
    const ordered = [...nodes].sort((a, b) => {
      if (a.data.nodeType === "start") return -1;
      if (b.data.nodeType === "start") return 1;
      if (a.data.nodeType === "end") return 1;
      if (b.data.nodeType === "end") return -1;
      return 0;
    });
    const next = ordered.map((node, index) => ({
      ...node,
      position: { x: 140 + index * 220, y: 180 },
    }));
    setNodes(next);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>HR Workflow Designer</h1>
          <p className="muted">
            Build, configure, and test HR workflows with React Flow.
          </p>
        </div>
        <div className="topbar-actions">
          <button
            type="button"
            className="ghost"
            onClick={undo}
            disabled={historyPast.length < 2}
          >
            Undo
          </button>
          <button
            type="button"
            className="ghost"
            onClick={redo}
            disabled={historyFuture.length === 0}
          >
            Redo
          </button>
          <button type="button" className="ghost" onClick={autoLayout}>
            Auto layout
          </button>
          <button type="button" className="ghost" onClick={exportWorkflow}>
            Export JSON
          </button>
          <label className="import-button">
            Import JSON
            <input
              type="file"
              accept="application/json"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) {
                  void importWorkflow(file);
                }
                event.currentTarget.value = "";
              }}
            />
          </label>
          <button type="button" className="ghost" onClick={() => createNode("task")}>
            Quick add task
          </button>
        </div>
      </header>

      <div className="layout">
        <NodePalette onCreate={createNode} canAddStart={!hasStart} />

        <section className="canvas-panel" onDrop={onDrop} onDragOver={onDragOver}>
          <div className="canvas-header">
            <div>
              <h2>Workflow Canvas</h2>
              <p className="muted">Drag nodes, connect edges, and edit details.</p>
            </div>
            <div className="canvas-actions">
              <span className="badge neutral">{nodes.length} nodes</span>
              <span className="badge neutral">{edges.length} edges</span>
            </div>
          </div>
          <div className="canvas-body">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              nodeClassName={(node) =>
                nodeIssues[node.id]?.length ? "node-issue" : ""
              }
              onNodeClick={(_, node) => setSelectedId(node.id)}
              onPaneClick={() => setSelectedId(null)}
              onInit={setFlowInstance}
              nodeTypes={nodeTypes}
              fitView
            >
              <Background gap={18} size={1} />
              <Controls />
              <MiniMap zoomable pannable />
            </ReactFlow>
          </div>
        </section>

        <aside className="right-rail">
          <NodeFormPanel
            node={selectedNode}
            actions={actions}
            onChange={updateSelectedNode}
          />
          <div className="panel">
            <div className="panel-header">
              <h2>Node Actions</h2>
              <p className="muted">Select a node to delete it.</p>
            </div>
            <button
              type="button"
              className="ghost danger"
              onClick={deleteSelectedNode}
              disabled={!selectedId || selectedNode?.nodeType === "start"}
            >
              Delete selected node
            </button>
          </div>
          <SandboxPanel
            errors={validationErrors}
            simulation={simulationResult}
            isRunning={isRunning}
            onRun={runSimulation}
            showErrors={hasRun}
          />
        </aside>
      </div>
    </div>
  );
}

export default App;
