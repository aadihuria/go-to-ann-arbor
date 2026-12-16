import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QuestPlay } from '../Web/js/quests.js';

const start = { x: 839.5, y: 10, z: 300.5 };
const outside = { x: 808, y: 10, z: 226 };
const inside = { x: 808, y: 10, z: 224 };

function makeQuest(claimReward = () => 100, options = {}) {
  const person = { position: { ...start }, grounded: true, speed: 1 };
  const controller = {
    activeMode: 'person',
    entities: { person },
    getGroundHeight: () => 10
  };
  const notices = [];
  const displays = [];
  const cleanup = [];
  const marker = {
    position: { set(x, y, z) { this.value = [x, y, z]; } },
    removeFromParent() { cleanup.push('marker'); },
    geometry: { dispose() { cleanup.push('geometry'); } },
    material: { dispose() { cleanup.push('material'); } }
  };
  let activityActive = false;
  const quest = new QuestPlay({
    controller, start, marker,
    markerHeight: () => 14.2,
    activityActive: () => activityActive,
    onChange: (pin, active, view) => displays.push({ pin, active, ...(view?.trackedId === 'books-for-class' ? { view } : {}) }),
    notice: (...args) => notices.push(args),
    claimReward,
    ...options
  });
  return {
    quest, person, controller, marker, displays, notices, cleanup,
    setActivity(value) { activityActive = value; },
    move(position, mapOpen = false) {
      const wasOutside = quest.beforeMovement(mapOpen);
      Object.assign(person.position, position);
      quest.afterMovement(wasOutside);
    }
  };
}

test('quest starts within 10 meters on foot and publishes the new destination', () => {
  const game = makeQuest();
  const { quest, person, controller, displays, marker } = game;
  assert.equal(displays[0].pin.name, 'The Diag · Block M');
  assert.equal(displays[0].active, false);
  assert.deepEqual(marker.position.value, [839.5, 14.2, 300.5]);

  person.position.x = start.x + 10.01;
  assert.equal(quest.start(), false);
  person.position.x = start.x + 10;
  controller.activeMode = 'car';
  assert.equal(quest.start(), false);
  controller.activeMode = 'person';
  game.setActivity(true);
  assert.equal(quest.start(), false);
  game.setActivity(false);
  assert.equal(quest.canStart(), true);
  assert.equal(quest.start(), true);
  assert.equal(quest.start(), false);
  assert.equal(displays.at(-1).active, true);
  assert.equal(displays.at(-1).pin.name, 'School of Kinesiology · Main Entrance');
  assert.deepEqual(marker.position.value, [808, 14.2, 222.6]);
});

test('only an on-foot ground-level crossing claims a reward', () => {
  const claims = [];
  const game = makeQuest((...args) => { claims.push(args); return 100; });
  game.quest.start();

  Object.assign(game.person.position, outside);
  game.controller.activeMode = 'car';
  game.move(inside);
  game.controller.activeMode = 'person';
  game.move(inside); // Vehicle exit inside the area.

  Object.assign(game.person.position, outside);
  Object.assign(game.person.position, inside); // Teleport before movement.
  game.move(inside);

  Object.assign(game.person.position, outside);
  game.move(inside, true); // Full map open.
  Object.assign(game.person.position, { ...outside, y: 15 });
  game.move({ ...inside, y: 15 });
  assert.deepEqual(claims, []);

  Object.assign(game.person.position, outside);
  game.move(inside);
  assert.deepEqual(claims, [['diag-to-kinesiology', 100]]);
  assert.deepEqual(game.displays.at(-1), { pin: null, active: false });
  assert.equal(game.marker.visible, false);
  assert.deepEqual(game.notices.at(-1), ['Quest Complete · School of Kinesiology · +100 coins', 3, 'quest']);
});

test('a failed save leaves the objective active and an earlier claim completes without another payout', () => {
  const outcomes = [null, 0];
  const game = makeQuest(() => outcomes.shift());
  game.quest.start();
  Object.assign(game.person.position, outside);
  game.move(inside);
  assert.equal(game.displays.at(-1).active, true);
  assert.match(game.notices.at(-1)[0], /Could not save reward/);

  game.move(outside);
  game.move(inside);
  assert.deepEqual(game.displays.at(-1), { pin: null, active: false });
  assert.deepEqual(game.notices.at(-1), ['Quest Complete · School of Kinesiology', 3, 'quest']);
  game.move(outside);
  game.move(inside);
  assert.equal(game.notices.length, 2);
});

test('quest teardown releases its marker and render resources', () => {
  const { quest, cleanup } = makeQuest();
  quest.dispose();
  assert.deepEqual(cleanup, ['marker', 'geometry', 'material']);
});

