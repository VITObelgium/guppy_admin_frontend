import { Suspense, useId, useRef, useState } from "react";
import { Eye, EyeOff, Layers, Search } from "lucide-react";
import { useTranslation } from "react-i18next";

import { useNavigate, useSearch } from "@tanstack/react-router";

import { useDebounce } from "@uidotdev/usehooks";
import { useLayers } from "hooks/layerHooks";
import { ErrorBoundary } from "react-error-boundary";
import { useHotkeys } from "react-hotkeys-hook";
import { cycleIndex } from "utils/ArrayUtils";

import { MapLoadError } from "@/components/map/MapLoadError";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

export function LayerSearchModal() {
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const resultsId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 300);
  const searchLabel = t("label.whatAreYouLookingFor", {
    defaultValue: "What are you looking for?",
  });

  function onOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) setQuery("");
  }

  useHotkeys(
    ["ctrl + k", "meta + k"],
    (event) => {
      event.preventDefault();
      onOpenChange(!open);
    },
    { enableOnFormTags: open },
    [open]
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger
        render={
          <Button
            type="button"
            size="icon"
            className="size-10 rounded-full shadow-md hover:brightness-90"
          />
        }
        aria-label={t("label.layers")}
        aria-keyshortcuts="Control+K Meta+K"
      >
        <Layers aria-hidden="true" className="fill-none" />
      </DialogTrigger>
      <DialogContent
        className="top-[min(10dvw,20dvh)] grid max-h-[60dvh] translate-y-0 grid-rows-[auto_minmax(0,1fr)] gap-0 overflow-hidden p-0 sm:max-w-2xl"
        initialFocus={inputRef}
        showCloseButton={false}
        aria-describedby={undefined}
      >
        <DialogTitle className="sr-only">{t("label.layers")}</DialogTitle>
        <div className="flex items-center gap-2 border-b px-3 py-2">
          <Search
            aria-hidden="true"
            className="size-4 shrink-0 fill-none text-muted-foreground"
          />
          <Input
            id={inputId}
            ref={inputRef}
            className="min-w-0 flex-1"
            aria-label={searchLabel}
            aria-controls={resultsId}
            placeholder={searchLabel}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <DialogClose
            render={<Button type="button" variant="outline" size="sm" />}
            aria-label={t("label.close", { defaultValue: "Close" })}
          >
            Esc
          </DialogClose>
        </div>
        <div id={resultsId} className="overflow-y-auto overscroll-contain">
          <ErrorBoundary
            resetKeys={[debouncedQuery]}
            fallbackRender={(errorProps) => (
              <MapLoadError
                {...errorProps}
                label={t("error.unableToFindLayers", {
                  defaultValue: "Could not find any layers",
                })}
              />
            )}
          >
            <Suspense
              fallback={
                <Spinner
                  className="m-4 size-5 fill-none"
                  aria-label={t("label.loading")}
                />
              }
            >
              {open && (
                <DataLoader
                  key={debouncedQuery}
                  query={debouncedQuery}
                  inputId={inputId}
                />
              )}
            </Suspense>
          </ErrorBoundary>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface Props {
  query: string;
  inputId: string;
}

function DataLoader(props: Props) {
  const { query, inputId } = props;
  const { t } = useTranslation();
  const { sl } = useSearch({ from: "/_layout/maps/" });
  const navigate = useNavigate();
  const { data: layers } = useLayers({ filter: query, offset: 0, limit: 15 });
  const [selectedIndex, setSelectedIndex] = useState(0);

  function onToggleLayer(id: number) {
    navigate({
      to: ".",
      search: (prev) => {
        const selected = prev.sl || [];
        return {
          ...prev,
          sl: selected.includes(id)
            ? selected.filter((layerId) => layerId !== id)
            : [...selected, id],
        };
      },
    });
  }

  useHotkeys(
    ["ArrowDown", "ArrowUp", "Enter"],
    (event) => {
      if (
        !(event.target instanceof HTMLInputElement) ||
        event.target.id !== inputId
      )
        return;
      if (event.isComposing || !layers.data.length) return;
      event.preventDefault();
      if (event.key === "Enter") {
        const layer = layers.data[selectedIndex];
        if (layer) onToggleLayer(layer.id);
      } else {
        setSelectedIndex((index) =>
          cycleIndex(
            layers.data.length,
            index,
            event.key === "ArrowDown" ? "down" : "up"
          )
        );
      }
    },
    { enableOnFormTags: ["INPUT"] },
    [inputId, layers.data, selectedIndex, onToggleLayer]
  );

  if (!layers.data.length) {
    return (
      <p className="px-4 py-6 text-sm text-muted-foreground" role="status">
        {t("error.unableToFindLayers", {
          defaultValue: "Could not find any layers",
        })}
      </p>
    );
  }

  return (
    <ul className="space-y-0.5 p-2" aria-label={t("label.layers")}>
      {layers.data.map((layer, index) => {
        const selected = sl.includes(layer.id);
        return (
          <li key={layer.id}>
            <Button
              ref={(button) => {
                if (index === selectedIndex)
                  button?.scrollIntoView({ block: "nearest" });
              }}
              type="button"
              variant="ghost"
              data-highlighted={index === selectedIndex || undefined}
              aria-pressed={selected}
              className="h-auto w-full justify-between px-3 py-2 text-left data-highlighted:bg-accent data-highlighted:text-accent-foreground"
              onClick={() => onToggleLayer(layer.id)}
            >
              <span className="truncate">{layer.effectiveLabel}</span>
              {selected ? (
                <Eye aria-hidden="true" className="fill-none" />
              ) : (
                <EyeOff
                  aria-hidden="true"
                  className="fill-none text-muted-foreground"
                />
              )}
            </Button>
          </li>
        );
      })}
    </ul>
  );
}
