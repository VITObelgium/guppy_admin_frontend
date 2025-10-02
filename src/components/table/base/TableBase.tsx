import {
  FC,
  Fragment,
  useCallback,
  useState,
  type ChangeEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { KeyboardArrowDown } from "@mui/icons-material";
import {
  Collapse,
  IconButton,
  styled,
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TablePagination,
  TableRow,
  type TablePaginationProps,
  type TableProps,
} from "@mui/material";
import { get } from "lodash-es";

import { useTranslation } from "react-i18next";

import type { ObjectWithUniqueId, PagedResult } from "types/table";
import {
  SortableTableHeader,
  type SortableColumn,
} from "components/table/base/SortableTableHeader";

interface Props<T extends ObjectWithUniqueId>
  extends Omit<TableProps, "onDoubleClick" | "onSelect"> {
  limit: number;
  offset: number;
  selected?: number | string;
  data: PagedResult<T>;
  disablePagination?: true;
  noDataLabel?: ReactNode;
  columns: SortableColumn<T>[];
  validLimits?: number[];
  stickyFooter?: true;
  CollapsibleRow?: FC<{ item: T }>;
  onDoubleClick?: (d: T) => void | Promise<void>;
  onSelect?: (id: string | number, projectCode?: string) => void;
  onSort?: (sortedColumns: SortableColumn<T>[]) => void;
  onUpdate: (page: number, limit: number) => void;
  PaginationProps?: Partial<TablePaginationProps>;
  CustomPagination?: FC<
    TablePaginationProps & {
      totalCount: number;
      limit: number;
      offset: number;
      onUpdate: (offset: number, limit: number) => void;
    }
  >;
}

export function TableBase<T extends ObjectWithUniqueId>(props: Props<T>) {
  const { t } = useTranslation();
  const { onUpdate, offset, limit, validLimits = [10, 25, 50, 100] } = props;
  const onDefaultPageChange = (_: unknown, page: number) =>
    onUpdate(page, limit);
  const onDefaultRowsPerPageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { value } = event.target;
    const newLimit = closest(parseInt(value, 10));
    onUpdate(0, newLimit);
  };

  const {
    data,
    noDataLabel = t("label.noResultsFound", {
      defaultValue: "No results found",
    }),
    selected,
    columns,
    onSelect = () => {},
    disablePagination = false,
    onSort: onParentSort,
    onDoubleClick: onParentDoubleClick,
    CollapsibleRow,
    PaginationProps = {
      rowsPerPageOptions: [10, 25, 50, 100],
      onPageChange: onDefaultPageChange,
      onRowsPerPageChange: onDefaultRowsPerPageChange,
      labelRowsPerPage: t("label.rowsPerPage", {
        defaultValue: "Rows per page",
      }),
      color: "#292727",
    },
    CustomPagination,
    className = "",
    stickyFooter = false,
    onUpdate: _doNotPropToTableContainer,
    ...tableProps
  } = props;
  const [open, setOpen] = useState(-1);
  const columnsLength = columns.length + (CollapsibleRow !== undefined ? 1 : 0);

  const closest = useCallback(
    (goal: number, counts: number[] = validLimits) =>
      counts.reduce(function (prev, curr) {
        return Math.abs(curr - goal) < Math.abs(prev - goal) ? curr : prev;
      }),
    [validLimits]
  );

  function onDoubleClick(d: T) {
    return (e: MouseEvent<HTMLTableCellElement>) => {
      if (onParentDoubleClick !== undefined) {
        onParentDoubleClick(d);
      }
      return e;
    };
  }

  function onSort(sortedColumns: SortableColumn<T>[]) {
    if (onParentSort !== undefined) {
      onParentSort(sortedColumns);
    }
  }

  function renderBase(item: T[keyof T]): ReactNode {
    if (item && typeof item === "string") return item;
    if (item && typeof item === "number") return item;
    if (item && typeof item === "object") return JSON.stringify(item);
    return null;
  }

  function getUniqueId(d: ObjectWithUniqueId): number | string {
    return get(d, "unique_id") || get(d, "id") || get(d, "key") || "";
  }

  return (
    <Styles
      size="small"
      stickyHeader
      className={`${className} ${open > -1 ? "open" : "closed"} ${stickyFooter ? "sticky-footer" : "normal-footer"}`}
      {...tableProps}
    >
      <SortableTableHeader<T>
        sortKEY=""
        columns={columns}
        collapsibleRow={CollapsibleRow !== undefined}
        onSort={onSort}
      />
      <TableBody>
        {noDataLabel && data.data.length === 0 && (
          <TableRow>
            <TableCell colSpan={columnsLength}>{noDataLabel}</TableCell>
          </TableRow>
        )}
        {data.data.map((p, i) => (
          <Fragment key={getUniqueId(p) || i}>
            <TableRow
              selected={(getUniqueId(p) || i).toString() === selected}
              hover
            >
              {CollapsibleRow !== undefined && (
                <TableCell style={i !== open ? {} : { borderBottom: 0 }}>
                  <IconButton
                    aria-label={`${open === i ? "collapse" : "expand"} row`}
                    size="small"
                    onClick={() => setOpen(open !== i ? i : -1)}
                  >
                    <KeyboardArrowDown />
                  </IconButton>
                </TableCell>
              )}
              {columns.map((c) => {
                const { getClassNames = () => "" } = c;
                if (c.property !== "actions" && c.render === undefined)
                  return (
                    <TableCell
                      key={`${getUniqueId(p)}-${c.property.toString()}`}
                      onClick={() => onSelect(getUniqueId(p))}
                      className={getClassNames(p, c)}
                      onDoubleClick={onDoubleClick(p)}
                      style={i !== open ? {} : { borderBottom: 0 }}
                    >
                      {renderBase(get(p, c.property))}
                    </TableCell>
                  );
                if (c.property !== "actions" && c.render !== undefined)
                  return (
                    <TableCell
                      key={`${getUniqueId(p)}-${c.property.toString()}`}
                      onClick={() => onSelect(getUniqueId(p))}
                      className={getClassNames(p, c)}
                      onDoubleClick={onDoubleClick(p)}
                      style={i !== open ? {} : { borderBottom: 0 }}
                    >
                      {c.render(p, i)}
                    </TableCell>
                  );
                if (c.property === "actions" && c.render !== undefined)
                  return (
                    <TableCell
                      align="right"
                      className="actions"
                      key={`${getUniqueId(p)}-${c.property.toString()}`}
                      style={i !== open ? {} : { borderBottom: 0 }}
                    >
                      {c.render(p, i)}
                    </TableCell>
                  );
                return null;
              })}
            </TableRow>
            {CollapsibleRow !== undefined && (
              <TableRow>
                <TableCell
                  style={
                    i !== open
                      ? { paddingBottom: 0, paddingTop: 0 }
                      : { paddingBottom: 13, paddingTop: 3 }
                  }
                  colSpan={columnsLength}
                >
                  <Collapse in={open === i} timeout="auto" unmountOnExit>
                    <CollapsibleRow item={p} />
                  </Collapse>
                </TableCell>
              </TableRow>
            )}
          </Fragment>
        ))}
      </TableBody>
      {!disablePagination && (
        <TableFooter>
          <TableRow>
            {CustomPagination !== undefined ? (
              <CustomPagination
                rowsPerPageOptions={validLimits}
                count={data.totalCount}
                rowsPerPage={limit}
                page={offset}
                onPageChange={
                  PaginationProps.onPageChange || onDefaultPageChange
                }
                onRowsPerPageChange={
                  PaginationProps.onRowsPerPageChange ||
                  onDefaultRowsPerPageChange
                }
                limit={limit}
                offset={offset}
                onUpdate={onUpdate}
                totalCount={data.totalCount}
                labelRowsPerPage={t("label.rowsPerPage")}
                color="#000"
                {...PaginationProps}
              />
            ) : (
              <TablePagination
                rowsPerPageOptions={validLimits}
                count={data.totalCount}
                rowsPerPage={limit}
                page={offset}
                onPageChange={
                  PaginationProps.onPageChange || onDefaultPageChange
                }
                onRowsPerPageChange={
                  PaginationProps.onRowsPerPageChange ||
                  onDefaultRowsPerPageChange
                }
                labelRowsPerPage={t("label.rowsPerPage")}
                color="#000"
                {...PaginationProps}
              />
            )}
          </TableRow>
        </TableFooter>
      )}
    </Styles>
  );
}

const Styles = styled(Table)`
  button[aria-label="expand row"],
  button[aria-label="collapse row"] {
    & > svg {
      transition: transform 230ms ease-out;
    }
  }
  &.open button[aria-label="collapse row"] > svg {
    transform: rotateZ(180deg);
  }

  & > thead > tr > th.actions,
  & > tbody > tr > td.actions {
    white-space: nowrap;
    text-align: right;

    & > * + *,
    & > div > * + * {
      margin-left: ${({ theme }) => theme.spacing(1)};
    }
  }

  &.sticky-footer > tfoot > tr > td {
    border-top: 1px solid ${({ theme }) => theme.palette.grey[200]};
    background-color: ${({ theme }) => theme.palette.background.paper};
    position: sticky;
    bottom: 0;
  }
`;
