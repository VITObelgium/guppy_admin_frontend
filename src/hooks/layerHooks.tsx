import { useState } from "react";
import {
  Check,
  Copy,
  Image,
  Map as MapIcon,
  Pencil,
  Spline,
  Trash2,
} from "lucide-react";
import { useTranslation } from "react-i18next";

import {
  useMutation,
  useQuery,
  useQueryClient,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { useSearch } from "@tanstack/react-router";

import type { StandardSchemaV1 } from "@tanstack/react-form";
import axios from "axios";
import { RouterIconButton } from "components/router/RouterIconButton";
import type { SortableColumn } from "components/table/base/SortableTableHeader";
import type { FeatureCollection } from "geojson";
import { useAppForm } from "hooks/formHooks";
import { useCurrentDomain } from "hooks/mediaHooks";
import type { FormOnSubmit, FormOnSubmitInvalid } from "types/form";
import type { Layer, TileRecord, UploadLayer } from "types/layers";
import type { PagedFilterQuery } from "types/query";
import type { PagedResult } from "types/table";
import { LayerUtils } from "utils/LayerUtils";
import z from "zod";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { useTheme } from "@/context/ThemeContext";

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
    return (x / 2 ** z) * 360 - 180;
  }

  function tile2lat(y: number, z: number) {
    const n = Math.PI - (2 * Math.PI * y) / 2 ** z;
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
  const { theme: mode } = useTheme();
  const { mapLayerType, mapLayerTypeToURL } = useMapLayerType();
  const viewOnMap = t("label.viewOnMap", { defaultValue: "View on map" });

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
        <LayerPathCell
          value={i.filePath}
          copyLabel={t("message.copyDataPath", {
            defaultValue: "Copy data path",
          })}
        />
      ),
    },
    {
      property: "dataPath",
      label: t("label.dataPath", { defaultValue: "Data path" }),
      sortable: false,
      render: (i: Layer) => (
        <LayerPathCell
          value={i.dataPath}
          copyLabel={t("message.copyDataPath", {
            defaultValue: "Copy data path",
          })}
        />
      ),
    },
    {
      property: "type",
      label: t("label.type", { defaultValue: "Type" }),
      sortable: false,
      render: (i: Layer) => {
        const type = mapLayerType(i);

        return (
          <span className="inline-flex items-center gap-2">
            {type}
            {type === "Vector" && (
              <Spline aria-hidden="true" className="size-4 fill-none" />
            )}
            {type === "Raster" && (
              <Image aria-hidden="true" className="size-4 fill-none" />
            )}
          </span>
        );
      },
    },
    {
      property: "url",
      label: t("label.url", { defaultValue: "URL" }),
      sortable: false,
      render: (i: Layer) => (
        <LayerPathCell
          value={mapLayerTypeToURL(i)}
          copyLabel={t("message.copyMapURL", {
            defaultValue: "Copy layer URL",
          })}
        />
      ),
    },
    {
      property: "actions",
      label: "",
      render: (i: Layer) => (
        <span className="inline-flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger
              render={
                <RouterIconButton
                  to="/maps"
                  search={(prev) => ({
                    ...prev,
                    sl: [i.id],
                    bgl: mode === "dark" ? 1 : 2,
                  })}
                  variant="ghost"
                  size="icon-sm"
                  aria-label={viewOnMap}
                />
              }
            >
              <MapIcon aria-hidden="true" className="fill-none" />
            </TooltipTrigger>
            <TooltipContent side="left">{viewOnMap}</TooltipContent>
          </Tooltip>
          <RouterIconButton
            to="/layers/$name"
            params={{ name: i.layerName }}
            variant="ghost"
            size="icon-sm"
            aria-label={t("label.editLayer", {
              defaultValue: "Edit layer: {{name}}",
              name: i.effectiveLabel,
            })}
          >
            <Pencil aria-hidden="true" className="fill-none" />
          </RouterIconButton>
          <DeleteLayerAction name={i.layerName} />
        </span>
      ),
      sortable: false,
    },
  ];
}

interface PathCellProps {
  value: string | null;
  copyLabel: string;
}

function LayerPathCell(props: PathCellProps) {
  const { value, copyLabel } = props;
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 650);
    } catch (error) {
      console.error("Could not copy to clipboard", error);
    }
  }

  if (!value) return null;
  return (
    <span className="inline-flex max-w-full items-center gap-1">
      <Tooltip>
        <TooltipTrigger
          render={<span className="max-w-32.5 truncate text-xs" />}
        >
          {value}
        </TooltipTrigger>
        <TooltipContent className="max-w-sm wrap-anywhere">
          {value}
        </TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={onCopy}
              aria-label={copyLabel}
            />
          }
        >
          {copied ? (
            <Check aria-hidden="true" className="fill-none" />
          ) : (
            <Copy aria-hidden="true" className="fill-none" />
          )}
        </TooltipTrigger>
        <TooltipContent>{copyLabel}</TooltipContent>
      </Tooltip>
    </span>
  );
}

interface DeleteLayerActionProps {
  name: string;
}

function DeleteLayerAction(props: DeleteLayerActionProps) {
  const { name } = props;
  const { t } = useTranslation();
  const [deleted, setDeleted] = useState(false);
  const { mutate, isPending } = useDeleteLayer(name);

  function onDelete() {
    mutate(undefined, {
      onSuccess() {
        setDeleted(true);
        window.setTimeout(() => setDeleted(false), 650);
      },
    });
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={t("label.deleteLayer", {
        defaultValue: "Delete layer: {{name}}",
        name,
      })}
      aria-busy={isPending}
      disabled={isPending}
      onClick={onDelete}
    >
      {isPending ? (
        <Spinner className="fill-none" />
      ) : deleted ? (
        <Check aria-hidden="true" className="fill-none" />
      ) : (
        <Trash2 aria-hidden="true" className="fill-none" />
      )}
    </Button>
  );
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
