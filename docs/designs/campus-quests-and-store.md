# Campus quests and Store expansion

The goal is for players to learn how campus buildings, paths, streets, and river access points connect. A quest succeeds as a teaching tool if a player can name the destination and point to a path or landmark they used. Keep the shipped Diag-to-Kinesiology quest and its 100-coin claim as the introduction. This proposal expands the [original quest and Store design](quests.md) for player one.

## Proposed quests

| Quest | What the player does | What it teaches | First reward |
| --- | --- | --- | ---: |
| Diag to Kinesiology | Start at the Block M and walk to the Diag-facing main entrance. | Find the Diag and recognize a building by its entrance. | 100 coins |
| Books for class | At North Quad, pick up one clearly marked stack of course books from the pavement. Walk to the Diag-side approach to Mason Hall and hand them in at an exterior drop-off labeled **Mason Hall · Room 1437**. | Connect State Street to the Diag and learn which building contains the classroom. | 125 coins |
| Walk into the Arb | Start on campus, find the Geddes Road entrance to Nichols Arboretum, and walk to a verified trail junction just inside. A player can ride or drive on streets to approach the entrance, then continue on foot. | Find campus’s east edge and distinguish the Arb gate from a destination inside it. | 175 coins |
| Ride to Argo | Pick up the objective on campus. Take either a bike past a verified trail checkpoint or a car past a verified street checkpoint. Stop at a suitable bike rack or parking area near Argo Canoe Livery, then walk to the launch sign. | Connect campus, downtown, and the river. Learn where to leave a vehicle and finish on foot. | 225 coins |

