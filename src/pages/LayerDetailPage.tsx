import { Suspense } from "react";
import { useTranslation } from "react-i18next";

import { LabeledRetryErrorFallback } from "components/boundary/LabeledRetryErrorFallback";
import { LayerForm } from "components/form/layer/LayerForm";
import { useLayer, useUpdateLayer } from "hooks/layerHooks";
import { PageBase } from "layout/PageBase";
import { ErrorBoundary } from "react-error-boundary";
import { toast } from "sonner";
import type { FormOnSubmit } from "types/form";
import type { Layer } from "types/layers";

import { Spinner } from "@/components/ui/spinner";

interface Props {
  name: string;
}

export function LayerDetailPage(props: Props) {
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
          <DataLoader {...props} />
        </Suspense>
      </ErrorBoundary>
    </PageBase>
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
        toast.success(
          t("message.layerUpdated", {
            defaultValue: 'Layer "{{name}}" updated',
            name: value.layerName,
          })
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
