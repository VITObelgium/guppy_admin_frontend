import { type ComponentProps, type ReactNode, useId } from "react";

import { useStore } from "@tanstack/react-form";
import { useFieldContext } from "hooks/formHooks";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { RadioGroup as RadioGroupControl } from "@/components/ui/radio-group";

interface Props
  extends Omit<
    ComponentProps<typeof RadioGroupControl>,
    "value" | "defaultValue" | "className"
  > {
  className?: string;
  helperText?: ReactNode;
  label?: ReactNode;
  type?: "string" | "number";
  row?: boolean;
}

export function RadioGroup(props: Props) {
  const {
    name,
    id,
    onValueChange,
    onBlur,
    helperText,
    label,
    type = "string",
    row,
    className,
    ...groupProps
  } = props;
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const { handleBlur, handleChange, store } = useFieldContext<
    number | string | boolean
  >();
  const { value, meta } = useStore(store);
  const isError = meta.isTouched && meta.errors.length > 0;

  if (!name) throw Error("Please provide a name");
  return (
    <Field data-invalid={isError} className={className}>
      {label != null && (
        <FieldLabel id={`${controlId}-label`}>{label}</FieldLabel>
      )}
      <RadioGroupControl
        {...groupProps}
        id={controlId}
        name={name}
        className={
          row ? "flex flex-wrap items-center justify-center" : undefined
        }
        aria-labelledby={
          label != null ? `${controlId}-label` : groupProps["aria-labelledby"]
        }
        aria-describedby={
          isError || helperText
            ? `${controlId}-description`
            : groupProps["aria-describedby"]
        }
        aria-invalid={isError || undefined}
        value={String(value ?? "")}
        onValueChange={(next, details) => {
          const text = String(next);
          handleChange(
            type === "number"
              ? Number.parseFloat(text)
              : text === "true" || text === "false"
                ? text === "true"
                : text
          );
          onValueChange?.(next, details);
        }}
        onBlur={(event) => {
          handleBlur();
          onBlur?.(event);
        }}
      />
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
