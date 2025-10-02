import type { ChangeEvent, MouseEvent } from "react";
import {
  Link,
  MenuItem,
  Select,
  styled,
  Typography,
  type SelectChangeEvent,
  type TablePaginationProps,
} from "@mui/material";

import { useTranslation } from "react-i18next";

type Props = TablePaginationProps & {
  totalCount: number;
  offset: number;
  limit: number;
};

export function CustomPagination(props: Props) {
  const { totalCount, offset, limit, onPageChange, onRowsPerPageChange } =
    props;
  const { t } = useTranslation();

  const numPages = totalCount < limit ? 1 : 2;

  return (
    <Styles colSpan={1000}>
      <div>
        <Typography>
          {t("label.results", {
            count: totalCount,
            defaultValue: "{{count}} results",
          })}
        </Typography>
        <div className="rows-per-page">
          <Typography>{t("label.itemsPerPage")}</Typography>
          <Select<string>
            variant="standard"
            value={limit.toString()}
            onChange={(e: SelectChangeEvent<string>) =>
              onRowsPerPageChange !== undefined
                ? onRowsPerPageChange(e as ChangeEvent<HTMLInputElement>)
                : undefined
            }
            size="small"
          >
            <MenuItem value={10}>10</MenuItem>
            <MenuItem value={25}>25</MenuItem>
            <MenuItem value={50}>50</MenuItem>
            <MenuItem value={100}>100</MenuItem>
          </Select>
        </div>
        <div className="actions">
          <Link
            className={offset === 0 || totalCount < 1 ? "disabled" : ""}
            onClick={(e) => {
              onPageChange(
                e as unknown as MouseEvent<HTMLButtonElement>,
                offset - limit
              );
            }}
          >
            {t("label.previousPage", { defaultValue: "Previous page" })}
          </Link>
          <Link
            className={numPages === 1 || totalCount < 1 ? "disabled" : ""}
            onClick={(e) => {
              onPageChange(
                e as unknown as MouseEvent<HTMLButtonElement>,
                offset + limit
              );
            }}
          >
            {t("label.nextPage", { defaultValue: "Next page" })}
          </Link>
        </div>
      </div>
    </Styles>
  );
}

const Styles = styled("td")`
  & > div {
    display: flex;
    padding: ${({ theme }) => theme.spacing(2, 3, 2, 2)};
    align-items: center;
    gap: ${({ theme }) => theme.spacing(2)};
    justify-content: space-between;
    & > .actions {
      display: flex;
      gap: ${({ theme }) => theme.spacing(2)};
    }
    & > .rows-per-page {
      display: flex;
      align-items: center;
      gap: ${({ theme }) => theme.spacing(1)};
    }
    .MuiLink-root {
      cursor: pointer;
      color: ${({ theme }) => theme.palette.text.primary};
      &.disabled {
        text-decoration: none;
        color: ${({ theme }) => theme.palette.text.disabled};
        pointer-events: none;
      }
    }
  }
`;
