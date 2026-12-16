import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { QuestPlay, SHIPPED_QUEST_REWARDS } from '../Web/js/quests.js';
import { catalogForRewards, itemState, selectedStoreItem, transactStoreItem } from '../Web/js/store.js';

const main = readFileSync(new URL('../Web/js/main.js', import.meta.url), 'utf8');
const diag = readFileSync(new URL('../Web/js/diag-m.js', import.meta.url), 'utf8');

function sourceBlock(source, pattern, label) {
  const match = source.match(pattern);
  assert.ok(match, `Could not find ${label}; update the test harness if the game wiring moved.`);
  return match[0];
}

// Exercise initApp's production wiring with the real quest module and small stand-ins
// for the renderer, controls, DOM, and persistent storage.
const rules = [
  sourceBlock(diag, /^const AT = .+$/m, 'the Block M anchor') + '\nconst DIAG_BLOCK_M = AT;',
  sourceBlock(main, /^  let getInWords = [\s\S]*?^  let playerEconomy = .+$/m, 'Store state'),
  ...[
    'loadPlayerEconomy', 'getInNow', 'getInOrOut', 'renderEconomy', 'claimQuestReward', 'saveQuestProgress',
    'actOnStoreItem', 'applyStoreRide'
  ].map((name) => sourceBlock(main, new RegExp(`^  function ${name}\\([^\\n]*\\n[\\s\\S]*?^  }`, 'm'), name)),
  sourceBlock(main, /^  const questMarker = buildQuestMarker\(\);[\s\S]*?^  \}\);/m, 'quest initialization'),
  sourceBlock(main, /^  storePopover\.addEventListener\('beforetoggle',[\s\S]*?^  \}\);/m, 'Store opening')
].join('\n');

const movement = sourceBlock(main, /^    const outsideQuestEntrance = quest\.beforeMovement[^\n]*\n[\s\S]*?^    quest\.afterMovement\(outsideQuestEntrance\);/m, 'quest movement hooks');

const blockM = { x: 839.5, y: 10, z: 300.5 };
const outside = { x: 808, y: 10, z: 226 };
const inside = { x: 808, y: 10, z: 224 };
const questId = 'diag-to-kinesiology';
const hoodieId = 'maize-hoodie';

