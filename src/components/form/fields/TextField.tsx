import {
  type ChangeEvent,
  type FocusEvent,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  useId,
} from "react";
import { useTranslation } from "react-i18next";

import { useStore } from "@tanstack/react-form";
import { useFieldContext } from "hooks/formHooks";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface Props extends HTMLAttributes<HTMLInputElement | HTMLTextAreaElement> {
  name?: string;
  label?: ReactNode;
  helperText?: ReactNode;
  endAdornment?: ReactNode;
  linked?: ReadonlyArray<Record<string, unknown>>;
  disableVisualLinked?: boolean;
  type?: InputHTMLAttributes<HTMLInputElement>["type"];
  autoComplete?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  min?: number | string;
  max?: number | string;
  step?: number | string;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  multiline?: boolean;
  rows?: number;
  onChange?: (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => void;
}

export function TextField(props: Props) {
  const {
    name = "",
    id,
    onChange,
    onBlur,
    label,
    helperText,
    endAdornment,
    type,
    linked = [],
    disableVisualLinked = false,
    className,
    multiline,
    rows,
    min,
    max,
    step,
    pattern,
    ...inputProps
  } = props;
  const { t } = useTranslation();
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const { handleBlur, handleChange, store } = useFieldContext<
    number | string | null
  >();
  const { value, meta } = useStore(store);
  const isError = meta.isTouched && meta.errors.length > 0;
  const showMixedValue =
    !disableVisualLinked &&
    !meta.isDirty &&
    linked.some((item) => item[name] !== value);

  function onInputChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const next = event.currentTarget.value;
    handleChange(
      type === "number" && next !== "" ? Number.parseFloat(next) : next
    );
    onChange?.(event);
  }

  function onInputBlur(
    event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    handleBlur();
    onBlur?.(event);
  }

  const controlProps = {
    ...inputProps,
    id: controlId,
    name,
    value: value ?? "",
    onChange: onInputChange,
    onBlur: onInputBlur,
    "aria-invalid": isError || undefined,
    "aria-describedby":
      isError || helperText
        ? `${controlId}-description`
        : inputProps["aria-describedby"],
    className: showMixedValue
      ? "not-focus:text-transparent not-focus:placeholder:text-transparent"
      : undefined,
  };
  const control = multiline ? (
    <Textarea {...controlProps} rows={rows} />
  ) : (
    <Input
      {...controlProps}
      type={type}
      min={min}
      max={max}
      step={step}
      pattern={pattern}
    />
  );

  return (
    <Field data-invalid={isError} className={className}>
      {label != null && (
        <FieldLabel htmlFor={controlId}>
          {label}
          {inputProps.required && <span aria-hidden="true">*</span>}
        </FieldLabel>
      )}
      {endAdornment || showMixedValue ? (
        <div className="relative flex min-w-0 items-center gap-1">
          {control}
          {showMixedValue && (
            <span className="pointer-events-none absolute inset-s-3 top-2 text-sm text-muted-foreground in-focus-within:hidden">
              ({t("label.multiple", { defaultValue: "Multiple" })})
            </span>
          )}
          {endAdornment}
        </div>
      ) : (
        control
      )}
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
