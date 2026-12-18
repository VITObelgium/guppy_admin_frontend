import type { Layer } from "types/layers";

export const LayerUtils = {
  serialize: (layer: Layer) => ({
    ...layer,
    metadata: JSON.stringify(layer.metadata),
  }),
  deserialize: (layer: Layer) => ({
    ...layer,
    metadata:
      typeof layer.metadata === "string" || layer.metadata === null
        ? JSON.parse((layer.metadata ?? "{}") as unknown as string)
        : layer.metadata,
  }),
};
