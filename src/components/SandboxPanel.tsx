import type { SimulationResult } from "../types/workflow";

type SandboxPanelProps = {
  errors: string[];
  simulation?: SimulationResult;
  isRunning: boolean;
  onRun: () => void;
  showErrors: boolean;
};

export const SandboxPanel = ({
  errors,
  simulation,
  isRunning,
  onRun,
  showErrors,
}: SandboxPanelProps) => {
  return (
    <div className="panel sandbox">
      <div className="panel-header">
        <h2>Workflow Sandbox</h2>
        <p className="muted">Validate and simulate the workflow.</p>
      </div>
      <div className="panel-body">
        <div className="sandbox-actions">
          <button type="button" className="primary" onClick={onRun} disabled={isRunning}>
            {isRunning ? "Running..." : "Run Simulation"}
          </button>
          <span className="muted">Sends a snapshot to the mock API.</span>
        </div>
        {showErrors && errors.length > 0 && (
          <div className="error-box">
            <strong>Validation issues</strong>
            <ul>
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </div>
        )}
        {simulation && (
          <div className="timeline">
            <div className="timeline-header">
              <span>Execution log</span>
              <span className="muted">{simulation.finishedAt}</span>
            </div>
            <div className="timeline-steps">
              {simulation.steps.map((step) => (
                <div className={`timeline-step status-${step.status}`} key={step.id}>
                  <div className="dot" />
                  <div>
                    <strong>{step.label}</strong>
                    <span className="muted">{step.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
