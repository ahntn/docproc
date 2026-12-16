import type { FieldNode } from "actiform";
import { useField } from "actiform/react";

type FieldInputProps = {
  label: string;
  node: FieldNode<string>;
};

export const FieldInput = (props: FieldInputProps) => {
  const { label, node } = props;
  const { value, onChange, onBlur, error } = useField(node);

  return (
    <>
      <input
        className="field-input"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        aria-label={`Correct ${label}`}
        aria-invalid={error !== undefined}
      />
      {error !== undefined && <p className="field-error">{error}</p>}
    </>
  );
};
