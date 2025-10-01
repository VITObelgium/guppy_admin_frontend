import { useRef, type ChangeEvent } from "react";
import { Close, Search } from "@mui/icons-material";
import {
  IconButton,
  InputAdornment,
  styled,
  TextField,
  type TextFieldProps,
  type TextFieldVariants,
} from "@mui/material";
import { debounce } from "lodash-es";

type Props<Variant extends TextFieldVariants = TextFieldVariants> = Omit<
  TextFieldProps<Variant>,
  "onChange"
> & {
  query: string;
  onChange: (v: string) => void;
};

export function TableSearch(props: Props) {
  const { query, onChange: onParentChange, ...itemProps } = props;
  const field = useRef<HTMLInputElement | null>(null);

  function onChange(e: ChangeEvent<HTMLInputElement>) {
    onParentChange(e.target.value);
  }
  const debouncedOnChange = debounce(onChange, 500);

  return (
    <Styles
      size="small"
      inputRef={field}
      variant="outlined"
      defaultValue={query || ""}
      onChange={debouncedOnChange}
      {...itemProps}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <Search fontSize="small" />
            </InputAdornment>
          ),
          endAdornment: query ? (
            <InputAdornment position="end">
              <IconButton
                size="small"
                color="inherit"
                onClick={() => {
                  if (field && field.current) field.current.value = "";
                  onParentChange("");
                }}
              >
                <Close fontSize="small" color="inherit" />
              </IconButton>
            </InputAdornment>
          ) : undefined,
        },
      }}
    />
  );
}

const Styles = styled(TextField)`
  min-width: 30%;
  align-self: flex-start;
  & > .MuiInputBase-root {
    background-color: white;
    & > .MuiInputAdornment-root {
      color: ${({ theme }) => theme.palette.text.secondary};
    }
  }
  fieldset {
    border: none;
  }
  .MuiSvgIcon-root {
    font-size: 14px;
  }
`;
