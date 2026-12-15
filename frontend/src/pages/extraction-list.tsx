import { useState } from "react";
import { Link } from "react-router-dom";
import { type Extraction, uploadExtraction } from "../api/client";

type Props = {
  extractions: Extraction[];
  onUploaded: (e: Extraction) => void;
};

export const ExtractionList = (props: Props) => {
  const { extractions, onUploaded } = props;
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async () => {
    if (!file) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await uploadExtraction(file, "invoice");
      onUploaded(result);
      setFile(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  const flaggedCount = (fields: Record<string, unknown>) =>
    Object.keys(fields).filter((k) => k.endsWith("__needs_review") && fields[k] === true).length;

  return (
    <main className="page">
      <h1>Extractions</h1>

      <section className="upload-panel">
        <h2>Upload document</h2>
        <div className="upload-row">
          <input
            type="file"
            accept=".pdf,.docx"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
          <button type="button" onClick={handleUpload} disabled={!file || loading}>
            {loading ? "Processing…" : "Extract"}
          </button>
        </div>
        {error && <p className="error">{error}</p>}
      </section>

      {extractions.length === 0 ? (
        <p className="empty">No extractions yet. Upload a document to get started.</p>
      ) : (
        <ul className="extraction-list">
          {extractions.map((e) => {
            const flags = flaggedCount(e.fields);
            return (
              <li key={e.id} className={flags > 0 ? "needs-review" : ""}>
                <Link to={`/extractions/${e.id}`}>
                  <span className="filename">{e.filename}</span>
                  <span className="meta">{new Date(e.created_at).toLocaleString()}</span>
                  {flags > 0 && (
                    <span className="badge" aria-label={`${flags} fields need review`}>
                      {flags} to review
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
};
