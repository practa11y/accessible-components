import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Accordion } from "../../src/components/Accordion";
import { Disclosure } from "../../src/components/Disclosure";
import { expectNoAxeViolations } from "./axe";

describe("Disclosure and Accordion", () => {
  it("toggles a standalone disclosure", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Disclosure summary="More detail">Hidden copy</Disclosure>,
    );
    const button = screen.getByRole("button", { name: "More detail" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Hidden copy")).toBeVisible();
    await expectNoAxeViolations(container);
  });

  it("supports single-expand mode and arrow keys", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Accordion type="single" collapsible>
        <Accordion.Item value="a">
          <Accordion.Header>
            <Accordion.Trigger>First</Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>First content</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="b">
          <Accordion.Header>
            <Accordion.Trigger>Second</Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Second content</Accordion.Content>
        </Accordion.Item>
      </Accordion>,
    );

    const first = screen.getByRole("button", { name: "First" });
    const second = screen.getByRole("button", { name: "Second" });
    await user.click(first);
    await user.click(second);
    expect(first).toHaveAttribute("aria-expanded", "false");
    expect(second).toHaveAttribute("aria-expanded", "true");

    second.focus();
    await user.keyboard("{ArrowUp}");
    expect(first).toHaveFocus();
    await user.keyboard("{End}");
    expect(second).toHaveFocus();
    await user.keyboard("{Home}");
    expect(first).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(second).toHaveFocus();
    await expectNoAxeViolations(container);
  });
});
