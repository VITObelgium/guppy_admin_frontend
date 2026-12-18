import type { ComponentPropsWithRef } from "react";

import { cn } from "@/lib/utils";

interface Props extends ComponentPropsWithRef<"main"> {}

export function PageBase(props: Props) {
  const { className, ...mainProps } = props;
  return (
    <main
      className={cn(
        "page-base relative min-h-0 flex-1 overflow-auto bg-card",
        className
      )}
      {...mainProps}
    />
  );
}
