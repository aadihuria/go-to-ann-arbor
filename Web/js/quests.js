const DESTINATION = { x: 808, z: 222.6, name: 'School of Kinesiology · Main Entrance' };
const ARRIVAL_RADIUS = 3;
const QUEST_ID = 'diag-to-kinesiology';
const REWARD = 100;
const BOOKS = {
  id: 'books-for-class', name: 'Books for Class', reward: 125,
  pickup: { x: 646.8, z: -143.9, name: 'North Quad · Course books' },
  delivery: { x: 770, z: 330.8, name: 'Mason Hall · Room 1437' }
};
const ARB = {
  id: 'walk-into-the-arb', name: 'Walk into the Arb', reward: 175,
  gate: { x: 1948.2, z: 420.1, name: 'Nichols Arboretum · Geddes entrance' },
  trail: { x: 1952.6, z: 372.5, name: 'Nichols Arboretum · Trail junction' }
};
export const SHIPPED_QUEST_REWARDS = [REWARD, BOOKS.reward, ARB.reward];

function within({ x, z }, point, radius) {
  return Boolean(point) && Math.hypot(x - point.x, z - point.z) <= radius;
}

export class QuestPlay {
  constructor({ controller, start, marker, markerHeight, activityActive, onChange, notice, claimReward, progress, saveProgress = () => true }) {
    this.controller = controller;
    this.startPin = { x: start.x, z: start.z, name: 'The Diag · Block M' };
    this.marker = marker;
    this.markerHeight = markerHeight;
    this.activityActive = activityActive;
    this.onChange = onChange;
    this.notice = notice;
    this.claimReward = claimReward;
    this.saveProgress = saveProgress;
    this.trackedId = [BOOKS.id, ARB.id].includes(progress?.trackedId) ? progress.trackedId : QUEST_ID;
    this.booksStage = ['pickup', 'delivery', 'complete'].includes(progress?.booksStage) ? progress.booksStage : 'available';
    this.arbStage = ['gate', 'trail', 'complete'].includes(progress?.arbStage) ? progress.arbStage : 'available';
    this.approach = null;
    this.status = 'available';
    this.updateDisplay();
  }

  canStart() {
    const { activeMode, entities: { person: p } } = this.controller;
    return this.trackedId === QUEST_ID && this.status === 'available' && activeMode === 'person'
      && !this.activityActive() && !p.sitting && !p.swing && !p.fallen && !p.chute
      && !p.onBus && !p.swimming && p.grounded !== false
      && Math.hypot(p.position.x - this.startPin.x, p.position.z - this.startPin.z) <= 10;
  }

  start() {
    if (!this.canStart()) return false;
    this.status = 'active';
    this.updateDisplay();
    return true;
  }

  track(id, replay = false) {
    if (![QUEST_ID, BOOKS.id, ARB.id].includes(id)) return false;
    const booksStage = id === BOOKS.id && (this.booksStage === 'available' || replay) ? 'pickup' : this.booksStage;
    const arbStage = id === ARB.id && (this.arbStage === 'available' || replay) ? 'gate' : this.arbStage;
    if (!this.saveProgress({ trackedId: id, booksStage, arbStage })) {
      this.notice('Could not save quest selection. Try again.', 3, 'quest');
      return false;
    }
    if (id === QUEST_ID && replay) this.status = 'available';
    this.trackedId = id;
    this.booksStage = booksStage;
    this.arbStage = arbStage;
    this.approach = null;
    this.updateDisplay();
    return true;
  }

  get booksPin() {
    if (this.booksStage === 'complete') return null;
    return this.booksStage === 'delivery' ? BOOKS.delivery : BOOKS.pickup;
  }

  insideBooksPoint({ x, z }) {
    return within({ x, z }, this.booksPin, 2.5);
  }

  get arbPin() {
    if (this.arbStage === 'complete') return null;
    return this.arbStage === 'trail' ? ARB.trail : ARB.gate;
  }

  interactionHint() {
    const p = this.controller.entities.person;
    if (this.canStart()) return 'Start Quest';
    if (this.trackedId !== BOOKS.id || !this.approach || !this.isWalking(p)
      || this.approach.revision !== this.controller.teleportRevision || !this.insideBooksPoint(p.position)) return '';
    return this.booksStage === 'pickup' ? 'Pick up books' : 'Hand in books';
  }

  interact() {
    if (this.trackedId === QUEST_ID) return this.start();
    if (!this.interactionHint()) return false;
    const pickup = this.booksStage === 'pickup';
    const booksStage = pickup ? 'delivery' : 'complete';
    const progress = { trackedId: this.trackedId, booksStage, arbStage: this.arbStage };
    const earned = pickup ? 0 : this.claimReward(BOOKS.id, BOOKS.reward, progress);
    if ((pickup && !this.saveProgress(progress)) || earned === null) {
      this.notice('Could not save the books quest. Try again.', 3, 'quest');
      return true;
    }
    this.booksStage = booksStage;
    this.approach = null;
    this.updateDisplay();
    const reward = earned ? ` · +${earned} coins` : '';
    this.notice(pickup ? 'Books collected' : `Quest Complete · Books for Class${reward}`, 3, 'quest');
    return true;
  }

