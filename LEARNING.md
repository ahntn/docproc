# Learning log

## Milestone 1 — 2026-12-09

- `__init__.py` marks a folder as a Python module, like `index.ts` re-exporting from a directory. Without it, Python won't find the package even if the files exist.
- Test-first (red-green): writing a test that imports a function that doesn't exist yet felt backwards, but it locked the contract before the implementation — the error message told us exactly what to build next.
- `page.extract_text() or ""` guards against `None` the same way `value ?? ""` does in TypeScript; pdfplumber returns `None` (not an empty string) for image-only pages, so skipping the guard crashes at join time.
- `pypdf` vs `pdfplumber`: the extra dependencies in pdfplumber are worth it for invoices and statements because it preserves column layout, which gives the LLM cleaner input.
