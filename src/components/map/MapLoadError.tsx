import { RotateCw } from "lucide-react";
import { useTranslation } from "react-i18next";

import { useQueryErrorResetBoundary } from "@tanstack/react-query";

import { isAxiosError } from "axios";
import type { FallbackProps } from "react-error-boundary";

import { Button } from "@/components/ui/button";

interface Props extends FallbackProps {
  label: string;
}

export function MapLoadError(props: Props) {
  const { error, label, resetErrorBoundary } = props;
  const { reset } = useQueryErrorResetBoundary();
  const { t } = useTranslation();
  const message = isAxiosError<{ message?: string }>(error)
    ? error.response?.data.message || label
    : label;

  function onRetry() {
    reset();
    resetErrorBoundary();
  }

  return (
    <div className="flex items-center justify-between gap-3 rounded-md border bg-background px-3 py-2 text-sm text-foreground">
      <p role="alert">{message}</p>
      <Button type="button" variant="outline" size="sm" onClick={onRetry}>
        <RotateCw aria-hidden="true" className="fill-none" />
        {t("label.retry", { defaultValue: "Retry" })}
      </Button>
    </div>
  );
}
