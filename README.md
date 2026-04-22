# HR Workflow Designer Prototype

A React + TypeScript prototype that lets HR admins design, configure, and test workflow graphs with custom node types. The app focuses on architectural clarity, editable node forms, mock API integration, and a workflow sandbox.

## Features

- Drag-and-drop React Flow canvas with custom nodes: Start, Task, Approval, Automation, End.
- Node form panel with editable fields per node type, including dynamic key-value inputs.
- Mock API layer for automation actions and workflow simulation.
- Workflow sandbox panel that validates structure and shows a step-by-step execution log.
- Clean separation between canvas, nodes, forms, and API logic.

## How To Run

1. Install dependencies:

```
npm install
```

2. Start the dev server:

```
npm run dev
```

## Architecture Notes

- src/types contains workflow node data models and simulation types.
- src/nodes contains React Flow custom node components.
- src/components houses the palette, node form panel, sandbox panel, and shared form widgets.
- src/api contains a lightweight mock API with action definitions and simulation behavior.
- src/utils contains graph validation logic.

## Assumptions

- Exactly one Start node is expected. End nodes cannot have outgoing edges.
- Each non-Start node must have at least one incoming edge, and each non-End node must have at least one outgoing edge.
- The mock simulation follows node order and does not model parallel execution.

## If There Were More Time

- Export and import workflow JSON.
- Visual validation markers on nodes and edges.
- Undo and redo history.
- Auto-layout and improved routing.
- More detailed simulation output and logs.
