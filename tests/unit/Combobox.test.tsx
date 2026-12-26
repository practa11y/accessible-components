import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Combobox } from "../../src/components/Combobox";
import { expectNoAxeViolations } from "./axe";

const items = [
  { id: "gb", label: "United Kingdom" },
  { id: "ie", label: "Ireland" },
  { id: "fr", label: "France" },
];

describe("Combobox", () => {
  it("filters options and supports APG keyboard behaviour", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const { container } = render(
      <Combobox label="Country" items={items} onSelect={onSelect} />,
    );

    const input = screen.getByRole("combobox", { name: "Country" });
    expect(input).toHaveAttribute("aria-autocomplete", "list");
    expect(input).toHaveAttribute("aria-expanded", "false");

    await user.click(input);
    await user.keyboard("{ArrowDown}");
    expect(input).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("listbox")).toBeVisible();
    expect(input).toHaveAttribute("aria-activedescendant");
    expect(screen.getByRole("status")).toHaveTextContent("3 results available");

    await user.keyboard("{ArrowDown}");
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalled();
    expect(input).toHaveValue("Ireland");

    await user.clear(input);
    await user.type(input, "fr");
    expect(screen.getByRole("option", { name: "France" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(input).toHaveAttribute("aria-expanded", "false");
    await expectNoAxeViolations(container);
  });
});
