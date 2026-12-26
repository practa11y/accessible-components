# Tabs Pattern

Tabs following the [WAI-ARIA APG tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/), with automatic and manual activation.

## 1. Anatomy & Accessibility Blueprint (HTML/ARIA Spec)

```html
<div role="tablist" aria-label="Documentation">
  <button type="button" role="tab" id="tab-overview" aria-selected="true" aria-controls="panel-overview" tabindex="0">
    Overview
  </button>
  <button type="button" role="tab" id="tab-keyboard" aria-selected="false" aria-controls="panel-keyboard" tabindex="-1">
    Keyboard
  </button>
</div>
<div role="tabpanel" id="panel-overview" aria-labelledby="tab-overview" tabindex="0">...</div>
<div role="tabpanel" id="panel-keyboard" aria-labelledby="tab-keyboard" tabindex="0" hidden>...</div>
```

| Element | Role / property | Purpose |
| --- | --- | --- |
| List | `role="tablist"` | Groups the tabs |
| Tab | `role="tab"` | One tab control |
| Tab | `aria-selected` | Current selection |
| Tab | `aria-controls` | Associated panel |
| Tab | roving `tabindex` | Only the selected tab is in the tab order |
| Panel | `role="tabpanel"` | Content for the selected tab |
| Panel | `aria-labelledby` | Names the panel from its tab |

### Keyboard interaction matrix

| Key | Automatic mode | Manual mode |
| --- | --- | --- |
| `ArrowLeft` / `ArrowRight` | Move focus and select | Move focus only |
| `Home` / `End` | Move to first or last tab and select | Move focus only |
| `Enter` / `Space` | Native button activation | Select the focused tab |
| `Tab` | Move into the selected panel | Move into the selected panel |

### Pitfalls and warnings

- In manual mode, do not change `aria-selected` on arrow keys.
- Keep unselected tabs at `tabindex="-1"`.
- Hide inactive panels so their controls leave the tab order.
- Blueprint: [`blueprints/tabs/blueprint.html`](../../blueprints/tabs/blueprint.html)

## 2. Production React Implementation (TypeScript)

```tsx
import { Tabs } from "@practa11y/accessible-components";

<Tabs defaultValue="overview" activationMode="automatic">
  <Tabs.List aria-label="Documentation">
    <Tabs.Tab value="overview">Overview</Tabs.Tab>
    <Tabs.Tab value="keyboard">Keyboard</Tabs.Tab>
  </Tabs.List>
  <Tabs.Panel value="overview">Overview content</Tabs.Panel>
  <Tabs.Panel value="keyboard">Keyboard content</Tabs.Panel>
</Tabs>
```

`useTabs` supports `activationMode: "automatic" | "manual"` and horizontal or vertical orientation.

## 3. Comprehensive Testing Suite Code

```tsx
screen.getByRole("tab", { name: "One" }).focus();
await user.keyboard("{ArrowRight}");
expect(screen.getByRole("tab", { name: "Two" })).toHaveFocus();
await expectNoAxeViolations(container);
```

Manual mode test: arrow to the next tab, assert the previous tab is still selected, then press Enter.

## 4. Integration Example

```tsx
"use client";

import { Tabs } from "@practa11y/accessible-components";

export function DocsTabs() {
  return (
    <Tabs defaultValue="overview" activationMode="manual">
      <Tabs.List aria-label="Product documentation">
        <Tabs.Tab value="overview">Overview</Tabs.Tab>
        <Tabs.Tab value="api">API</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="overview">...</Tabs.Panel>
      <Tabs.Panel value="api">...</Tabs.Panel>
    </Tabs>
  );
}
```

For CSS Modules or Tailwind, call `useTabs()` and apply your own classes to the returned props.
