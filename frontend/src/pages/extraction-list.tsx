import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type Extraction, listExtractions, uploadExtraction } from "../api/client";
import { ExtractionDrawer } from "./extraction-drawer";

const EXTRACTIONS_KEY = ["extractions"] as const;

const flaggedCount = (fields: Record<string, unknown>) =>
  Object.keys(fields).filter((k) => k.endsWith("__needs_review") && fields[k] === true).length;

const relativeTime = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) { return "just now"; }
  if (mins < 60) { return `${mins} min ago`; }
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) { return `${hrs} hr ago`; }
  return `${Math.floor(hrs / 24)} d ago`;
};

export const ExtractionList = () => {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const { data: extractions = [], isError } = useQuery<Extraction[]>({
    queryKey: EXTRACTIONS_KEY,
    queryFn: listExtractions,
  });

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) {
      setFile(dropped);
    }
  };

  const handleUpload = async (fileToUpload: File) => {
    setLoading(true);
    setUploadError(null);
    try {
      await uploadExtraction(fileToUpload, "invoice");
      await queryClient.invalidateQueries({ queryKey: EXTRACTIONS_KEY });
      setFile(null);
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  const openExtraction = extractions.find((e) => e.id === openId) ?? null;

  return (
    <>
      <nav className="topbar">
        <span className="topbar-logo">docproc</span>
        <span className="topbar-sep" />
        <span className="topbar-chip">invoice schema</span>
      </nav>

      <div className="stage-wrap">
        {/* Upload stage */}
        <div className="stage-label">New extraction</div>

        <div
          className={`dropzone${dragOver ? " drag-over" : ""}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          aria-label="Drop a PDF or DOCX, or click to browse"
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { fileInputRef.current?.click(); } }}
        >
          <div className="dropzone-icon">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 16.5v1.5a2 2 0 002 2h12a2 2 0 002-2v-1.5M12 3v11m0 0l-3.5-3.5M12 14l3.5-3.5" />
            </svg>
          </div>
          <span className="dropzone-title">Drop a PDF or DOCX here</span>
          <span className="dropzone-sub">invoice schema · local LLM extraction</span>
          {!file && (
            <button
              type="button"
              className="browse-btn"
              onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
            >
              Browse files
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx"
            style={{ display: "none" }}
            onChange={(e) => { setFile(e.target.files?.[0] ?? null); }}
          />
        </div>

        {file && (
          <div className="selected-file">
            <strong>{file.name}</strong>
            <button
              type="button"
              className="extract-btn"
              onClick={() => handleUpload(file)}
              disabled={loading}
            >
              {loading ? "Extracting…" : "Extract"}
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setFile(null)}
              style={{ fontSize: 12 }}
            >
              Clear
            </button>
          </div>
        )}

        {uploadError && <p className="upload-error">{uploadError}</p>}
        {isError && <p className="upload-error">Could not load extractions.</p>}

        {/* Log */}
        <hr className="log-divider" />

        <div className="log-header">
          <span className="log-header-label">Recent extractions</span>
          {extractions.length > 0 && (
            <span className="log-header-count">{extractions.length} total</span>
          )}
        </div>

        <div className="log-list">
          {extractions.length === 0 ? (
            <p className="log-empty">No extractions yet — drop a document above to get started.</p>
          ) : (
            extractions.map((e) => {
              const flags = flaggedCount(e.fields);
              const isLoading = Object.keys(e.fields).length === 0;
              const statusClass = isLoading ? "dot-loading" : flags > 0 ? "dot-flagged" : "dot-passed";
              return (
                <div
                  key={e.id}
                  className={`log-row${flags > 0 ? " flagged" : ""}`}
                  onClick={() => setOpenId(e.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(ev) => { if (ev.key === "Enter") { setOpenId(e.id); } }}
                >
                  <span className={`status-dot ${statusClass}`} />
                  <span className="log-name">{e.filename}</span>
                  {isLoading ? (
                    <span className="log-status status-loading">processing…</span>
                  ) : flags > 0 ? (
                    <span className="log-status status-flagged">{flags} {flags === 1 ? "flag" : "flags"}</span>
                  ) : (
                    <span className="log-status status-passed">passed</span>
                  )}
                  <span className="log-time">{relativeTime(e.created_at)}</span>
                  <span className={`log-action${flags > 0 ? " review-action" : ""}`}>
                    {flags > 0 ? "Review" : "View"}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {openId && (
        <ExtractionDrawer
          extractionId={openId}
          onClose={() => setOpenId(null)}
          onSaved={() => queryClient.invalidateQueries({ queryKey: EXTRACTIONS_KEY })}
        />
      )}
    </>
  );
};
