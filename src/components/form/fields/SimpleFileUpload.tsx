import type { ChangeEvent, DragEvent } from "react";
import {
  Button,
  InputAdornment,
  TextField as MuiTextField,
  styled,
  type TextFieldProps,
} from "@mui/material";
import { useStore } from "@tanstack/react-form";

import { useTranslation } from "react-i18next";

import { useFieldContext } from "hooks/formHooks";

type Props = Omit<TextFieldProps, "type"> & {
  linked?: any[];
  disableVisualLinked?: true;
  multiple?: true;
};

export function SimpleFileUpload(props: Props) {
  const {
    name = "",
    onChange,
    onBlur,
    helperText,
    linked = [],
    disableVisualLinked = false,
    className = "",
    multiple = false,
    onDrop: onParentDrop,
    onDragOver: onParentDragOver,
    sx,
    ...textfieldProps
  } = props;
  const { t } = useTranslation();
  const { state, handleBlur, handleChange, store } = useFieldContext<
    File | File[] | null
  >();
  const { errors, isDirty, isError } = useStore(store, (state) => ({
    isError: state.meta.isTouched && (state.meta.errors?.length || 0) > 0,
    errors: state.meta.errors,
    isDirty: state.meta.isDirty,
  }));
  const hasEqualValues =
    linked.find((i) => i[name] !== state.value) === undefined;

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (event.dataTransfer && multiple) {
      const files = Array.from(event.dataTransfer.files);
      if (files && files.length > 0) handleChange(files);
    } else if (event.dataTransfer && !multiple) {
      const file = event.dataTransfer.files.item(0);
      if (file) handleChange(file);
    }
    if (onParentDrop !== undefined) onParentDrop(event);
  }

  if (!name) throw Error("Please provide a name");
  return (
    <Styles
      name={name}
      error={isError}
      type="file"
      onDrop={onDrop}
      onDragOver={onParentDragOver}
      className={`${className} file-input ${
        hasEqualValues ? "equal-values" : "different-values"
      } ${disableVisualLinked || isDirty ? "disable-visual-linked" : "linked"}`}
      onChange={(e: ChangeEvent<HTMLInputElement>) => {
        if (e.currentTarget && e.currentTarget.files)
          handleChange(e.currentTarget.files[0]);
        else handleChange(null);
        if (onChange !== undefined) onChange(e);
      }}
      onBlur={(e) => {
        handleBlur();
        if (onBlur !== undefined) onBlur(e);
      }}
      sx={{
        ...sx,
        "&.linked.different-values .MuiInputBase-root:after": {
          content: `'(${t("label.multiple", {
            defaultValue: "Multiple",
          })})'`,
        },
      }}
      placeholder={
        state.value && Array.isArray(state.value)
          ? state.value[0].name
          : state.value
            ? state.value.name
            : t("label.uploadFile", {
                defaultValue: "Upload file",
              })
      }
      helperText={
        isError ? errors.map((e) => e?.message || "").join(", ") : helperText
      }
      {...textfieldProps}
      title={
        state.value && Array.isArray(state.value)
          ? state.value[0].name
          : state.value
            ? state.value.name
            : t("label.chooseAFile", {
                defaultValue: "Choose a file",
              })
      }
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <Button>
                {state.value && Array.isArray(state.value)
                  ? state.value[0].name
                  : state.value
                    ? state.value.name
                    : t("label.chooseAFile", {
                        defaultValue: "Choose a file",
                      })}
              </Button>
            </InputAdornment>
          ),
        },
      }}
    />
  );
}

const Styles = styled(MuiTextField)`
  cursor: pointer;
  & > .MuiInputBase-root {
    position: relative;
    padding: ${({ theme }) => theme.spacing(1.5, 1, 1.5, 1)};
    & > .MuiInputAdornment-positionStart {
      width: calc(100% - ${({ theme }) => theme.spacing(2)});
    }
    & > input {
      position: absolute;
      inset: 0;
      opacity: 0;
      padding: ${({ theme }) => theme.spacing(2, 0)};
    }
  }
  &:not(.disable-visual-linked).different-values {
    & > .MuiInputBase-root {
      opacity: 0;
      &:after {
        display: inline-block;
        position: absolute;
        top: 0;
        bottom: 0;
        left: 0;
        right: 0;
        padding: ${({ theme }) => theme.spacing(1.07, 1.75)};
        text-align: left;
        color: ${({ theme }) => theme.palette.grey[500]};
      }
      &.Mui-focused:after {
        display: none;
      }
      &:not(.Mui-focused) {
        & input {
          color: transparent;
        }
      }
    }
    &.touched {
      & .MuiInputBase-root {
        &:after {
          display: none;
        }
        & input {
          color: inherit;
        }
      }
    }
  }
` as unknown as typeof MuiTextField;
