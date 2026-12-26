import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToastRegion } from "../../src/components/Toast";
import { useToast } from "../../src/hooks/useToast";
import { expectNoAxeViolations } from "./axe";

function ToastHarness() {
  const { toast } = useToast();
  return (
    <div>
      <h1>Toast example</h1>
      <button type="button" onClick={() => toast({ title: "Draft saved", duration: 0 })}>
        Save draft
      </button>
      <button
        type="button"
        onClick={() =>
          toast({ title: "Could not save", description: "Try again.", politeness: "assertive", duration: 0 })
        }
      >
        Fail save
      </button>
    </div>
  );
}

describe("ToastRegion", () => {
  it("announces messages in pre-mounted live regions and dismisses with a named close button", async () => {
    const user = userEvent.setup();
    render(
      <ToastRegion>
        <ToastHarness />
      </ToastRegion>,
    );

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Save draft" }));
    expect(await screen.findByRole("button", { name: "Dismiss Draft saved" })).toBeVisible();
    await expect.poll(() => screen.getByRole("status").textContent).toContain("Draft saved");

    await user.click(screen.getByRole("button", { name: "Fail save" }));
    expect(await screen.findByRole("button", { name: "Dismiss Could not save" })).toBeVisible();
    await expect.poll(() => screen.getByRole("alert").textContent).toContain("Could not save. Try again.");

    const close = screen.getByRole("button", { name: "Dismiss Draft saved" });
    expect(close).toBeVisible();
    close.focus();
    await user.keyboard("{Enter}");
    expect(screen.queryByRole("button", { name: "Dismiss Draft saved" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Dismiss Could not save" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Save draft" })).toHaveFocus();
    await expectNoAxeViolations(document.body);
  });

  it("pauses auto-dismiss while the toast is hovered or focused", async () => {
    const user = userEvent.setup();
    function TimedHarness() {
      const { toast } = useToast();
      return (
        <button type="button" onClick={() => toast({ title: "Timed notice", duration: 400 })}>
          Show timed toast
        </button>
      );
    }

    render(
      <ToastRegion duration={400}>
        <TimedHarness />
      </ToastRegion>,
    );

    await user.click(screen.getByRole("button", { name: "Show timed toast" }));
    const close = await screen.findByRole("button", { name: "Dismiss Timed notice" });
    await user.hover(close);
    await new Promise((resolve) => {
      window.setTimeout(resolve, 500);
    });
    expect(screen.getByRole("button", { name: "Dismiss Timed notice" })).toBeVisible();
    await user.unhover(close);
    await expect
      .poll(() => screen.queryByRole("button", { name: "Dismiss Timed notice" }), { timeout: 1500 })
      .toBeNull();
  });
});
