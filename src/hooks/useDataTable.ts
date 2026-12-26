import { useCallback, useMemo, useState, type ButtonHTMLAttributes, type ThHTMLAttributes } from "react";

export type SortDirection = "ascending" | "descending";

export interface DataTableSort {
  columnId: string;
  direction: SortDirection;
}

export interface UseDataTableOptions<T> {
  rows: T[];
  getSortValue: (row: T, columnId: string) => string | number;
  defaultSort?: DataTableSort;
  /** Called after the sort changes so a live region can announce it. */
  onSortChange?: (sort: DataTableSort, announcement: string) => void;
  getColumnHeader?: (columnId: string) => string;
}

export interface UseDataTableResult<T> {
  sort: DataTableSort | undefined;
  sortedRows: T[];
  announcement: string;
  toggleSort: (columnId: string) => void;
  getHeaderProps: (columnId: string, sortable?: boolean) => ThHTMLAttributes<HTMLTableCellElement> & {
    scope: "col";
    "aria-sort"?: "ascending" | "descending" | "none";
  };
  getSortButtonProps: (columnId: string) => ButtonHTMLAttributes<HTMLButtonElement>;
}

function compareValues(left: string | number, right: string | number): number {
  if (typeof left === "number" && typeof right === "number") {
    return left - right;
  }
  return String(left).localeCompare(String(right), undefined, { numeric: true, sensitivity: "base" });
}

/**
 * Headless sortable table state following the APG sortable table pattern.
 *
 * Sortable headers contain a native button. The `th` exposes `aria-sort`.
 * Announce the new order in a polite live region after each change.
 *
 * Pitfall: do not put `aria-sort` on the button. It belongs on the column header.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/
 */
export function useDataTable<T>({
  rows,
  getSortValue,
  defaultSort,
  onSortChange,
  getColumnHeader,
}: UseDataTableOptions<T>): UseDataTableResult<T> {
  const [sort, setSort] = useState<DataTableSort | undefined>(defaultSort);
  const [announcement, setAnnouncement] = useState("");

  const sortedRows = useMemo(() => {
    if (!sort) {
      return rows;
    }
    const copy = [...rows];
    copy.sort((left, right) => {
      const result = compareValues(getSortValue(left, sort.columnId), getSortValue(right, sort.columnId));
      return sort.direction === "ascending" ? result : -result;
    });
    return copy;
  }, [getSortValue, rows, sort]);

  const toggleSort = useCallback(
    (columnId: string) => {
      setSort((current) => {
        const direction: SortDirection =
          current?.columnId === columnId && current.direction === "ascending"
            ? "descending"
            : "ascending";
        const next = { columnId, direction };
        const header = getColumnHeader?.(columnId) ?? columnId;
        const message = `Sorted by ${header}, ${direction}`;
        setAnnouncement(message);
        onSortChange?.(next, message);
        return next;
      });
    },
    [getColumnHeader, onSortChange],
  );

  const getHeaderProps = useCallback(
    (columnId: string, sortable = true) => {
      if (!sortable) {
        return { scope: "col" as const };
      }
      const ariaSort =
        sort?.columnId === columnId ? sort.direction : ("none" as const);
      return {
        scope: "col" as const,
        "aria-sort": ariaSort,
      };
    },
    [sort],
  );

  const getSortButtonProps = useCallback(
    (columnId: string) => ({
      type: "button" as const,
      onClick: () => toggleSort(columnId),
    }),
    [toggleSort],
  );

  return {
    sort,
    sortedRows,
    announcement,
    toggleSort,
    getHeaderProps,
    getSortButtonProps,
  };
}
