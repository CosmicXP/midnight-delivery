# Midnight Delivery: Night Shift Campaign

A browser courier arcade game for CosmicXP Gaming. You're working the late shift. Get every delivery to the right address before dispatch closes, without wrecking the parcel.

## Play

Extract the project and open `index.html` in a modern browser. If you received the separate offline HTML build, that file works by itself. No packages, account or internet service are required.

- **Move:** WASD or arrow keys. The clock starts on your first directional input.
- **Careful:** Hold Shift, or press C to toggle. On phones, use the direction pad and the Careful button. Landscape offers a larger view when your browser leaves enough vertical room.
- **Pause:** P, Escape, or the Pause button. Switching tabs also pauses the shift.
- **Sound:** Turn it on for the original synthesized soundtrack and cues. Mute at any time.
- **Pickup and drop:** Roll onto the amber P and then the mint D. On consecutive orders, the next parcel may already be waiting at the last delivery address.
- **Tradeoff:** Amber rough alleys save distance but may damage fragile cargo if entered at speed. Fast driving through puddles slows the courier and can damage the parcel. Traffic signals block red entries. Vans take priority and can damage your load. Red barricades close individual streets, so check the surrounding grid. Enter a cyan packing bay with damaged cargo to restore up to 30 condition once per parcel.
- **Clears and records:** Thirty distinct shifts across five chapters and seven city layouts. The original six shifts form the training chapter; the expanded districts add detours, packing bays and multi-order routes. Every clear unlocks the next shift. Intact parcels and time remaining affect the score; condition and time also determine medals. Best records are local to the browser when local storage is available.

## Source

- `core.js`: pure 60 Hz rules, maps, orders, hazards, scores and records.
- `game.js`: Canvas rendering, responsive controls, menus, Web Audio and browser storage.
- `index.html` and `style.css`: page structure, dispatch HUD, touch pad and shift selector.
- `core.test.js`: Node's built-in tests. Covers clears for all 30 shifts, chapter and route structure, order locations, damage, repairs, closures, Careful mode, traffic, puddles, expiration, and records.

Run the optional developer checks with `node --test core.test.js`.
