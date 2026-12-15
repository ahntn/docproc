import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { field, object } from "actiform";
import { useField, useForm, useSubmission } from "actiform/react";
import { Modal } from "react-winkit";
import "react-winkit/styles.css";
import { type Extraction, getExtraction, patchExtraction } from "../api/client";

// ---- Field row ----------------------------------------------------------------

type FieldRowProps = {
  label: string;
  currentValue: unknown;
  needsReview: boolean;
  reason: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  node: any;
};

const FieldRow = (props: FieldRowProps) => {
  const { label, currentValue, needsReview, reason, node } = props;
  const { value, onChange, onBlur, errors } = useField(node);

  return (
    <div className={`field-row${needsReview ? " flagged" : ""}`}>
      <label className="field-label">
        {label}
        {needsReview && <span className="flag-badge" title={reason}>⚠ needs review</span>}
      </label>
      <div className="field-current">Current: <code>{String(currentValue ?? "—")}</code></div>
      <input
        className="field-input"
        value={String(value ?? "")}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        aria-invalid={errors.length > 0}
      />
      {errors.length > 0 && <p className="field-error">{errors[0]}</p>}
    </div>
  );
};

// ---- Confirm modal ------------------------------------------------------------

type ConfirmProps = {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

const ConfirmModal = (props: ConfirmProps) => {
  const { isOpen, onConfirm, onCancel } = props;
  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => { if (!open) { onCancel(); } }}
      title="Submit corrections"
    >
      <p>Submit these corrections? This will overwrite the current field values.</p>
      <div className="modal-actions">
        <button type="button" onClick={onConfirm}>Submit</button>
        <button type="button" className="secondary" onClick={onCancel}>Cancel</button>
      </div>
    </Modal>
  );
};

// ---- Correction form (only mounts when extraction is loaded) -----------------

type CorrectionFormProps = {
  extraction: Extraction;
  flaggedFields: string[];
  onSaved: (updated: Extraction) => void;
};

const CorrectionForm = (props: CorrectionFormProps) => {
  const { extraction, flaggedFields, onSaved } = props;
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const formDefinition = useMemo(
    () =>
      object(
        Object.fromEntries(
          flaggedFields.map((name) => [
            name,
            field({ default: String(extraction.fields[name] ?? "") }),
          ]),
        ),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const form = useForm(formDefinition);
  const submission = useSubmission(form);

  const handleConfirm = () => {
    setConfirmOpen(false);
    form.submit(async (values) => {
      try {
        const updated = await patchExtraction(extraction.id, values as Record<string, unknown>);
        onSaved(updated);
        setSubmitError(null);
      } catch (e) {
        setSubmitError(e instanceof Error ? e.message : "Submit failed");
      }
    });
  };

  return (
    <section className="review-section">
      <h2>Fields needing review</h2>
      <form onSubmit={(e) => { e.preventDefault(); setConfirmOpen(true); }}>
        {flaggedFields.map((name) => (
          <FieldRow
            key={name}
            label={name}
            currentValue={extraction.fields[name]}
            needsReview={true}
            reason={String(extraction.fields[`${name}__reason`] ?? "")}
            node={form.child(name)}
          />
        ))}
        {submitError && <p className="error">{submitError}</p>}
        <button
          type="submit"
          disabled={submission.status === "submitting" || submission.status === "validating"}
        >
          {submission.status === "submitting" ? "Saving…" : "Submit corrections"}
        </button>
      </form>
      <ConfirmModal
        isOpen={confirmOpen}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmOpen(false)}
      />
    </section>
  );
};

// ---- Review page -------------------------------------------------------------

export const ExtractionReview = () => {
  const params = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [extraction, setExtraction] = useState<Extraction | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!params.id) {
      return;
    }
    getExtraction(params.id)
      .then(setExtraction)
      .catch((e: unknown) => setLoadError(e instanceof Error ? e.message : "Load failed"));
  }, [params.id]);

  if (loadError) {
    return <main className="page"><p className="error">{loadError}</p></main>;
  }

  if (!extraction) {
    return <main className="page"><p>Loading…</p></main>;
  }

  const flaggedFields = Object.keys(extraction.fields)
    .filter((k) => k.endsWith("__needs_review") && extraction.fields[k] === true)
    .map((k) => k.replace("__needs_review", ""));

  const plainFields = Object.entries(extraction.fields).filter(
    ([k]) => !k.endsWith("__needs_review") && !k.endsWith("__reason") && k !== "line_items",
  );

  return (
    <main className="page">
      <nav className="breadcrumb">
        <button type="button" className="back-link" onClick={() => navigate("/")}>
          ← All extractions
        </button>
      </nav>

      <h1>{extraction.filename}</h1>
      <p className="meta">
        {extraction.schema_name} · {new Date(extraction.created_at).toLocaleString()}
      </p>

      <section className="fields-section">
        <h2>Extracted fields</h2>
        <dl className="field-dl">
          {plainFields.map(([k, v]) => (
            <div key={k} className="dl-row">
              <dt>{k}</dt>
              <dd>{String(v ?? "—")}</dd>
            </div>
          ))}
        </dl>
      </section>

      {flaggedFields.length > 0 ? (
        <CorrectionForm
          key={extraction.id}
          extraction={extraction}
          flaggedFields={flaggedFields}
          onSaved={setExtraction}
        />
      ) : (
        <p className="all-clear">✓ All fields passed validation.</p>
      )}
    </main>
  );
};
