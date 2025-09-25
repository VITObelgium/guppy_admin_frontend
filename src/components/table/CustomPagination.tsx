import type { MouseEvent } from "react";
import {
  Link,
  Pagination,
  styled,
  Typography,
  type TablePaginationProps,
} from "@mui/material";
import { clamp } from "lodash-es";

import { useTranslation } from "react-i18next";

type Props = TablePaginationProps & {
  totalCount: number;
  offset: number;
  limit: number;
};

export function CustomPagination(props: Props) {
  const { totalCount, offset, limit, onPageChange } = props;
  const { t } = useTranslation();

  const numPages = Math.ceil(totalCount / limit);
  const page = clamp(offset + 1, 1, numPages);

  return (
    <Styles colSpan={1000}>
      <div>
        <Typography>
          {t("label.results", {
            count: totalCount,
          })}
        </Typography>
        <Pagination
          count={numPages}
          hidePrevButton
          hideNextButton
          page={page}
          size="small"
          onChange={(_e, val) => {
            onPageChange(_e as MouseEvent<HTMLButtonElement>, val - 1);
          }}
        />
        <div className="actions">
          <Link
            className={offset === 0 || totalCount < 1 ? "disabled" : ""}
            onClick={(e) => {
              onPageChange(
                e as unknown as MouseEvent<HTMLButtonElement>,
                offset - 1
              );
            }}
          >
            {t("label.previousPage")}
          </Link>
          <Link
            className={page === numPages || totalCount < 1 ? "disabled" : ""}
            onClick={(e) => {
              onPageChange(
                e as unknown as MouseEvent<HTMLButtonElement>,
                offset + 1
              );
            }}
          >
            {t("label.nextPage")}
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

    .MuiLink-root {
      cursor: pointer;
      &.disabled {
        text-decoration: none;
        color: ${({ theme }) => theme.palette.text.disabled};
        pointer-events: none;
      }
    }
  }
`;
