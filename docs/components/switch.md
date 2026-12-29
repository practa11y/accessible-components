# Switch Pattern

On/off control following the [WAI-ARIA APG switch pattern](https://www.w3.org/WAI/ARIA/apg/patterns/switch/).

## 1. Anatomy & Accessibility Blueprint (HTML/ARIA Spec)

```html
<button type="button" role="switch" id="notifications" aria-checked="false">
  <span class="switch-track" aria-hidden="true"></span>
  <span class="switch-state" aria-hidden="true">Off</span>
</button>
<label for="notifications">Email notifications</label>
```

This library uses a native `<button role="switch" aria-checked>` rather than `<input type="checkbox" role="switch">`. A switch that takes immediate effect should behave like a button: Enter and Space both toggle it, and it does not submit a surrounding form. A checkbox is the better choice when the value is stored and applied later with a form submit.

| Element | Role / property | Purpose |
| --- | --- | --- |
| Button | `role="switch"` | On/off control |
| Button | `aria-checked` | `true` or `false` |
| Label | visible text, `for` | Accessible name |
| On/off text | `aria-hidden="true"` | Visible state that does not change the name |
| Thumb position | visual | State is not shown by colour alone |

### Keyboard interaction matrix

| Key | Action |
| --- | --- |
| `Space` | Toggle the switch |
| `Enter` | Toggle the switch |
| `Tab` | Move to or away from the switch |

### Pitfalls and warnings

- Keep optional on/off text out of the accessible name.
- Do not convey on/off by colour alone. Move the thumb and, when space allows, show On/Off text.
- In forced colours, keep a visible thumb position and system colours.
- Blueprint: [`blueprints/switch/blueprint.html`](../../blueprints/switch/blueprint.html)

### WCAG 2.2 success criteria

| Criterion | How the pattern addresses it |
| --- | --- |
| 1.3.1 Info and Relationships | Native button, `role="switch"`, and a visible label |
| 1.4.1 Use of Color | Thumb position and optional On/Off text show state |
| 2.1.1 Keyboard | Space and Enter toggle the switch |
| 2.4.7 Focus Visible | 3px outline with offset on the button |
| 2.5.8 Target Size (Minimum) | The button is at least 44×44 CSS pixels |
| 4.1.2 Name, Role, Value | Label, `switch` role, and `aria-checked` |

### Manual screen reader verification checklist

These notes are a checklist for NVDA, JAWS, VoiceOver, and TalkBack. They are not a record of tests run on those products.

- [ ] NVDA: the control is announced as a switch with its label and on/off state. Space and Enter toggle it.
- [ ] JAWS: optional On/Off text is not added to the accessible name.
- [ ] VoiceOver: the switch role is announced. The state change is spoken after toggle.
- [ ] TalkBack: double-tap toggles the switch and the new state is announced.

## 2. Production React Implementation (TypeScript)

```tsx
import { Switch } from "@practa11y/accessible-components";

<Switch label="Email notifications" onLabel="On" offLabel="Off" defaultChecked={false} />
```

`useSwitch` supports controlled and uncontrolled state and a `disabled` flag.

## 3. Comprehensive Testing Suite Code

```tsx
const control = screen.getByRole("switch", { name: "Email notifications" });
expect(control).toHaveAttribute("aria-checked", "false");
await user.click(control);
expect(control).toHaveAttribute("aria-checked", "true");
await expectNoAxeViolations(container);
```

## 4. Integration Example

```tsx
"use client";

import { useState } from "react";
import { Switch } from "@practa11y/accessible-components";

export function NotificationSetting() {
  const [enabled, setEnabled] = useState(false);
  return (
    <Switch
      label="Email notifications"
      checked={enabled}
      onCheckedChange={setEnabled}
      onLabel="On"
      offLabel="Off"
    />
  );
}
```

For CSS Modules or Tailwind, call `useSwitch()` and apply your own classes to the returned props.
