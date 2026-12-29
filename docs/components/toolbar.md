# Toolbar Pattern

Toolbar following the [WAI-ARIA APG toolbar pattern](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/).

## 1. Anatomy & Accessibility Blueprint (HTML/ARIA Spec)

```html
<div role="toolbar" aria-label="Text formatting" aria-orientation="horizontal">
  <button type="button" aria-pressed="false" tabindex="0">Bold</button>
  <button type="button" aria-pressed="true" tabindex="-1">Italic</button>
  <div role="radiogroup" aria-label="Alignment">
    <button type="button" role="radio" aria-checked="true" tabindex="-1">Left</button>
    <button type="button" role="radio" aria-checked="false" tabindex="-1">Centre</button>
  </div>
</div>
```

| Element | Role / property | Purpose |
| --- | --- | --- |
| Toolbar | `role="toolbar"` | Groups related controls |
| Toolbar | `aria-label` or `aria-labelledby` | Names the toolbar |
| Toolbar | `aria-orientation` | Sets the arrow-key axis |
| Item | roving `tabindex` | The toolbar is a single tab stop |
| Toggle | `aria-pressed` | Two-state button |
| Radio group | `role="radiogroup"` / `role="radio"` | Mutually exclusive options |
| Unavailable item | `aria-disabled="true"` | Stays focusable so it can be discovered |
| Unavailable item | native `disabled` | Skipped by arrow keys |

### Keyboard interaction matrix

| Key | Action |
| --- | --- |
| `Tab` | Move into or out of the toolbar |
| `ArrowRight` / `ArrowLeft` | Move between items in a horizontal toolbar. Directions reverse in RTL |
| `ArrowDown` / `ArrowUp` | Move between items in a vertical toolbar |
| `Home` / `End` | Move to the first or last item |
| `Enter` / `Space` | Activate the focused button, toggle, or radio |

A `MenuButton` inside the toolbar keeps its own keys: `ArrowDown`, `Enter`, and `Space` open the menu. Arrow keys inside an open menu stay in the menu.

### Pitfalls and warnings

- Keep one tab stop. Do not leave every toolbar button at `tabindex="0"`.
- Prefer `aria-disabled` when users need to discover an unavailable command.
- Do not put site navigation in a toolbar.
- Blueprint: [`blueprints/toolbar/blueprint.html`](../../blueprints/toolbar/blueprint.html)

### WCAG 2.2 success criteria

| Criterion | How the pattern addresses it |
| --- | --- |
| 1.3.1 Info and Relationships | `role="toolbar"`, labelled group, toggle and radio states |
| 2.1.1 Keyboard | Tab, arrows, Home, End, Enter, and Space |
| 2.4.3 Focus Order | Roving tabindex keeps a single stop in document order |
| 2.4.7 Focus Visible | 3px outline with offset on the focused item |
| 2.4.11 Focus Not Obscured (Minimum) | Outline sits outside the control |
| 2.5.8 Target Size (Minimum) | Toolbar buttons are at least 44×44 CSS pixels |
| 4.1.2 Name, Role, Value | Toolbar name, item roles, `aria-pressed`, and `aria-checked` |

### Manual screen reader verification checklist

These notes are a checklist for NVDA, JAWS, VoiceOver, and TalkBack. They are not a record of tests run on those products.

- [ ] NVDA: the toolbar name and item count or position are announced. Arrow keys move between items.
- [ ] JAWS: toggle buttons announce pressed state. Radio items announce the group name and checked state.
- [ ] VoiceOver: entering the toolbar announces the toolbar. `aria-disabled` items remain reachable.
- [ ] TalkBack: swipe moves through toolbar items. Double-tap activates the focused control.

## 2. Production React Implementation (TypeScript)

```tsx
import { MenuButton, Toolbar } from "@practa11y/accessible-components";

<Toolbar aria-label="Text formatting">
  <Toolbar.Toggle defaultPressed={false}>Bold</Toolbar.Toggle>
  <Toolbar.Toggle defaultPressed>Italic</Toolbar.Toggle>
  <Toolbar.RadioGroup label="Alignment" defaultValue="left">
    <Toolbar.Radio value="left">Left</Toolbar.Radio>
    <Toolbar.Radio value="centre">Centre</Toolbar.Radio>
  </Toolbar.RadioGroup>
  <Toolbar.Button>Clear formatting</Toolbar.Button>
  <MenuButton label="More" items={[{ id: "comment", label: "Comment" }]} />
</Toolbar>
```

`useToolbar` manages the roving tabindex and arrow-key movement.

## 3. Comprehensive Testing Suite Code

```tsx
screen.getByRole("button", { name: "Bold" }).focus();
await user.keyboard("{ArrowRight}");
expect(screen.getByRole("button", { name: "Italic" })).toHaveFocus();
await expectNoAxeViolations(container);
```

Also cover Home/End, skipped native `disabled` items, focusable `aria-disabled` items, radio selection, and a nested `MenuButton`.

## 4. Integration Example

```tsx
"use client";

import { Toolbar } from "@practa11y/accessible-components";

export function EditorToolbar() {
  return (
    <Toolbar aria-label="Text formatting">
      <Toolbar.Toggle>Bold</Toolbar.Toggle>
      <Toolbar.Toggle>Italic</Toolbar.Toggle>
      <Toolbar.Button>Clear formatting</Toolbar.Button>
    </Toolbar>
  );
}
```

For CSS Modules or Tailwind, call `useToolbar()` and apply your own classes to the returned props.
