import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MenuButton } from "../../src/components/MenuButton";
import { expectNoAxeViolations } from "./axe";

describe("MenuButton", () => {
  it("opens a menu, supports arrows and typeahead, and restores focus", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const { container } = render(
      <MenuButton
        label="Account actions"
        items={[
          { id: "profile", label: "View profile", onSelect },
          { id: "settings", label: "Settings" },
          { id: "signout", label: "Sign out" },
        ]}
      />,
    );

    const button = screen.getByRole("button", { name: "Account actions" });
    expect(button).toHaveAttribute("aria-haspopup", "menu");
    expect(button).toHaveAttribute("aria-expanded", "false");

    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    const first = screen.getByRole("menuitem", { name: "View profile" });
    expect(first).toHaveFocus();

    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Settings" })).toHaveFocus();
    await user.keyboard("{End}");
    expect(screen.getByRole("menuitem", { name: "Sign out" })).toHaveFocus();
    await user.keyboard("{Home}");
    expect(first).toHaveFocus();
    await user.keyboard("s");
    expect(screen.getByRole("menuitem", { name: "Settings" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveFocus();
    await expectNoAxeViolations(container);
  });
});
