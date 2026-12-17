import type { ComponentPropsWithRef } from "react";

import { createLink } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";

interface Props
  extends ComponentPropsWithRef<"a">,
    Pick<
      ComponentPropsWithRef<typeof Button>,
      "disabled" | "size" | "variant"
    > {}

function ButtonLink(props: Props) {
  const { children, className, disabled, size, variant, ...anchorProps } =
    props;
  return (
    <Button
      render={<a {...anchorProps} />}
      nativeButton={false}
      className={className}
      disabled={disabled}
      size={size}
      variant={variant}
    >
      {children}
    </Button>
  );
}

export const RouterLinkButton = createLink(ButtonLink);
