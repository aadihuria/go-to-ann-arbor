# Campus quests and Store

The goal is for players to learn how campus buildings, paths, streets, and river access points connect. A quest succeeds as a teaching tool if a player can name the destination and point to a path or landmark they used. The release covers player one, four quests, and five Store items. The existing [Diag-to-Kinesiology tutorial](quests.md) and Maize Hoodie are the first quest and purchase in the same progression. Players keep their existing coins, claims, ownership, and equipped hoodie.

## Release quests

| Quest | What the player does | What it teaches | First reward |
| --- | --- | --- | ---: |
| Diag to Kinesiology | Start at the Block M and walk to the Diag-facing main entrance. | Find the Diag and recognize a building by its entrance. | 100 coins |
| Books for class | At North Quad, pick up one clearly marked stack of course books from the pavement. Walk to the Diag-side approach to Mason Hall and hand them in at an exterior drop-off labeled **Mason Hall · Room 1437**. | Connect State Street to the Diag and learn which building contains the classroom. | 125 coins |
| Walk into the Arb | Start on campus, find the Geddes Road entrance to Nichols Arboretum, and walk to a verified trail junction just inside. A player can ride or drive on streets to approach the entrance, then continue on foot. | Find campus’s east edge and distinguish the Arb gate from a destination inside it. | 175 coins |
| Ride to Argo | Pick up the objective on campus. Take either a bike past a verified trail checkpoint or a car past a verified street checkpoint. Stop at a suitable bike rack or parking area near Argo Canoe Livery, then walk to the launch sign. | Connect campus, downtown, and the river. Learn where to leave a vehicle and finish on foot. | 225 coins |

