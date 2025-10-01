import type { FeatureCollection } from "geojson";
import type { LngLatLike } from "maplibre-gl";
import { Layer, Source } from "react-map-gl/maplibre";

import type { TileRecord } from "types/layers";

interface Props {
  data: TileRecord[];
  initialCenter?: LngLatLike;
  initialZoom?: number;
}

export function LayerStatsLayer(props: Props) {
  const { data } = props;
  const geojson = tilesToGeoJSON(data);

  function tile2lon(x: number, z: number) {
    return (x / Math.pow(2, z)) * 360 - 180;
  }

  function tile2lat(y: number, z: number) {
    const n = Math.PI - (2 * Math.PI * y) / Math.pow(2, z);
    return (180 / Math.PI) * Math.atan(Math.sinh(n));
  }

  function tileBBox(x: number, y: number, z: number) {
    const west = tile2lon(x, z);
    const east = tile2lon(x + 1, z);
    const north = tile2lat(y, z);
    const south = tile2lat(y + 1, z);
    return { west, south, east, north };
  }

  function tileCenter(x: number, y: number, z: number): [number, number] {
    const { west, south, east, north } = tileBBox(x, y, z);
    return [(west + east) / 2, (south + north) / 2];
  }

  function tilesToGeoJSON(records: TileRecord[]): FeatureCollection {
    const features: GeoJSON.Feature[] = [];

    for (const r of records) {
      const { west, south, east, north } = tileBBox(r.x, r.y, r.z);

      // Polygon for the tile bounds (closed linear ring)
      features.push({
        type: "Feature",
        geometry: {
          type: "Polygon",
          coordinates: [
            [
              [west, south],
              [east, south],
              [east, north],
              [west, north],
              [west, south],
            ],
          ],
        },
        properties: {
          type: "tile",
          count: r.count,
          layerName: r.layerName,
          x: r.x,
          y: r.y,
          z: r.z,
        },
      });

      // Point for labeling at the tile center
      const [cx, cy] = tileCenter(r.x, r.y, r.z);
      features.push({
        type: "Feature",
        geometry: { type: "Point", coordinates: [cx, cy] },
        properties: {
          type: "label",
          count: r.count,
          layerName: r.layerName,
          x: r.x,
          y: r.y,
          z: r.z,
        },
      });
    }

    return { type: "FeatureCollection", features };
  }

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
        ]}
        paint={{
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
        ]}
        paint={{
          "fill-opacity": 0.08,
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
        ]}
        layout={{
          "text-field": ["to-string", ["get", "count"]],
          "text-size": 14,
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
