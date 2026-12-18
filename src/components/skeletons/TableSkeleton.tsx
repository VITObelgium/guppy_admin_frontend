import type { ComponentProps } from "react";

import {
  type SortableColumn,
  SortableTableHeader,
} from "components/table/base/SortableTableHeader";

import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableRow,
} from "@/components/ui/table";

interface Props<T> extends ComponentProps<typeof Table> {
  columns: SortableColumn<T>[];
}

export function TableSkeleton<T>(props: Props<T>) {
  const { columns, ...tableProps } = props;
  const rows = [1, 2, 3, 4, 5];

  return (
    <Table aria-busy="true" {...tableProps}>
      <SortableTableHeader columns={columns} />
      <TableBody aria-hidden>
        {rows.map((row) => (
          <TableRow key={row}>
            {columns.map((column) => (
              <TableCell key={column.property}>
                <Skeleton className="h-6 w-full" />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
      <TableFooter aria-hidden>
        <TableRow>
          <TableCell colSpan={columns.length} />
        </TableRow>
      </TableFooter>
    </Table>
  );
}
