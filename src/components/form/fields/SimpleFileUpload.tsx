import {
  type ChangeEvent,
  type DragEvent,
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

interface Props
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    | "type"
    | "value"
    | "defaultValue"
    | "onDrop"
    | "onDragOver"
    | "onDragLeave"
    | "onDragExit"
  > {
  label?: ReactNode;
  helperText?: ReactNode;
  linked?: ReadonlyArray<Record<string, unknown>>;
  disableVisualLinked?: boolean;
  onDrop?: (event: DragEvent<HTMLDivElement>) => void;
  onDragOver?: (event: DragEvent<HTMLDivElement>) => void;
  onDragLeave?: (event: DragEvent<HTMLDivElement>) => void;
  onDragExit?: (event: DragEvent<HTMLDivElement>) => void;
}

export function SimpleFileUpload(props: Props) {
  const {
    name,
    id,
    label,
    onChange,
    onBlur,
    helperText,
    linked = [],
    disableVisualLinked = false,
    className,
    multiple = false,
    onDrop: onParentDrop,
    onDragOver: onParentDragOver,
    onDragLeave,
    onDragExit,
    ...inputProps
  } = props;
  const { t } = useTranslation();
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const { handleBlur, handleChange, store } = useFieldContext<
    File | File[] | null
  >();
  const { value, meta } = useStore(store);
  const isError = meta.isTouched && meta.errors.length > 0;
  const showMixedValue =
    !disableVisualLinked &&
    !meta.isDirty &&
    linked.some((item) => item[name ?? ""] !== value);
  const filenames = Array.isArray(value)
    ? value.map((file) => file.name).join(", ")
    : value?.name;
  const chooseLabel = t("label.chooseAFile", { defaultValue: "Choose a file" });

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    const files = event.dataTransfer.files;
    if (!inputProps.disabled && files.length > 0) {
      handleChange(multiple ? Array.from(files) : files[0]);
    }
    onParentDrop?.(event);
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const files = event.currentTarget.files;
    if (files?.length) handleChange(multiple ? Array.from(files) : files[0]);
    onChange?.(event);
  }

  if (!name) throw Error("Please provide a name");
  return (
    <Field
      className={className}
      data-invalid={isError}
      data-disabled={inputProps.disabled || undefined}
      onDrop={onDrop}
      onDragOver={(event) => {
        event.preventDefault();
        onParentDragOver?.(event);
      }}
      onDragLeave={onDragLeave}
      onDragExit={onDragExit}
    >
      {label != null && (
        <FieldLabel htmlFor={controlId}>
          {label}
          {inputProps.required && <span aria-hidden="true">*</span>}
        </FieldLabel>
      )}
      <div className="relative flex min-h-10 items-center rounded-md border border-input px-3 text-sm focus-within:ring-2 focus-within:ring-ring">
        <span
          className="truncate"
          aria-hidden="true"
          title={filenames || chooseLabel}
        >
          {showMixedValue
            ? `(${t("label.multiple", { defaultValue: "Multiple" })})`
            : filenames || chooseLabel}
        </span>
        <Input
          {...inputProps}
          id={controlId}
          name={name}
          type="file"
          multiple={multiple}
          required={inputProps.required && !value}
          aria-required={inputProps.required}
          aria-label={
            label == null
              ? (inputProps["aria-label"] ?? chooseLabel)
              : inputProps["aria-label"]
          }
          aria-invalid={isError || undefined}
          aria-describedby={
            isError || helperText
              ? `${controlId}-description`
              : inputProps["aria-describedby"]
          }
          className="absolute inset-0 h-full cursor-pointer opacity-0"
          onChange={onFileChange}
          onBlur={(event) => {
            handleBlur();
            onBlur?.(event);
          }}
        />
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
