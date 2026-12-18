import type { ReactNode } from "react";

import {
  type SortableColumn,
  SortableTableHeader,
} from "components/table/base/SortableTableHeader";

import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableRow,
} from "@/components/ui/table";

interface Props<T> {
  columns: SortableColumn<T>[];
  children: ReactNode;
}

export function SimpleTableBoundaryWrapper<T>(props: Props<T>) {
  const { columns, children } = props;

  return (
    <Table>
      <SortableTableHeader columns={columns} />
      <TableBody>
        <TableRow>
          <TableCell colSpan={columns.length}>{children}</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={columns.length} />
        </TableRow>
      </TableFooter>
    </Table>
  );
}
