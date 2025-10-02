import { Layer as LayerComponent, Source, useMap } from "react-map-gl/maplibre";

import { useMapLayerType } from "hooks/layerHooks";
import { useVectorSourceLayerName } from "hooks/mapHooks";

import type { Layer } from "types/layers";

interface Props {
  layer: Layer;
  opacity?: number;
}

export function SelectedLayer(props: Props) {
  const { layer, opacity = 0.5 } = props;
  const { mapLayerType, mapLayerTypeToURL } = useMapLayerType();
  const type = mapLayerType(layer);
  const url = mapLayerTypeToURL(layer);
  const { current: map } = useMap();
  const sourceId = `layer-source-${layer.id}`;
  const sourceLayerName = useVectorSourceLayerName(
    map ?? null,
    sourceId,
    layer.layerName
  );

  return (
    <Source
      key={sourceId}
      id={sourceId}
      type={type.toLocaleLowerCase() as "vector" | "raster"}
      scheme="xyz"
      tiles={[url]}
    >
      {type === "Raster" && (
        <LayerComponent
          source-layer={`layer-source-${layer.id}`}
          key={`layer-source-raster-${layer.id}`}
          type="raster"
          paint={{ "raster-opacity": opacity, "raster-resampling": "nearest" }}
        />
      )}
      {type === "Vector" && (
        <LayerComponent
          key={`layer-source-line-${layer.id}`}
          source={`layer-source-${layer.id}`}
          source-layer={sourceLayerName || layer.layerName || ""}
          type="line"
          paint={{
            "line-opacity": opacity,
            "line-width": 4,
            "line-color": "#2c7dc9",
          }}
        />
      )}
      {type === "Vector" && (
        <LayerComponent
          key={`layer-source-fill-${layer.id}`}
          source={`layer-source-${layer.id}`}
          source-layer={sourceLayerName || layer.layerName || ""}
          type="fill"
          paint={{
            "fill-opacity": opacity,
            "fill-color": "#2c7dc9",
          }}
        />
      )}
    </Source>
  );
}
