import {
  type ComponentProps,
  type ComponentType,
  Fragment,
  type ReactNode,
  useState,
} from "react";
import { ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";

import { get } from "lodash-es";
import type { ObjectWithUniqueId, PagedResult } from "types/table";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableRow,
} from "@/components/ui/table";

import { CustomPagination } from "../CustomPagination";
import {
  type SortableColumn,
  SortableTableHeader,
} from "./SortableTableHeader";

interface Props<T extends ObjectWithUniqueId>
  extends Omit<ComponentProps<typeof Table>, "onDoubleClick" | "onSelect"> {
  limit: number;
  offset: number;
  selected?: number | string;
  data: PagedResult<T>;
  disablePagination?: true;
  noDataLabel?: ReactNode;
  columns: SortableColumn<T>[];
  validLimits?: number[];
  stickyFooter?: true;
  CollapsibleRow?: ComponentType<{ item: T }>;
  onDoubleClick?: (item: T) => void | Promise<void>;
  onSelect?: (id: string | number, projectCode?: string) => void;
  onSort?: (sortedColumns: SortableColumn<T>[]) => void;
  onUpdate: (offset: number, limit: number) => void;
}

export function TableBase<T extends ObjectWithUniqueId>(props: Props<T>) {
  const {
    data,
    columns,
    limit,
    offset,
    validLimits = [10, 25, 50, 100],
    noDataLabel,
    selected,
    onSelect,
    disablePagination,
    onSort,
    onDoubleClick,
    onUpdate,
    CollapsibleRow,
    stickyFooter,
    ...tableProps
  } = props;
  const { t } = useTranslation();
  const [open, setOpen] = useState(-1);
  const columnsLength = columns.length + (CollapsibleRow ? 1 : 0);
  const emptyLabel =
    noDataLabel === undefined
      ? t("label.noResultsFound", { defaultValue: "No results found" })
      : noDataLabel;

  function renderBase(value: unknown): ReactNode {
    if (typeof value === "string" || typeof value === "number") return value;
    if (value && typeof value === "object") return JSON.stringify(value);
    return null;
  }

  function getUniqueId(item: T): number | string {
    return get(item, "unique_id") ?? item.id ?? get(item, "key") ?? "";
  }

  return (
    <Table {...tableProps}>
      <SortableTableHeader
        columns={columns}
        collapsibleRow={CollapsibleRow !== undefined}
        onSort={onSort}
      />
      <TableBody>
        {data.data.length === 0 && emptyLabel && (
          <TableRow>
            <TableCell colSpan={columnsLength}>{emptyLabel}</TableCell>
          </TableRow>
        )}
        {data.data.map((item, index) => {
          const id = getUniqueId(item);
          const expanded = open === index;
          return (
            <Fragment key={id === "" ? index : id}>
              <TableRow
                data-state={
                  selected !== undefined &&
                  String(selected) === String(id === "" ? index : id)
                    ? "selected"
                    : undefined
                }
                className={expanded ? "border-b-0" : undefined}
              >
                {CollapsibleRow && (
                  <TableCell>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={expanded ? "collapse row" : "expand row"}
                      aria-expanded={expanded}
                      onClick={() => setOpen(expanded ? -1 : index)}
                    >
                      <ChevronDown
                        className={`fill-none transition-transform ${expanded ? "rotate-180" : ""}`}
                      />
                    </Button>
                  </TableCell>
                )}
                {columns.map((column) => {
                  if (column.property === "actions") {
                    return (
                      column.render && (
                        <TableCell
                          key={column.property}
                          className="space-x-2 text-right whitespace-nowrap [&>div]:space-x-2"
                        >
                          {column.render(item, index)}
                        </TableCell>
                      )
                    );
                  }
                  return (
                    <TableCell
                      key={column.property}
                      className={column.getClassNames?.(item, column)}
                      onClick={onSelect && (() => onSelect(id))}
                      onDoubleClick={
                        onDoubleClick && (() => onDoubleClick(item))
                      }
                    >
                      {column.render
                        ? column.render(item, index)
                        : renderBase(get(item, column.property))}
                    </TableCell>
                  );
                })}
              </TableRow>
              {CollapsibleRow && expanded && (
                <TableRow>
                  <TableCell colSpan={columnsLength} className="pt-0.5 pb-3">
                    <CollapsibleRow item={item} />
                  </TableCell>
                </TableRow>
              )}
            </Fragment>
          );
        })}
      </TableBody>
      {!disablePagination && (
        <TableFooter>
          <TableRow>
            <CustomPagination
              columnCount={columnsLength}
              limit={limit}
              offset={offset}
              totalCount={data.totalCount}
              validLimits={validLimits}
              sticky={stickyFooter}
              onUpdate={onUpdate}
            />
          </TableRow>
        </TableFooter>
      )}
    </Table>
  );
}
