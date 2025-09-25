import { forwardRef } from "react";
import { Button, type ButtonProps } from "@mui/material";
import { createLink, type LinkComponent } from "@tanstack/react-router";

interface Props extends ButtonProps<"a"> {}

const CreatedForwardRef = forwardRef<HTMLAnchorElement, Props>((props, ref) => (
  <Button ref={ref} component="a" {...props} />
));

const CreatedButtonLinkComponent = createLink(CreatedForwardRef);

export const RouterLinkButton: LinkComponent<typeof CreatedForwardRef> = (
  props
) => {
  return <CreatedButtonLinkComponent preload={"intent"} {...props} />;
};
