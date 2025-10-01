import { useState } from "react";
import { Layers } from "@mui/icons-material";
import { alpha, Chip, Fab, List, Portal, styled } from "@mui/material";
import type { ControlPosition } from "maplibre-gl";
import { AnimatePresence, motion } from "motion/react";
import { useHotkeys } from "react-hotkeys-hook";

import { useNavigate } from "@tanstack/react-router";

import { useSelectedLayers } from "hooks/layerHooks";

import { LayerSearchModal } from "components/form/layer/LayerSearchModal";
import { MapControlBase } from "components/map/controls/MapControlBase";

interface Props {
  position: ControlPosition;
}

const MotionChip = motion.create(Chip);

const variants = {
  hidden: { opacity: 0.5, scale: 0.75, y: -10, duration: 0.23, type: "spring" },
  visible: { opacity: 1, scale: 1, y: 0 },
};

export function LayersControl(props: Props) {
  const navigate = useNavigate();
  const [open, setOpen] = useState<boolean>(false);
  const [query, setQuery] = useState("");
  useHotkeys(
    ["ctrl + k"],
    (e) => {
      e.preventDefault();
      setOpen((prev) => !prev);
    },
    []
  );
  const { data: selectedLayers } = useSelectedLayers();

  console.log("selectedLayers", selectedLayers);
  return (
    <MapControlBase {...props}>
      <Styles key="selected-layers-container">
        <List
          component="div"
          className="chip-selected-list"
          key="chip-selected-list"
        >
          <AnimatePresence key="selected-layers" initial={false}>
            {(selectedLayers || []).map((sl) => (
              <MotionChip
                layout
                key={`sl-${sl.id}`}
                variants={variants}
                initial="hidden"
                animate="visible"
                exit="hidden"
                label={sl.effectiveLabel}
                onDelete={() =>
                  navigate({
                    to: ".",
                    search: (prev) => ({
                      ...prev,
                      sl: (prev.sl || []).filter((l) => l !== sl.id),
                    }),
                  })
                }
              />
            ))}
          </AnimatePresence>
        </List>
        <Fab
          key="noflickering"
          size="small"
          color="primary"
          onClick={() => setOpen(true)}
        >
          <Layers />
        </Fab>
        <Portal>
          <AnimatePresence>
            {open && (
              <LayerSearchModal
                open={open}
                setOpen={setOpen}
                query={query}
                setQuery={setQuery}
              />
            )}
          </AnimatePresence>
        </Portal>
      </Styles>
    </MapControlBase>
  );
}

const Styles = styled("div")`
  & > .chip-selected-list {
    display: flex;
    gap: ${({ theme }) => theme.spacing(1)};
    flex-direction: column;

    & > .MuiChip-root {
      background-color: ${({ theme }) =>
        alpha(theme.palette.background.paper, 0.52)};
      backdrop-filter: blur(4px) saturate(150%);

      & > .MuiChip-label {
        flex: 1;
      }
    }
  }
`;
