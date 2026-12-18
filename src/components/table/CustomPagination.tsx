import { useId } from "react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TableCell } from "@/components/ui/table";

interface Props {
  columnCount: number;
  totalCount: number;
  offset: number;
  limit: number;
  validLimits: number[];
  sticky?: boolean;
  onUpdate: (offset: number, limit: number) => void;
}

export function CustomPagination(props: Props) {
  const {
    columnCount,
    totalCount,
    offset,
    limit,
    validLimits,
    sticky,
    onUpdate,
  } = props;
  const { t } = useTranslation();
  const limitLabelId = useId();
  const limits = validLimits.includes(limit)
    ? validLimits
    : [...validLimits, limit];

  function onLimitChange(value: string | null) {
    if (value !== null) onUpdate(0, Number(value));
  }

  // A full response may have another page; the API does not return a grand total.
  const canGoNext = totalCount >= limit;

  return (
    <TableCell
      colSpan={columnCount}
      className={
        sticky ? "sticky bottom-0 z-10 border-t bg-background" : undefined
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-4 px-2 py-2">
        <p>
          {t("label.results", {
            count: totalCount,
            defaultValue: "{{count}} results",
          })}
        </p>
        <div className="flex items-center gap-2">
          <span id={limitLabelId}>{t("label.itemsPerPage")}</span>
          <Select value={String(limit)} onValueChange={onLimitChange}>
            <SelectTrigger aria-labelledby={limitLabelId} size="sm">
              <SelectValue>{limit}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {limits.map((option) => (
                <SelectItem key={option} value={String(option)}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="link"
            size="sm"
            disabled={offset === 0 || totalCount < 1}
            onClick={() => onUpdate(Math.max(0, offset - limit), limit)}
          >
            {t("label.previousPage", { defaultValue: "Previous page" })}
          </Button>
          <Button
            type="button"
            variant="link"
            size="sm"
            disabled={!canGoNext}
            onClick={() => onUpdate(offset + limit, limit)}
          >
            {t("label.nextPage", { defaultValue: "Next page" })}
          </Button>
        </div>
      </div>
    </TableCell>
  );
}
