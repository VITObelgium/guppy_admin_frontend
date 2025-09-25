import { useState, type ReactNode } from "react";
import {
  Grow,
  TableCell,
  TableHead,
  TableRow,
  TableSortLabel,
  type TableCellProps,
} from "@mui/material";

import { TableSort, type SortDirection } from "types/types";
import { cycleState } from "utils/ArrayUtils";

export interface SortableColumn<T> {
  property: string | "actions";
  render?:
    | ((item: T, index: number) => ReactNode | ReactNode[])
    | ((item: T) => ReactNode | ReactNode[]);
  getClassNames?: (item: T, c?: SortableColumn<T>) => string;
  label: string | ReactNode;
  labelClassName?: string;
  sortable?: boolean;
  collapsible?: boolean;
  align?: "left" | "right" | "center";
  direction?: SortDirection;
  props?: TableCellProps;
}

interface Props<T> {
  sortKEY: string;
  columns: SortableColumn<T>[];
  collapsibleRow?: boolean;
  onSort: (sortedColumns: SortableColumn<T>[]) => void;
  collapsed?: boolean;
}

export function SortableTableHeader<T>(props: Props<T>) {
  const { columns, collapsed, onSort, collapsibleRow = false } = props;
  const [sorted, setSorted] = useState<TableSort>({
    direction: undefined,
    field: "",
  });

  function onRequestSort(property: string) {
    const updatedColumns = columns.reduce(
      (acc: SortableColumn<T>[], current: SortableColumn<T>) => {
        if (current.property === property) {
          const newDirection = cycleState<SortDirection>(
            ["asc", "desc", undefined],
            sorted.direction
          );

          setSorted({ field: property, direction: newDirection });
          acc.push({
            ...current,
            direction: newDirection,
          });
          return acc;
        }
        acc.push({
          ...current,
          direction: undefined,
        });
        return acc;
      },
      []
    );
    onSort(updatedColumns);
  }

  return (
    <TableHead>
      <TableRow>
        {collapsibleRow && <TableCell></TableCell>}
        {columns.map((column, i) => (
          <TableCell
            key={`${column.property.toString()}_${i}`}
            align={column.align}
            sortDirection={column.direction}
            {...(column.props || {})}
            style={column.collapsible === true ? { padding: "0" } : undefined}
            className={column.labelClassName}
          >
            <Grow
              in={
                column.collapsible !== true ||
                (column.collapsible === true && collapsed !== false)
              }
              style={{ transformOrigin: "right center" }}
              unmountOnExit
            >
              <div
                style={
                  column.collapsible === true
                    ? { padding: "6px 24px 6px 16px" }
                    : undefined
                }
              >
                {column.sortable !== false && (
                  <TableSortLabel
                    active={
                      column.property === sorted.field &&
                      sorted.direction !== undefined
                    }
                    direction={sorted.direction || "asc"}
                    onClick={() =>
                      column.property !== "actions"
                        ? onRequestSort(column.property)
                        : undefined
                    }
                  >
                    {column.label}
                    {column.property === sorted.field &&
                      sorted.direction !== undefined && (
                        <span className="sr-only">
                          {sorted.direction === "desc"
                            ? "sorted descending"
                            : "sorted ascending"}
                        </span>
                      )}
                  </TableSortLabel>
                )}
                {column.sortable === false ? column.label : null}
              </div>
            </Grow>
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
}
