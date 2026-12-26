# Accessible form patterns

Form patterns modelled on the [GOV.UK Design System](https://design-system.service.gov.uk/) error summary, text input, radios, and checkboxes.

## 1. Anatomy & Accessibility Blueprint (HTML/ARIA Spec)

```html
<div role="alert" tabindex="-1" aria-labelledby="error-title">
  <h2 id="error-title">There is a problem</h2>
  <ul>
    <li><a href="#email">Enter an email address</a></li>
  </ul>
</div>

<label for="email">Email address</label>
<div id="email-hint">We will only use this to send the review.</div>
<p id="email-error"><span>Error:</span> Enter an email address</p>
<input id="email" aria-describedby="email-hint email-error" aria-invalid="true" />

<fieldset aria-describedby="contact-hint">
  <legend>How should we contact you?</legend>
  <div id="contact-hint">Choose one option.</div>
  <input id="contact" type="radio" name="contact" />
  <label for="contact">Email</label>
</fieldset>
```

| Element | Role / property | Purpose |
| --- | --- | --- |
| Error summary | `role="alert"` + `tabindex="-1"` | Announce errors and receive focus after submit |
| Summary links | `href="#field-id"` | Jump focus to the matching control |
| Field | `<label for>` | Visible accessible name |
| Field | `aria-describedby` | Hint first, then error |
| Field | `aria-invalid="true"` | Programmatic error state |
| Group | `<fieldset>` + `<legend>` | Group name for radios and checkboxes |

### Keyboard interaction matrix

| Key | Action |
| --- | --- |
| `Tab` | Move through summary links, fields, and submit |
| `Enter` on a summary link | Move focus to the errored control |
| Arrow keys | Move between radios in a group |
| `Space` | Toggle a checkbox |

### Pitfalls and warnings

- Do not rely on colour alone for errors. Include the word “Error:” and a text message.
- Keep hint and error ids in `aria-describedby` in that order.
- Give radios, checkboxes, and their labels at least a 44×44 CSS pixel target.
- Blueprint: [`blueprints/forms/blueprint.html`](../../blueprints/forms/blueprint.html)

## 2. Production React Implementation (TypeScript)

```tsx
import { CheckboxGroup, ErrorSummary, FormField, RadioGroup } from "@practa11y/accessible-components";

<ErrorSummary errors={[{ fieldId: "email", message: "Enter an email address" }]} />
<FormField id="email" label="Email address" hint="We will only use this to send the review." error="Enter an email address">
  <input type="email" />
</FormField>
```

## 3. Comprehensive Testing Suite Code

```tsx
await user.click(screen.getByRole("button", { name: "Submit" }));
expect(screen.getByRole("alert")).toHaveFocus();
await user.click(screen.getByRole("link", { name: "Enter an email address" }));
expect(screen.getByLabelText("Email address")).toHaveFocus();
await expectNoAxeViolations(container);
```

## 4. Integration Example

```tsx
"use client";

import { FormField } from "@practa11y/accessible-components";

export function EmailField({ error }: { error?: string }) {
  return (
    <FormField id="email" label="Email address" error={error}>
      {(props) => <input type="email" className="w-full" {...props} />}
    </FormField>
  );
}
```
