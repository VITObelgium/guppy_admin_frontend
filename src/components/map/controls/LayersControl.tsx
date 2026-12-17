import { X } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { ControlPosition } from "maplibre-gl";

import { useNavigate } from "@tanstack/react-router";

import { useSelectedLayers } from "hooks/layerHooks";
import { AnimatePresence, motion } from "motion/react";

import { LayerSearchModal } from "@/components/form/layer/LayerSearchModal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { MapControlBase } from "./MapControlBase";

interface Props {
  position: ControlPosition;
}

export function LayersControl(props: Props) {
  const { position } = props;
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: selectedLayers } = useSelectedLayers();

  function onRemoveLayer(id: number) {
    navigate({
      to: ".",
      search: (prev) => ({
        ...prev,
        sl: (prev.sl || []).filter((layerId) => layerId !== id),
      }),
    });
  }

  return (
    <MapControlBase position={position}>
      <div className="flex max-w-[calc(100vw-2rem)] flex-col items-start gap-2">
        <ul className="flex max-h-[35dvh] max-w-full flex-col gap-1.5 overflow-auto empty:hidden">
          <AnimatePresence initial={false}>
            {selectedLayers?.map((layer) => (
              <motion.li
                key={layer.id}
                layout
                initial={{ opacity: 0.5, scale: 0.75, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.75, y: -10 }}
              >
                <Badge
                  variant="outline"
                  className="h-auto w-full max-w-64 justify-between gap-1 bg-background/85 py-0 pr-0.5 text-foreground shadow-sm backdrop-blur-sm"
                >
                  <span className="truncate" title={layer.effectiveLabel}>
                    {layer.effectiveLabel}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="rounded-full"
                    aria-label={`${t("label.close", { defaultValue: "Close" })}: ${layer.effectiveLabel}`}
                    onClick={() => onRemoveLayer(layer.id)}
                  >
                    <X aria-hidden="true" className="fill-none" />
                  </Button>
                </Badge>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <LayerSearchModal />
      </div>
    </MapControlBase>
  );
}
