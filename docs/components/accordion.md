# Disclosure / Accordion

Standalone disclosure and accordion patterns from the [APG disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/) and [APG accordion](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/) guides.

## 1. Anatomy & Accessibility Blueprint (HTML/ARIA Spec)

```html
<button type="button" aria-expanded="false" aria-controls="panel-1">Keyboard support</button>
<div id="panel-1" hidden>Enter or Space toggles this region.</div>

<h3>
  <button type="button" id="acc-1" aria-expanded="true" aria-controls="acc-panel-1">
    Keyboard support
  </button>
</h3>
<div id="acc-panel-1" role="region" aria-labelledby="acc-1">...</div>
```

| Element | Role / property | Purpose |
| --- | --- | --- |
| Trigger | native `<button>` | Enter and Space work without extra key handlers |
| Trigger | `aria-expanded` | `true` when the panel is visible |
| Trigger | `aria-controls` | Points to the panel `id` |
| Accordion header | heading wrapping the button | Preserves document outline |
| Panel | `role="region"` + `aria-labelledby` | Names the accordion panel |

### Keyboard interaction matrix

| Key | Action |
| --- | --- |
| `Enter` / `Space` | Toggle the focused disclosure or accordion header |
| `ArrowDown` | Move to the next accordion header |
| `ArrowUp` | Move to the previous accordion header |
| `Home` / `End` | Move to the first or last accordion header |
| `Tab` | Move to the next focusable element on the page |

### Pitfalls and warnings

- Do not replace the button with a clickable heading. The heading wraps the button.
- Hide collapsed panels with `hidden` so their contents leave the tab order.
- `type="single"` closes other panels; `type="multiple"` leaves them open.
- Blueprint: [`blueprints/accordion/blueprint.html`](../../blueprints/accordion/blueprint.html)

## 2. Production React Implementation (TypeScript)

```tsx
import { Accordion, Disclosure } from "@practa11y/accessible-components";

<Disclosure summary="What is a disclosure?">
  A disclosure is a single show/hide control.
</Disclosure>

<Accordion type="single" collapsible>
  <Accordion.Item value="keyboard">
    <Accordion.Header>
      <Accordion.Trigger>Keyboard support</Accordion.Trigger>
    </Accordion.Header>
    <Accordion.Content>Arrow keys move between headers.</Accordion.Content>
  </Accordion.Item>
</Accordion>
```

Headless hooks: `useDisclosure` and `useAccordion`.

## 3. Comprehensive Testing Suite Code

```tsx
await user.click(screen.getByRole("button", { name: "First" }));
expect(screen.getByRole("button", { name: "First" })).toHaveAttribute("aria-expanded", "true");
await user.keyboard("{ArrowDown}");
await expectNoAxeViolations(container);
```

## 4. Integration Example

```tsx
"use client";

import { Accordion } from "@practa11y/accessible-components";
import styles from "./faq.module.css";

export function Faq() {
  return (
    <Accordion type="multiple" className={styles.faq}>
      {/* items */}
    </Accordion>
  );
}
```

Use `useAccordion()` when the FAQ must match a Tailwind design system exactly.
