import type { NodeKind } from "../types/workflow";

type PaletteItem = {
  id: NodeKind;
  label: string;
  description: string;
};

const ITEMS: PaletteItem[] = [
  { id: "start", label: "Start", description: "Workflow entry point" },
  { id: "task", label: "Task", description: "Human action step" },
  { id: "approval", label: "Approval", description: "Manager or HR gate" },
  { id: "automation", label: "Automation", description: "System-triggered action" },
  { id: "end", label: "End", description: "Workflow completion" },
];

type NodePaletteProps = {
  onCreate: (type: NodeKind) => void;
  canAddStart: boolean;
};

export const NodePalette = ({ onCreate, canAddStart }: NodePaletteProps) => {
  return (
    <div className="panel palette">
      <div className="panel-header">
        <h2>Node Library</h2>
        <p className="muted">Drag into the canvas or click to add.</p>
      </div>
      <div className="palette-list">
        {ITEMS.map((item) => {
          const isDisabled = item.id === "start" && !canAddStart;
          return (
          <div
            className={`palette-card${isDisabled ? " disabled" : ""}`}
            key={item.id}
            draggable={!isDisabled}
            onDragStart={(event) => {
              if (isDisabled) {
                event.preventDefault();
                return;
              }
              event.dataTransfer.setData("application/reactflow", item.id);
              event.dataTransfer.effectAllowed = "move";
            }}
            onClick={() => onCreate(item.id)}
          >
            <div className={`badge badge-${item.id}`}>{item.label}</div>
            <div className="palette-meta">
              <strong>{item.label}</strong>
              <span>
                {isDisabled
                  ? "Start node already exists (click to focus)"
                  : item.description}
              </span>
            </div>
          </div>
          );
        })}
      </div>
    </div>
  );
};
