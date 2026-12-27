import { ToolJsonLd } from '@/components/json-ld';
import { ToolPage } from '@/components/tools/kit';
import { createPageMetadata } from '@/lib/metadata';
import BusRouteMap from './bus';

export const metadata = createPageMetadata('bus');

export default function BusPage() {
  return (
    <>
      <ToolJsonLd page="bus" />
      <ToolPage
        title="Bus routes"
        text="University buses to the SEU campus. Pick where yours starts, then tap a stop to find it on the map."
      >
        <BusRouteMap />
      </ToolPage>
    </>
  );
}
