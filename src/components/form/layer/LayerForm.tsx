import { useId } from "react";
import { Map as MapIcon } from "lucide-react";
import { useTranslation } from "react-i18next";

import { useStore } from "@tanstack/react-form";
import { CopyToClipboard } from "components/layer/CopyToClipboard";
import { DeleteLayerIconButton } from "components/layer/DeleteLayerIconButton";
import { LayerStatsLayer } from "components/map/LayerStatsLayer";
import { MapContent } from "components/map/MapContent";
import { SelectedLayer } from "components/map/SelectedLayer";
import { RouterLinkButton } from "components/router/RouterLinkButton";
import { useLayerForm, useMapLayerType } from "hooks/layerHooks";
import { JsonEditor } from "json-edit-react";
import type { FormOnSubmit } from "types/form";
import type { Layer } from "types/layers";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

import { useTheme } from "@/context/ThemeContext";

interface Props {
  title: string;
  submitText: string;
  item: Layer;
  onSubmit: ({ value }: Parameters<FormOnSubmit<Layer>>[0]) => Promise<boolean>;
}

export function LayerForm(props: Props) {
  const { title, submitText, item: layer, onSubmit } = props;
  const { t } = useTranslation();
  const id = useId();
  const { theme: mode } = useTheme();
  const { mapLayerTypeToURL } = useMapLayerType();
  const { AppField, handleSubmit, setFieldValue, store } = useLayerForm(
    onSubmit,
    layer
  );
  const { isFormValid, isDirty, values } = useStore(store);
  const layerType = values.isRgb ? "rgb" : values.isMbtile ? "mbtile" : "";
  const layerUrl = mapLayerTypeToURL(layer);

  return (
    <form
      className="grid auto-rows-min grid-cols-4 items-start gap-4 p-4"
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (isFormValid) void handleSubmit();
      }}
    >
      <header className="col-span-full flex flex-wrap items-center gap-2">
        <h1 className="me-auto text-xl font-semibold">{title}</h1>
        <RouterLinkButton to="..">
          {isDirty
            ? t("label.cancel", { defaultValue: "Cancel" })
            : t("label.close", { defaultValue: "Close" })}
        </RouterLinkButton>
        <Button type="submit">{submitText}</Button>
      </header>
      <AppField name="layerName">
        {({ TextField }) => (
          <TextField
            name="layerName"
            label={t("label.key", { defaultValue: "Layer identification" })}
            disabled={layer.id > 0}
          />
        )}
      </AppField>
      <AppField name="label">
        {({ TextField }) => (
          <TextField
            name="label"
            label={t("label.name", { defaultValue: "Name" })}
          />
        )}
      </AppField>
      {layer.id > 0 && (
        <MapContent className="col-span-2 row-span-7 rounded-lg">
          <SelectedLayer layer={layer} />
          <LayerStatsLayer layerName={layer.layerName} />
        </MapContent>
      )}
      <Field className="col-span-2">
        <FieldLabel htmlFor={`${id}-url`}>
          {t("label.url", { defaultValue: "URL" })}
        </FieldLabel>
        <div className="flex min-w-0 items-center gap-1">
          <Input id={`${id}-url`} readOnly value={layerUrl} />
          <CopyToClipboard type="button" tooltip="" copyText={layerUrl} />
        </div>
      </Field>
      <AppField name="filePath">
        {({ TextField, state }) => (
          <TextField
            name="filePath"
            label={t("label.path", { defaultValue: "File location" })}
            className="col-span-2"
            endAdornment={
              <CopyToClipboard
                type="button"
                tooltip=""
                copyText={state.value}
              />
            }
          />
        )}
      </AppField>
      <AppField name="dataPath">
        {({ TextField, state }) => (
          <TextField
            name="dataPath"
            label={t("label.dataPath", { defaultValue: "Data path" })}
            className="col-span-2"
            endAdornment={
              <CopyToClipboard
                type="button"
                tooltip=""
                copyText={state.value}
              />
            }
          />
        )}
      </AppField>
      <RadioGroup
        className="flex flex-wrap items-center gap-4 self-center"
        value={layerType}
        onValueChange={(value) => {
          setFieldValue("isRgb", value === "rgb");
          setFieldValue("isMbtile", value === "mbtile");
        }}
      >
        <Field orientation="horizontal" className="w-auto items-center gap-2">
          <RadioGroupItem id={`${id}-rgb`} value="rgb" />
          <FieldLabel htmlFor={`${id}-rgb`}>
            {t("label.type_RGB", { defaultValue: "RGB" })}
          </FieldLabel>
        </Field>
        <Field orientation="horizontal" className="w-auto items-center gap-2">
          <RadioGroupItem id={`${id}-mbtile`} value="mbtile" />
          <FieldLabel htmlFor={`${id}-mbtile`}>
            {t("label.type_MBTile", { defaultValue: "MBTile" })}
          </FieldLabel>
        </Field>
      </RadioGroup>
      <RouterLinkButton
        to="/maps"
        search={(prev) => ({
          ...prev,
          sl: [layer.id],
          bgl: mode === "dark" ? 1 : 2,
        })}
        className="gap-2 self-center justify-self-end"
      >
        <MapIcon className="size-4" aria-hidden="true" />
        {t("label.viewOnMap", { defaultValue: "View on map" })}
      </RouterLinkButton>
      <AppField name="metadata">
        {({ setValue, state }) => (
          <section className="col-span-2">
            <h2 className="mb-2 text-sm font-medium">
              {t("label.metadata", { defaultValue: "Metadata" })}
            </h2>
            <JsonEditor
              data={state.value}
              setData={(updated) =>
                setValue(updated as { [key: string]: string })
              }
            />
          </section>
        )}
      </AppField>
      <DeleteLayerIconButton
        type="button"
        name={layer.layerName}
        className="col-span-full self-end justify-self-end"
      />
    </form>
  );
}
