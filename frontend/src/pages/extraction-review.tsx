import { useNavigate, useParams } from "react-router-dom";
import { ExtractionDrawer } from "./extraction-drawer";

export const ExtractionReview = () => {
  const params = useParams<{ id: string }>();
  const navigate = useNavigate();

  if (!params.id) {
    return null;
  }

  return (
    <>
      <nav className="topbar">
        <span className="topbar-logo">docproc</span>
        <span className="topbar-sep" />
        <span className="topbar-chip">invoice schema</span>
        <button
          type="button"
          className="btn-ghost"
          style={{ fontSize: 12 }}
          onClick={() => navigate("/")}
        >
          ← All extractions
        </button>
      </nav>

      <ExtractionDrawer
        extractionId={params.id}
        onClose={() => navigate("/")}
        onSaved={() => {}}
      />
    </>
  );
};