function makeGame(storage = new Map()) {
  const person = { position: { ...blockM }, grounded: true, speed: 1 };
  const notices = [];
  const mapSystem = { isFullMapOpen: false };
  const questMarker = { position: { set() {} } };
  const elQuestObjective = {};
  const elCoinBalance = {};
  const elStoreBalance = {};
  const elStoreFeedback = {};
  const cards = new Map();
  const rideChanges = [];
  const golf = { active: false, quit() { this.active = false; } };
  let onStoreToggle;
  let equipped;
  let rejectSave = false;
  let writes = 0;
  const controllerManager = {
    activeMode: 'person',
    entities: { person, car: {} },
    enterOrExit(_parkedCars, _traffic, preview) { return preview ? { mode: 'car' } : null; },
    getGroundHeight() { return 10; },
    resetInput() {},
    carLook: { kind: 'sports', hex: 0xffcb05 },
    setStoreOutfit(value) { equipped = value.hoodie; },
    setCampusBikePaint(hex) { rideChanges.push(hex); },
    restyleCar(look) { this.carLook = look; rideChanges.push(look); }
  };
  const context = {
    QuestPlay, SHIPPED_QUEST_REWARDS, catalogForRewards, itemState, selectedStoreItem, transactStoreItem,
    controllerManager, golf, mapSystem, elQuestObjective, elCoinBalance,
    buildQuestMarker: () => questMarker, scene: { add() {} },
    showQuestJournal() {},
    elStoreBalance, elStoreFeedback, rideChanges,
    isOwnLook: (look) => look.kind === 'sports' && look.hex === 0xffcb05,
    buildStoreCard(item) {
      const card = { action: { setAttribute() {} }, price: {}, shortfall: {} };
      cards.set(item.id, card);
      return card;
    },
    showStoreCategory() {},
    cameraSystem: { initialized: false },
    fishing: { active: false }, parkedCars: {},
    trafficSystem: { driveBus() {}, boardBus() {} },
    touchControls: { setGetOutWords() {}, setEnabled() {} },
    closeStoreButton: { focus() {} },
    storePopover: { addEventListener(event, handler) {
      assert.equal(event, 'beforetoggle');
      onStoreToggle = handler;
    } },
    teeToPlay: () => -1, spotToFish: () => -1,
    renderControlHints() {},
    groundHeight: () => 10, LIFT: { lawn: 0.1 },
    showNotice: (message) => notices.push(message),
    load: (key) => JSON.parse(storage.get(key) ?? 'null'),
    save(key, value) {
      if (rejectSave) return false;
      storage.set(key, JSON.stringify(value));
      writes++;
      return true;
    }
  };

  const hooks = runInNewContext(`
    ${rules}
    ({
      interact: getInOrOut,
      track: (id, replay) => quest.track(id, replay),
      actOnStoreItem,
      applyStoreRide,
      hint: getInNow,
      status: () => quest.status,
      move(dt, elapsed) { ${movement} }
    });
  `, context, { filename: 'quest-store-game-hooks.js' });

  return {
    ...hooks, storage, person, notices, mapSystem, questMarker, elQuestObjective,
    golf, hoodieActionButton: cards.get(hoodieId).action, elHoodiePrice: cards.get(hoodieId).price,
    hoodieShortfall: cards.get(hoodieId).shortfall, elStoreFeedback, rideChanges, controllerManager,
    setMode(mode) { controllerManager.activeMode = mode; },
    place(position) { Object.assign(person.position, position); },
    walkTo(position) {
      // This runs inside the production before/after quest movement checks.
      controllerManager.update = () => Object.assign(person.position, position);
      hooks.move(1 / 60, 1);
    },
    finishWalk() {
      this.place(outside);
      this.walkTo(inside);
    },
    openStore() { onStoreToggle({ newState: 'open' }); },
    actInStore(id = hoodieId) { hooks.actOnStoreItem(id); },
    failSaves(value) { rejectSave = value; },
    get balance() { return elCoinBalance.textContent; },
    get storeBalance() { return elStoreBalance.textContent; },
    get equipped() { return equipped; },
    get writes() { return writes; },
    get saved() { return context.load('playerEconomy'); }
  };
}

test('the Block M offers the quest within 10 m and acceptance moves the objective', () => {
  const game = makeGame();
  assert.equal(game.mapSystem.questPin.name, 'The Diag · Block M');
  assert.equal(game.elQuestObjective.hidden, true);
  game.place({ x: blockM.x + 10.01 });
  assert.equal(game.hint(), 'Get in');
  game.interact();
  assert.equal(game.status(), 'available');
  game.place({ x: blockM.x + 10 });
  assert.equal(game.hint(), 'Start Quest');
  game.interact();
  assert.equal(game.status(), 'active');
  assert.equal(game.mapSystem.questPin.name, 'School of Kinesiology · Main Entrance');
  assert.equal(game.elQuestObjective.hidden, false);
  assert.equal(game.hint(), 'Get in');
});

test('vehicle mode, an active golf round, and an open map take priority over quest acceptance', () => {
  const game = makeGame();
  game.setMode('car');
  game.interact();
  assert.equal(game.status(), 'available');
  game.setMode('person');
  game.golf.active = true;
  assert.equal(game.hint(), 'Stop golfing');
  game.interact();
  assert.equal(game.golf.active, false);
  assert.equal(game.status(), 'available');
  game.mapSystem.isFullMapOpen = true;
  game.interact();
  assert.equal(game.status(), 'available');
});

test('visiting Kinesiology before accepting leaves the reward unclaimed', () => {
  const game = makeGame();
  game.finishWalk();
  assert.equal(game.status(), 'available');
  assert.equal(game.balance, '0 coins');
  assert.equal(game.writes, 0);
});

test('driving or teleporting in never completes the quest; walking back in does', () => {
  const game = makeGame();
  game.interact();
  game.setMode('car');
  game.finishWalk();
  assert.equal(game.status(), 'active');
  game.setMode('person');
  game.walkTo(inside);
  assert.equal(game.status(), 'active', 'exited a vehicle inside');
  game.place(outside);
  game.place(inside);
  game.walkTo({ z: 223.5 });
  assert.equal(game.status(), 'active', 'teleported inside before movement');
  game.finishWalk();
  assert.equal(game.status(), 'complete');
  assert.equal(game.mapSystem.questPin, null);
  assert.equal(game.questMarker.visible, false);
  assert.equal(game.elQuestObjective.hidden, true);
});

