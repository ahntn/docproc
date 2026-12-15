---
version: 1
slug: "frontend"
primary_target: "frontend"
related_targets: []
---

## Scope

Both frontend pages: ExtractionList (/) and ExtractionReview (/extractions/:id).

## Mode

Operate

## Audience

Developer / ML engineer evaluating an extraction pipeline. Short sessions: upload a doc, inspect fields, correct or dismiss flags. Not data-entry; signal clarity over ergonomics.

## Job

Upload a PDF or DOCX invoice → see extracted fields → correct flagged fields → confirm clean.

## Proof / Content

- 7 invoice fields: invoice_number, issue_date, due_date, vendor_name, total_amount, currency, line_items
- Two validation checks: date format, line items sum vs total_amount
- Status states: processing, needs_review, passed, corrected

## Constraints

- No auth, no mobile requirement
- Must keep existing React routes and API contract
- Vite + React + TypeScript stack

## Open decisions

- None — direction locked.

## Direction contract

**THESIS:** Upload is the first action; every session starts there. The layout refuses the split-pane default and puts the drop zone in command.

**OWN-WORLD:** Near-white ground (#f7f7f5), dark slate topbar (#111827), amber for flagged/warning states (#f59e0b), green for passed (#10b981). System UI stack (Inter or system-ui). Dense 13px body, 11px uppercase labels with letter-spacing. One signature move: the extraction log row's status dot that fills with color when the row's state changes.

**STORY:** The developer lands, drops a file, watches it appear in the log with a processing state, clicks it once it settles, corrects flagged fields in a right-side drawer, saves, sees the row go green.

**FIRST VIEWPORT:** Dark topbar (48px) holds logo + model chip. Below: centered upload stage (max-w 740px) — a labeled drop zone (220px tall) with Browse button. Below a ruled divider: "Recent extractions" label + compact log rows (status dot · filename · flag count or "passed" · timestamp · action button). Review drawer slides in from the right edge at 480px wide, overlaying the log.

**FORM:** Upload Stage — position 5 in my grounded list ordered by resonance. seed:142bcffc8218db65.

**FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
