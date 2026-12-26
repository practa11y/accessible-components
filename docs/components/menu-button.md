# Menu Button / Dropdown

Actions menu following the [WAI-ARIA APG menu button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/). This is for application actions, not site navigation.

## 1. Anatomy & Accessibility Blueprint (HTML/ARIA Spec)

```html
<button type="button" aria-haspopup="menu" aria-expanded="false" aria-controls="account-menu">
  Account actions
</button>
<div id="account-menu" role="menu" hidden>
  <div role="menuitem" tabindex="-1">View profile</div>
  <div role="menuitem" tabindex="-1">Settings</div>
</div>
```

| Element | Role / property | Purpose |
| --- | --- | --- |
| Button | `aria-haspopup="menu"` | Announces that a menu will open |
| Button | `aria-expanded` | Reflects menu visibility |
| Button | `aria-controls` | Points to the menu `id` |
| Menu | `role="menu"` | Action list |
| Item | `role="menuitem"` | One action |
| Item | roving `tabindex` | Only the active item is tabbable |

### Keyboard interaction matrix

| Key | Action |
| --- | --- |
| `Enter` / `Space` / `ArrowDown` | Open the menu and focus the first item |
| `ArrowUp` | Open the menu and focus the last item |
| `ArrowDown` / `ArrowUp` | Move between items while the menu is open |
| `Home` / `End` | Focus the first or last item |
| Letter keys | Typeahead to a matching item |
| `Escape` | Close the menu and return focus to the button |
| `Tab` | Close the menu and continue page tab order |

### Pitfalls and warnings

- Do not use `role="menu"` for website navigation. Use a disclosure navigation pattern instead.
- Return focus to the menu button after Escape or item activation.
- Blueprint: [`blueprints/menu-button/blueprint.html`](../../blueprints/menu-button/blueprint.html)

## 2. Production React Implementation (TypeScript)

```tsx
import { MenuButton } from "@practa11y/accessible-components";

<MenuButton
  label="Account actions"
  items={[
    { id: "profile", label: "View profile", onSelect: () => undefined },
    { id: "settings", label: "Settings" },
  ]}
/>
```

`useMenuButton` manages open state, roving focus, typeahead, and focus restoration with `useId`, `useRef`, and `useEffect`.

## 3. Comprehensive Testing Suite Code

```tsx
await user.click(screen.getByRole("button", { name: "Account actions" }));
expect(screen.getByRole("menuitem", { name: "View profile" })).toHaveFocus();
await user.keyboard("{Escape}");
expect(screen.getByRole("button", { name: "Account actions" })).toHaveFocus();
await expectNoAxeViolations(container);
```

## 4. Integration Example

```tsx
"use client";

import { useMenuButton } from "@practa11y/accessible-components";

export function AccountMenu() {
  const menu = useMenuButton({
    items: [{ id: "settings", label: "Settings" }],
  });
  return (
    <div className="relative">
      <button className="rounded bg-teal-900 px-4 py-3 text-white" {...menu.buttonProps}>
        Account actions
      </button>
      <div className="absolute mt-2 border bg-white" {...menu.menuProps}>
        {menu.open
          ? [{ id: "settings", label: "Settings" }].map((item, index) => (
              <div key={item.id} className="px-3 py-3" {...menu.getItemProps(item, index)}>
                {item.label}
              </div>
            ))
          : null}
      </div>
    </div>
  );
}
```
