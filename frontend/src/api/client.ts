const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export type Extraction = {
  id: string;
  schema_name: string;
  filename: string;
  fields: Record<string, unknown>;
  created_at: string;
};

export const listExtractions = async (): Promise<Extraction[]> => {
  const res = await fetch(`${BASE}/v1/extractions`);
  if (!res.ok) {
    throw new Error(`${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<Extraction[]>;
};

export const getExtraction = async (id: string): Promise<Extraction> => {
  const res = await fetch(`${BASE}/v1/extractions/${id}`);
  if (!res.ok) {
    throw new Error(`${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<Extraction>;
};

export const patchExtraction = async (
  id: string,
  corrections: Record<string, unknown>,
): Promise<Extraction> => {
  const res = await fetch(`${BASE}/v1/extractions/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ corrections }),
  });
  if (!res.ok) {
    throw new Error(`${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<Extraction>;
};

export const uploadExtraction = async (
  file: File,
  schemaName: string,
): Promise<Extraction> => {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${BASE}/v1/extractions?schema_name=${schemaName}`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) {
    throw new Error(`${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<Extraction>;
};
