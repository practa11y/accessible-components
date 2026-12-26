import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DataTable } from "../../src/components/DataTable";
import { expectNoAxeViolations } from "./axe";

const rows = [
  { id: "home", name: "Homepage", score: 98 },
  { id: "checkout", name: "Checkout", score: 86 },
  { id: "search", name: "Search", score: 91 },
];

describe("DataTable", () => {
  it("sorts with aria-sort, announces the change, and exposes a scroll region", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <DataTable
        caption="Audit results"
        getRowId={(row) => row.id}
        rows={rows}
        columns={[
          { id: "name", header: "Name", cell: (row) => row.name, sortValue: (row) => row.name },
          { id: "score", header: "Score", cell: (row) => row.score, sortValue: (row) => row.score },
        ]}
      />,
    );

    expect(screen.getByRole("table", { name: "Audit results" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Audit results, scrollable" })).toHaveAttribute(
      "tabindex",
      "0",
    );
    expect(screen.getByRole("columnheader", { name: /Name/ })).toHaveAttribute("aria-sort", "none");

    await user.click(screen.getByRole("button", { name: /Score/ }));
    expect(screen.getByRole("columnheader", { name: /Score/ })).toHaveAttribute("aria-sort", "ascending");
    expect(screen.getByRole("status")).toHaveTextContent("Sorted by Score, ascending");
    const bodyRows = screen.getAllByRole("row").slice(1);
    expect(bodyRows[0]).toHaveTextContent("Checkout");

    await user.click(screen.getByRole("button", { name: /Score/ }));
    expect(screen.getByRole("columnheader", { name: /Score/ })).toHaveAttribute(
      "aria-sort",
      "descending",
    );
    expect(screen.getByRole("status")).toHaveTextContent("Sorted by Score, descending");
    await expectNoAxeViolations(container);
  });
});
