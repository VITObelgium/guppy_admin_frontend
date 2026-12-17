import type { HTMLAttributes, ReactNode } from "react";
import { RotateCw } from "lucide-react";
import { useTranslation } from "react-i18next";

import { useQueryErrorResetBoundary } from "@tanstack/react-query";

import { isAxiosError } from "axios";
import type { FallbackProps } from "react-error-boundary";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface Props extends HTMLAttributes<HTMLDivElement>, FallbackProps {
  label: ReactNode;
  direction?: "row" | "column";
}

export function LabeledRetryErrorFallback(props: Props) {
  const {
    direction = "column",
    label,
    resetErrorBoundary,
    className,
    error,
    ...divProps
  } = props;
  const { reset } = useQueryErrorResetBoundary();
  const { t } = useTranslation();
  const retryLabel = t("label.retry", { defaultValue: "Retry" });
  const parsedMessage = isAxiosError<{ message?: string }>(error)
    ? error.response?.data?.message || label
    : label;

  function onClick() {
    reset();
    resetErrorBoundary();
  }

  return (
    <div
      {...divProps}
      className={`inline-flex items-center gap-1 ${direction === "row" ? "flex-row" : "flex-col"} ${className ?? ""}`}
    >
      <div role="alert" className="whitespace-normal">
        {parsedMessage}
      </div>
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={retryLabel}
              onClick={onClick}
            />
          }
        >
          <RotateCw className="fill-none" />
        </TooltipTrigger>
        <TooltipContent>{retryLabel}</TooltipContent>
      </Tooltip>
    </div>
  );
}
