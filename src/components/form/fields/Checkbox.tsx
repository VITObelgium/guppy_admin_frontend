import { type ComponentProps, type ReactNode, useId } from "react";

import { useStore } from "@tanstack/react-form";
import { useFieldContext } from "hooks/formHooks";

import { Checkbox as CheckboxControl } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";

interface Props
  extends Omit<
    ComponentProps<typeof CheckboxControl>,
    "checked" | "defaultChecked" | "className"
  > {
  label?: ReactNode;
  className?: string;
  helperText?: ReactNode;
  labelPlacement?: "start" | "end" | "top" | "bottom";
}

export function Checkbox(props: Props) {
  const {
    name,
    id,
    label,
    labelPlacement = "end",
    helperText,
    className,
    onCheckedChange,
    onBlur,
    ...controlProps
  } = props;
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const { handleBlur, handleChange, store } = useFieldContext<boolean>();
  const { value, meta } = useStore(store);
  const isError = meta.isTouched && meta.errors.length > 0;
  const labelFirst = labelPlacement === "start" || labelPlacement === "top";
  const vertical = labelPlacement === "top" || labelPlacement === "bottom";
  const fieldLabel = label != null && (
    <FieldLabel htmlFor={controlId}>{label}</FieldLabel>
  );

  if (!name) throw Error("Please provide a name");
  return (
    <Field data-invalid={isError} className={className}>
      <div
        className={
          vertical
            ? "flex flex-col items-start gap-2"
            : "flex items-center gap-2"
        }
      >
        {labelFirst && fieldLabel}
        <CheckboxControl
          {...controlProps}
          id={controlId}
          name={name}
          aria-invalid={isError || undefined}
          aria-describedby={
            isError || helperText
              ? `${controlId}-description`
              : controlProps["aria-describedby"]
          }
          checked={value}
          onCheckedChange={(checked, details) => {
            handleChange(checked);
            onCheckedChange?.(checked, details);
          }}
          onBlur={(event) => {
            handleBlur();
            onBlur?.(event);
          }}
        />
        {!labelFirst && fieldLabel}
      </div>
      {isError ? (
        <FieldError id={`${controlId}-description`} errors={meta.errors} />
      ) : (
        helperText && (
          <FieldDescription id={`${controlId}-description`}>
            {helperText}
          </FieldDescription>
        )
      )}
    </Field>
  );
}
