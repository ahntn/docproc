import { useEffect, useMemo, useState } from "react";
import { field, object } from "actiform";
import { useField, useForm, useSubmission } from "actiform/react";
import { Modal } from "react-winkit";
import "react-winkit/styles.css";
import { type Extraction, getExtraction, patchExtraction } from "../api/client";

// ── Field card ────────────────────────────────────────────────────────────────

type FieldCardProps = {
  label: string;
  value: unknown;
  needsReview: boolean;
  reason: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  node: any;
};

const FieldCard = (props: FieldCardProps) => {
  const { label, value, needsReview, reason, node } = props;
  const { value: fieldValue, onChange, onBlur, errors } = useField(node);

  return (
    <div className={`field-card${needsReview ? " flagged" : ""}`}>
      <div className="field-label">{label.replace(/_/g, " ")}</div>
      <div className="field-value">
        {value === null || value === undefined
          ? "—"
          : typeof value === "object"
            ? <pre style={{ fontSize: 12, whiteSpace: "pre-wrap", wordBreak: "break-word", margin: 0 }}>{JSON.stringify(value, null, 2)}</pre>
            : String(value)}
      </div>
      {needsReview && reason && (
        <div className="field-warning">⚠ {reason}</div>
      )}
      {needsReview && (
        <input
          className="field-input"
          value={String(fieldValue ?? "")}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          aria-label={`Correct ${label}`}
          aria-invalid={errors.length > 0}
        />
      )}
      {errors.length > 0 && <p className="field-error">{errors[0]}</p>}
    </div>
  );
};

// ── Confirm modal ─────────────────────────────────────────────────────────────

type ConfirmProps = { isOpen: boolean; onConfirm: () => void; onCancel: () => void; };

const ConfirmModal = (props: ConfirmProps) => {
  const { isOpen, onConfirm, onCancel } = props;
  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => { if (!open) { onCancel(); } }}
      title="Submit corrections"
    >
      <p style={{ fontSize: 13, color: "#374151" }}>Submit these corrections? Field values will be overwritten and re-validated.</p>
      <div className="modal-actions">
        <button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="button" className="btn-primary" onClick={onConfirm}>Submit</button>
      </div>
    </Modal>
  );
};

// ── Correction form (mounts only after extraction loaded) ─────────────────────

type CorrectionFormProps = {
  extraction: Extraction;
  flaggedFields: string[];
  allFields: Array<[string, unknown]>;
  onSaved: (updated: Extraction) => void;
};

const CorrectionForm = (props: CorrectionFormProps) => {
  const { extraction, flaggedFields, allFields, onSaved } = props;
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
    <form onSubmit={(e) => { e.preventDefault(); setConfirmOpen(true); }}>
      {allFields.map(([k, v]) => {
        const isFlagged = flaggedFields.includes(k);
        return (
          <FieldCard
            key={k}
            label={k}
            value={v}
            needsReview={isFlagged}
            reason={isFlagged ? String(extraction.fields[`${k}__reason`] ?? "") : ""}
            node={isFlagged ? form.child(k) : { value: v, onChange: () => {}, onBlur: () => {}, errors: [] }}
          />
        );
      })}

      {submitError && <p className="drawer-error">{submitError}</p>}

      {flaggedFields.length > 0 && (
        <button
          type="submit"
          className="btn-primary"
          style={{ marginTop: 8, width: "100%" }}
          disabled={submission.status === "submitting" || submission.status === "validating"}
        >
          {submission.status === "submitting" ? "Saving…" : "Save corrections"}
        </button>
      )}

      <ConfirmModal
        isOpen={confirmOpen}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmOpen(false)}
      />
    </form>
  );
};

// ── Drawer ────────────────────────────────────────────────────────────────────

type DrawerProps = {
  extractionId: string;
  onClose: () => void;
  onSaved: () => void;
};

export const ExtractionDrawer = (props: DrawerProps) => {
  const { extractionId, onClose, onSaved } = props;
  const [extraction, setExtraction] = useState<Extraction | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    setExtraction(null);
    setLoadError(null);
    getExtraction(extractionId)
      .then(setExtraction)
      .catch((e: unknown) => setLoadError(e instanceof Error ? e.message : "Load failed"));
  }, [extractionId]);

  const handleSaved = (updated: Extraction) => {
    setExtraction(updated);
    onSaved();
  };

  const flaggedFields = extraction
    ? Object.keys(extraction.fields)
        .filter((k) => k.endsWith("__needs_review") && extraction.fields[k] === true)
        .map((k) => k.replace("__needs_review", ""))
    : [];

  const allFields = extraction
    ? Object.entries(extraction.fields).filter(
        ([k]) => !k.endsWith("__needs_review") && !k.endsWith("__reason"),
      )
    : [];

  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} aria-hidden="true" />
      <aside className="drawer" role="complementary" aria-label="Extraction review">
        <div className="drawer-head">
          <div className="drawer-title">{extraction?.filename ?? "Loading…"}</div>
          {extraction && (
            <div className="drawer-meta">
              {extraction.schema_name} · {new Date(extraction.created_at).toLocaleString()}
              {flaggedFields.length > 0
                ? ` · ${flaggedFields.length} field${flaggedFields.length === 1 ? "" : "s"} need review`
                : " · all fields passed"}
            </div>
          )}
          <div className="drawer-actions">
            <span className="btn-sep" />
            <button type="button" className="btn-ghost" onClick={onClose}>Close</button>
          </div>
        </div>

        <div className="drawer-body">
          {loadError && <p className="drawer-error">{loadError}</p>}

          {!extraction && !loadError && (
            <p style={{ fontSize: 13, color: "var(--text-3)" }}>Loading…</p>
          )}

          {extraction && flaggedFields.length === 0 && allFields.length > 0 && (
            <>
              <p className="all-clear">✓ All fields passed validation</p>
              {allFields.map(([k, v]) => (
                <div key={k} className="field-card">
                  <div className="field-label">{k.replace(/_/g, " ")}</div>
                  <div className="field-value">
                    {v === null || v === undefined
                      ? "—"
                      : typeof v === "object"
                        ? <pre style={{ fontSize: 12, whiteSpace: "pre-wrap", wordBreak: "break-word", margin: 0 }}>{JSON.stringify(v, null, 2)}</pre>
                        : String(v)}
                  </div>
                </div>
              ))}
            </>
          )}

          {extraction && (flaggedFields.length > 0 || allFields.length > 0) && flaggedFields.length > 0 && (
            <CorrectionForm
              key={extraction.id}
              extraction={extraction}
              flaggedFields={flaggedFields}
              allFields={allFields}
              onSaved={handleSaved}
            />
          )}
        </div>
      </aside>
    </>
  );
};
