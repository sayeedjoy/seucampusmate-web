'use client';

import { useRef, useState } from 'react';
import { focus, panel, panelTitle, press, rise } from '@/components/tools/kit';
import type { MapRef } from '@/components/ui/map';
import { cn } from '@/lib/utils';
import { busRoutes } from './data';
import { RouteMap, routeBounds, ROUTE_PADDING } from './route-map';
import { StopList } from './stop-list';
import type { BusRoute, BusStop } from './types';

const STOP_ZOOM = 14.5;

/** Before the map style arrives there are no frames to animate, so the camera has to jump. */
const moveMs = (map: MapRef) => (map.getStyle() ? 300 : 0);

export default function BusRouteMap() {
  const [route, setRoute] = useState(busRoutes[0]);
  const [stop, setStop] = useState<BusStop | null>(null);
  const map = useRef<MapRef>(null);
  const frame = useRef<HTMLDivElement>(null);

  const showRoute = (next: BusRoute) => {
    setRoute(next);
    setStop(null);
    map.current?.fitBounds(routeBounds(next), {
      padding: ROUTE_PADDING,
      duration: moveMs(map.current),
    });
  };

  const showStop = (next: BusStop) => {
    setStop(next);
    map.current?.easeTo({
      center: [next.lng, next.lat],
      zoom: Math.max(map.current.getZoom(), STOP_ZOOM),
      duration: moveMs(map.current),
    });
  };

  const showStopFromList = (next: BusStop) => {
    showStop(next);
    // Below the `desk` breakpoint the map sits above the list and may have scrolled away.
    const stacked = window.matchMedia('(width < 75rem)').matches;
    if (stacked && frame.current && frame.current.getBoundingClientRect().top < 0) {
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      frame.current.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
    }
  };

  return (
    <div className={rise}>
      <div
        role="group"
        aria-label="Bus route"
        className="grid grid-cols-2 gap-2 tab:grid-cols-4 tab:gap-2.5"
      >
        {busRoutes.map((r) => (
          <button
            key={r.id}
            type="button"
            aria-pressed={r.id === route.id}
            onClick={() => showRoute(r)}
            className={cn(
              'flex min-h-13 cursor-pointer items-center gap-2.5 rounded-full px-4 py-1.5 text-left text-[15px] font-medium leading-tight sm:px-5',
              r.id === route.id
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted hover:bg-accent dark:bg-card dark:hover:bg-accent',
              press,
              focus,
            )}
          >
            <span className="sr-only">Route</span>
            <span className="shrink-0 tabular-nums opacity-75">{r.id}</span>
            {r.from}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 desk:h-[660px] desk:grid-cols-[minmax(0,1fr)_392px]">
        <div ref={frame} className="h-[360px] scroll-mt-24 tab:h-[460px] desk:h-auto">
          <RouteMap
            ref={map}
            route={route}
            stop={stop}
            onStop={showStop}
            onWholeRoute={() => showRoute(route)}
          />
        </div>

        <section
          aria-labelledby="route-title"
          className={cn(panel, 'flex min-h-0 flex-col px-2 pb-2 sm:px-3 sm:pb-3')}
        >
          <div className="px-3" aria-live="polite">
            <h2 id="route-title" className={panelTitle}>
              {route.from} to SEU
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">{route.stops.length} stops</p>
          </div>
          <StopList stops={route.stops} selected={stop} onSelect={showStopFromList} />
        </section>
      </div>
      <p className="mt-3 text-sm text-muted-foreground">
        The line joins the stops in order. The bus follows the roads between them.
      </p>
    </div>
  );
}
