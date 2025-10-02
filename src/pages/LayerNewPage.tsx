import { Suspense } from "react";
import { styled } from "@mui/material";
import { enqueueSnackbar } from "notistack";
import { ErrorBoundary } from "react-error-boundary";

import { useTranslation } from "react-i18next";
import { useNavigate } from "@tanstack/react-router";

import { useNewUploadLayer, useUploadLayer } from "hooks/layerHooks";

import type { FormOnSubmit } from "types/form";
import type { UploadLayer } from "types/layers";
import { PageBase } from "layout/PageBase";
import { LabeledRetryErrorFallback } from "components/boundary/LabeledRetryErrorFallback";
import { LayerCreateForm } from "components/form/layer/LayerCreateForm";

export function LayerNewPage() {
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
          <DataLoader />
        </Suspense>
      </ErrorBoundary>
    </Styles>
  );
}

function DataLoader() {
  const { t } = useTranslation();
  const newLayer = useNewUploadLayer();
  const { mutateAsync: create } = useUploadLayer();
  const navigate = useNavigate({ from: "/layers/new" });

  async function onSubmit({ value }: Parameters<FormOnSubmit<UploadLayer>>[0]) {
    await create(value, {
      onSuccess: (created: boolean) => {
        if (!created)
          return enqueueSnackbar(
            t("error.oopsSomethingWentWrong", {
              defaultValue: "Oops, something went wrong",
            }),
            {
              variant: "error",
            }
          );
        enqueueSnackbar(
          t("message.layerCreated", {
            defaultValue: 'Layer "{{layerName}}" created',
            layerName: value.layerName,
          }),
          { variant: "success" }
        );
        navigate({
          to: `/layers/${value.layerName}`,
          search: (prev) => prev,
        });
      },
    });

    return value !== undefined;
  }

  return (
    <LayerCreateForm
      item={newLayer}
      onSubmit={onSubmit}
      title={t("label.createLayer", { defaultValue: "Create layer" })}
      submitText={t("label.create", { defaultValue: "Create" })}
    />
  );
}

const Styles = styled(PageBase)`
  & > form {
    display: grid;
    grid-auto-rows: min-content;
    grid-template-columns: 1fr 1fr 1fr;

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
      grid-column-end: span 3;
    }
  }
`;