North Quad is a residence hall at 105 South State Street. U-M lists Mason Hall 1437 as a classroom. The book drop-off is a fictional quest marker outside Mason Hall. Verify the exact pickup and drop-off points against the game’s paving and collision. [Michigan Housing](https://housing.umich.edu/residence-hall/north-quadrangle/) · [U-M classroom list](https://lsa.umich.edu/technology-services/services/classroom-support-training/lecture-capture.html)

U-M identifies Geddes Road as an Arb entrance and designates the trails for walking. The City lists a boat launch at Argo Canoe Livery and describes the trail connection through the Allen Creek Berm Tunnel. Use these as reference points and playtest both Argo routes before choosing the checkpoint coordinates. [U-M Arb trail guide](https://mbgna.umich.edu/trails-arb) · [Argo Canoe Livery](https://www.a2gov.org/parks-and-recreation/parks-and-places/argo-park-canoe-livery/) · [Argo Park trail connection](https://www.a2gov.org/parks-and-recreation/parks-and-places/argo-park-nature-area/)

### Quest flow and navigation

- Add a **Quests** list with the destination, activity, and first-time reward for each quest. Track one quest at a time. Show available starts on the full map and the tracked objective in the world, HUD, minimap, and full map. Inspecting pins preserves the player’s location. Switching the tracked quest preserves each accepted quest’s stage. Completed quests offer **Replay**, which resets stages and preserves the saved reward claim.
- Give each stage one instruction, such as **Pick up the course books at North Quad**, then **Deliver the books to Mason Hall**. Show a landmark or street hint if players get stuck. The existing map waypoint lets players request a route. Let players choose their turns and explore at their own pace.
- Use the existing interact action for pickup and handoff. Track the books as quest state and show **Books collected** while carrying them. A quest reset returns the stack to its pickup spot. Reloading after pickup restores the delivery stage.
- Award coins once per quest ID. Credit arrival only when the player crosses the stage boundary in the required mode. Teleporting into a boundary leaves the stage pending until the player heads out and enters normally. On the Argo vehicle leg, advance a route checkpoint only while actively riding or driving and moving through it. Allow the base bike and car so players can earn rewards with their starting equipment.

### What to challenge

- **Walking past a pin can become busywork.** The short Diag walk is enough to teach the controls. Give the Arb and river routes distinct decisions, such as finding the correct gate or choosing a street versus a trail approach. Ask first-time players to find their way back or point to a landmark they used. Change routes that only teach players to follow diamonds.
- **An actual classroom delivery is a bigger build.** Walkable interiors would require floor-plan verification, door and collision work, indoor navigation, and an accessible route. Start at a believable exterior handoff tied to a real classroom. Revisit the interior if players want practice finding rooms, since the exterior version teaches building-level navigation.
- **Car and bike objectives work best as separate approaches.** A shared waterfront finish is feasible. The routes need distinct checkpoints and safe stopping points. The Arb trails should be a walking leg. Keep Argo as an optional campus-to-city quest so the game still emphasizes campus.
- **A lost-books simulation adds little to the learning goal.** Use one stack and automatic carrying. Loose physics objects, several books, timed deliveries, NPC schedules, and losing items in transit add failure cases. Test whether pickup and delivery are enough variety before adding any of those mechanics.

## Release Store and economy

Open **Store** from the toolbar. Use **Clothing**, **Bikes**, and **Cars** tabs. In Clothing, group items by **Hoodies**, **Shoes**, and **Pants**. Each card shows a product picture next to the name and price, a short brand or type label, and a clear action. Show **Buy** for available items, the shortfall when funds are low, and **Equip** or **Select** for owned items. Show the current outfit or ride as **Equipped** or **Selected**. Display the balance at the top and keep the HUD balance in sync.

Use still renders of the actual in-game items against a consistent background. For clothing, frame the relevant body part on the existing player model. Use vehicle renders with the body style and paint the buyer receives. This keeps the pictures dependable and avoids the cost of several live 3D previews. Give every image text describing what’s pictured. Use unbranded basics and established in-game labeling where applicable.

| Category | Item | Coins | Price basis |
| --- | --- | ---: | --- |
| Hoodies | Maize Hoodie | 80 | Existing basic pullover |
| Shoes | Campus Sneakers | 95 | Basic everyday pair |
| Pants | Campus Chinos | 110 | Everyday cut and finish |
| Bikes | Campus Bike | 140 | Standard bike |
| Cars | Compact Hatchback | 320 | Entry-level car |

Players start with **0 coins**. Four first clears pay **625 coins** into one balance. Each item has a fixed price for the release and can be bought once. The **80-coin hoodie**, **140-coin bike**, and **320-coin hatchback** cost **540 coins** together, leaving **85**. All five items cost **745 coins**, so players will need to choose what to buy. List the first-clear rewards in **Quests** so players can plan purchases. The tutorial alone pays enough for the hoodie or sneakers. Any release that lists the hatchback also includes all four earning routes.

Prices reflect visible differences in materials and type. The starter shoes and pants can use the existing wardrobe silhouettes. Keep the base vehicles usable throughout so buying a ride is optional.

## Cuts and why

| Cut from this release | Why |
| --- | --- |
| Separate tutorial-only catalog, the 100-coin hatchback and bike, and the old e-bike and sports car prices | One catalog keeps prices and earning expectations consistent. The existing hoodie stays at 80 coins. |
| Maize T-shirt, Heritage Hoodie, Trail Shoes, Trail Cargos, Commuter E-bike, and Sport Coupe | One item per type lets us verify pictures, ownership, outfit slots, and vehicle selection before building premium assets. |
| Indoor dorm and classroom routes | The exterior North Quad pickup and Mason Hall handoff teach building-level navigation. Accurate interiors require floor plans, walkable doors, collision, and indoor wayfinding. |
| Loose book physics, loss in transit, NPC schedules, and timers | One tracked stack teaches pickup and delivery with fewer ways to lose progress. |
| Vehicle travel inside the Arb | The walking leg teaches the gate and paths and follows the Arb’s visitor guidance. [U-M Arb trail guide](https://mbgna.umich.edu/trails-arb) |
| Repeatable coin earnings, refunds, and a complete catalog collection in one save | The initial economy uses four predictable rewards and meaningful purchase choices. Revisit this if playtests show players routinely regret their first purchases. |
| Live 3D Store previews and new branded product assets | Still renders of the purchasable models show what players get with less rendering and asset work. |
| Split-screen quests and Store progression | The HUD, map tracking, and existing save belong to player one. A shared or second wallet would require a separate design. |

## Implementation and saves

- Move hardcoded quest definitions out of `Web/js/main.js` into data with stable IDs, anchors, stages, required travel modes, and rewards. Reuse the movement-crossing and interaction checks. Extend the current single pin in `Web/js/city-map.js` to display several available quest starts and one tracked objective.
- Use the `load()` and `save()` helpers in `Web/lamp-game.js` for the existing `playerEconomy` record. Preserve the current balance, Diag claim, and hoodie ownership. Load the existing `selectedMerchId` as the top selection when upgrading. Store independent top, shoes, pants, personal bike, and personal car selections. Save the tracked quest and progress for each accepted quest using stable IDs. On reload, seed position-based stages from the player’s landing location. Save each reward and its claim together, and each purchase and unlock together. A failed save leaves the last confirmed balance, ownership, and quest state available for retry.
- Route apparel choices through the player rigs in `Web/js/controllers.js` and `Web/js/pedestrians.js`. Treat personal rides as owned presets, distinct from temporarily borrowed city vehicles. Select a ride from the Store and apply it at the next normal spawn or parked swap so a selection does not replace a vehicle in motion. Check that the existing bike and car factories support each advertised variant before adding it to the catalog.

## Build in small, playable steps

1. **Test the route anchors.** Walk the North Quad, Mason Hall, and Arb approaches in-game. Ride and drive both Argo approaches. Record reachable ground points, visual landmarks, and legal stopping areas. Move any target that sits inside a wall or depends on an unmodeled entrance.
2. **Add tracking for multiple quests.** Offer the existing Diag walk and the new book quest in the quest list. Switch between them and inspect their pins. Verify the tracked marker and HUD update and a previous Diag reward stays claimed after upgrading.
3. **Build and test the book delivery.** Pick up the stack, reload, and hand it in at Mason Hall. Visit the drop-off before pickup, teleport to it, and replay after earning the reward to check stage order and payouts.
4. **Add the Arb walk, then Argo’s bike and car branches.** Test each route with starting gear. Check that driving through a walking goal, visiting a checkpoint in the wrong mode, and teleporting into a stage leave it pending.
5. **Upgrade the Store with the existing hoodie.** Build the new card layout with one accurate image. Verify controller navigation, low-balance feedback, purchase, equip, and reload with an existing save.
6. **Add one shoe and one pant variant before more tiers.** Buy and equip them alongside the hoodie and verify that each slot survives a reload. Check the pictures against the character in the game.
7. **Add the Campus Bike and Compact Hatchback.** Buy, select, and spawn each from a saved profile. Finish all four quests on a fresh profile and confirm the 625-coin total. Retest from a profile that already claimed the tutorial reward and equipped the hoodie.
