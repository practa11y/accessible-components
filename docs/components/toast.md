# Toast and live announcements

Status messages following WCAG 2.2 [4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) and [2.2.1 Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html).

## 1. Anatomy & Accessibility Blueprint (HTML/ARIA Spec)

```html
<div role="status" aria-live="polite" aria-atomic="true"></div>
<div role="alert" aria-live="assertive" aria-atomic="true"></div>
<div role="region" aria-label="Notifications">
  <div>
    <p>Draft saved</p>
    <button type="button" aria-label="Dismiss Draft saved">×</button>
  </div>
</div>
```

| Element | Role / property | Purpose |
| --- | --- | --- |
| Polite region | `role="status"` `aria-live="polite"` | Announces non-urgent updates |
| Assertive region | `role="alert"` `aria-live="assertive"` | Announces urgent errors |
| Close | accessible name, 44×44 CSS px | WCAG 2.5.8 target size |

### Keyboard interaction matrix

| Key / input | Action |
| --- | --- |
| `Tab` | Move to the toast close button |
| `Enter` / `Space` | Dismiss the focused toast |
| Hover or focus | Pause auto-dismiss |

### Pitfalls and warnings

- Mount live regions before inserting the message. Late insertion is often silent.
- Do not move focus to announce a status.
- Pause the timer while the toast is hovered or focused.
- Blueprint: [`blueprints/toast/blueprint.html`](../../blueprints/toast/blueprint.html)

## 2. Production React Implementation (TypeScript)

```tsx
import { ToastRegion, useToast } from "@practa11y/accessible-components";

function SaveButton() {
  const { toast } = useToast();
  return (
    <button type="button" onClick={() => toast({ title: "Draft saved" })}>
      Save draft
    </button>
  );
}

export function App() {
  return (
    <ToastRegion>
      <SaveButton />
    </ToastRegion>
  );
}
```

`LiveAnnouncer` can be used on its own when you only need status text.

## 3. Comprehensive Testing Suite Code

```tsx
await user.click(screen.getByRole("button", { name: "Save draft" }));
expect(screen.getByRole("status")).toHaveTextContent("Draft saved");
await user.hover(screen.getByText("Draft saved"));
await expectNoAxeViolations(document.body);
```

## 4. Integration Example

```tsx
"use client";

import { LiveAnnouncerProvider, useAnnounce } from "@practa11y/accessible-components";

function SearchStatus() {
  const { announce } = useAnnounce();
  return (
    <button type="button" onClick={() => announce("3 results available")}>
      Search
    </button>
  );
}
```
