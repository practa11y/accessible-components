import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Popover } from "../../src/components/Popover";
import { expectNoAxeViolations } from "./axe";

describe("Popover", () => {
  it("exposes disclosure semantics, closes on Escape, and restores the trigger", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <div>
        <h1>Popover example</h1>
        <Popover label="Filters" title="Filter results" hasPopupDialog>
          <button type="button">Apply filters</button>
        </Popover>
        <button type="button">Outside</button>
      </div>,
    );

    const trigger = screen.getByRole("button", { name: "Filters" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveAttribute("aria-controls");
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("dialog", { name: "Filter results" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Close popover" })).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveFocus();

    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expectNoAxeViolations(container);
  });
});
