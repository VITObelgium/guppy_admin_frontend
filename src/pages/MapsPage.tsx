import { Suspense } from "react";
import { CircularProgress, Fab, styled } from "@mui/material";
import { ErrorBoundary } from "react-error-boundary";

import { useTranslation } from "react-i18next";

import { useSelectedLayers } from "hooks/layerHooks";

import { PageBase } from "layout/PageBase";
import { LabeledRetryErrorFallback } from "components/boundary/LabeledRetryErrorFallback";
import { LayersControl } from "components/map/controls/LayersControl";
import { MapControlBase } from "components/map/controls/MapControlBase";
import { MapContent } from "components/map/MapContent";
import { SelectedLayer } from "components/map/SelectedLayer";

export function MapsPage() {
  const { t } = useTranslation();

  return (
    <Styles>
      <MapContent>
        <ErrorBoundary
          fallbackRender={(errorProps) => (
            <LabeledRetryErrorFallback
              {...errorProps}
              label={t("error.unableToLoadData", {
                defaultValue: "Unable to load data",
              })}
            />
          )}
        >
          <Suspense
            fallback={
              <MapControlBase position="top-right">
                <Fab size="small">
                  <CircularProgress size={20} />
                </Fab>
              </MapControlBase>
            }
          >
            <DataLoader />
          </Suspense>
        </ErrorBoundary>
      </MapContent>
    </Styles>
  );
}

function DataLoader() {
  const { data: selectedLayers } = useSelectedLayers();

  return (
    <>
      <LayersControl position="bottom-left" />
      {(selectedLayers || []).map((layer) => (
        <SelectedLayer key={layer.id} layer={layer} />
      ))}
    </>
  );
}

const Styles = styled(PageBase)`
  & > .header {
    display: flex;
    gap: ${({ theme }) => theme.spacing(1)};
    align-items: center;
    justify-content: space-between;
  }
`;
