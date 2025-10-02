import { Edit, Map, Panorama, ShapeLine } from "@mui/icons-material";
import { Tooltip, Typography } from "@mui/material";
import type { StandardSchemaV1 } from "@tanstack/react-form";
import axios from "axios";
import type { FeatureCollection } from "geojson";
import z from "zod";

import { useTranslation } from "react-i18next";
import {
  useMutation,
  useQuery,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { useSearch } from "@tanstack/react-router";

import { useAppForm } from "hooks/formHooks";
import { useCurrentDomain, useThemeContext } from "hooks/mediaHooks";

import type { FormOnSubmit, FormOnSubmitInvalid } from "types/form";
import type { Layer, TileRecord, UploadLayer } from "types/layers";
import type { PagedFilterQuery } from "types/query";
import type { PagedResult } from "types/table";
import { LayerUtils } from "utils/LayerUtils";
import { CopyToClipboard } from "components/layer/CopyToClipboard";
import { DeleteLayerIconButton } from "components/layer/DeleteLayerIconButton";
import { RouterIconButton } from "components/router/RouterIconButton";
import type { SortableColumn } from "components/table/base/SortableTableHeader";

export function useLayers(query?: PagedFilterQuery) {
  async function queryFn() {
    const params = new URLSearchParams();
    if (query?.filter)
      params.set(
        "filter",
        `LOWER(label) LIKE '%${query.filter.toLocaleLowerCase()}%' OR LOWER(layer_name) LIKE '%${query.filter.toLocaleLowerCase()}%'`
      );
    else {
      if (query?.limit) params.set("limit", query.limit.toString());
      else params.set("limit", "100");
      if (query?.offset) params.set("offset", query.offset.toString());
      else params.set("offset", "0");
    }

    const response = await axios.get<Layer[]>("/guppy/layers", { params });
    if (response.status !== 200) {
      return {
        data: [],
        limit: query?.limit || 100,
        offset: query?.offset || 0,
        totalCount: 0,
      };
    }
    const paged: PagedResult<Layer> = {
      data: response.data,
      limit: query?.limit || 100,
      offset: query?.offset || 0,
      totalCount: response.data.length,
    };
    return paged;
  }
  return useSuspenseQuery({
    queryKey: ["layers", JSON.stringify(query)],
    queryFn,
  });
}

export function useLayer(name: string) {
  async function queryFn() {
    const response = await axios.get<Layer>(`/guppy/layers/${name}`);
    return LayerUtils.deserialize(response.data);
  }
  return useSuspenseQuery({
    queryKey: ["layers", name],
    queryFn,
  });
}

export function useLayerStats(name: string) {
  async function queryFn() {
    const response = await axios.get<TileRecord[]>(
      `/guppy/admin/tilestats?layerName=${name}&limit=1000`
    );
    return response.data;
  }
  return useSuspenseQuery({
    queryKey: ["layers", "stats", name],
    queryFn,
  });
}

export function useLayerStatsGeoJSON(name: string) {
  const { data } = useLayerStats(name);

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

  async function queryFn() {
    return Promise.resolve(tilesToGeoJSON(data || []));
  }
  return useSuspenseQuery({
    queryKey: ["layers", "stats", name, `${data?.length || 0}`],
    queryFn,
  });
}

export function useNewUploadLayer() {
  const newLayer: UploadLayer = {
    data: null,
    file: null,
    isRgb: false,
    maxZoom: 17,
    layerLabel: "",
    layerName: "",
    metadata: {},
  };

  return newLayer;
}

export function useNewLayer() {
  const newLayer: Layer = {
    dataPath: "",
    effectiveLabel: "",
    filePath: "",
    id: -1,
    isMbtile: false,
    isRgb: false,
    label: "",
    layerName: "",
    metadata: {},
  };

  return newLayer;
}

export function useMapLayerType() {
  const { t } = useTranslation();
  const currentDomain = useCurrentDomain();
  function mapLayerType(l: Layer) {
    if (l.dataPath === null && l.filePath.endsWith(".mbtiles")) return "Vector";
    if (l.filePath.endsWith(".tif") || l.filePath.endsWith(".tiff"))
      return "Raster";
    return t("label.unknown", {
      defaultValue: "Unknown",
    });
  }

  function mapLayerTypeToURL(i: Layer) {
    const type = mapLayerType(i);
    return type === "Vector"
      ? `${currentDomain}/guppy/tiles/vector/${i.layerName}/{z}/{x}/{y}`
      : type === "Raster"
        ? `/guppy/tiles/raster/${i.layerName}/{z}/{x}/{y}.png?style=jet`
        : "";
  }

  return { mapLayerType, mapLayerTypeToURL };
}

export function useLayerColumns(): SortableColumn<Layer>[] {
  const { t } = useTranslation();
  const { themeColorMode: mode } = useThemeContext();
  const { mapLayerType, mapLayerTypeToURL } = useMapLayerType();

  return [
    {
      property: "layerName",
      label: t("label.name", { defaultValue: "Name" }),
      sortable: false,
      render: (i: Layer) => i.effectiveLabel,
    },
    {
      property: "filePath",
      label: t("label.path", { defaultValue: "File location" }),
      sortable: false,
      render: (i: Layer) => (
        <span style={{ display: "flex" }}>
          <Tooltip title={i.filePath}>
            <Typography
              variant="caption"
              component="p"
              overflow="hidden"
              textOverflow="ellipsis"
              sx={{ maxWidth: "130px", alignSelf: "center" }}
            >
              {i.filePath}
            </Typography>
          </Tooltip>
          <CopyToClipboard
            tooltip={t("message.copyDataPath", {
              defaultValue: "Copy data path",
            })}
            copyText={i.filePath}
            size="small"
          />
        </span>
      ),
    },
    {
      property: "dataPath",
      label: t("label.dataPath", { defaultValue: "Data path" }),
      sortable: false,
      render: (i: Layer) => (
        <span style={{ display: "flex" }}>
          <Tooltip title={i.dataPath}>
            <Typography
              variant="caption"
              component="p"
              overflow="hidden"
              textOverflow="ellipsis"
              sx={{ maxWidth: "130px", alignSelf: "center" }}
            >
              {i.dataPath}
            </Typography>
          </Tooltip>
          <CopyToClipboard
            tooltip={t("message.copyDataPath", {
              defaultValue: "Copy data paths",
            })}
            copyText={i.dataPath}
            size="small"
          />
        </span>
      ),
    },
    {
      property: "type",
      label: t("label.type", { defaultValue: "Type" }),
      sortable: false,
      render: (i: Layer) => {
        const type = mapLayerType(i);

        return (
          <Typography
            component="span"
            sx={{ display: "inline-flex", alignItems: "center", gap: 1 }}
          >
            {type}
            {type === "Vector" && <ShapeLine fontSize="small" />}
            {type === "Raster" && <Panorama fontSize="small" />}
          </Typography>
        );
      },
    },
    {
      property: "url",
      label: t("label.url", { defaultValue: "URL" }),
      sortable: false,
      render: (i: Layer) => {
        return (
          <span style={{ display: "inline-flex" }}>
            <Typography
              component="p"
              overflow="hidden"
              textOverflow="ellipsis"
              sx={{
                maxWidth: "130px",
                alignSelf: "center",
                whiteSpace: "nowrap",
              }}
            >
              {mapLayerTypeToURL(i)}&nbsp;
            </Typography>
            <CopyToClipboard
              tooltip={t("message.copyMapURL", {
                defaultValue: "Copy layer URL",
              })}
              copyText={mapLayerTypeToURL(i)}
              size="small"
            />
          </span>
        );
      },
    },
    {
      property: "actions",
      label: "",
      render: (i: Layer) => (
        <>
          <Tooltip
            title={t("label.viewOnMap", { defaultValue: "View on map" })}
            placement="left"
          >
            <RouterIconButton
              to="/maps"
              search={(prev) => ({
                ...prev,
                sl: [i.id],
                bgl: mode == "dark" ? 1 : 2,
              })}
              size="small"
            >
              <Map fontSize="small" />
            </RouterIconButton>
          </Tooltip>
          <RouterIconButton
            to="/layers/$name"
            params={{ name: i.layerName }}
            size="small"
          >
            <Edit fontSize="small" />
          </RouterIconButton>
          <DeleteLayerIconButton size="small" name={i.layerName} />
        </>
      ),
      sortable: false,
    },
  ];
}

export function useLayerForm<D extends Layer = Layer>(
  onSubmit: FormOnSubmit<D>,
  initialValues: D,
  onSubmitInvalid?: FormOnSubmitInvalid<D>
) {
  // const { t } = useTranslation();
  const validationSchema: StandardSchemaV1<D, Error> = z.object({
    dataPath: z.string().nullable(),
    effectiveLabel: z.string(),
    filePath: z.string(),
    id: z.number(),
    isMbtile: z.boolean(),
    isRgb: z.boolean(),
    label: z.string(),
    layerName: z.string(),
    metadata: z.object(),
  }) as StandardSchemaV1<D, Error>;
  const defaultValues: D = { ...initialValues };

  return useAppForm({
    defaultValues,
    onSubmit: async (props: Parameters<FormOnSubmit<D>>[0]) => {
      if (props.formApi.state.isValid) {
        await onSubmit(props);
        props.formApi.reset(props.value);
      } else if (onSubmitInvalid !== undefined) {
        onSubmitInvalid(props);
      }
    },
    onSubmitInvalid,
    validators: {
      onChange: validationSchema,
    },
  });
}

export function useUploadLayerForm<D extends UploadLayer = UploadLayer>(
  onSubmit: FormOnSubmit<D>,
  initialValues: D,
  onSubmitInvalid?: FormOnSubmitInvalid<D>
) {
  const { t } = useTranslation();
  const validationSchema: StandardSchemaV1<D, Error> = z.object({
    data: z.file().nullable(),
    file: z.file().nullable(),
    isRgb: z.boolean(),
    layerLabel: z.string(),
    layerName: z.string().regex(/^[A-Za-z0-9_]+$/, {
      message: t("validation.layerNameFormat", {
        defaultValue: 'Only characters, number and "_" are allowed',
      }),
    }),
    metadata: z.object(),
  }) as StandardSchemaV1<D, Error>;
  const defaultValues: D = { ...initialValues };

  return useAppForm({
    defaultValues,
    onSubmit: async (props: Parameters<FormOnSubmit<D>>[0]) => {
      if (props.formApi.state.isValid) {
        await onSubmit(props);
        props.formApi.reset(props.value);
      } else if (onSubmitInvalid !== undefined) {
        onSubmitInvalid(props);
      }
    },
    onSubmitInvalid,
    validators: {
      onChange: validationSchema,
    },
  });
}

export function useDeleteLayer(name: string) {
  const queryClient = useQueryClient();
  async function mutationFn() {
    await axios.delete<void>(`/guppy/admin/layer/${name}`);
    return true;
  }
  return useMutation({
    mutationKey: ["layers", name],
    mutationFn,
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ["layers"] });
    },
  });
}

