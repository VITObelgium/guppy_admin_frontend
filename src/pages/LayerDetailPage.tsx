import { Suspense } from "react";
import { styled } from "@mui/material";
import { enqueueSnackbar } from "notistack";
import { ErrorBoundary } from "react-error-boundary";

import { useTranslation } from "react-i18next";

import { useLayer, useUpdateLayer } from "hooks/layerHooks";

import type { FormOnSubmit } from "types/form";
import type { Layer } from "types/layers";
import { PageBase } from "layout/PageBase";
import { LabeledRetryErrorFallback } from "components/boundary/LabeledRetryErrorFallback";
import { LayerForm } from "components/form/layer/LayerForm";

interface Props {
  name: string;
}

export function LayerDetailPage(props: Props) {
  const { t } = useTranslation();

  return (
    <Styles>
      <ErrorBoundary
        fallbackRender={(errorProps) => (
          <LabeledRetryErrorFallback
            {...errorProps}
            label={t("error.unableToLoadData", {
              defaultValue: "Unable to load data",
            })}
          />
        )}
      >
        <Suspense>
          <DataLoader {...props} />
        </Suspense>
      </ErrorBoundary>
    </Styles>
  );
}

function DataLoader(props: Props) {
  const { name } = props;
  const { t } = useTranslation();
  const { data: item } = useLayer(name);
  const { mutateAsync: update } = useUpdateLayer();

  async function onSubmit({ value }: Parameters<FormOnSubmit<Layer>>[0]) {
    await update(value, {
      onSuccess: () => {
        enqueueSnackbar(
          t("message.layerUpdated", {
            defaultValue: 'Layer "{{name}}" updated',
            name: value.layerName,
          }),
          {
            variant: "success",
          }
        );
      },
    });
    return value !== undefined;
  }

  return (
    <LayerForm
      item={item}
      title={t("label.editLayer", {
        defaultValue: "Edit layer: {{name}}",
        name: item.layerName,
      })}
      submitText={t("label.save", { defaultValue: "Save" })}
      onSubmit={onSubmit}
    />
  );
}

const Styles = styled(PageBase)`
  & > form {
    display: grid;
    grid-auto-rows: min-content;
    grid-template-columns: 1fr 1fr 1fr 1fr;
    align-items: start;
    gap: ${({ theme }) => theme.spacing(2)};
    padding: ${({ theme }) => theme.spacing(2, 2)};

    & > .title {
      display: flex;
      gap: ${({ theme }) => theme.spacing(1)};
      & > span {
        flex: 1;
        align-self: center;
      }
    }
    & > .span-2 {
      grid-column-end: span 2;
    }
    & > .span-all {
      grid-column-end: span 4;
    }
    & > .row-span-4 {
      grid-row-end: span 4;
    }
    & > .row-span-5 {
      grid-row-end: span 5;
    }
    & > .row-span-6 {
      grid-row-end: span 6;
    }
    & > .row-span-7 {
      grid-row-end: span 7;
    }
  }
`;
