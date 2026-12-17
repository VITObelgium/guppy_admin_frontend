import { type ComponentProps, type ReactNode, useId } from "react";
import { useTranslation } from "react-i18next";

import { useStore } from "@tanstack/react-form";
import { useFieldContext } from "hooks/formHooks";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import {
  SelectContent,
  Select as SelectControl,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Props<V extends string | number>
  extends Omit<
    ComponentProps<typeof SelectControl<V, boolean>>,
    "value" | "defaultValue" | "items"
  > {
  items?: ReadonlyArray<{ value: V; label: string; disabled?: boolean }>;
  size?: ComponentProps<typeof SelectTrigger>["size"];
  label?: ReactNode;
  helperText?: ReactNode;
  linked?: ReadonlyArray<Record<string, unknown>>;
  fullWidth?: boolean;
  className?: string;
  placeholder?: string;
  onBlur?: ComponentProps<typeof SelectTrigger>["onBlur"];
}

export function Select<V extends string | number>(props: Props<V>) {
  const {
    name,
    id,
    children,
    size,
    onValueChange,
    onBlur,
    helperText,
    label,
    required,
    fullWidth = true,
    multiple = false,
    className,
    linked = [],
    placeholder,
    items,
    ...selectProps
  } = props;
  const { t } = useTranslation();
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const { handleBlur, handleChange, store } = useFieldContext<V | V[] | null>();
  const { value, meta } = useStore(store);
  const isError = meta.isTouched && meta.errors.length > 0;
  const showMixedValue =
    !meta.isDirty && linked.some((item) => item[name ?? ""] !== value);

  if (!name) throw Error("Please provide a name");
  return (
    <Field
      data-invalid={isError}
      className={className}
      onClick={(event) => event.stopPropagation()}
    >
      {label != null && (
        <FieldLabel htmlFor={controlId}>
          {label}
          {required && <span aria-hidden="true">*</span>}
        </FieldLabel>
      )}
      <SelectControl<V, boolean>
        {...selectProps}
        name={name}
        required={required}
        multiple={multiple}
        items={items}
        value={value === "" || value == null ? (multiple ? [] : null) : value}
        onValueChange={(next, details) => {
          handleChange(next);
          onValueChange?.(next, details);
        }}
      >
        <SelectTrigger
          id={controlId}
          size={size}
          className={
            fullWidth ? "group/select relative w-full" : "group/select relative"
          }
          aria-invalid={isError || undefined}
          aria-describedby={
            isError || helperText ? `${controlId}-description` : undefined
          }
          onBlur={(event) => {
            handleBlur();
            onBlur?.(event);
          }}
        >
          <SelectValue
            placeholder={placeholder}
            className={
              showMixedValue
                ? "opacity-0 group-focus/select:opacity-100 group-data-popup-open/select:opacity-100"
                : undefined
            }
          />
          {showMixedValue && (
            <span className="pointer-events-none absolute inset-s-3 text-muted-foreground group-focus/select:hidden group-data-popup-open/select:hidden">
              ({t("label.multiple", { defaultValue: "Multiple" })})
            </span>
          )}
        </SelectTrigger>
        <SelectContent>
          {children ??
            items?.map((item) => (
              <SelectItem
                key={item.value}
                value={item.value}
                disabled={item.disabled}
              >
                {item.label}
              </SelectItem>
            ))}
        </SelectContent>
      </SelectControl>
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
