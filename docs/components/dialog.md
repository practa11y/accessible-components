# Accessible Modal Dialog

Modal dialog following the [WAI-ARIA APG dialog (modal) pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/).

## 1. Anatomy & Accessibility Blueprint (HTML/ARIA Spec)

```html
<button type="button" aria-haspopup="dialog">Open account dialog</button>
<div role="dialog" aria-modal="true" aria-labelledby="dialog-title" aria-describedby="dialog-description">
  <h2 id="dialog-title">Account preferences</h2>
  <p id="dialog-description">Update how Practa11y contacts you.</p>
  <button type="button" aria-label="Close dialog">×</button>
</div>
```

| Element | Role / property | Purpose |
| --- | --- | --- |
| Dialog | `role="dialog"` | Identifies the modal surface |
| Dialog | `aria-modal="true"` | Tells assistive technology the rest of the page is unavailable |
| Dialog | `aria-labelledby` | Accessible name from the title |
| Dialog | `aria-describedby` | Optional description |
| Background | `inert` | Removes background content from keyboard and AT navigation |
| Close | accessible name, 44×44 CSS px | WCAG 2.5.5 / 2.5.8 target |

### Keyboard interaction matrix

| Key | Action |
| --- | --- |
| `Tab` / `Shift+Tab` | Cycle through focusable controls inside the dialog |
| `Escape` | Close the dialog and restore focus to the trigger |
| `Enter` / `Space` | Activate the focused button |

### Pitfalls and warnings

- Do not rely on `aria-hidden` alone for the background. Use `inert`.
- Always restore focus to the control that opened the dialog.
- Keep the close control at least 44×44 CSS pixels.
- Blueprint: [`blueprints/dialog/blueprint.html`](../../blueprints/dialog/blueprint.html)

## 2. Production React Implementation (TypeScript)

```tsx
import { useState } from "react";
import { Dialog } from "@practa11y/accessible-components";

export function AccountDialog() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open account dialog
      </button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Account preferences"
        description="Update how Practa11y contacts you."
      >
        <button type="button" onClick={() => setOpen(false)}>
          Save preferences
        </button>
      </Dialog>
    </>
  );
}
```

`useDialog` owns the focus trap, `inert` handling, Escape listener, and focus restoration. It uses `useId`, `useRef`, and `useEffect`.

## 3. Comprehensive Testing Suite Code

```tsx
await user.click(screen.getByRole("button", { name: "Open dialog" }));
expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");
await user.keyboard("{Escape}");
expect(screen.getByRole("button", { name: "Open dialog" })).toHaveFocus();
await expectNoAxeViolations(document.body);
```

## 4. Integration Example

```tsx
"use client";

import { Dialog } from "@practa11y/accessible-components";

// Works in Next.js App Router client components and in Vite.
// Pass className-free children; style with Tailwind on your own buttons.
```

Headless alternative: call `useDialog({ open, onOpenChange })` and spread `dialogProps`, `titleProps`, and `closeButtonProps` onto your design-system markup.
