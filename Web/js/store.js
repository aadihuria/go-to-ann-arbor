export const CAMPUS_SNEAKER_COLOR = 0xf1eee3;
export const CAMPUS_CHINO_COLOR = 0xb49b72;

const CATALOG = [
  { id: 'maize-hoodie', name: 'Maize Hoodie', category: 'Clothing', type: 'Pullover', price: 80, slot: 'selectedMerchId' },
  { id: 'campus-sneakers', name: 'Campus Sneakers', category: 'Clothing', type: 'Sneakers', price: 95, slot: 'selectedShoesId', color: CAMPUS_SNEAKER_COLOR },
  { id: 'campus-chinos', name: 'Campus Chinos', category: 'Clothing', type: 'Trousers', price: 110, slot: 'selectedPantsId', color: CAMPUS_CHINO_COLOR },
  { id: 'campus-bike', name: 'Campus Bike', category: 'Bikes', type: 'Standard bike', price: 140, slot: 'selectedBikeId', mode: 'cyclist', color: 0x237867 },
  { id: 'compact-hatchback', name: 'Compact Hatchback', category: 'Cars', type: 'Compact car', price: 320, slot: 'selectedCarId', mode: 'car',
    look: { kind: 'coupe', hex: 0x3567ac, style: 0, nos: false } }
].map((item) => ({
  ...item,
  image: `data/store/${item.id}.png`,
  imageAlt: `${item.name} game model`
}));

export function catalogForRewards(rewards) {
  const budget = rewards.reduce((sum, reward) => sum + reward, 0);
  const hoodiePrice = CATALOG[0].price;
  return CATALOG.filter((item) => item.price + (item.mode === 'car' ? hoodiePrice : 0) <= budget);
}

export function itemState(wallet, item) {
  const owned = wallet.ownedItemIds.includes(item.id);
  return {
    owned,
    selected: owned && wallet[item.slot] === item.id,
    shortfall: owned ? 0 : Math.max(0, item.price - wallet.coins)
  };
}

export function transactStoreItem(wallet, item) {
  const { owned, selected, shortfall } = itemState(wallet, item);
  if (selected || shortfall) return null;
  if (owned) {
    return { action: item.mode ? 'select' : 'equip', state: { ...wallet, [item.slot]: item.id } };
  }
  return {
    action: 'buy',
    state: {
      ...wallet,
      coins: wallet.coins - item.price,
      ownedItemIds: [...wallet.ownedItemIds, item.id]
    }
  };
}

export function selectedStoreItem(wallet, catalog, mode) {
  return catalog.find((item) => item.mode === mode && itemState(wallet, item).selected);
}
