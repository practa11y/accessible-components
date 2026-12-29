import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MenuButton } from "../../src/components/MenuButton";
import { Toolbar } from "../../src/components/Toolbar";
import { expectNoAxeViolations } from "./axe";

describe("Toolbar", () => {
  it("uses a single tab stop and moves with arrows, Home, and End", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Toolbar aria-label="Text formatting">
        <Toolbar.Toggle>Bold</Toolbar.Toggle>
        <Toolbar.Toggle defaultPressed>Italic</Toolbar.Toggle>
        <Toolbar.Button disabled>Strike</Toolbar.Button>
        <Toolbar.Button disabledFocusable>Underline</Toolbar.Button>
        <Toolbar.RadioGroup label="Alignment" defaultValue="left">
          <Toolbar.Radio value="left">Left</Toolbar.Radio>
          <Toolbar.Radio value="centre">Centre</Toolbar.Radio>
        </Toolbar.RadioGroup>
        <Toolbar.Button>Clear formatting</Toolbar.Button>
      </Toolbar>,
    );

    const toolbar = screen.getByRole("toolbar", { name: "Text formatting" });
    expect(toolbar).toHaveAttribute("aria-orientation", "horizontal");

    const bold = screen.getByRole("button", { name: "Bold" });
    const italic = screen.getByRole("button", { name: "Italic" });
    const underline = screen.getByRole("button", { name: "Underline" });
    expect(bold).toHaveAttribute("tabindex", "0");
    expect(italic).toHaveAttribute("tabindex", "-1");
    expect(italic).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Strike" })).toBeDisabled();
    expect(underline).toHaveAttribute("aria-disabled", "true");

    bold.focus();
    await user.keyboard("{ArrowRight}");
    expect(italic).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(underline).toHaveFocus();
    await user.keyboard("{End}");
    expect(screen.getByRole("button", { name: "Clear formatting" })).toHaveFocus();
    await user.keyboard("{Home}");
    expect(bold).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(bold).toHaveAttribute("aria-pressed", "true");

    await user.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Left" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Centre" })).toHaveFocus();
    expect(screen.getByRole("radio", { name: "Centre" })).toHaveAttribute("aria-checked", "true");
    await expectNoAxeViolations(container);
  });

  it("keeps MenuButton behaviour inside the toolbar", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Toolbar aria-label="Editor">
        <Toolbar.Button>Save</Toolbar.Button>
        <MenuButton
          label="More actions"
          items={[
            { id: "comment", label: "Comment" },
            { id: "share", label: "Share" },
          ]}
        />
      </Toolbar>,
    );

    const save = screen.getByRole("button", { name: "Save" });
    save.focus();
    await user.keyboard("{ArrowRight}");
    const menuButton = screen.getByRole("button", { name: "More actions" });
    expect(menuButton).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Comment" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(menuButton).toHaveFocus();
    await expectNoAxeViolations(container);
  });
});
