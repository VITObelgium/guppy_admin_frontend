import type { ComponentPropsWithRef, ReactNode } from "react";

import MaplibreMap, { type MapLayerMouseEvent } from "react-map-gl/maplibre";
import type { MapStyleImageMissingEvent } from "maplibre-gl";

import { flandersBounds, useSelectedMapStyle } from "hooks/mapHooks";

interface Props extends ComponentPropsWithRef<typeof MaplibreMap> {
  className?: string;
  children?: ReactNode | ReactNode[];
}

export function MapContent(props: Props) {
  const { children = null, className, ref, ...mapProps } = props;
  const mapStyle = useSelectedMapStyle();

  function onMouseEnter(e: MapLayerMouseEvent) {
    e.target.getCanvas().style.cursor = "pointer";
  }
  function onMouseLeave(e: MapLayerMouseEvent) {
    e.target.getCanvas().style.cursor = "auto";
  }

  return (
    <MaplibreMap
      id="map-container"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      mapStyle={mapStyle}
      initialViewState={{ bounds: flandersBounds }}
      {...mapProps}
      ref={(r) => {
        async function onStyleData(e: MapStyleImageMissingEvent) {
          if (!e.target.hasImage("circle-11")) {
            const img = await e.target.loadImage(
              "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAkAAAAJEAYAAAHHBurFAAAABHNCSVQICAgIfAhkiAAAAAlwSFlzAAAOwwAADsMBx2+oZAAAABl0RVh0U29mdHdhcmUAd3d3Lmlua3NjYXBlLm9yZ5vuPBoAAAKmSURBVCgVAZsCZP0B////////AAAAAAAAAAAAAAIAAAAAAAAAAAAAAAAAAAAAAEJCQkJCQv//AgAAAAAAAAAAAUJCQkJCQv//AgICAgICAAD+/v7+/v4AAAEuLi4uLi7Cwv//////////BBYWFhYWFj09AAAAAAAAAAAE6enp6enpwcEAAAAAAAD//wEuLi4uLi7CwhYWFhYWFj09AAAAAAAAAAAAAAAAAAAAAOnp6enp6cHBAv//////////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//8BJiYmJiYmFBQWFhYWFhbm5gAAAAAAAAAA4ODg4ODgGBgBRERERERE//8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABHBwcHBwcEhIfHx8fHx/o6AAAAAAAAAAA4eHh4eHhGBgBJiYmJiYmFBQSEhISEhLf3wwMDAwMDAwMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD09PT09PTz8+Tk5OTk5CAgATw8PDw8PPr6CAgICAgIBQUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD39/f39/f7+wIAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAC4ODg4ODgGBj09PT09PTz8wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD09PT09PTz8+Hh4eHh4RgYb2OHqJ8qXCgAAAAASUVORK5CYII="
            );
            e.target.addImage("circle-11", img.data);
          }
        }
        r?.on("styleimagemissing", onStyleData);

        const filteredClassNames = (className || "")
          .split(" ")
          .filter((c) => !!c);
        if (r && filteredClassNames.length > 0)
          r.getContainer().classList.add(...filteredClassNames);
        if (typeof ref === "function") ref(r);
        else if (ref) ref.current = r;
      }}
    >
      {children}
    </MaplibreMap>
  );
}
