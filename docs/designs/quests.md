# Quests

Walk up to the bronze Block M in the Diag, press **F**, and follow the objective to the University of Michigan School of Kinesiology Building. When you reach the marked entrance on foot, the HUD shows **Quest Complete**. The walk teaches players how to get around Central Campus by reading the map and choosing their own route.

The first release ships one quest for player one. Split-screen quest support is out of scope.

## Player flow

1. **Find the M.** Place a visible quest marker above the bronze Block M. Show the same marker on the bottom-left minimap when the M is in view and on the full map opened with **M**. Label the quest markers **Quests** in the full-map legend and name the starting pin **The Diag · Block M**. Inspecting the quest pin should preserve the player’s location, since the full map normally teleports on click.
2. **Start at the M.** On foot within 10 m of the center of the inlay, show **F · Start Quest** (controller **X**) in a high-contrast maize prompt. Use the existing interaction input and show only the action it will take. Give an in-progress activity or vehicle exit priority. Otherwise, the visible quest prompt takes priority over nearby vehicle entry.
3. **Find the entrance.** Show **Walk to the School of Kinesiology** on the HUD. Move the quest marker from the M to the accessible, Diag-facing main entrance in the world and on both maps. Let players use campus paths and landmarks to choose their route, and keep the objective active during detours.
4. **Arrive on foot.** Complete the quest when the player walks across the edge of the marked entrance area at ground level. Award coins once and show **Quest Complete** with **School of Kinesiology** and the coins earned. Clear the objective and all quest markers. A visit before accepting, a drive-by, or a teleport into the marked area leaves the quest uncompleted. A player who teleports into the area can step out and walk back in. The M offers the quest once per play session. Only the first completion earns coins.

## Kinesiology entrance

Use `(x: 808, z: 222.6)` for the marker and arrival area on the exterior walkway (approximately `42.27765, -83.73858`). The estimated doorway center is `(x: 808, z: 221.3)`.

