import { Suspense } from "react";
import { useTranslation } from "react-i18next";

import { useNavigate } from "@tanstack/react-router";

import { LabeledRetryErrorFallback } from "components/boundary/LabeledRetryErrorFallback";
import { LayerCreateForm } from "components/form/layer/LayerCreateForm";
import { useNewUploadLayer, useUploadLayer } from "hooks/layerHooks";
import { PageBase } from "layout/PageBase";
import { ErrorBoundary } from "react-error-boundary";
import { toast } from "sonner";
import type { FormOnSubmit } from "types/form";
import type { UploadLayer } from "types/layers";

import { Spinner } from "@/components/ui/spinner";

export function LayerNewPage() {
  const { t } = useTranslation();

  return (
    <PageBase className="grid bg-background">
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
        <Suspense
          fallback={
            <Spinner
              className="m-4 fill-none"
              aria-label={t("label.loading")}
            />
          }
        >
          <DataLoader />
        </Suspense>
      </ErrorBoundary>
    </PageBase>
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
          return toast.error(
            t("error.oopsSomethingWentWrong", {
              defaultValue: "Oops, something went wrong",
            })
          );
        toast.success(
          t("message.layerCreated", {
            defaultValue: 'Layer "{{layerName}}" created',
            layerName: value.layerName,
          })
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
