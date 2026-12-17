import { Suspense } from "react";
import { useTranslation } from "react-i18next";

import { LayersControl } from "components/map/controls/LayersControl";
import { MapControlBase } from "components/map/controls/MapControlBase";
import { MapContent } from "components/map/MapContent";
import { SelectedLayer } from "components/map/SelectedLayer";
import { useSelectedLayers } from "hooks/layerHooks";
import { ErrorBoundary } from "react-error-boundary";

import { Spinner } from "@/components/ui/spinner";

import { MapLoadError } from "../components/map/MapLoadError";

export function MapsPage() {
  const { t } = useTranslation();

  return (
    <main className="relative grid min-h-0 flex-1 grid-cols-1 grid-rows-1 overflow-hidden bg-background">
      <MapContent>
        <ErrorBoundary
          fallbackRender={(errorProps) => (
            <MapControlBase position="top-right">
              <MapLoadError
                {...errorProps}
                label={t("error.unableToLoadData", {
                  defaultValue: "Unable to load data",
                })}
              />
            </MapControlBase>
          )}
        >
          <Suspense
            fallback={
              <MapControlBase position="top-right">
                <div className="grid size-10 place-items-center rounded-full border bg-background text-foreground shadow-sm">
                  <Spinner
                    className="size-5 fill-none"
                    aria-label={t("label.loading")}
                  />
                </div>
              </MapControlBase>
            }
          >
            <DataLoader />
          </Suspense>
        </ErrorBoundary>
      </MapContent>
    </main>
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
