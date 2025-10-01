import { Suspense, useEffect, useMemo, useState } from "react";
import type { MapLibreEvent } from "maplibre-gl";
import { ErrorBoundary } from "react-error-boundary";
import { Layer, Source, useMap } from "react-map-gl/maplibre";

import { useLayerStats, useLayerStatsGeoJSON } from "hooks/layerHooks";
import { useThemeContext } from "hooks/mediaHooks";

interface Props {
  layerName: string;
}

export function LayerStatsLayer(props: Props) {
  return (
    <ErrorBoundary fallbackRender={() => null}>
      <Suspense>
        <DataLoader {...props} />
      </Suspense>
    </ErrorBoundary>
  );
}

function DataLoader(props: Props) {
  const { layerName } = props;
  const { themeColorMode: mode } = useThemeContext();
  const { data } = useLayerStats(layerName);
  const { data: geojson } = useLayerStatsGeoJSON(layerName);
  const { current: map } = useMap(); // assumes you're rendering inside <Map> provider
  const [z, setZ] = useState(map ? Math.floor(map.getZoom()) : 0);
  // Compute min/max for tiles at the current zoom
  const minMax = useMemo(
    () =>
      (data || []).reduce(
        (acc, rec) => {
          if (rec.z === z) {
            if (rec.count < acc.min) acc.min = rec.count;
            if (rec.count > acc.max) acc.max = rec.count;
          }
          if (rec.z < acc.minZoom) acc.minZoom = rec.z;
          if (rec.z > acc.maxZoom) acc.maxZoom = rec.z;

          return acc;
        },

        {
          min: Number.POSITIVE_INFINITY,
          max: Number.NEGATIVE_INFINITY,
          minZoom: Number.POSITIVE_INFINITY,
          maxZoom: Number.NEGATIVE_INFINITY,
        }
      ),
    [data, z]
  );

  useEffect(() => {
    if (!map) return;
    const zoomDelta = 3;
    const onZoom = (
      e: MapLibreEvent<MouseEvent | TouchEvent | WheelEvent | undefined>
    ) => {
      const current = Math.min(
        Math.max(Math.floor(e.target.getZoom()), minMax.minZoom),
        minMax.maxZoom
      );
      if (current < minMax.maxZoom - zoomDelta) {
        setZ(current + zoomDelta);
      } else if (current > minMax.minZoom - zoomDelta) {
        setZ(current + zoomDelta);
      } else setZ(current);
      map.off("idle", onZoom);
    };
    map.on("zoom", onZoom);
    map.on("idle", onZoom);

    return () => {
      map.off("zoom", onZoom);
    };
  }, [map, minMax]);

  return (
    <Source type="geojson" data={geojson}>
      <Layer
        id="tile-outline"
        type="line"
        source="tile-debug"
        filter={[
          "all",
          ["==", ["get", "type"], "tile"],
          ["==", ["geometry-type"], "Polygon"],
          ["==", ["get", "z"], z],
        ]}
        paint={{
          "line-color": mode === "dark" ? "#ffffffcf" : "#1e1e50d8",
          "line-width": 1.5,
          "line-opacity": 0.9,
        }}
      />

      <Layer
        id="tile-fill"
        type="fill"
        source="tile-debug"
        filter={[
          "all",
          ["==", ["get", "type"], "tile"],
          ["==", ["geometry-type"], "Polygon"],
          ["==", ["get", "z"], z],
        ]}
        paint={{
          "fill-color": [
            "case",
            ["!", ["has", "count"]],
            mode === "dark" ? "#ffffffcf" : "#1e1e50d8",
            [
              "interpolate",
              ["linear"],
              ["coalesce", ["to-number", ["get", "count"]], minMax.min],
              minMax.min,
              "#f39c12",
              minMax.max + 1,
              "#2ecc71",
            ],
          ],
          "fill-opacity": 0.18,
        }}
      />
      <Layer
        id="tile-count"
        type="symbol"
        source="tile-debug"
        filter={[
          "all",
          ["==", ["get", "type"], "label"],
          ["==", ["geometry-type"], "Point"],
          ["==", ["get", "z"], z],
        ]}
        layout={{
          "text-field": ["to-string", ["get", "count"]],
          "text-size": 18,
          "text-allow-overlap": true,
        }}
        paint={{
          "text-halo-width": 1.5,
          "text-halo-color": "#ffffff",
        }}
      />
    </Source>
  );
}
