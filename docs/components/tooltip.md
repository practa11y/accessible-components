# Tooltip

Tooltip following the [WAI-ARIA APG tooltip pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/) and WCAG 2.2 [1.4.13 Content on Hover or Focus](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html).

## 1. Anatomy & Accessibility Blueprint (HTML/ARIA Spec)

```html
<button type="button" aria-describedby="save-tip">Save</button>
<div id="save-tip" role="tooltip">Saves the current draft without publishing.</div>
```

| Element | Role / property | Purpose |
| --- | --- | --- |
| Trigger | keyboard-focusable control | Opens the tooltip on hover and focus |
| Trigger | `aria-describedby` | Points to the tooltip while it is visible |
| Tooltip | `role="tooltip"` | Identifies supplementary text |
| Tooltip | no interactive children | Tooltips must not contain controls |

### Keyboard interaction matrix

| Key / input | Action |
| --- | --- |
| Hover or focus | Show the tooltip |
| `Escape` | Dismiss the tooltip without moving focus or the pointer |
| Pointer over tooltip | Keep the tooltip visible (hoverable) |
| Leave hover and focus | Hide the tooltip (persistent until then) |

### Pitfalls and warnings

- Do not put buttons or links inside a tooltip. Use a popover instead.
- Escape must dismiss the tooltip even if the pointer is still over the trigger.
- Keep a short hide delay so the pointer can move onto the tooltip.
- Blueprint: [`blueprints/tooltip/blueprint.html`](../../blueprints/tooltip/blueprint.html)

## 2. Production React Implementation (TypeScript)

```tsx
import { Tooltip } from "@practa11y/accessible-components";

<Tooltip content="Saves the current draft without publishing.">
  <button type="button">Save</button>
</Tooltip>
```

`useTooltip` tracks hover, focus, Escape dismissal, and the hoverable delay with `useId`, `useRef`, and `useEffect`.

## 3. Comprehensive Testing Suite Code

```tsx
await user.hover(screen.getByRole("button", { name: "Save" }));
expect(screen.getByRole("tooltip")).toHaveTextContent("Saves the current draft");
await user.keyboard("{Escape}");
expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
expect(screen.getByRole("button", { name: "Save" })).toHaveFocus();
await expectNoAxeViolations(container);
```

## 4. Integration Example

```tsx
"use client";

import { Tooltip } from "@practa11y/accessible-components";
import "@practa11y/accessible-components/styles.css";

export function SaveHint() {
  return (
    <Tooltip content="Saves the current draft without publishing.">
      <button type="button">Save</button>
    </Tooltip>
  );
}
```

Headless alternative: call `useTooltip()` and spread `getTriggerProps()` and `tooltipProps` onto your own markup.
