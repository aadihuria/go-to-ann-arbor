import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QuestPlay } from '../Web/js/quests.js';

const start = { x: 839.5, y: 10, z: 300.5 };
const outside = { x: 808, y: 10, z: 226 };
const inside = { x: 808, y: 10, z: 224 };

function makeQuest(claimReward = () => 100) {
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
    onChange: (pin, active) => displays.push({ pin, active }),
    notice: (...args) => notices.push(args),
    claimReward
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
