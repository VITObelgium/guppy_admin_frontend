import { Suspense } from "react";
import { AddToPhotos } from "@mui/icons-material";
import { styled, TableContainer } from "@mui/material";
import { ErrorBoundary } from "react-error-boundary";

import { useTranslation } from "react-i18next";

import { useLayerColumns, useLayers } from "hooks/layerHooks";

import { PageBase } from "layout/PageBase";
import { LabeledRetryErrorFallback } from "components/boundary/LabeledRetryErrorFallback";
import { SimpleTableBoundaryWrapper } from "components/boundary/SimpleTableBoundaryWrapper";
import { RouterLinkButton } from "components/router/RouterLinkButton";
import { TableSkeleton } from "components/skeletons/TableSkeleton";
import { TableBase } from "components/table/base/TableBase";
import { CustomPagination } from "components/table/CustomPagination";
import { TableSearch } from "components/table/TableSearch";

interface Props {
  query: string;
  offset: number;
  limit: number;
  onUpdate: (offset: number, limit: number) => void;
  onQueryChange: (q: string) => void;
}

export function LayersPage(props: Props) {
  const { query, onQueryChange } = props;
  const { t } = useTranslation();
  const columns = useLayerColumns();

  return (
    <Styles>
      <div className="span-all header">
        <TableSearch
          query={query}
          onChange={onQueryChange}
          placeholder={t("label.typeToSearch", {
            defaultValue: "Type to search",
          })}
        />
        <RouterLinkButton
          to="/layers/new"
          startIcon={<AddToPhotos />}
          color="secondary"
        >
          {t("label.addLayer", { defaultValue: "Add Layer" })}
        </RouterLinkButton>
      </div>
      <TableContainer>
        <ErrorBoundary
          key={query}
          fallbackRender={(errorProps) => (
            <SimpleTableBoundaryWrapper columns={columns} sortKEY="unset">
              <LabeledRetryErrorFallback
                {...errorProps}
                direction="row"
                label={t("error.unableToLoadData", {
                  defaultValue: "Unable to load data",
                })}
              />
            </SimpleTableBoundaryWrapper>
          )}
        >
          <Suspense fallback={<TableSkeleton columns={columns} sortKEY="" />}>
            <DataLoader {...props} />
          </Suspense>
        </ErrorBoundary>
      </TableContainer>
    </Styles>
  );
}

function DataLoader(props: Props) {
  const { query, offset, limit, onUpdate } = props;
  const columns = useLayerColumns();
  const { data: items } = useLayers({ filter: query, offset, limit });

  return (
    <TableBase
      columns={columns}
      data={items}
      offset={offset}
      limit={limit}
      onUpdate={onUpdate}
      stickyFooter
      CustomPagination={CustomPagination}
    />
  );
}

const Styles = styled(PageBase)`
  padding: ${({ theme }) => theme.spacing(2, 2)};
  grid-template-rows: unset;
  grid-auto-rows: min-content;
  align-items: start;

  & > .header {
    display: flex;
    gap: ${({ theme }) => theme.spacing(1)};
    align-items: center;
    justify-content: space-between;
    margin-bottom: ${({ theme }) => theme.spacing(1)};
  }
`;
