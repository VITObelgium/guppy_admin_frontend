import type { ComponentPropsWithRef } from "react";

import { createLink, type LinkComponent } from "@tanstack/react-router";

import { TabsTrigger } from "@/components/ui/tabs";

interface Props
  extends ComponentPropsWithRef<"a">,
    Pick<ComponentPropsWithRef<typeof TabsTrigger>, "disabled" | "value"> {}

function TabLink({ children, className, disabled, value, ...props }: Props) {
  return (
    <TabsTrigger
      render={<a {...props} />}
      nativeButton={false}
      className={className}
      disabled={disabled}
      value={value}
    >
      {children}
    </TabsTrigger>
  );
}

const CreatedTabLink = createLink(TabLink);

export const RouterTabButton: LinkComponent<typeof TabLink> =
  function RouterTabButton(props) {
    return (
      <CreatedTabLink
        preload="intent"
        activeOptions={{ includeSearch: false }}
        {...props}
      />
    );
  };
