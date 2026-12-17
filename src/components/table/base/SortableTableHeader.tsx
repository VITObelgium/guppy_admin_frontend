import { type ComponentProps, type ReactNode, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";

import type { SortDirection, TableSort } from "types/table";
import { cycleState } from "utils/ArrayUtils";

import { Button } from "@/components/ui/button";
import { TableHead, TableHeader, TableRow } from "@/components/ui/table";

export interface SortableColumn<T> {
  property: string;
  render?: (item: T, index: number) => ReactNode;
  getClassNames?: (item: T, column: SortableColumn<T>) => string;
  label: ReactNode;
  labelClassName?: string;
  sortable?: boolean;
  collapsible?: boolean;
  align?: "left" | "right" | "center";
  direction?: SortDirection;
  props?: ComponentProps<typeof TableHead>;
}

interface Props<T> {
  columns: SortableColumn<T>[];
  collapsibleRow?: boolean;
  onSort?: (sortedColumns: SortableColumn<T>[]) => void;
  collapsed?: boolean;
}

export function SortableTableHeader<T>(props: Props<T>) {
  const { columns, collapsed, onSort, collapsibleRow = false } = props;
  const [sorted, setSorted] = useState<TableSort>({
    field: "",
    direction: undefined,
  });

  function onRequestSort(property: string) {
    const direction = cycleState<SortDirection>(
      ["asc", "desc", undefined],
      sorted.direction
    );
    setSorted({ field: property, direction });
    onSort?.(
      columns.map((column) => ({
        ...column,
        direction: column.property === property ? direction : undefined,
      }))
    );
  }

  return (
    <TableHeader className="sticky top-0 z-10 bg-background">
      <TableRow>
        {collapsibleRow && <TableHead scope="col" />}
        {columns.map((column) => {
          const direction = sorted.field
            ? sorted.field === column.property
              ? sorted.direction
              : undefined
            : column.direction;
          const canSort =
            onSort &&
            column.sortable !== false &&
            column.property !== "actions";
          const SortIcon =
            direction === "asc"
              ? ArrowUp
              : direction === "desc"
                ? ArrowDown
                : ArrowUpDown;
          return (
            <TableHead
              key={column.property}
              scope="col"
              aria-sort={
                direction === "asc"
                  ? "ascending"
                  : direction === "desc"
                    ? "descending"
                    : undefined
              }
              {...column.props}
              className={`${column.align === "right" || column.property === "actions" ? "text-right" : column.align === "center" ? "text-center" : "text-left"} ${column.labelClassName ?? ""} ${column.props?.className ?? ""}`}
            >
              {!(column.collapsible && collapsed === false) &&
                (canSort ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="-mx-2 px-2"
                    onClick={() => onRequestSort(column.property)}
                  >
                    {column.label}
                    <SortIcon className="fill-none" />
                  </Button>
                ) : (
                  column.label
                ))}
            </TableHead>
          );
        })}
      </TableRow>
    </TableHeader>
  );
}
