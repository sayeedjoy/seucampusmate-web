import { Maximize2 } from 'lucide-react';
import type { Ref } from 'react';
import { useTheme } from '@/components/theme-provider';
import { ToolButton } from '@/components/tools/kit';
import {
  Map,
  MapControls,
  MapMarker,
  MapPopup,
  MapRoute,
  MarkerContent,
  MarkerTooltip,
  type MapRef,
} from '@/components/ui/map';
import { cn } from '@/lib/utils';
import type { BusRoute, BusStop } from './types';

/** `--primary` per theme. MapLibre paints on a canvas and cannot read CSS variables. */
const LINE = { light: '#0E6B5C', dark: '#45C2A8' };

/** Keeps the end stops clear of the buttons over the map. */
export const ROUTE_PADDING = { top: 76, bottom: 40, left: 32, right: 68 };

export function routeBounds({ stops }: BusRoute): [[number, number], [number, number]] {
  const lng = stops.map((s) => s.lng);
  const lat = stops.map((s) => s.lat);
  return [
    [Math.min(...lng), Math.min(...lat)],
    [Math.max(...lng), Math.max(...lat)],
  ];
}

export function RouteMap({
  ref,
  route,
  stop,
  onStop,
  onWholeRoute,
}: {
  ref: Ref<MapRef>;
  route: BusRoute;
  stop: BusStop | null;
  onStop: (stop: BusStop) => void;
  onWholeRoute: () => void;
}) {
  const { resolvedTheme } = useTheme();
  return (
    <div
      role="region"
      aria-label="Route map"
      className="relative isolate h-full overflow-hidden rounded-3xl bg-muted dark:bg-card"
    >
      <Map
        ref={ref}
        bounds={routeBounds(route)}
        fitBoundsOptions={{ padding: ROUTE_PADDING }}
        className={cn(
          '[&_.maplibregl-marker:has([aria-pressed=true])]:z-10 [&_.maplibregl-marker:hover]:z-10',
          // MapLibre's own stylesheet has a white credit box in both themes and is not layered.
          'dark:[&_.maplibregl-ctrl-attrib]:bg-card! dark:[&_.maplibregl-ctrl-attrib]:text-muted-foreground! dark:[&_.maplibregl-ctrl-attrib_a]:text-muted-foreground! dark:[&_.maplibregl-ctrl-attrib-button]:invert',
        )}
      >
        <MapControls
          position="top-right"
          showLocate
          className="right-3 top-3 [&>div]:rounded-xl dark:[&>div]:bg-card [&>div]:border-0 [&_button]:size-11"
        />
        <MapRoute
          coordinates={route.stops.map((s) => [s.lng, s.lat])}
          color={LINE[resolvedTheme]}
          width={4}
          opacity={0.9}
          interactive={false}
        />
        {route.stops.map((s) => {
          const active = s.id === stop?.id;
          return (
            <MapMarker
              key={`${route.id}-${s.id}`}
              longitude={s.lng}
              latitude={s.lat}
              onClick={() => onStop(s)}
            >
              <MarkerContent>
                {/* Left out of the tab order: the stop list has the same buttons. */}
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={`Stop ${s.id}, ${s.name}`}
                  aria-pressed={active}
                  className={cn(
                    'grid size-7 cursor-pointer place-items-center rounded-full border-2 border-primary text-xs font-medium tabular-nums shadow-md',
                    active ? 'bg-primary text-primary-foreground' : 'bg-background text-primary',
                  )}
                >
                  {s.id}
                </button>
              </MarkerContent>
              {!active && (
                <MarkerTooltip className="rounded-lg font-sans px-2.5 py-1.5 text-sm font-medium">
                  {s.name}
                </MarkerTooltip>
              )}
            </MapMarker>
          );
        })}
        {stop && (
          <MapPopup
            key={`${route.id}-${stop.id}`}
            longitude={stop.lng}
            latitude={stop.lat}
            closeOnClick={false}
            offset={20}
            className="max-w-60 font-sans rounded-2xl border-0 px-3.5 py-2.5 shadow-lg"
          >
            <p className="text-[15px] font-medium leading-snug">{stop.name}</p>
            <p className="mt-0.5 text-sm tabular-nums text-muted-foreground">
              {stop.lat.toFixed(4)}, {stop.lng.toFixed(4)}
            </p>
          </MapPopup>
        )}
      </Map>
      <ToolButton
        tone="raised"
        onClick={onWholeRoute}
        className="absolute left-3 top-3 z-10 px-4 shadow-sm dark:bg-card"
      >
        <Maximize2 aria-hidden="true" />
        Whole route
      </ToolButton>
    </div>
  );
}
