import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route } from "react-router-dom";
import { ExtractionList } from "./pages/extraction-list";
import { ExtractionReview } from "./pages/extraction-review";
import "./App.css";

const queryClient = new QueryClient();

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <Routes>
        <Route path="/" element={<ExtractionList />} />
        <Route path="/extractions/:id" element={<ExtractionReview />} />
      </Routes>
    </QueryClientProvider>
  );
};

export default App;
