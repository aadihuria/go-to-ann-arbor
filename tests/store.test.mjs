import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { test } from 'node:test';
import { catalogForRewards, itemState, transactStoreItem } from '../Web/js/store.js';
import { SHIPPED_QUEST_REWARDS } from '../Web/js/quests.js';

const wallet = (coins) => ({ coins, ownedItemIds: [] });
const items = () => catalogForRewards(SHIPPED_QUEST_REWARDS);
const item = (id) => items().find((entry) => entry.id === id);

test('catalog prices fit shipped rewards, and the hatchback stays hidden until reachable after the hoodie', () => {
  assert.deepEqual(catalogForRewards([100]).map(({ id }) => id), ['maize-hoodie', 'campus-sneakers']);
  assert.equal(catalogForRewards([100, 125]).some(({ id }) => id === 'compact-hatchback'), false);
  assert.deepEqual(SHIPPED_QUEST_REWARDS, [100, 125, 175]);
  assert.deepEqual(items().map(({ id, price }) => [id, price]), [
    ['maize-hoodie', 80], ['campus-sneakers', 95], ['campus-chinos', 110],
    ['campus-bike', 140], ['compact-hatchback', 320]
  ]);
});

test('each item has a local product image and description', async () => {
  for (const product of items()) {
    assert.match(product.image, /^data\/store\/[^/]+\.png$/);
    assert.ok(product.imageAlt.includes(product.name));
    await access(new URL(`../Web/${product.image}`, import.meta.url));
  }
});

test('purchases and equipping are separate, with independent apparel slots and legacy hoodie selection', () => {
  let state = { ...wallet(300), ownedItemIds: ['maize-hoodie'], selectedMerchId: 'maize-hoodie' };
  assert.equal(itemState(state, item('maize-hoodie')).selected, true);
  for (const [id, slot] of [['campus-sneakers', 'selectedShoesId'], ['campus-chinos', 'selectedPantsId']]) {
    const purchase = transactStoreItem(state, item(id));
    assert.equal(purchase.action, 'buy');
    assert.equal(purchase.state.coins, state.coins - item(id).price);
    assert.equal(purchase.state[slot], undefined);
    const equip = transactStoreItem(purchase.state, item(id));
    assert.equal(equip.action, 'equip');
    assert.equal(equip.state.coins, purchase.state.coins);
    assert.equal(equip.state[slot], id);
    assert.equal(transactStoreItem(equip.state, item(id)), null);
    state = equip.state;
  }
  assert.equal(state.selectedMerchId, 'maize-hoodie');
  assert.equal(state.selectedShoesId, 'campus-sneakers');
  assert.equal(state.selectedPantsId, 'campus-chinos');
});

test('owned rides can be selected independently without another charge', () => {
  const bike = item('campus-bike');
  const car = item('compact-hatchback');
  assert.equal(transactStoreItem(wallet(319), car), null);
  assert.equal(itemState(wallet(319), car).shortfall, 1);
  const boughtBike = transactStoreItem(wallet(460), bike).state;
  const selectedBike = transactStoreItem(boughtBike, bike);
  const boughtCar = transactStoreItem(selectedBike.state, car).state;
  const selectedCar = transactStoreItem(boughtCar, car);
  assert.equal(selectedCar.action, 'select');
  assert.equal(selectedCar.state.coins, 0);
  assert.equal(selectedCar.state.selectedBikeId, bike.id);
  assert.equal(selectedCar.state.selectedCarId, car.id);
  assert.equal(itemState({ ...wallet(0), selectedCarId: car.id }, car).selected, false);
  assert.equal(transactStoreItem(selectedCar.state, car), null);
});
