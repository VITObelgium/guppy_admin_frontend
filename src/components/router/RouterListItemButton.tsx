import type { ComponentPropsWithRef } from "react";

import { createLink, type LinkComponent } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";

import { cn } from "@/lib/utils";

interface Props
  extends ComponentPropsWithRef<"a">,
    Pick<
      ComponentPropsWithRef<typeof Button>,
      "disabled" | "size" | "variant"
    > {}

function ListItemLink({
  children,
  className,
  disabled,
  size,
  variant = "ghost",
  ...props
}: Props) {
  return (
    <Button
      render={<a role="link" {...props} />}
      nativeButton={false}
      className={cn("w-full justify-start", className)}
      disabled={disabled}
      size={size}
      variant={variant}
    >
      {children}
    </Button>
  );
}

const CreatedListItemLink = createLink(ListItemLink);

export const RouterListItemButton: LinkComponent<typeof ListItemLink> =
  function RouterListItemButton(props) {
    return <CreatedListItemLink preload="intent" {...props} />;
  };
