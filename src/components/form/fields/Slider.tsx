import { type ComponentProps, type ReactNode, useId } from "react";

import { useStore } from "@tanstack/react-form";
import { useFieldContext } from "hooks/formHooks";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Slider as SliderControl } from "@/components/ui/slider";

interface Props
  extends Omit<ComponentProps<typeof SliderControl>, "value" | "defaultValue"> {
  label?: ReactNode;
  helperText?: ReactNode;
  fullWidth?: boolean;
}

export function Slider(props: Props) {
  const {
    id,
    label,
    onValueChange,
    onValueCommitted,
    onBlur,
    helperText,
    fullWidth,
    ...sliderProps
  } = props;
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const { handleBlur, handleChange, store } = useFieldContext<
    number | readonly number[]
  >();
  const { value, meta } = useStore(store);
  const isError = meta.isTouched && meta.errors.length > 0;

  function toFieldValue(next: number | readonly number[]) {
    return typeof value === "number" && typeof next !== "number"
      ? next[0]
      : next;
  }

  // The shadcn wrapper uses array length to determine how many thumbs to render.
  const sliderValue = typeof value === "number" ? [value] : value;

  return (
    <Field data-invalid={isError} className={fullWidth ? undefined : "w-auto"}>
      {label != null && (
        <FieldLabel id={`${controlId}-label`}>{label}</FieldLabel>
      )}
      <SliderControl
        {...sliderProps}
        id={controlId}
        aria-labelledby={
          label != null ? `${controlId}-label` : sliderProps["aria-labelledby"]
        }
        aria-describedby={
          isError || helperText
            ? `${controlId}-description`
            : sliderProps["aria-describedby"]
        }
        aria-invalid={isError || undefined}
        value={sliderValue}
        onValueChange={(next, details) => {
          const fieldValue = toFieldValue(next);
          handleChange(fieldValue);
          onValueChange?.(fieldValue, details);
        }}
        onValueCommitted={(next, details) =>
          onValueCommitted?.(toFieldValue(next), details)
        }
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
