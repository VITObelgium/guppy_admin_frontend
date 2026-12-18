import { Suspense, useEffect, useMemo, useState } from "react";

import { Layer, Source, useMap } from "react-map-gl/maplibre";
import type { MapStyleImageMissingEvent } from "maplibre-gl";

import { useLayerStats, useLayerStatsGeoJSON } from "hooks/layerHooks";
import { ErrorBoundary } from "react-error-boundary";

import { useTheme } from "@/context/ThemeContext";

interface Props {
  layerName: string;
}

type CountIconOpts = {
  size?: number; // device px (will be multiplied by pixelRatio)
  pixelRatio?: number; // 1, 2, ...
  bg?: string; // background circle color (or 'none')
  fill?: string; // text color
  fontFamily?: string; // any CSS font available in the page
  fontSizePx?: number; // CSS px inside the SVG
};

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
  const { theme: mode } = useTheme();
  const { data } = useLayerStats(layerName);
  const { data: geojson } = useLayerStatsGeoJSON(layerName);
  const { current: map } = useMap();
  const [z, setZ] = useState(map ? Math.floor(map.getZoom()) : 0);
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
    const currentMap = map;
    const zoomDelta = 2;
    function onZoom() {
      const current = Math.min(
        Math.max(Math.floor(currentMap.getZoom()), minMax.minZoom),
        minMax.maxZoom
      );
      if (current < minMax.maxZoom - zoomDelta) {
        setZ(current + zoomDelta);
      } else if (current > minMax.minZoom - zoomDelta) {
        setZ(current + zoomDelta);
      } else setZ(current);
      currentMap.off("idle", onZoom);
    }
    map.on("zoom", onZoom);
    map.on("idle", onZoom);

    return () => {
      map.off("idle", onZoom);
      map.off("zoom", onZoom);
    };
  }, [map, minMax]);

  useEffect(
    function syncCountIcons() {
      if (!map) return;
      map.on("styleimagemissing", onMissingIcon);
      return () => {
        map.off("styleimagemissing", onMissingIcon);
      };

      async function onMissingIcon(e: MapStyleImageMissingEvent) {
        const { target: map, id } = e;
        // Expect ids like "count-123"
        const m = /^count-(.+)$/.exec(id);
        if (!m || map.hasImage(id)) return;

        const label = decodeURIComponent(m[1]); // supports "1", "12", "99+", etc.
        const svg = makeCountSVG(label, {
          size: 48,
          bg: "none",
          fill: mode === "dark" ? "#ffffffcf" : "#1e1e50d8",
          fontFamily: "sans-serif",
          fontSizePx: 16,
        });

        try {
          const img = await svgToImage(svg);
          if (!map.hasImage(id)) {
            const addOpts = {
              pixelRatio: Math.ceil(window.devicePixelRatio || 1),
            };
            map.addImage(id, img, addOpts);
          }
        } catch (e) {
          // noop — if conversion fails, just don't add the image
          console.log("          EEERRRROOOOOOOOOOOOOOOOORr", e);
        }
      }

      function makeCountSVG(
        text: string,
        {
          size,
          bg,
          fill,
          fontFamily,
          fontSizePx,
        }: Required<Omit<CountIconOpts, "pixelRatio">>
      ): string {
        const s = size;
        const radius = s / 2;
        const dy = Math.round(fontSizePx * 0.35); // visually center text
        const bgElem =
          bg === "none"
            ? ""
            : `<circle cx="${radius}" cy="${radius}" r="${radius}" fill="${bg}" />`;

        return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">${bgElem}
            <text x="50%" y="50%" dy="${dy}" text-anchor="middle"
            font-family="${escapeAttr(fontFamily)}" font-size="${fontSizePx}" font-weight="700" fill="${fill}">${escapeText(text)}</text></svg>`.trim();
      }

      function escapeAttr(s: string) {
        return s.replace(/"/g, "&quot;");
      }
      function escapeText(s: string) {
        return s.replace(
          /[&<>]/g,
          (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c] ?? ""
        );
      }

      async function svgToImage(
        svg: string
      ): Promise<ImageBitmap | HTMLImageElement> {
        const blob = new Blob([svg], { type: "image/svg+xml" });
        // Fallback to HTMLImageElement
        const url = URL.createObjectURL(blob);
        try {
          const img = await new Promise<HTMLImageElement>((res, rej) => {
            const i = new Image();
            i.onload = () => res(i);
            i.onerror = rej;
            i.src = url;
          });
          return img;
        } finally {
          URL.revokeObjectURL(url);
        }
      }
    },
    [map, mode]
  );

  if (
    minMax.min === Number.POSITIVE_INFINITY &&
    minMax.max === Number.NEGATIVE_INFINITY
  )
    return null;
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
          "icon-image": [
            "concat",
            "count-",
            // stringify and URI-encode to keep ids safe (e.g., "99+")
            ["to-string", ["get", "count"]],
          ],
          "icon-allow-overlap": true,
          "icon-size": 1, // additional global scale if you need it
          "icon-anchor": "center",
          // "text-field": ["to-string", ["get", "count"]],
          // "text-size": 18,
          // "text-allow-overlap": true,
          // "text-font": [
          //   "literal",
          //   ["Noto Sans Regular", "Noto Sans CJK Regular", "Open Sans Regular"],
          // ],
        }}
        // paint={
        //   {
        //     // "text-halo-width": 1.5,
        //     // "text-halo-color": "#ffffff",
        //   }
        // }
      />
    </Source>
  );
}
