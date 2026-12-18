import type { ComponentProps } from "react";

import { useStore } from "@tanstack/react-form";
import { useFieldContext } from "hooks/formHooks";

import { Input } from "@/components/ui/input";

interface Props
  extends Omit<ComponentProps<typeof Input>, "value" | "defaultValue"> {}

export function InputBase(props: Props) {
  const { name, onChange, onBlur, type, ...inputProps } = props;
  const { handleBlur, handleChange, store } = useFieldContext<
    number | string
  >();
  const { value, meta } = useStore(store);
  const isError = meta.isTouched && meta.errors.length > 0;

  if (!name) throw Error("Please provide a name");
  return (
    <Input
      {...inputProps}
      name={name}
      aria-invalid={isError || undefined}
      type={type}
      value={value ?? ""}
      onChange={(event) => {
        const next = event.currentTarget.value;
        handleChange(
          type === "number" && next !== "" ? Number.parseFloat(next) : next
        );
        onChange?.(event);
      }}
      onBlur={(event) => {
        handleBlur();
        onBlur?.(event);
      }}
    />
  );
}