export function useUpdateLayer() {
  const queryClient = useQueryClient();
  async function mutationFn(layer: Layer) {
    const response = await axios.put<Layer>(
      `/guppy/admin/layer/${layer.layerName}`,
      { ...layer, metadata: JSON.stringify(layer.metadata) }
    );
    return response.data;
  }
  return useMutation({
    mutationKey: ["layers"],
    mutationFn,
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ["layers"] });
    },
  });
}

export function useCreateLayer() {
  const queryClient = useQueryClient();
  async function mutationFn(layer: Layer) {
    const { id, ...toCreate } = layer;
    const response = await axios.post<Layer>(`/guppy/admin/layer`, toCreate);
    return response.data;
  }
  return useMutation({
    mutationKey: ["layers"],
    mutationFn,
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ["layers"] });
    },
  });
}

export function useUploadLayer() {
  const queryClient = useQueryClient();
  async function mutationFn(layer: UploadLayer) {
    const formData = new FormData();
    if (layer.file) formData.append("file", layer.file);
    if (layer.data) formData.append("data", layer.data);
    if (layer.layerName) formData.append("layerName", layer.layerName);
    if (layer.layerLabel) formData.append("layerLabel", layer.layerLabel);
    if (layer.metadata)
      formData.append("metadata", JSON.stringify(layer.metadata));
    if (layer.maxZoom) formData.append("maxZoom", layer.maxZoom.toString());

    const response = await axios.post<string>(`/guppy/admin/upload`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data?.startsWith("Upload successful:") ?? false;
  }
  return useMutation({
    mutationKey: ["layers"],
    mutationFn,
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ["layers"] });
    },
  });
}

export function useSelectedLayers() {
  const { sl } = useSearch({ from: "/_layout/maps/" });
  const { data: layers } = useLayers({
    offset: 0,
    limit: 200,
  });

  async function queryFn() {
    if (layers) {
      return Promise.resolve(layers.data.filter((l) => sl.includes(l.id)));
    }

    return Promise.resolve([]);
  }

  return useQuery({
    queryKey: ["layers", "searched", sl.join("-")],
    queryFn,
  });
}
