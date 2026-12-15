import { useState } from "react";
import { Routes, Route } from "react-router-dom";
import { ExtractionList } from "./pages/extraction-list";
import { ExtractionReview } from "./pages/extraction-review";
import type { Extraction } from "./api/client";
import "./App.css";

const App = () => {
  const [extractions, setExtractions] = useState<Extraction[]>([]);

  const handleUploaded = (e: Extraction) => {
    setExtractions((prev) => [e, ...prev]);
  };

  return (
    <Routes>
      <Route
        path="/"
        element={<ExtractionList extractions={extractions} onUploaded={handleUploaded} />}
      />
      <Route path="/extractions/:id" element={<ExtractionReview />} />
    </Routes>
  );
};

export default App;
