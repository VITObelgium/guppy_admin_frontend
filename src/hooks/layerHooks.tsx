import { Edit } from "@mui/icons-material";
import { Tooltip, Typography } from "@mui/material";
import type { StandardSchemaV1 } from "@tanstack/react-form";
import axios from "axios";
import z from "zod";

import { useTranslation } from "react-i18next";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";

import { useAppForm } from "hooks/formHooks";

import type { FormOnSubmit, FormOnSubmitInvalid } from "types/form";
import type { PagedFilterQuery } from "types/query";
import type { PagedResult } from "types/table";
import { CopyToClipboard } from "components/layer/CopyToClipboard";
import { DeleteLayerIconButton } from "components/layer/DeleteLayerIconButton";
import { RouterIconButton } from "components/router/RouterIconButton";
import type { SortableColumn } from "components/table/base/SortableTableHeader";

export function useLayers(query?: PagedFilterQuery) {
  async function queryFn() {
    const params = new URLSearchParams();
    if (query?.filter) params.set("filter", query.filter);

    if (query?.limit) params.set("limit", query.limit.toString());
    else params.set("limit", "100");
    if (query?.offset) params.set("offset", query.offset.toString());
    else params.set("offset", "0");

    const response = await axios.get<Layer[]>("/guppy/layers", { params });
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
    return response.data;
  }
  return useSuspenseQuery({
    queryKey: ["layers", name],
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

export function useLayerColumns(): SortableColumn<Layer>[] {
  const { t } = useTranslation();

  function mapLayerType(l: Layer) {
    if (l.isMbtile) return "MBTile";
    if (l.isRgb) return "Raster";
    return t("label.unknown");
  }

  return [
    {
      property: "layerName",
      label: t("label.name"),
      sortable: false,
      render: (i: Layer) => i.effectiveLabel,
    },
    {
      property: "filePath",
      label: t("label.path"),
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
            tooltip={t("message.copyDataPath")}
            copyText={i.filePath}
            size="small"
          />
        </span>
      ),
    },
    {
      property: "dataPath",
      label: t("label.dataPath"),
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
            tooltip={t("message.copyDataPath")}
            copyText={i.dataPath}
            size="small"
          />
        </span>
      ),
    },
    {
      property: "type",
      label: t("label.type"),
      sortable: false,
      render: (i: Layer) => <Typography>{mapLayerType(i)}</Typography>,
    },

    {
      property: "actions",
      label: "",
      render: (i: Layer) => (
        <>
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
    dataPath: z.string(),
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
  // const { t } = useTranslation();
  const validationSchema: StandardSchemaV1<D, Error> = z.object({
    data: z.file().nullable(),
    file: z.file().nullable(),
    isRgb: z.boolean(),
    layerLabel: z.string(),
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

export function useDeleteLayer(name: string) {
  async function mutationFn() {
    await axios.delete<void>(`/guppy/admin/layer/${name}`);
    return true;
  }
  return useMutation({
    mutationKey: ["layers", name],
    mutationFn,
  });
}

export function useCreateLayer() {
  async function mutationFn(layer: Layer) {
    const { id, ...toCreate } = layer;
    const response = await axios.post<Layer>(`/guppy/admin/layer`, toCreate);
    return response.data;
  }
  return useMutation({
    mutationKey: ["layers"],
    mutationFn,
  });
}

export function useUploadLayer() {
  async function mutationFn(layer: UploadLayer) {
    const response = await axios.post<UploadLayer>(`/guppy/admin/layer`, layer);
    return response.data;
  }
  return useMutation({
    mutationKey: ["layers"],
    mutationFn,
  });
}
