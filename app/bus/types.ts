export interface BusStop {
  id: number;
  name: string;
  lat: number;
  lng: number;
}

/** Every route ends at Southeast University, so a route is named by where it starts. */
export interface BusRoute {
  id: number;
  from: string;
  stops: BusStop[];
}
