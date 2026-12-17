import {
  type ChangeEvent,
  type ComponentProps,
  useEffect,
  useMemo,
  useRef,
} from "react";
import { Search, X } from "lucide-react";
import { useTranslation } from "react-i18next";

import { debounce } from "lodash-es";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Props
  extends Omit<
    ComponentProps<typeof Input>,
    "onChange" | "value" | "defaultValue" | "ref" | "className"
  > {
  className?: string;
  query: string;
  onChange: (value: string) => void;
}

export function TableSearch(props: Props) {
  const {
    query,
    onChange: onQueryChange,
    placeholder,
    className,
    ...inputProps
  } = props;
  const { t } = useTranslation();
  const field = useRef<HTMLInputElement>(null);
  const onDebouncedChange = useMemo(
    () =>
      debounce(
        (value: string, commit: Props["onChange"]) => commit(value),
        500
      ),
    []
  );

  useEffect(() => {
    if (field.current) field.current.value = query;
    return () => onDebouncedChange.cancel();
  }, [query, onDebouncedChange]);

  function onChange(event: ChangeEvent<HTMLInputElement>) {
    onDebouncedChange(event.currentTarget.value, onQueryChange);
  }

  function onClear() {
    onDebouncedChange.cancel();
    if (field.current) {
      field.current.value = "";
      field.current.focus();
    }
    onQueryChange("");
  }

  return (
    <div className="relative w-full min-w-0 sm:w-3/10">
      <Search
        aria-hidden
        className="pointer-events-none absolute inset-s-3 top-1/2 z-10 size-4 -translate-y-1/2 fill-none text-muted-foreground"
      />
      <Input
        ref={field}
        type="search"
        defaultValue={query}
        onChange={onChange}
        placeholder={placeholder}
        aria-label={placeholder}
        {...inputProps}
        className={`ps-9 pe-9 [&::-webkit-search-cancel-button]:hidden ${className ?? ""}`}
      />
      {query && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="absolute inset-e-0.5 top-1/2 -translate-y-1/2"
          aria-label={t("label.clearSearch", { defaultValue: "Clear search" })}
          onClick={onClear}
        >
          <X className="fill-none" />
        </Button>
      )}
    </div>
  );
}
