import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { createForm, field, object } from "actiform";
import { useField, useSubmission } from "actiform/react";
import { Modal } from "react-winkit";
import "react-winkit/styles.css";
import { type Extraction, getExtraction, patchExtraction } from "../api/client";

// ---- Field row ----------------------------------------------------------------

type FieldRowProps = {
  label: string;
  currentValue: unknown;
  needsReview: boolean;
  reason: string;
  node: ReturnType<typeof createForm>["child"] extends (k: string) => infer N ? N : never;
};

const FieldRow = (props: FieldRowProps) => {
  const { label, currentValue, needsReview, reason, node } = props;
  const { value, onChange, onBlur, errors } = useField(node as Parameters<typeof useField>[0]);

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
    <Modal isOpen={isOpen} onOpenChange={(open) => { if (!open) { onCancel(); } }} title="Submit corrections">
      <p>Submit these corrections to the extraction? This will overwrite the current field values.</p>
      <div className="modal-actions">
        <button type="button" onClick={onConfirm}>Submit</button>
        <button type="button" className="secondary" onClick={onCancel}>Cancel</button>
      </div>
    </Modal>
  );
};

// ---- Review page -------------------------------------------------------------

export const ExtractionReview = () => {
  const params = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [extraction, setExtraction] = useState<Extraction | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!params.id) {
      return;
    }
    getExtraction(params.id)
      .then(setExtraction)
      .catch((e: unknown) => setLoadError(e instanceof Error ? e.message : "Load failed"));
  }, [params.id]);

  const flaggedFields = extraction
    ? Object.keys(extraction.fields)
        .filter((k) => k.endsWith("__needs_review") && extraction.fields[k] === true)
        .map((k) => k.replace("__needs_review", ""))
    : [];

  const formShape = Object.fromEntries(
    flaggedFields.map((name) => [
      name,
      field({ default: String(extraction?.fields[name] ?? "") }),
    ]),
  );
  const form = createForm(object(formShape));

  const submission = useSubmission(form);

  const handleSubmit = async () => {
    setConfirmOpen(true);
  };

  const handleConfirm = () => {
    setConfirmOpen(false);
    form.submit(async (values) => {
      const corrections = values as Record<string, unknown>;
      try {
        const updated = await patchExtraction(params.id!, corrections);
        setExtraction(updated);
        setSubmitError(null);
      } catch (e) {
        setSubmitError(e instanceof Error ? e.message : "Submit failed");
      }
    });
  };

  if (loadError) {
    return <main className="page"><p className="error">{loadError}</p></main>;
  }

  if (!extraction) {
    return <main className="page"><p>Loading…</p></main>;
  }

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

      {flaggedFields.length > 0 && (
        <section className="review-section">
          <h2>Fields needing review</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit();
            }}
          >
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
        </section>
      )}

      {flaggedFields.length === 0 && (
        <p className="all-clear">✓ All fields passed validation.</p>
      )}

      <ConfirmModal
        isOpen={confirmOpen}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmOpen(false)}
      />
    </main>
  );
};