test('Books tracks pickup and handoff and preserves progress when switching and reloading', () => {
  const commits = [];
  const game = makeQuest((id, reward, progress) => {
    commits.push({ id, reward, progress });
    return reward;
  }, { saveProgress: (progress) => { commits.push({ progress }); return true; } });
  const { quest, person, displays } = game;
  assert.equal(quest.track('books-for-class'), true);
  assert.equal(displays.at(-1).pin.name, 'North Quad · Course books');
  assert.equal(quest.interact(), false);
  Object.assign(person.position, { x: 646.8, y: 10, z: -147 });
  game.move({ z: -143.9 });
  assert.equal(quest.interactionHint(), 'Pick up books');
  assert.equal(quest.interact(), true);
  assert.equal(displays.at(-1).pin.name, 'Mason Hall · Room 1437');
  quest.track('diag-to-kinesiology');
  quest.track('books-for-class');
  const saved = commits.at(-1).progress;
  const restored = makeQuest((id, reward, progress) => {
    commits.push({ id, reward, progress });
    return reward;
  }, { progress: saved });
  assert.equal(restored.displays.at(-1).pin.name, 'Mason Hall · Room 1437');
  Object.assign(restored.person.position, { x: 770, y: 10, z: 334 });
  restored.move({ z: 330.8 });
  assert.equal(restored.quest.interactionHint(), 'Hand in books');
  assert.equal(restored.quest.interact(), true);
  assert.deepEqual(commits.at(-1), {
    id: 'books-for-class', reward: 125,
    progress: { trackedId: 'books-for-class', booksStage: 'complete', arbStage: 'available' }
  });
  assert.equal(restored.displays.at(-1).pin, null);
});

test('Books requires an on-foot approach, clears it on teleport, and keeps progress retryable', () => {
  let writable = true;
  const game = makeQuest(undefined, { saveProgress: () => writable });
  game.quest.track('books-for-class');
  Object.assign(game.person.position, { x: 646.8, y: 10, z: -143.9 });
  game.move({ z: -143.9 });
  assert.equal(game.quest.interactionHint(), '');
  game.controller.activeMode = 'car';
  game.move({ z: -147 });
  game.move({ z: -143.9 });
  assert.equal(game.quest.interact(), false);
  game.controller.activeMode = 'person';
  game.move({ z: -147 });
  game.move({ z: -143.9 });
  game.controller.teleportRevision = 1;
  assert.equal(game.quest.interact(), false);
  game.move({ z: -147 });
  game.move({ z: -143.9 });
  writable = false;
  assert.equal(game.quest.interact(), true);
  assert.equal(game.displays.at(-1).pin.name, 'North Quad · Course books');
  writable = true;
  assert.equal(game.quest.interact(), true);
  assert.equal(game.displays.at(-1).pin.name, 'Mason Hall · Room 1437');
});

test('Arb requires the Geddes gate before its trail junction and awards 175 coins once', () => {
  const writes = [];
  const game = makeQuest((id, reward, progress) => {
    writes.push({ id, reward, progress });
    return reward;
  }, { saveProgress: (progress) => { writes.push({ progress }); return true; } });
  assert.equal(game.quest.track('walk-into-the-arb'), true);
  assert.equal(game.displays.at(-1).pin.name, 'Nichols Arboretum · Geddes entrance');
  Object.assign(game.person.position, { x: 1952.6, y: 10, z: 380 });
  game.move({ z: 372.5 });
  assert.equal(writes.length, 1);

  Object.assign(game.person.position, { x: 1948.2, z: 428 });
  game.controller.activeMode = 'cyclist';
  game.move({ z: 420.1 });
  game.controller.activeMode = 'person';
  game.move({ z: 420.1 }); // Dismounting inside the gate does not count.
  assert.equal(writes.length, 1);
  game.move({ z: 428 });
  game.move({ z: 420.1 });
  assert.equal(game.displays.at(-1).pin.name, 'Nichols Arboretum · Trail junction');
  const saved = writes.at(-1).progress;
  assert.equal(saved.arbStage, 'trail');

  const restored = makeQuest((id, reward, progress) => {
    writes.push({ id, reward, progress });
    return reward;
  }, { progress: saved });
  assert.equal(restored.displays.at(-1).pin.name, 'Nichols Arboretum · Trail junction');
  Object.assign(restored.person.position, { x: 1952.6, y: 10, z: 372.5 });
  restored.move({ z: 372 });
  assert.equal(restored.displays.at(-1).pin.name, 'Nichols Arboretum · Trail junction');
  restored.move({ z: 380 });
  restored.move({ z: 372.5 });
  restored.move({ z: 380 });
  restored.move({ z: 372.5 });
  assert.equal(writes.filter((write) => write.id === 'walk-into-the-arb').length, 1);
  assert.equal(writes.at(-1).reward, 175);
  assert.equal(writes.at(-1).progress.arbStage, 'complete');
  assert.equal(restored.displays.at(-1).pin, null);
});