test('the first completion awards 100 coins and replay after reload cannot award more', () => {
  const game = makeGame();
  game.interact();
  game.finishWalk();
  assert.equal(game.balance, '100 coins');
  assert.deepEqual(game.saved.claimedQuestIds, [questId]);
  assert.match(game.notices.at(-1), /Quest Complete.*\+100 coins/);
  const reloaded = makeGame(game.storage);
  assert.equal(reloaded.balance, '100 coins');
  reloaded.interact();
  reloaded.finishWalk();
  assert.equal(reloaded.status(), 'complete');
  assert.equal(reloaded.balance, '100 coins');
  assert.doesNotMatch(reloaded.notices.at(-1), /\+100 coins/);
  assert.equal(reloaded.writes, 0);
});

test('a failed reward save preserves the quest and allows a retry', () => {
  const game = makeGame();
  game.interact();
  game.failSaves(true);
  game.finishWalk();
  assert.equal(game.status(), 'active');
  assert.equal(game.balance, '0 coins');
  assert.equal(game.saved, null);
  assert.match(game.notices.at(-1), /Could not save reward/);
  game.failSaves(false);
  game.finishWalk();
  assert.equal(game.balance, '100 coins');
  assert.equal(game.writes, 1);
});

test('the Store refreshes the saved wallet and disables an unaffordable Buy', () => {
  const game = makeGame();
  game.storage.set('playerEconomy', JSON.stringify({ coins: 79 }));
  game.openStore();
  assert.equal(game.storeBalance, '79 coins');
  assert.equal(game.hoodieActionButton.disabled, true);
  assert.equal(game.hoodieShortfall.textContent, 'You need 1 more coin.');
  game.actInStore();
  assert.equal(game.saved.coins, 79);
  assert.equal(game.writes, 0);
});

test('buying the hoodie deducts 80 coins once, and equipping it survives reload', () => {
  const game = makeGame();
  game.interact();
  game.finishWalk();
  game.openStore();
  assert.equal(game.elHoodiePrice.textContent, 'Pullover · 80 coins');
  game.actInStore();
  assert.equal(game.balance, '20 coins');
  assert.equal(game.storeBalance, '20 coins');
  assert.deepEqual(game.saved.ownedItemIds, [hoodieId]);
  assert.equal(game.equipped, false);
  assert.equal(game.hoodieActionButton.textContent, 'Equip');

  const reloaded = makeGame(game.storage);
  reloaded.openStore();
  assert.equal(reloaded.hoodieActionButton.textContent, 'Equip');
  reloaded.actInStore();
  assert.equal(reloaded.saved.selectedMerchId, hoodieId);
  assert.equal(reloaded.balance, '20 coins');
  reloaded.actInStore();
  assert.equal(reloaded.writes, 1);

  const equipped = makeGame(game.storage);
  assert.equal(equipped.equipped, true);
  assert.equal(equipped.hoodieActionButton.textContent, 'Equipped');
  assert.equal(equipped.hoodieActionButton.disabled, true);
  assert.equal(equipped.balance, '20 coins');
  equipped.interact();
  equipped.finishWalk();
  assert.equal(equipped.saved.coins, 20);
  assert.equal(equipped.saved.selectedMerchId, hoodieId);
  assert.deepEqual(equipped.saved.ownedItemIds, [hoodieId]);
});

test('failed purchase and equip writes leave the last saved balance and outfit intact', () => {
  const storage = new Map([['playerEconomy', JSON.stringify({ coins: 100 })]]);
  const game = makeGame(storage);
  game.failSaves(true);
  game.actInStore();
  assert.deepEqual(game.saved, { coins: 100 });
  assert.equal(game.hoodieActionButton.textContent, 'Buy');
  assert.match(game.elStoreFeedback.textContent, /Could not save the purchase/);
  game.failSaves(false);
  game.actInStore();
  game.failSaves(true);
  game.actInStore();
  assert.equal(game.saved.coins, 20);
  assert.equal(game.saved.selectedMerchId, undefined);
  assert.equal(game.equipped, false);
  assert.equal(game.hoodieActionButton.textContent, 'Equip');
  assert.match(game.elStoreFeedback.textContent, /Could not save the outfit/);
});

