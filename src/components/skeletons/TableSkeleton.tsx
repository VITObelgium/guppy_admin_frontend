import type { HTMLAttributes } from "react";
import {
  Skeleton,
  styled,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableFooter,
  TableRow,
} from "@mui/material";
import { random } from "lodash-es";

import {
  SortableColumn,
  SortableTableHeader,
} from "components/table/base/SortableTableHeader";

interface Props<T extends {}> extends HTMLAttributes<HTMLDivElement> {
  columns: SortableColumn<T>[];
  sortKEY: string;
}

export function TableSkeleton<T extends {}>(props: Props<T>) {
  const { columns, sortKEY, ...divProps } = props;
  const numRows = new Array<number>(random(3, 10))
    .fill(0)
    .map((item, i) => item + i);

  return (
    <Styles {...divProps}>
      <Table size="small">
        <SortableTableHeader<T>
          columns={columns}
          sortKEY={sortKEY}
          onSort={() => {}}
        />
        <TableBody>
          {numRows.map((n) => (
            <TableRow key={`row-${n}`}>
              {columns.map((c) => (
                <TableCell key={`cell-${n}-${c.property}`}>
                  <Skeleton width="100%" height="25px" />
                </TableCell>
              ))}
            </TableRow>
          ))}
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
