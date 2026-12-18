import { type ReactNode, useState } from "react";
import { createPortal } from "react-dom";

import { type ControlPosition, useControl } from "react-map-gl/maplibre";

import clsx from "clsx";

interface Props {
  children?: ReactNode | ReactNode[];
  position?: ControlPosition;
  className?: string;
}

export function MapControlBase(props: Props) {
  const { children = null, className, position = "top-right" } = props;
  const [wrapper, setWrapper] = useState<HTMLDivElement | null>(null);
  useControl(
    () => {
      const container = document.createElement("div");
      container.className = clsx("maplibregl-ctrl", className);
      return {
        onAdd() {
          setWrapper(container);
          return container;
        },
        onRemove() {
          container.remove();
        },
      };
    },
    { position }
  );

  return wrapper ? createPortal(children, wrapper) : null;
}
