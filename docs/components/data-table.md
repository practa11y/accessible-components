# Sortable data table

Sortable table following the [WAI-ARIA APG sortable table example](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/).

## 1. Anatomy & Accessibility Blueprint (HTML/ARIA Spec)

```html
<div tabindex="0" role="region" aria-label="Audit results, scrollable">
  <table>
    <caption>Audit results</caption>
    <thead>
      <tr>
        <th scope="col" aria-sort="ascending">
          <button type="button">Name</button>
        </th>
        <th scope="col" aria-sort="none">
          <button type="button">Score</button>
        </th>
      </tr>
    </thead>
    <tbody>...</tbody>
  </table>
</div>
<div role="status" aria-live="polite">Sorted by Name, ascending</div>
```

| Element | Role / property | Purpose |
| --- | --- | --- |
| Table | native `<table>` + `<caption>` | Semantic structure |
| Header | `<th scope="col">` | Column header |
| Header | `aria-sort` | `ascending`, `descending`, or `none` |
| Sort control | native `<button>` | Keyboard operable sort |
| Scroll region | `tabindex="0"` + `aria-label` | Keyboard users can scroll wide tables |

### Keyboard interaction matrix

| Key | Action |
| --- | --- |
| `Tab` | Move to the scroll region, then each sort button |
| `Enter` / `Space` | Sort by the focused column |
| Arrow keys | Scroll the focused table container |

### Pitfalls and warnings

- Put `aria-sort` on the `th`, not the button.
- Announce the new order politely after each sort.
- At 320 CSS pixels, keep the table in a labelled scroll container instead of clipping columns.
- Blueprint: [`blueprints/data-table/blueprint.html`](../../blueprints/data-table/blueprint.html)

## 2. Production React Implementation (TypeScript)

```tsx
import { DataTable } from "@practa11y/accessible-components";

<DataTable
  caption="Audit results"
  getRowId={(row) => row.id}
  rows={[{ id: "1", name: "Homepage", score: 98 }]}
  columns={[
    { id: "name", header: "Name", cell: (row) => row.name, sortValue: (row) => row.name },
    { id: "score", header: "Score", cell: (row) => row.score, sortValue: (row) => row.score },
  ]}
/>
```

## 3. Comprehensive Testing Suite Code

```tsx
await user.click(screen.getByRole("button", { name: "Score" }));
expect(screen.getByRole("columnheader", { name: /Score/ })).toHaveAttribute("aria-sort", "ascending");
expect(screen.getByRole("status")).toHaveTextContent("Sorted by Score, ascending");
await expectNoAxeViolations(container);
```

## 4. Integration Example

```tsx
"use client";

import { useDataTable } from "@practa11y/accessible-components";
```

Call `useDataTable()` when the table markup must match a design system exactly.
