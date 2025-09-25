import { Suspense } from "react";
import { styled } from "@mui/material";
import { ErrorBoundary } from "react-error-boundary";

import { useTranslation } from "react-i18next";

import { useLayer } from "hooks/layerHooks";

import type { FormOnSubmit } from "types/form";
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
            label={t("error.unableToLoadData")}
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

  async function onSubmit({ value }: Parameters<FormOnSubmit<Layer>>[0]) {
    return value !== undefined;
  }

  return (
    <LayerForm
      item={item}
      title={t("label.editLayer", { name: item.layerName })}
      submitText={t("label.save")}
      onSubmit={onSubmit}
    />
  );
}

const Styles = styled(PageBase)`
  & > form {
    align-self: flex-start;
    display: grid;
    grid-template-rows: 64px;
    grid-template-columns: 1fr 1fr 1fr;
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
    & > .span-all {
      grid-column-end: span 3;
    }
  }
`;
