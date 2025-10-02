import { Map } from "@mui/icons-material";
import {
  Button,
  FormControlLabel,
  InputAdornment,
  Radio,
  RadioGroup,
  styled,
  TextField,
  Typography,
} from "@mui/material";
import { useStore } from "@tanstack/react-form";
import { JsonEditor } from "json-edit-react";

import { useTranslation } from "react-i18next";

import { useLayerForm, useMapLayerType } from "hooks/layerHooks";
import { useThemeContext } from "hooks/mediaHooks";

import type { FormOnSubmit, FormOnSubmitInvalid } from "types/form";
import type { Layer } from "types/layers";
import { CopyToClipboard } from "components/layer/CopyToClipboard";
import { DeleteLayerIconButton } from "components/layer/DeleteLayerIconButton";
import { LayerStatsLayer } from "components/map/LayerStatsLayer";
import { MapContent } from "components/map/MapContent";
import { SelectedLayer } from "components/map/SelectedLayer";
import { RouterLinkButton } from "components/router/RouterLinkButton";

interface Props {
  title: string;
  submitText: string;
  item: Layer;
  onSubmit: ({ value }: Parameters<FormOnSubmit<Layer>>[0]) => Promise<boolean>;
}

export function LayerForm(props: Props) {
  const { title, submitText, item: layer, onSubmit } = props;
  const { t } = useTranslation();
  const { themeColorMode: mode } = useThemeContext();
  const { mapLayerTypeToURL } = useMapLayerType();
  const formApi = useLayerForm(onSubmit, layer, onInvalid);
  const { AppField, handleSubmit, setFieldValue, store } = formApi;
  const { isFormValid, isDirty } = useStore(store);

  function onInvalid({ formApi }: Parameters<FormOnSubmitInvalid<Layer>>[0]) {
    const { errors } = formApi.state;
    if (errors.length < 0) return handleSubmit();
    return errors;
  }

  return (
    <Styles
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (isFormValid) handleSubmit();
        onInvalid({ formApi, value: formApi.state.values, meta: undefined });
      }}
    >
      <Typography variant="h5" className="span-all title">
        <span>{title}</span>
        <RouterLinkButton to=".." color="secondary">
          {isDirty
            ? t("label.cancel", {
                defaultValue: "Cancel",
              })
            : t("label.close", {
                defaultValue: "Close",
              })}
        </RouterLinkButton>
        <Button variant="contained" color="secondary" type="submit">
          {submitText}
        </Button>
      </Typography>
      <AppField name="layerName">
        {({ TextField }) => (
          <TextField
            name="layerName"
            label={t("label.key", {
              defaultValue: "Layer identification",
            })}
            disabled={layer.id > 0}
          />
        )}
      </AppField>
      <AppField name="label">
        {({ TextField }) => (
          <TextField
            name="label"
            label={t("label.name", {
              defaultValue: "Name",
            })}
          />
        )}
      </AppField>
      {layer.id > 0 && (
        <MapContent className="map-view span-2 row-span-7">
          <SelectedLayer layer={layer} />
          <LayerStatsLayer layerName={layer.layerName} />
        </MapContent>
      )}
      <TextField
        className="span-2"
        label={t("label.url", {
          defaultValue: "URL",
        })}
        value={mapLayerTypeToURL(layer)}
        slotProps={{
          htmlInput: { readOnly: true },
          input: {
            endAdornment: (
              <InputAdornment position="end">
                <CopyToClipboard
                  tooltip=""
                  copyText={mapLayerTypeToURL(layer)}
                />
              </InputAdornment>
            ),
          },
        }}
      />
      <AppField name="filePath">
        {({ TextField, state }) => (
          <TextField
            name="filePath"
            label={t("label.path", {
              defaultValue: "File location",
            })}
            className="span-2"
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <CopyToClipboard tooltip="" copyText={state.value} />
                  </InputAdornment>
                ),
              },
            }}
          />
        )}
      </AppField>
      <AppField name="dataPath">
        {({ TextField, state }) => (
          <TextField
            name="dataPath"
            label={t("label.dataPath", {
              defaultValue: "Data path",
            })}
            className="span-2"
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <CopyToClipboard tooltip="" copyText={state.value} />
                  </InputAdornment>
                ),
              },
            }}
          />
        )}
      </AppField>
      <RadioGroup
        row
        onChange={(_e, value) => {
          if (value === "rgb") setFieldValue("isMbtile", false);
          else setFieldValue("isRgb", false);
        }}
      >
        <AppField name="isRgb">
          {({ setValue, state }) => (
            <FormControlLabel
              value="rgb"
              label={t("label.type_RGB", {
                defaultValue: "RGB",
              })}
              control={<Radio />}
              checked={state.value}
              onChange={(_e, checked) => setValue(checked)}
            />
          )}
        </AppField>
        <AppField name="isMbtile">
          {({ setValue, state }) => (
            <FormControlLabel
              value="mbtile"
              label={t("label.type_MBTile", {
                defaultValue: "MBTile",
              })}
              control={<Radio />}
              checked={state.value}
              onChange={(_e, checked) => setValue(checked)}
            />
          )}
        </AppField>
      </RadioGroup>
      <RouterLinkButton
        to="/maps"
        color="secondary"
        search={(prev) => ({
          ...prev,
          sl: [layer.id],
          bgl: mode == "dark" ? 1 : 2,
        })}
        sx={{ justifySelf: "end", alignSelf: "center" }}
        size="small"
        startIcon={<Map fontSize="small" />}
      >
        {t("label.viewOnMap", {
          defaultValue: "View on map",
        })}
      </RouterLinkButton>
      <AppField name="metadata">
        {({ setValue, state }) => (
          <div className="span-2">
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
      <DeleteLayerIconButton
        name={layer.layerName}
        className="span-all"
        sx={{ alignSelf: "end", justifySelf: "end" }}
      />
    </Styles>
  );
}

const Styles = styled("form")`
  & > .map-view {
    border-radius: 8px;
  }
`;