  isWalking(p) {
    return this.controller.activeMode === 'person' && p.grounded && !p.riding
      && !p.sitting && !p.swing && !p.fallen && !p.chute && !p.onBus && !p.swimming
      && !this.activityActive();
  }

  // Sampling both sides of movement excludes teleports and vehicle exits that happen before movement.
  beforeMovement(mapOpen) {
    const p = this.controller.entities.person;
    if (this.trackedId === BOOKS.id) {
      if (!this.isWalking(p) || !this.insideBooksPoint(p.position)) this.approach = null;
      return !mapOpen && this.booksPin && this.isWalking(p) && !this.insideBooksPoint(p.position);
    }
    if (this.trackedId === ARB.id) {
      return !mapOpen && this.arbPin && this.isWalking(p) && !within(p.position, this.arbPin, 4);
    }
    return this.status === 'active' && !mapOpen && this.isWalking(p) && !within(p.position, DESTINATION, ARRIVAL_RADIUS);
  }

  afterMovement(wasOutside) {
    if (this.trackedId === BOOKS.id) {
      const p = this.controller.entities.person;
      if (wasOutside && this.isWalking(p) && p.speed && this.insideBooksPoint(p.position)
        && this.atGroundLevel(p)) this.approach = { revision: this.controller.teleportRevision };
      return;
    }
    if (this.trackedId === ARB.id) {
      this.checkArbArrival(wasOutside);
      return;
    }
    if (!wasOutside || this.status !== 'active') return;
    const p = this.controller.entities.person;
    if (!this.isWalking(p) || !p.speed || !within(p.position, DESTINATION, ARRIVAL_RADIUS)) return;
    if (!this.atGroundLevel(p)) return;

    const earned = this.claimReward(QUEST_ID, REWARD);
    if (earned === null) {
      this.notice('Could not save reward. Step out and walk back in to retry.', 4, 'quest');
      return;
    }
    this.status = 'complete';
    this.updateDisplay();
    const reward = earned ? ` · +${earned} coins` : '';
    this.notice(`Quest Complete · School of Kinesiology${reward}`, 3, 'quest');
  }

  checkArbArrival(wasOutside) {
    const p = this.controller.entities.person;
    if (!wasOutside || !this.isWalking(p) || !p.speed || !within(p.position, this.arbPin, 4) || !this.atGroundLevel(p)) return;
    const gate = this.arbStage === 'gate';
    const arbStage = gate ? 'trail' : 'complete';
    const progress = { trackedId: ARB.id, booksStage: this.booksStage, arbStage };
    const earned = gate ? 0 : this.claimReward(ARB.id, ARB.reward, progress);
    if ((gate && !this.saveProgress(progress)) || earned === null) {
      this.notice('Could not save the Arb quest. Step out and walk back in to retry.', 4, 'quest');
      return;
    }
    this.arbStage = arbStage;
    this.updateDisplay();
    if (!gate) this.notice(`Quest Complete · ${ARB.name}${earned ? ` · +${earned} coins` : ''}`, 3, 'quest');
  }

  atGroundLevel(p) {
    const { x, y, z } = p.position;
    return Math.abs(y - this.controller.getGroundHeight(x, z, 'person')) <= 0.75;
  }

  updateDisplay() {
    const books = this.trackedId === BOOKS.id;
    const arb = this.trackedId === ARB.id;
    const active = arb ? this.arbStage !== 'complete' : books ? this.booksStage !== 'complete' : this.status === 'active';
    const diagPin = this.status === 'complete' ? null : this.status === 'active' ? DESTINATION : this.startPin;
    const pin = arb ? this.arbPin : books ? this.booksPin : diagPin;
    const objectives = {
      [QUEST_ID]: 'Walk to the School of Kinesiology',
      [BOOKS.id]: this.booksStage === 'delivery' ? 'Books collected · Deliver to Mason Hall · Room 1437' : 'Pick up the course books at North Quad',
      [ARB.id]: this.arbStage === 'trail' ? 'Follow the path to the trail junction' : 'Walk through the Geddes entrance to the Arb'
    };
    this.marker.visible = Boolean(pin);
    if (pin) this.marker.position.set(pin.x, this.markerHeight(pin.x, pin.z), pin.z);
    this.onChange(pin, active, {
      trackedId: this.trackedId, objective: objectives[this.trackedId],
      booksPickup: books && this.booksStage === 'pickup' ? BOOKS.pickup : null,
      starts: [
        ...(this.trackedId !== QUEST_ID && this.status === 'available' ? [this.startPin] : []),
        ...(!books && this.booksStage === 'available' ? [BOOKS.pickup] : []),
        ...(!arb && this.arbStage === 'available' ? [ARB.gate] : [])
      ],
      entries: [
        { id: QUEST_ID, name: 'Diag to Kinesiology', reward: REWARD, status: this.status },
        { id: BOOKS.id, name: BOOKS.name, reward: BOOKS.reward, status: this.booksStage },
        { id: ARB.id, name: ARB.name, reward: ARB.reward, status: this.arbStage }
      ]
    });
  }

  dispose() {
    this.marker.removeFromParent();
    this.marker.geometry.dispose();
    this.marker.material.dispose();
  }
}
