import { type DragEvent, useState } from "react";
import { useTranslation } from "react-i18next";

import { useStore } from "@tanstack/react-form";
import assetsIcon from "assets/assets.svg";
import { RouterLinkButton } from "components/router/RouterLinkButton";
import { useUploadLayerForm } from "hooks/layerHooks";
import { JsonEditor } from "json-edit-react";
import type { FormOnSubmit } from "types/form";
import type { UploadLayer } from "types/layers";

import { Button } from "@/components/ui/button";

interface Props {
  title: string;
  submitText: string;
  item: UploadLayer;
  onSubmit: ({
    value,
  }: Parameters<FormOnSubmit<UploadLayer>>[0]) => Promise<boolean>;
}

export function LayerCreateForm(props: Props) {
  const { title, submitText, item: layer, onSubmit } = props;
  const { t } = useTranslation();
  const [isDragging, setIsDragging] = useState(false);
  const { AppField, handleSubmit, store, setFieldValue } = useUploadLayerForm(
    onSubmit,
    layer
  );
  const isFormValid = useStore(store, (state) => state.isFormValid);

  function onDragOver(event: DragEvent<HTMLFormElement>) {
    if (!event.dataTransfer.types.includes("Files")) return;
    event.preventDefault();
    setIsDragging(true);
  }

  function onDragLeave(event: DragEvent<HTMLFormElement>) {
    if (
      event.relatedTarget instanceof Node &&
      event.currentTarget.contains(event.relatedTarget)
    )
      return;
    setIsDragging(false);
  }

  function onDrop(event: DragEvent<HTMLFormElement>) {
    if (!event.dataTransfer.files.length) return;
    if (!event.defaultPrevented) {
      event.preventDefault();
      setFieldValue("file", event.dataTransfer.files[0]);
    }
    setIsDragging(false);
  }

  return (
    <form
      className="relative grid auto-rows-min grid-cols-3 gap-4 p-4"
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (isFormValid) void handleSubmit();
      }}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <header className="col-span-full flex flex-wrap items-center gap-2">
        <h1 className="me-auto text-xl font-semibold">{title}</h1>
        <RouterLinkButton to="..">
          {t("label.cancel", { defaultValue: "Cancel" })}
        </RouterLinkButton>
        <Button type="submit">{submitText}</Button>
      </header>
      <AppField name="layerName">
        {({ TextField }) => (
          <TextField
            name="layerName"
            className="col-span-2"
            label={t("label.key", { defaultValue: "Layer identification" })}
          />
        )}
      </AppField>
      <AppField name="layerLabel">
        {({ TextField }) => (
          <TextField
            name="layerLabel"
            label={t("label.name", { defaultValue: "Name" })}
          />
        )}
      </AppField>
      <AppField name="file">
        {({ SimpleFileUpload }) => (
          <SimpleFileUpload
            name="file"
            label={t("label.file", { defaultValue: "File" })}
            className="col-span-full"
            accept="application/vnd.sqlite3"
          />
        )}
      </AppField>
      <AppField name="metadata">
        {({ setValue, state }) => (
          <section className="col-span-full">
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
      {isDragging && (
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-background/70 p-4 text-center text-lg font-bold text-primary backdrop-blur-sm">
          <img src={assetsIcon} alt="" className="size-16" />
          Drop een GeoPackage of Tiff om te uploaden
        </div>
      )}
    </form>
  );
}
