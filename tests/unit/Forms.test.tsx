import { useState, type FormEvent } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CheckboxGroup } from "../../src/components/CheckboxGroup";
import { ErrorSummary, type ErrorSummaryItem } from "../../src/components/ErrorSummary";
import { FormField } from "../../src/components/FormField";
import { RadioGroup } from "../../src/components/RadioGroup";
import { expectNoAxeViolations } from "./axe";

function FormHarness() {
  const [email, setEmail] = useState("");
  const [contact, setContact] = useState("");
  const [topics, setTopics] = useState<string[]>([]);
  const [errors, setErrors] = useState<ErrorSummaryItem[]>([]);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next: ErrorSummaryItem[] = [];
    if (!email.trim()) {
      next.push({ fieldId: "email", message: "Enter an email address" });
    }
    if (!contact) {
      next.push({ fieldId: "contact", message: "Choose a contact method" });
    }
    if (topics.length === 0) {
      next.push({ fieldId: "topics", message: "Choose at least one topic" });
    }
    setErrors(next);
  }

  return (
    <form onSubmit={onSubmit}>
      <ErrorSummary errors={errors} />
      <FormField
        id="email"
        label="Email address"
        hint="We will only use this to send the review."
        error={errors.find((error) => error.fieldId === "email")?.message}
      >
        <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
      </FormField>
      <RadioGroup
        id="contact"
        legend="How should we contact you?"
        name="contact"
        hint="Choose one option."
        error={errors.find((error) => error.fieldId === "contact")?.message}
        value={contact}
        onValueChange={setContact}
        options={[
          { value: "email", label: "Email" },
          { value: "phone", label: "Phone" },
        ]}
      />
      <CheckboxGroup
        id="topics"
        legend="Topics"
        name="topics"
        error={errors.find((error) => error.fieldId === "topics")?.message}
        values={topics}
        onValuesChange={setTopics}
        options={[
          { value: "wcag", label: "WCAG 2.2" },
          { value: "forms", label: "Forms" },
        ]}
      />
      <button type="submit">Submit review request</button>
    </form>
  );
}

describe("Form patterns", () => {
  it("wires labels, hints, and errors, then jumps from the summary to the field", async () => {
    const user = userEvent.setup();
    const { container } = render(<FormHarness />);

    const email = screen.getByLabelText("Email address");
    expect(email).toHaveAttribute("aria-describedby", "email-hint");

    await user.click(screen.getByRole("button", { name: "Submit review request" }));
    const summary = screen.getByRole("alert", { name: "There is a problem" });
    expect(summary).toHaveFocus();
    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(email.getAttribute("aria-describedby")).toBe("email-hint email-error");
    expect(screen.getAllByText("Error:").length).toBeGreaterThan(0);

    await user.click(screen.getByRole("link", { name: "Enter an email address" }));
    expect(email).toHaveFocus();

    await user.click(screen.getByRole("link", { name: "Choose a contact method" }));
    expect(screen.getByLabelText("Email")).toHaveFocus();

    await user.click(screen.getByRole("link", { name: "Choose at least one topic" }));
    expect(screen.getByLabelText("WCAG 2.2")).toHaveFocus();
    await expectNoAxeViolations(container);
  });
});
