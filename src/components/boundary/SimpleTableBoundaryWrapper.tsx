import { ReactNode } from "react";
import {
  styled,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableRow,
} from "@mui/material";

import {
  SortableColumn,
  SortableTableHeader,
} from "components/table/base/SortableTableHeader";

interface Props<T extends {}> {
  columns: SortableColumn<T>[];
  sortKEY: string;
  children: ReactNode;
}

export function SimpleTableBoundaryWrapper<T extends {}>(props: Props<T>) {
  const { columns, sortKEY, children = null } = props;

  return (
    <Styles>
      <Table size="small">
        <SortableTableHeader<T>
          columns={columns}
          sortKEY={sortKEY}
          onSort={() => {}}
        />
        <TableBody>
          <TableRow>
            <TableCell colSpan={columns.length}>{children}</TableCell>
          </TableRow>
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={columns.length}></TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </Styles>
  );
}

const Styles = styled(TableContainer)``;