test('Books saves pickup, pays 125 once at handoff, and preserves the existing wallet and hoodie', () => {
  const storage = new Map([['playerEconomy', JSON.stringify({
    coins: 20, claimedQuestIds: [questId], ownedItemIds: [hoodieId], selectedMerchId: hoodieId
  })]]);
  const game = makeGame(storage);
  game.track('books-for-class');
  game.place({ x: 646.8, z: -148 });
  game.walkTo({ z: -143.9 });
  game.interact();
  assert.equal(game.saved.questProgress.booksStage, 'delivery');

  const reloaded = makeGame(storage);
  assert.equal(reloaded.mapSystem.questPin.name, 'Mason Hall · Room 1437');
  assert.equal(reloaded.equipped, true);
  reloaded.place({ x: 770, z: 335 });
  reloaded.walkTo({ z: 330.8 });
  reloaded.failSaves(true);
  reloaded.interact();
  assert.equal(reloaded.saved.questProgress.booksStage, 'delivery');
  assert.equal(reloaded.balance, '20 coins');
  reloaded.failSaves(false);
  reloaded.interact();
  assert.equal(reloaded.saved.questProgress.booksStage, 'complete');
  assert.equal(reloaded.balance, '145 coins');
  assert.deepEqual(reloaded.saved.claimedQuestIds, [questId, 'books-for-class']);
  assert.deepEqual(reloaded.saved.ownedItemIds, [hoodieId]);
  assert.equal(reloaded.saved.selectedMerchId, hoodieId);
});

test('Arb releases a 400-coin first-clear economy and replay preserves the wallet', () => {
  const storage = new Map([['playerEconomy', JSON.stringify({
    coins: 225, claimedQuestIds: [questId, 'books-for-class'],
    questProgress: { trackedId: 'books-for-class', booksStage: 'complete' }
  })]]);
  const finishArb = (game) => {
    game.place({ x: 1948.2, z: 429 });
    game.walkTo({ z: 420.1 });
    game.place({ x: 1952.6, z: 381 });
    game.walkTo({ z: 372.5 });
  };
  const game = makeGame(storage);
  game.track('walk-into-the-arb');
  finishArb(game);
  assert.equal(game.balance, '400 coins');
  assert.equal(game.saved.questProgress.booksStage, 'complete');
  const replay = makeGame(storage);
  replay.track('walk-into-the-arb', true);
  finishArb(replay);
  assert.equal(replay.balance, '400 coins');
  assert.equal(replay.saved.questProgress.arbStage, 'complete');
  assert.equal(replay.saved.claimedQuestIds.filter((id) => id === 'walk-into-the-arb').length, 1);
});

test('Store ride selection persists and is applied at the ride entry point without replacing a borrowed car', () => {
  const storage = new Map([['playerEconomy', JSON.stringify({ coins: 400, ownedItemIds: ['campus-bike'] })]]);
  const game = makeGame(storage);
  game.actInStore('compact-hatchback');
  game.actInStore('compact-hatchback');
  game.actInStore('campus-bike');
  assert.equal(game.balance, '80 coins');
  assert.equal(game.rideChanges.length, 0);
  assert.equal(game.saved.selectedCarId, 'compact-hatchback');
  assert.equal(game.saved.selectedBikeId, 'campus-bike');

  const reloaded = makeGame(storage);
  reloaded.applyStoreRide('cyclist');
  assert.equal(reloaded.rideChanges[0], 0x237867);
  reloaded.controllerManager.carLook = { kind: 'sedan', hex: 0x333333 };
  reloaded.applyStoreRide('car');
  assert.equal(reloaded.rideChanges.length, 1);
  reloaded.controllerManager.carLook = { kind: 'sports', hex: 0xffcb05 };
  reloaded.applyStoreRide('car');
  assert.equal(reloaded.controllerManager.carLook.kind, 'coupe');
  assert.equal(reloaded.controllerManager.carLook.hex, 0x3567ac);
  assert.equal(reloaded.balance, '80 coins');
});
