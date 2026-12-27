# Home bento: rehearsal notes

Built with Stageshow. Gold copied: `examples/bento` (one Stage per tile, drawn at the tile's own size, copy as page text, one beat per tile, once).

## Changed from the gold

- Layout: the heading shares the grid with one tall hero on the right; two staggered rows on the left.
- Hero: the page's own 3D Pixel lands in the tile and the tile's lower edge crops it (`phone-scene.ts`). Under 1200px, or without WebGL, a still of the same model stands in.
- Tiles wait for the phone to pass, then arrive 110ms apart.
- Look: site colours and Geist through kit tokens.
- Windows under 760px tall drop the grey half of each tile's copy.

## Facts on the tiles

- 3.85 is worked out: 90 credits at 3.70 and 45 left to reach 3.75.
- Fees follow the tuition calculator: 40% and 30% of the full fee, the waiver off the final part.
- Stops come from `app/bus/data.ts`. The exam and the amounts are examples.

## Checked

- `film.mjs --gate` at 1440 and 390, every frame read. The gate does not end "passed": its only lines are `kit override` reports on `.ss-phone` rules, which are the kit's own. The film tells kit CSS apart by a `/kit/` path, and Next bundles it into one chunk. This grid neither uses nor styles `.ss-phone`.
- Real scrolling at 1440, 1366 x 657, 1024 and 390, and reduced motion.

## Not checked

- Safari, Firefox and a physical phone.
- Motion between film samples (the tool reported gaps over 8ms).
