import type { AutomationAction, WorkflowNodeData } from "../types/workflow";
import { KeyValueEditor } from "./KeyValueEditor";

type NodeFormPanelProps = {
  node?: WorkflowNodeData;
  actions: AutomationAction[];
  onChange: (next: WorkflowNodeData) => void;
};

export const NodeFormPanel = ({ node, actions, onChange }: NodeFormPanelProps) => {
  if (!node) {
    return (
      <div className="panel form-panel">
        <div className="panel-header">
          <h2>Node Form</h2>
          <p className="muted">Select a node to edit its properties.</p>
        </div>
        <div className="empty-state">No node selected.</div>
      </div>
    );
  }

  const update = (patch: Partial<WorkflowNodeData>) => {
    onChange({ ...node, ...patch } as WorkflowNodeData);
  };

  return (
    <div className="panel form-panel">
      <div className="panel-header">
        <h2>Node Form</h2>
        <p className="muted">Configure the selected node.</p>
      </div>
      <div className="panel-body">
        {node.nodeType === "start" && (
          <>
            <label>
              Start title
              <input
                type="text"
                value={node.title}
                onChange={(event) => update({ title: event.target.value })}
              />
            </label>
            <KeyValueEditor
              label="Metadata"
              pairs={node.metadata}
              onChange={(metadata) => update({ metadata })}
            />
          </>
        )}

        {node.nodeType === "task" && (
          <>
            <label>
              Title (required)
              <input
                type="text"
                value={node.title}
                onChange={(event) => update({ title: event.target.value })}
                required
              />
            </label>
            <label>
              Description
              <textarea
                rows={3}
                value={node.description}
                onChange={(event) => update({ description: event.target.value })}
              />
            </label>
            <label>
              Assignee
              <input
                type="text"
                value={node.assignee}
                onChange={(event) => update({ assignee: event.target.value })}
              />
            </label>
            <label>
              Due date
              <input
                type="text"
                value={node.dueDate}
                placeholder="YYYY-MM-DD"
                onChange={(event) => update({ dueDate: event.target.value })}
              />
            </label>
            <label className="toggle">
              <input
                type="checkbox"
                checked={node.summary}
                onChange={(event) => update({ summary: event.target.checked })}
              />
              Summary flag
            </label>
            <KeyValueEditor
              label="Custom Fields"
              pairs={node.customFields}
              onChange={(customFields) => update({ customFields })}
            />
          </>
        )}

        {node.nodeType === "approval" && (
          <>
            <label>
              Title
              <input
                type="text"
                value={node.title}
                onChange={(event) => update({ title: event.target.value })}
              />
            </label>
            <label>
              Approver role
              <input
                type="text"
                value={node.approverRole}
                onChange={(event) => update({ approverRole: event.target.value })}
              />
            </label>
            <label>
              Auto-approve threshold
              <input
                type="number"
                value={node.threshold}
                onChange={(event) =>
                  update({ threshold: Number(event.target.value) || 0 })
                }
              />
            </label>
          </>
        )}

        {node.nodeType === "automation" && (
          <>
            <label>
              Title
              <input
                type="text"
                value={node.title}
                onChange={(event) => update({ title: event.target.value })}
              />
            </label>
            <label>
              Action
              <select
                value={node.actionId}
                onChange={(event) =>
                  update({ actionId: event.target.value, actionParams: {} })
                }
              >
                <option value="">Select an action</option>
                {actions.map((action) => (
                  <option key={action.id} value={action.id}>
                    {action.label}
                  </option>
                ))}
              </select>
            </label>
            {node.actionId && (
              <div className="param-list">
                {(actions.find((action) => action.id === node.actionId)?.params || []).map(
                  (param) => (
                    <label key={param}>
                      {param}
                      <input
                        type="text"
                        value={node.actionParams[param] || ""}
                        onChange={(event) =>
                          update({
                            actionParams: {
                              ...node.actionParams,
                              [param]: event.target.value,
                            },
                          })
                        }
                      />
                    </label>
                  ),
                )}
              </div>
            )}
          </>
        )}

        {node.nodeType === "end" && (
          <>
            <label>
              End message
              <textarea
                rows={3}
                value={node.endMessage}
                onChange={(event) => update({ endMessage: event.target.value })}
              />
            </label>
            <label className="toggle">
              <input
                type="checkbox"
                checked={node.summary}
                onChange={(event) => update({ summary: event.target.checked })}
              />
              Summary flag
            </label>
          </>
        )}
      </div>
    </div>
  );
};
