import { useEffect, useMemo, useRef, useState } from "react";

import type { MapRef } from "react-map-gl/maplibre";
import {
  type LngLatBoundsLike,
  type MapSourceDataEvent,
  VectorTileSource,
} from "maplibre-gl";

import { useNavigate, useSearch } from "@tanstack/react-router";

import { VectorTile } from "@mapbox/vector-tile";
import { PbfReader } from "pbf";

export const backgroundLayers = [
  {
    id: 1,
    key: "dark",
    style: "https://tiles.openfreemap.org/styles/fiord", // "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json"
    preview: "",
  },
  {
    id: 2,
    key: "low-contrast",
    style: "https://tiles.openfreemap.org/styles/positron",
    preview: "",
  },
  {
    id: 3,
    key: "osm",
    style: "https://tiles.openfreemap.org/styles/bright",
    preview: "",
  },
];

export const flandersBounds: LngLatBoundsLike = [
  [2.3000230715959162, 50.627936170509855],
  [6.145491795261876, 51.53127981853041],
];

export function useBackgroundLayer() {
  const { bgl } = useSearch({ from: "/_layout" });
  const navigate = useNavigate();
  const defaultbackgroundLayer = backgroundLayers[1];
  const selectedBackgroundLayer =
    backgroundLayers.find((l) => l.id === bgl) || defaultbackgroundLayer;

  function updateBackgroundLayerParam(id: number) {
    navigate({ to: ".", search: (prev) => ({ ...prev, bgl: id }) });
  }

  return {
    selectedBackgroundLayer,
    updateBackgroundLayerParam,
  };
}

export function useSelectedMapStyle(): string {
  const { selectedBackgroundLayer } = useBackgroundLayer();

  return selectedBackgroundLayer.style;
}

export function useVectorSourceLayerName(
  map: MapRef | null,
  sourceId: string,
  hint?: string
) {
  const [names, setNames] = useState<string[]>([]);
  const attached = useRef(false);

  useEffect(() => {
    if (!map || attached.current) return;
    attached.current = true;

    const onSourceData = (e: MapSourceDataEvent) => {
      if (e?.sourceId !== sourceId) return;
      const raw = e.tile?.latestRawTileData;
      if (raw?.byteLength) {
        const buf = new Uint8Array(raw);
        const vt = new VectorTile(new PbfReader(buf));
        const names = Object.keys(vt.layers);
        if (names && names.length > 0) {
          setNames(names);
          map.off("sourcedata", onSourceData);
          attached.current = false;
          return;
        }
      }
    };

    const source = map.getSource(sourceId);
    if (source instanceof VectorTileSource && source.vectorLayerIds?.length) {
      setNames(source.vectorLayerIds);
    }

    map.on("sourcedata", onSourceData);
    return () => {
      map.off("sourcedata", onSourceData);
      attached.current = false;
    };
  }, [map, sourceId]);

  // Pick best match: prefer exact/substring match with hint, else first layer
  const picked = useMemo(() => {
    if (!names.length) return undefined;
    if (hint) {
      const lower = hint.toLowerCase();
      const exact = names.find((n) => n === hint);
      if (exact) return exact;
      const sub = names.find((n) => n.toLowerCase().includes(lower));
      if (sub) return sub;
    }
    return names[0];
  }, [names, hint]);

  return picked;
}
