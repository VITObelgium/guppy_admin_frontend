import { useState, type DragEvent } from "react";
import { Button, styled, Typography } from "@mui/material";
import { useStore } from "@tanstack/react-form";
import { JsonEditor } from "json-edit-react";

import { useTranslation } from "react-i18next";

import { useUploadLayerForm } from "hooks/layerHooks";

import type { FormOnSubmit, FormOnSubmitInvalid } from "types/form";
import type { UploadLayer } from "types/layers";
import assetsIcon from "assets/assets.svg";
import { RouterLinkButton } from "components/router/RouterLinkButton";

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
  const [dragState, setDragState] = useState<"none" | "over" | "over accept">(
    "none"
  );
  const formApi = useUploadLayerForm(onSubmit, layer, onInvalid);
  const { AppField, handleSubmit, store } = formApi;
  const { isFormValid } = useStore(store);

  function onInvalid({
    formApi,
  }: Parameters<FormOnSubmitInvalid<UploadLayer>>[0]) {
    const { errors } = formApi.state;
    if (errors.length < 0) return handleSubmit();
    return errors;
  }

  function onDragOver(event: DragEvent<HTMLFormElement | HTMLDivElement>) {
    event.preventDefault();
    setDragState("over");
  }

  function onDragExit(event: DragEvent<HTMLFormElement | HTMLDivElement>) {
    event.preventDefault();
    setDragState("none");
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    setDragState("none");
    return event;
  }

  return (
    <Styles
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (isFormValid) handleSubmit();
        onInvalid({ formApi, value: formApi.state.values, meta: undefined });
      }}
      onDragOver={onDragOver}
      className={`drag-${dragState}`}
    >
      <Typography variant="h5" className="span-all title">
        <span>{title}</span>
        <RouterLinkButton to=".." color="secondary">
          {t("label.cancel", {
            defaultValue: "Cancel",
          })}
        </RouterLinkButton>
        <Button variant="contained" type="submit" color="secondary">
          {submitText}
        </Button>
      </Typography>
      <AppField name="layerName">
        {({ TextField }) => (
          <TextField
            name="layerName"
            className="span-2"
            label={t("label.key", {
              defaultValue: "Layer identification",
            })}
          />
        )}
      </AppField>
      <AppField name="layerLabel">
        {({ TextField }) => (
          <TextField
            name="label"
            label={t("label.name", {
              defaultValue: "Name",
            })}
          />
        )}
      </AppField>
      <AppField name="file">
        {({ SimpleFileUpload }) => (
          <SimpleFileUpload
            name="file"
            label={t("label.file", {
              defaultValue: "File",
            })}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onDragExit={onDragExit}
            onDragLeave={onDragExit}
            className="span-all"
            slotProps={{
              inputLabel: { shrink: true },
              htmlInput: { accept: "application/vnd.sqlite3" },
            }}
          />
        )}
      </AppField>
      <AppField name="metadata">
        {({ setValue, state }) => (
          <div className="span-all">
            <Typography>
              {t("label.metadata", {
                defaultValue: "Metadata",
              })}
            </Typography>
            <JsonEditor
              className="span-all"
              data={state.value}
              setData={(updated) => {
                setValue(updated as { [key: string]: string });
              }}
            />
          </div>
        )}
      </AppField>
    </Styles>
  );
}

const Styles = styled("form")`
  & > .file-input {
    &:before {
      transition: background 220ms ease-out;
    }
    &:after {
      opacity: 0.3;
      transform: scale(0.65);
      transition:
        opacity 220ms ease-out,
        transform 220ms ease-out;
    }
  }
  &.drag-over > .file-input {
    position: unset;
    z-index: ${({ theme }) => theme.zIndex.modal};
    &:before {
      content: "";
      position: absolute;
      inset: 0;
      z-index: ${({ theme }) => theme.zIndex.modal + 2};
      background: rgba(255, 255, 255, 0.08);
      backdrop-filter: blur(4px) saturate(150%);
      background-clip: padding-box;
      isolation: isolate;
    }
    &:after {
      content: "Drop een GeoPackage of Tiff om te uploaden";
      position: absolute;
      inset: 0;
      z-index: ${({ theme }) => theme.zIndex.modal + 3};
      background: url("${assetsIcon}") no-repeat center;
      background-size: 64px 64px;
      display: flex;
      justify-content: center;
      align-items: center;
      text-align: center;
      padding-top: 84px;
      font-weight: 700;
      transform: scale(1);
      font-size: 1.1rem;
      color: ${({ theme }) => theme.palette.primary.main};
      pointer-events: none;
      opacity: 1;
      isolation: isolate;
    }
  }
`;
