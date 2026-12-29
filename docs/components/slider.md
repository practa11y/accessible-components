# Slider Pattern

Single-thumb and multi-thumb sliders following the [WAI-ARIA APG slider pattern](https://www.w3.org/WAI/ARIA/apg/patterns/slider/) and the [multi-thumb slider pattern](https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/).

## 1. Anatomy & Accessibility Blueprint (HTML/ARIA Spec)

```html
<label id="volume-label" for="volume-thumb">Volume</label>
<div
  id="volume-thumb"
  role="slider"
  tabindex="0"
  aria-labelledby="volume-label"
  aria-valuemin="0"
  aria-valuemax="100"
  aria-valuenow="40"
  aria-valuetext="40 percent"
  aria-orientation="horizontal"
></div>
```

| Element | Role / property | Purpose |
| --- | --- | --- |
| Label | visible text, `for` / `aria-labelledby` | Names the slider |
| Thumb | `role="slider"` | The operable control |
| Thumb | `aria-valuemin` / `aria-valuemax` / `aria-valuenow` | Current range and value |
| Thumb | `aria-valuetext` | Spoken value when the number is not enough |
| Thumb | `aria-orientation` | `horizontal` or `vertical` |
| Thumb | `aria-disabled` | Unavailable slider that is still discoverable |
| Range group | `role="group"` | Names a pair of thumbs |
| Range thumb | unique `aria-label` | Distinguishes "Minimum price" from "Maximum price" |

### Keyboard interaction matrix

| Key | Action |
| --- | --- |
| `ArrowRight` / `ArrowUp` | Increase by one step. In RTL, `ArrowRight` decreases a horizontal slider |
| `ArrowLeft` / `ArrowDown` | Decrease by one step. In RTL, `ArrowLeft` increases a horizontal slider |
| `PageUp` | Increase by the larger step |
| `PageDown` | Decrease by the larger step |
| `Home` | Set the minimum. On a range slider, the lower thumb goes to `min`; the upper thumb stops at the lower thumb |
| `End` | Set the maximum. On a range slider, the upper thumb goes to `max`; the lower thumb stops at the upper thumb |

Pointer: drag the thumb, or click the track to move the value (or the nearest range thumb). Keyboard and track click are the single-pointer alternatives to dragging.

### Pitfalls and warnings

- Give every thumb its own accessible name. Two thumbs named "Price" cannot be told apart.
- Do not let range thumbs cross.
- Keep the thumb target at least 24×24 CSS pixels. This library uses 44×44.
- Blueprint: [`blueprints/slider/blueprint.html`](../../blueprints/slider/blueprint.html)

### WCAG 2.2 success criteria

| Criterion | How the pattern addresses it |
| --- | --- |
| 1.3.1 Info and Relationships | Visible label, `role="slider"`, and range `role="group"` |
| 1.4.1 Use of Color | Value is shown by thumb position and text, not colour alone |
| 1.4.11 Non-text Contrast | Thumb and track use a 3px / 2px border against the page background |
| 2.1.1 Keyboard | Arrows, Page Up/Down, Home, and End change the value |
| 2.4.7 Focus Visible | 3px outline with offset on the focused thumb |
| 2.4.11 Focus Not Obscured (Minimum) | Outline sits outside the thumb |
| 2.5.7 Dragging Movements | Track click and keyboard change the value without a drag |
| 2.5.8 Target Size (Minimum) | Thumb is 44×44 CSS pixels |
| 4.1.2 Name, Role, Value | Name, `slider` role, and `aria-valuenow` / `aria-valuetext` |

### Manual screen reader verification checklist

These notes are a checklist for NVDA, JAWS, VoiceOver, and TalkBack. They are not a record of tests run on those products.

- [ ] NVDA: the slider is announced with its label, role, and current value. Arrow keys change the spoken value.
- [ ] JAWS: `aria-valuetext` is spoken when a formatter is provided. Range thumbs announce distinct names.
- [ ] VoiceOver: the rotor lists the slider. Horizontal and vertical orientation are announced when set.
- [ ] TalkBack: swipe to the thumb, then use volume keys or swipe to adjust if the control is exposed as a seek control. Confirm the value updates.

## 2. Production React Implementation (TypeScript)

```tsx
import { RangeSlider, Slider } from "@practa11y/accessible-components";

<Slider
  label="Volume"
  defaultValue={40}
  formatValueText={(value) => `${value} percent`}
/>

<RangeSlider
  label="Price"
  minLabel="Minimum price"
  maxLabel="Maximum price"
  defaultValue={[20, 80]}
  formatValueText={(value) => `£${value}`}
/>
```

`useSlider` and `useRangeSlider` support controlled and uncontrolled values, `disabled`, `orientation`, `step`, and `largeStep`.

## 3. Comprehensive Testing Suite Code

```tsx
screen.getByRole("slider", { name: "Volume" }).focus();
await user.keyboard("{ArrowRight}");
expect(screen.getByRole("slider", { name: "Volume" })).toHaveAttribute("aria-valuenow", "41");
await expectNoAxeViolations(container);
```

Also cover Home/End, Page Up/Down, RTL arrows, disabled state, track click, and range thumbs that cannot cross.

## 4. Integration Example

```tsx
"use client";

import { useState } from "react";
import { Slider } from "@practa11y/accessible-components";

export function VolumeControl() {
  const [volume, setVolume] = useState(40);
  return (
    <Slider
      label="Volume"
      value={volume}
      onValueChange={setVolume}
      formatValueText={(value) => `${value} percent`}
    />
  );
}
```

For CSS Modules or Tailwind, call `useSlider()` and apply your own classes to the returned props.
