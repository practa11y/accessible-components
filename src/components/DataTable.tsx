import type { ReactNode } from "react";
import { useDataTable, type DataTableSort } from "../hooks/useDataTable";

export interface DataTableColumn<T> {
  id: string;
  header: string;
  sortable?: boolean;
  cell: (row: T) => ReactNode;
  sortValue?: (row: T) => string | number;
}

export interface DataTableProps<T> {
  caption: string;
  columns: DataTableColumn<T>[];
  rows: T[];
  getRowId: (row: T) => string;
  defaultSort?: DataTableSort;
  /** Accessible name for the horizontal scroll container. */
  scrollLabel?: string;
  className?: string;
}

/**
 * Semantic sortable table with `aria-sort`, a polite sort announcement, and
 * a keyboard-focusable horizontal scroll container for 320px reflow.
 */
export function DataTable<T>({
  caption,
  columns,
  rows,
  getRowId,
  defaultSort,
  scrollLabel,
  className,
}: DataTableProps<T>) {
  const table = useDataTable({
    rows,
    defaultSort,
    getColumnHeader: (columnId) => columns.find((column) => column.id === columnId)?.header ?? columnId,
    getSortValue: (row, columnId) => {
      const column = columns.find((item) => item.id === columnId);
      if (column?.sortValue) {
        return column.sortValue(row);
      }
      const value = column?.cell(row);
      return typeof value === "number" || typeof value === "string" ? value : String(value ?? "");
    },
  });

  return (
    <div className={["p11y-datatable", className].filter(Boolean).join(" ")}>
      <div
        className="p11y-datatable__scroll"
        tabIndex={0}
        role="region"
        aria-label={scrollLabel ?? `${caption}, scrollable`}
      >
        <table className="p11y-datatable__table">
          <caption className="p11y-datatable__caption">{caption}</caption>
          <thead>
            <tr>
              {columns.map((column) => {
                const sortable = column.sortable !== false;
                return (
                  <th key={column.id} {...table.getHeaderProps(column.id, sortable)}>
                    {sortable ? (
                      <button className="p11y-datatable__sort" {...table.getSortButtonProps(column.id)}>
                        <span>{column.header}</span>
                        <span className="p11y-datatable__sort-indicator" aria-hidden="true">
                          {table.sort?.columnId === column.id
                            ? table.sort.direction === "ascending"
                              ? "↑"
                              : "↓"
                            : "↕"}
                        </span>
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {table.sortedRows.map((row) => (
              <tr key={getRowId(row)}>
                {columns.map((column) => (
                  <td key={column.id}>{column.cell(row)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="p11y-visually-hidden" role="status" aria-live="polite" aria-atomic="true">
        {table.announcement}
      </div>
    </div>
  );
}