- U-M’s exterior map marks the main entrance on the south face of the southeast projection, facing the Diag. The corresponding edge in the [game’s building footprint](../../Web/js/building-geodata.bin.gz) runs from `(799, 221.5)` to `(817, 221.0)`. Its midpoint gives the doorway estimate. [U-M exterior map, page 1](https://www.kines.umich.edu/sites/default/files/2026-04/Kinesiology%20Building%20Exterior%20Map%20Revised_0.pdf#page=1)
- At `x = 808`, the walkway centerline is `z = 222.62`, about 1.4 m outside the wall. The initial arrival area extends 3 m from this point. Verify the approach in-game. [Game walkway data](../../Web/js/city-geodata.js) · [Coordinate conversion](../../Assets/Tools/build-annarbor.py#L41)

## Store screen and prices

Step 7 introduces the **Maize Hoodie** as a one-time purchase for **80 coins**. The Store shows the price, the player's balance, and **Owned** after purchase.

Open **Store** from the player-one HUD toolbar. Show the coin balance at the top and tabs for **Merch**, **Bikes**, and **Cars**. Each item shows its name, price, and a **Buy** button. For owned items, replace **Buy** with **Equip** for merch or **Select** for vehicles. Disable **Buy** and show the coin shortfall when the player cannot afford an item.

Start with **0 coins**. The first Diag-to-Kinesiology completion awards **100 coins**. Use the launch prices for the first playtest.

| Category | Item | Coins | Availability |
| --- | --- | ---: | --- |
| Merch | Maize T-shirt | 40 | Launch |
| Merch | Maize Hoodie | 80 | Launch |
| Bikes | Campus bike | 100 | Launch |
| Bikes | E-bike | 180 | Future |
| Cars | Compact hatchback | 100 | Launch |
| Cars | Sports car | 500 | Future |

The first walk pays for any one of the two merch items, the campus bike, or the compact hatchback. The e-bike and sports car are future catalog items and stay hidden in the first release. Their draft prices are listed for when there are more ways to earn coins. Owned vehicles become choices for the player's personal ride.

## Choices to challenge

- **Why press F on the M?** The landmark makes the start easy to remember, but requiring players to stand exactly on the inlay makes a small target fiddly and clashes with the campus tradition around stepping on it. The nearby prompt makes the interaction discoverable and optional.
- **Is the walk long enough?** The entrance is about 84 m from the Block M in a straight line. That makes for a quick first quest, but the short walk may call for only one meaningful route choice. Playtest with a newcomer and ask them to retrace the walk or point out a landmark they used. If they can finish just by following the world marker, treat this quest as a short campus orientation and use a longer route for more navigation practice.
- **How much guidance teaches navigation?** A destination pin gives players a bearing and leaves the turns up to them. Check whether a newcomer can plan the walk using the two maps and recognize where they are along the way.
- **Does “Quest Complete” say enough?** The exact phrase gives a clear finish, but the building name tells the player what counted. Keep the finish grounded in reaching the entrance.

## Code hooks

- `Web/js/diag-m.js` provides the Block M anchor. In `Web/js/main.js`, use that anchor for the world marker and handle acceptance in `getInOrOut()`. Check for an entrance crossing during the controller’s movement update and use `showNotice()` for completion.
- `Web/js/city-map.js` draws the quest pin on both maps and handles pin inspection before the teleport action. Add the **Quests** legend entry in `Web/index.html`.

## Quest state

Keep one in-memory quest status for player one for the play session (`available`, `active`, or `complete`). While active, check for a crossing from outside to inside the entrance area during on-foot movement. Sample the starting position immediately before movement so a teleport or vehicle exit sets the starting position for the check. Derive the current marker and objective from the status. The Block M anchor, entrance area, reward, and catalog are fixed design data.

## Saved data

Use the existing `load()` and `save()` helpers in `Web/lamp-game.js` for one player-one record. Save the coin balance, claimed quest IDs, owned item IDs, and the selected merch, bike, and car IDs. A fresh save starts with zero coins, empty claim and ownership lists, and the default outfit and rides.

Save a reward claim with its balance credit and a purchase with both its balance deduction and item unlock. Update the UI after the save succeeds. If it fails, keep the previous balance and ownership and allow a retry. Persist outfit and ride selections across sessions. Quest progress and entrance tracking reset each session.

## Build plan

1. **Place the world marker.** Start at the Diag and confirm the marker sits over the bronze Block M. Walk up to it from a campus path and check that it is easy to spot.
2. **Add the map pins.** Confirm the M appears on the bottom-left minimap in range and on the full map under **Quests**. Inspect the full-map pin and check that player one stays in place.
3. **Accept the quest.** Confirm **F · Start Quest** appears on foot within 10 m and stands out from the other control hints. Try **F** and controller **X** with a vehicle nearby. The prompt should match the action, and a vehicle exit or active activity should still take priority. Confirm player two cannot start the quest.
4. **Show the destination.** Accept the quest and check that the HUD objective appears and all three markers move to the Diag-facing Kinesiology entrance. Walk there from the M and verify the marker sits on reachable pavement.
5. **Complete on arrival.** Walk into the marked area and confirm **Quest Complete** appears once and clears the objective and markers. Try visiting before acceptance, driving through, and teleporting into the area. After teleporting, step out and walk back in to verify that the walk counts.
6. **Award and save coins.** Finish with a fresh save and confirm the completion notice shows 100 coins earned and the HUD balance rises from 0 to 100. Reload and finish again to check that the quest is replayable and the HUD balance stays at 100.
7. **Buy the Maize Hoodie.** Open the Store with 0 coins and check the shortfall. After earning 100 coins, buy the 80-coin hoodie. Check that the HUD and Store both show 20 coins and the hoodie shows **Owned**. Reload and reopen the Store to verify that the hoodie stays owned and cannot be bought twice. Close the screen and confirm movement controls work again.
8. **Buy, equip, and reload.** Before earning the quest reward, try buying the 100-coin hatchback and check the shortfall. After earning the reward, buy the 100-coin campus bike and confirm the balance reaches 0, the bike shows as owned, and selecting it changes the personal ride. Reload to verify that the balance, ownership, and selection persist. Repeat with merch from a fresh save and with the 100-coin hatchback after completing the quest on another fresh save. Verify that equipping merch changes the outfit and selecting the hatchback changes the personal car.
