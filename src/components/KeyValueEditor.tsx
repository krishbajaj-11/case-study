import { useMemo } from "react";
import type { KeyValuePair } from "../types/workflow";

type KeyValueEditorProps = {
  label: string;
  pairs: KeyValuePair[];
  onChange: (pairs: KeyValuePair[]) => void;
};

const createEmptyPair = (): KeyValuePair => ({ key: "", value: "" });

export const KeyValueEditor = ({
  label,
  pairs,
  onChange,
}: KeyValueEditorProps) => {
  const safePairs = useMemo(() => pairs ?? [], [pairs]);

  const handleChange = (index: number, field: keyof KeyValuePair, value: string) => {
    const next = safePairs.map((pair, idx) =>
      idx === index ? { ...pair, [field]: value } : pair,
    );
    onChange(next);
  };

  const addPair = () => {
    onChange([...safePairs, createEmptyPair()]);
  };

  const removePair = (index: number) => {
    onChange(safePairs.filter((_, idx) => idx !== index));
  };

  return (
    <div className="kv-editor">
      <div className="kv-header">
        <span>{label}</span>
        <button type="button" className="ghost" onClick={addPair}>
          Add
        </button>
      </div>
      {safePairs.length === 0 ? (
        <p className="muted">No entries yet.</p>
      ) : (
        <div className="kv-list">
          {safePairs.map((pair, index) => (
            <div className="kv-row" key={`${label}-${index}`}>
              <input
                type="text"
                placeholder="Key"
                value={pair.key}
                onChange={(event) => handleChange(index, "key", event.target.value)}
              />
              <input
                type="text"
                placeholder="Value"
                value={pair.value}
                onChange={(event) => handleChange(index, "value", event.target.value)}
              />
              <button
                type="button"
                className="ghost danger"
                onClick={() => removePair(index)}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
