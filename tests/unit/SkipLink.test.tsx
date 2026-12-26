import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SkipLink } from "../../src/components/SkipLink";
import { expectNoAxeViolations } from "./axe";

describe("SkipLink", () => {
  it("moves focus to the main landmark and has no axe violations", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <>
        <SkipLink />
        <main id="main-content">Main content</main>
      </>,
    );

    await user.tab();
    expect(screen.getByRole("link", { name: "Skip to main content" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(document.getElementById("main-content")).toHaveFocus();
    await expectNoAxeViolations(container);
  });
});
