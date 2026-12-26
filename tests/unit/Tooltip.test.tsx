import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Tooltip } from "../../src/components/Tooltip";
import { expectNoAxeViolations } from "./axe";

describe("Tooltip", () => {
  it("opens on hover and focus, dismisses with Escape, and stays hoverable", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Tooltip content="Saves the current draft without publishing." hideDelay={300}>
        <button type="button">Save draft</button>
      </Tooltip>,
    );

    const trigger = screen.getByRole("button", { name: "Save draft" });
    await user.hover(trigger);
    const tooltip = await screen.findByRole("tooltip");
    expect(tooltip).toHaveTextContent("Saves the current draft without publishing.");
    expect(trigger).toHaveAttribute("aria-describedby", tooltip.id);

    await user.unhover(trigger);
    await user.hover(tooltip);
    expect(screen.getByRole("tooltip")).toBeVisible();

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    });

    trigger.focus();
    expect(await screen.findByRole("tooltip")).toBeVisible();
    await user.keyboard("{Escape}");
    expect(trigger).toHaveFocus();
    await waitFor(() => {
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    });
    await expectNoAxeViolations(container);
  });
});
