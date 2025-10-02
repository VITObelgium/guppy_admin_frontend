import { HTMLAttributes, ReactNode } from "react";
import { Refresh } from "@mui/icons-material";
import {
  IconButton,
  IconButtonProps,
  styled,
  Tooltip,
  Typography,
} from "@mui/material";
import { isAxiosError } from "axios";
import { FallbackProps } from "react-error-boundary";

import { useTranslation } from "react-i18next";
import { useQueryErrorResetBoundary } from "@tanstack/react-query";

interface Props
  extends Omit<HTMLAttributes<HTMLDivElement>, "color">,
    FallbackProps {
  label: ReactNode;
  color?: IconButtonProps["color"];
  direction?: "row" | "column";
}

export function LabeledRetryErrorFallback(props: Props) {
  const {
    color = "default",
    direction = "column",
    label,
    resetErrorBoundary,
    className,
    error,
    ...divProps
  } = props;
  const { reset } = useQueryErrorResetBoundary();
  const { t } = useTranslation();
  const parsedMessage = isAxiosError(error)
    ? error.response?.data.message || label
    : label;

  function onClick() {
    reset();
    resetErrorBoundary();
  }

  return (
    <Styled {...divProps} className={`${className} ${direction}`}>
      <Typography color={color}>{parsedMessage}</Typography>
      <Tooltip
        title={t("label.retry", {
          defaultValue: "Retry",
        })}
      >
        <IconButton onClick={onClick} color={color}>
          <Refresh />
        </IconButton>
      </Tooltip>
    </Styled>
  );
}

const Styled = styled("div")`
  display: inline-flex;
  flex-direction: column;
  align-items: center;

  &.row {
    flex-direction: row;
  }
`;
