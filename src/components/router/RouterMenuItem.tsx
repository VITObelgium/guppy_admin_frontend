import type { ComponentPropsWithRef } from "react";

import { createLink, type LinkComponent } from "@tanstack/react-router";

import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

interface Props
  extends ComponentPropsWithRef<"a">,
    Pick<
      ComponentPropsWithRef<typeof DropdownMenuItem>,
      "closeOnClick" | "disabled" | "inset" | "label" | "variant"
    > {}

function MenuLink({
  children,
  className,
  closeOnClick,
  disabled,
  inset,
  label,
  variant,
  ...props
}: Props) {
  return (
    <DropdownMenuItem
      render={<a {...props} />}
      nativeButton={false}
      className={className}
      closeOnClick={closeOnClick}
      disabled={disabled}
      inset={inset}
      label={label}
      variant={variant}
    >
      {children}
    </DropdownMenuItem>
  );
}

const CreatedMenuLink = createLink(MenuLink);

export const RouterMenuItem: LinkComponent<typeof MenuLink> =
  function RouterMenuItem(props) {
    return <CreatedMenuLink preload="intent" {...props} />;
  };