North Quad is a residence hall at 105 South State Street. U-M lists Mason Hall 1437 as a classroom. The book drop-off is a fictional quest marker outside Mason Hall. Verify the exact pickup and drop-off points against the game’s paving and collision. [Michigan Housing](https://housing.umich.edu/residence-hall/north-quadrangle/) · [U-M classroom list](https://lsa.umich.edu/technology-services/services/classroom-support-training/lecture-capture.html)

U-M identifies Geddes Road as an Arb entrance and designates the trails for walking. The City lists a boat launch at Argo Canoe Livery and describes the trail connection through the Allen Creek Berm Tunnel. Use these as reference points and playtest both Argo routes before choosing the checkpoint coordinates. [U-M Arb trail guide](https://mbgna.umich.edu/trails-arb) · [Argo Canoe Livery](https://www.a2gov.org/parks-and-recreation/parks-and-places/argo-park-canoe-livery/) · [Argo Park trail connection](https://www.a2gov.org/parks-and-recreation/parks-and-places/argo-park-nature-area/)

### Quest flow and navigation

- Add a **Quests** list with the destination, activity, and first-time reward for each quest. Track one quest at a time. Show available starts on the full map and the tracked objective in the world, HUD, minimap, and full map. Inspecting pins preserves the player’s location. Players can change which quest they track and keep progress already earned.
- Give each stage one instruction, such as **Pick up the course books at North Quad**, then **Deliver the books to Mason Hall**. Show a landmark or street hint and an optional map route if players get stuck. Let players choose their turns and explore at their own pace.
- Use the existing interact action for pickup and handoff. Track the books as quest state and show **Books collected** while carrying them. A quest reset returns the stack to its pickup spot. Reloading after pickup restores the delivery stage.
- Award coins once per quest ID. Credit arrival only when the player crosses the stage boundary in the required mode. Teleporting into a boundary leaves the stage pending until the player heads out and enters normally. On the Argo vehicle leg, advance a route checkpoint only while actively riding or driving and moving through it. Allow the base bike and car so players can earn rewards with their starting equipment.

### What to challenge

- **Walking past a pin can become busywork.** The short Diag walk is enough to teach the controls. Give the Arb and river routes distinct decisions, such as finding the correct gate or choosing a street versus a trail approach. Ask first-time players to find their way back or point to a landmark they used. Change routes that only teach players to follow diamonds.
- **An actual classroom delivery is a bigger build.** Walkable interiors would require floor-plan verification, door and collision work, indoor navigation, and an accessible route. Start at a believable exterior handoff tied to a real classroom. Revisit the interior if players want practice finding rooms, since the exterior version teaches building-level navigation.
- **Car and bike objectives work best as separate approaches.** A shared waterfront finish is feasible. The routes need distinct checkpoints and safe stopping points. The Arb trails should be a walking leg. Keep Argo as an optional campus-to-city quest so the game still emphasizes campus.
- **A lost-books simulation adds little to the learning goal.** Use one stack and automatic carrying. Loose physics objects, several books, timed deliveries, NPC schedules, and losing items in transit add failure cases. Test whether pickup and delivery are enough variety before adding any of those mechanics.

## Store and coin economy

Open **Store** from the toolbar. Use **Clothing**, **Bikes**, and **Cars** tabs. In Clothing, group items by **Hoodies**, **Shoes**, and **Pants**. Each card shows a product picture next to the name and price, a short brand or type label, and a clear action. Show **Buy** for available items, the shortfall when funds are low, and **Equip** or **Select** for owned items. Show the current outfit or ride as **Equipped** or **Selected**. Display the balance at the top and keep the HUD balance in sync.

Use still renders of the actual in-game items against a consistent background. For clothing, frame the relevant body part on the existing player model. Use vehicle renders with the body style and paint the buyer receives. This keeps the pictures dependable and avoids the cost of several live 3D previews. Give every image text describing what’s pictured. Use unbranded basics and fictional brand tiers, with established in-game branding where applicable.

| Category | Item | Draft coins | Price basis |
| --- | --- | ---: | --- |
| Hoodies | Maize Hoodie | 80 | Existing basic pullover |
| Hoodies | Heritage Hoodie | 150 | Premium label and contrast trim |
| Shoes | Campus Sneakers | 95 | Basic everyday pair |
| Shoes | Trail Shoes | 155 | Trail style and premium label |
| Pants | Campus Chinos | 110 | Everyday cut and finish |
| Pants | Trail Cargos | 175 | Premium style and pocket detailing |
| Bikes | Campus Bike | 140 | Standard bike |
| Bikes | Commuter E-bike | 280 | Electric assist and city equipment |
| Cars | Compact Hatchback | 320 | Entry-level car |
| Cars | Sport Coupe | 525 | Premium body style |

Four first clears pay **625 coins**. A player can buy the **80-coin hoodie**, **140-coin bike**, and **320-coin hatchback** for **540** and have **85** left. Someone who buys the hoodie can still save for the **525-coin coupe**. The hatchback’s 320-coin price is a proposal for the expanded economy. Keep the original 100-coin design if selling it with only one paying quest. Start with earned coins only. A finite budget gives purchases weight, but it can strand collectors after all claims are spent. If playtests show that problem, try a rotating set of repeatable campus routes with small payouts before awarding coins for repeating the short tutorial.

Charge more for visible differences such as trim, distinct silhouettes, electric assist, and vehicle class. Avoid hiding handling differences behind a label or inventing apparel bonuses. The current wardrobe mostly colors a shared character mesh. Shoe and pant color variants are easier than faithfully reproducing a distinct sole or cargo silhouette. Put premium products in the catalog when the model and picture show what makes them different.

## Implementation and safeguards

- Move hardcoded quest definitions out of `Web/js/main.js` into data with stable IDs, anchors, stages, required travel modes, and rewards. Reuse the movement-crossing and interaction checks. Extend the current single pin in `Web/js/city-map.js` to display several available quest starts and one tracked objective.
- Keep the existing `playerEconomy` record in `Web/lamp-game.js` storage. Preserve the current balance, Diag claim, hoodie ownership, and hoodie selection. Add independent top, shoes, and pants slots and selected personal bike and car IDs. Save the tracked quest and stage progress with stable quest IDs. On reload, seed position-based stages from the player’s landing location. Save each reward and its claim together, and each purchase and unlock together. A failed save leaves the last confirmed balance, ownership, and quest state available for retry.
- Route apparel choices through the player rigs in `Web/js/controllers.js` and `Web/js/pedestrians.js`. Treat personal rides as owned presets, distinct from temporarily borrowed city vehicles. Select a ride from the Store and apply it at the next normal spawn or parked swap so a selection does not replace a vehicle in motion. Check that the existing bike and car factories support each advertised variant before adding it to the catalog.

## Build in small, playable steps

1. **Test the route anchors.** Walk the North Quad, Mason Hall, and Arb approaches in-game. Ride and drive both Argo approaches. Record reachable ground points, visual landmarks, and legal stopping areas. Move any target that sits inside a wall or depends on an unmodeled entrance.
2. **Add tracking for multiple quests.** Offer the existing Diag walk and the new book quest in the quest list. Switch between them and inspect their pins. Verify the tracked marker and HUD update and a previous Diag reward stays claimed after upgrading.
3. **Build and test the book delivery.** Pick up the stack, reload, and hand it in at Mason Hall. Visit the drop-off before pickup, teleport to it, and replay after earning the reward to check stage order and payouts.
4. **Add the Arb walk, then Argo’s bike and car branches.** Test each route with starting gear. Check that driving through a walking goal, visiting a checkpoint in the wrong mode, and teleporting into a stage leave it pending.
5. **Upgrade the Store with the existing hoodie.** Ship the new card layout with one accurate image. Verify controller navigation, low-balance feedback, purchase, equip, and reload with an existing save.
6. **Add one shoe and one pant variant before more tiers.** Buy and equip them alongside the hoodie and verify that each slot survives a reload. Check the pictures against the character in the game.
7. **Ship one bike and one car, then validate prices.** Buy, select, and spawn each from a saved profile. Check the first-time earning paths with newcomer playtests before adding premium tiers or repeatable rewards.
