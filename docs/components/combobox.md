# Combobox / Autocomplete

Editable combobox with list autocomplete, following the [WAI-ARIA APG combobox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/).

## 1. Anatomy & Accessibility Blueprint (HTML/ARIA Spec)

```html
<label for="country">Country</label>
<input
  id="country"
  role="combobox"
  aria-autocomplete="list"
  aria-expanded="false"
  aria-controls="country-listbox"
  aria-haspopup="listbox"
  autocomplete="off"
/>
<ul id="country-listbox" role="listbox" hidden>
  <li id="country-option-gb" role="option" aria-selected="false">United Kingdom</li>
</ul>
<div role="status" aria-live="polite"></div>
```

| Element | Role / property | Purpose |
| --- | --- | --- |
| Input | `role="combobox"` | Identifies the editable field as a combobox |
| Input | `aria-autocomplete="list"` | Announces that a list of suggestions is available |
| Input | `aria-expanded` | `true` when the listbox is visible |
| Input | `aria-controls` | Points to the listbox `id` |
| Input | `aria-activedescendant` | ID of the active option; DOM focus stays on the input |
| Input | `aria-haspopup="listbox"` | Indicates the popup type |
| List | `role="listbox"` | Suggestion popup |
| Item | `role="option"` | One suggestion |
| Item | `aria-selected` | Committed selection |
| Status | `role="status"` | Announces the result count |

### Keyboard interaction matrix

| Key | Action |
| --- | --- |
| `ArrowDown` | Opens the listbox and moves the active option down |
| `ArrowUp` | Opens the listbox and moves the active option up |
| `Home` / `End` | When open, moves the active option to the first or last suggestion |
| `Enter` | Commits the active option |
| `Escape` | Closes the listbox and keeps the current input value |
| Printable characters | Filter the list and open the popup |

### Pitfalls and warnings

- Do not move DOM focus into the listbox. Screen readers follow `aria-activedescendant`.
- Do not use a `<select>` styled as a combobox if you need typeahead filtering.
- Keep the status message polite. An assertive live region on every keystroke is noisy.
- Blueprint: [`blueprints/combobox/blueprint.html`](../../blueprints/combobox/blueprint.html)

## 2. Production React Implementation (TypeScript)

Use the headless hook when you own the markup, or the styled `Combobox` for the Practa11y demo look.

```tsx
import { useCombobox } from "@practa11y/accessible-components";

const items = [
  { id: "gb", label: "United Kingdom" },
  { id: "ie", label: "Ireland" },
];

function CountryField() {
  const combobox = useCombobox({ items });
  return (
    <>
      <label htmlFor="country">Country</label>
      <input id="country" {...combobox.inputProps} />
      <ul {...combobox.listboxProps}>
        {combobox.filteredItems.map((item, index) => (
          <li key={item.id} {...combobox.getOptionProps(item, index)}>
            {item.label}
          </li>
        ))}
      </ul>
      <div {...combobox.statusProps}>{combobox.statusMessage}</div>
    </>
  );
}
```

`useCombobox` uses `useId`, `useState`, and `useMemo`. It has no UI dependency beyond React.

## 3. Comprehensive Testing Suite Code

```tsx
const input = screen.getByRole("combobox", { name: "Country" });
await user.keyboard("{ArrowDown}");
expect(input).toHaveAttribute("aria-expanded", "true");
expect(input).toHaveAttribute("aria-activedescendant");
await user.keyboard("{Enter}");
await expectNoAxeViolations(container);
```

Playwright covers the same keys in a real browser and asserts 0 axe-core violations.

## 4. Integration Example

Vite or Next.js:

```tsx
"use client";

import { Combobox } from "@practa11y/accessible-components";
import "@practa11y/accessible-components/styles.css";

export function CountryPicker() {
  return (
    <Combobox
      label="Country"
      items={[{ id: "gb", label: "United Kingdom" }]}
      className="w-full" // Tailwind or CSS Modules can wrap the headless hook instead
    />
  );
}
```

For Tailwind, skip the styled component and spread `useCombobox()` props onto your own elements.
