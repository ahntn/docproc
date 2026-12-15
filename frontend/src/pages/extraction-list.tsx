import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type Extraction, listExtractions, uploadExtraction } from "../api/client";

const EXTRACTIONS_KEY = ["extractions"] as const;

const flaggedCount = (fields: Record<string, unknown>) =>
  Object.keys(fields).filter((k) => k.endsWith("__needs_review") && fields[k] === true).length;

export const ExtractionList = () => {
  const queryClient = useQueryClient();
  const { data: extractions = [], isError } = useQuery<Extraction[]>({
    queryKey: EXTRACTIONS_KEY,
    queryFn: listExtractions,
  });

  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleUpload = async () => {
    if (!file) {
      return;
    }
    setLoading(true);
    setUploadError(null);
    try {
      await uploadExtraction(file, "invoice");
      await queryClient.invalidateQueries({ queryKey: EXTRACTIONS_KEY });
      setFile(null);
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  };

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
        {uploadError && <p className="error">{uploadError}</p>}
      </section>

      {isError && <p className="error">Could not load extractions.</p>}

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
