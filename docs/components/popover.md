# Popover

Interactive disclosure popover. Use this when the popup contains links, fields, or buttons. For supplementary text only, use a tooltip.

## 1. Anatomy & Accessibility Blueprint (HTML/ARIA Spec)

```html
<button type="button" aria-expanded="false" aria-controls="filters">Filters</button>
<div id="filters" hidden>
  <h3>Filter results</h3>
  <button type="button">Apply filters</button>
</div>
```

Optional dialog semantics:

```html
<button type="button" aria-expanded="true" aria-controls="filters" aria-haspopup="dialog">
  Filters
</button>
<div id="filters" role="dialog" aria-labelledby="filters-title">...</div>
```

| Element | Role / property | Purpose |
| --- | --- | --- |
| Trigger | `aria-expanded` | Reflects popup visibility |
| Trigger | `aria-controls` | Points to the popup `id` |
| Trigger | `aria-haspopup="dialog"` | Optional, when the popup is a dialog |
| Popup | interactive content allowed | Unlike a tooltip |

### Keyboard interaction matrix

| Key / input | Action |
| --- | --- |
| `Enter` / `Space` | Toggle the popover |
| `Escape` | Close the popover and return focus to the trigger |
| Outside click | Close the popover |
| `Tab` | Move through controls inside the popover |

### Pitfalls and warnings

- Return focus to the trigger after Escape or the close button.
- Size the panel so it reflows at 320 CSS pixels without clipping.
- Do not use a tooltip for interactive content.
- Blueprint: [`blueprints/popover/blueprint.html`](../../blueprints/popover/blueprint.html)

## 2. Production React Implementation (TypeScript)

```tsx
import { Popover } from "@practa11y/accessible-components";

<Popover label="Filters" title="Filter results">
  <button type="button">Apply filters</button>
</Popover>
```

`usePopover` owns open state, Escape, outside click, and focus movement.

## 3. Comprehensive Testing Suite Code

```tsx
await user.click(screen.getByRole("button", { name: "Filters" }));
expect(screen.getByRole("button", { name: "Filters" })).toHaveAttribute("aria-expanded", "true");
await user.keyboard("{Escape}");
expect(screen.getByRole("button", { name: "Filters" })).toHaveFocus();
await expectNoAxeViolations(container);
```

## 4. Integration Example

```tsx
"use client";

import { usePopover } from "@practa11y/accessible-components";

export function FilterPopover() {
  const popover = usePopover({ hasPopupDialog: true });
  return (
    <div ref={popover.rootRef}>
      <button {...popover.triggerProps}>Filters</button>
      <div {...popover.popoverProps}>
        <h3 {...popover.titleProps}>Filter results</h3>
        <button {...popover.closeButtonProps}>Close</button>
      </div>
    </div>
  );
}
```
