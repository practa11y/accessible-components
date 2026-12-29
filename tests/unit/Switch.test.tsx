import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { Switch } from "../../src/components/Switch";
import { expectNoAxeViolations } from "./axe";

describe("Switch", () => {
  it("toggles with click, Space, and Enter without changing the accessible name", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Switch label="Email notifications" onLabel="On" offLabel="Off" />,
    );

    const control = screen.getByRole("switch", { name: "Email notifications" });
    expect(control).toHaveAttribute("aria-checked", "false");
    expect(screen.getByText("Off")).toHaveAttribute("aria-hidden", "true");

    await user.click(control);
    expect(control).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("switch", { name: "Email notifications" })).toBe(control);
    expect(screen.getByText("On")).toHaveAttribute("aria-hidden", "true");

    control.focus();
    await user.keyboard(" ");
    expect(control).toHaveAttribute("aria-checked", "false");
    await user.keyboard("{Enter}");
    expect(control).toHaveAttribute("aria-checked", "true");
    await expectNoAxeViolations(container);
  });

  it("supports controlled state and disabled switches", async () => {
    const user = userEvent.setup();
    function Harness() {
      const [checked, setChecked] = useState(false);
      return (
        <Switch label="Marketing emails" checked={checked} onCheckedChange={setChecked} />
      );
    }

    const { rerender, container } = render(<Harness />);
    const control = screen.getByRole("switch", { name: "Marketing emails" });
    await user.click(control);
    expect(control).toHaveAttribute("aria-checked", "true");

    rerender(<Switch label="Marketing emails" defaultChecked disabled />);
    const disabled = screen.getByRole("switch", { name: "Marketing emails" });
    expect(disabled).toBeDisabled();
    await user.click(disabled);
    expect(disabled).toHaveAttribute("aria-checked", "true");
    await expectNoAxeViolations(container);
  });
});
