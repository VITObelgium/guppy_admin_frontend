import { Suspense } from "react";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

import { LabeledRetryErrorFallback } from "components/boundary/LabeledRetryErrorFallback";
import { SimpleTableBoundaryWrapper } from "components/boundary/SimpleTableBoundaryWrapper";
import { RouterLinkButton } from "components/router/RouterLinkButton";
import { TableSkeleton } from "components/skeletons/TableSkeleton";
import { TableBase } from "components/table/base/TableBase";
import { TableSearch } from "components/table/TableSearch";
import { useLayerColumns, useLayers } from "hooks/layerHooks";
import { PageBase } from "layout/PageBase";
import { ErrorBoundary } from "react-error-boundary";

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
    <PageBase className="grid min-h-0 min-w-0 grid-cols-1 grid-rows-[auto_minmax(0,1fr)] items-start gap-2 bg-background p-4 *:data-[slot=table-container]:max-h-full">
      <div className="flex items-center justify-between gap-2">
        <TableSearch
          query={query}
          onChange={onQueryChange}
          placeholder={t("label.typeToSearch", {
            defaultValue: "Type to search",
          })}
        />
        <RouterLinkButton to="/layers/new" variant="secondary">
          <Plus className="fill-none" />
          {t("label.addLayer", { defaultValue: "Add Layer" })}
        </RouterLinkButton>
      </div>
      <ErrorBoundary
        key={query}
        fallbackRender={(errorProps) => (
          <SimpleTableBoundaryWrapper columns={columns}>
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
        <Suspense fallback={<TableSkeleton columns={columns} />}>
          <DataLoader {...props} />
        </Suspense>
      </ErrorBoundary>
    </PageBase>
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
    />
  );
}
