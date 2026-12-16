const DESTINATION = { x: 808, z: 222.6, name: 'School of Kinesiology · Main Entrance' };
const ARRIVAL_RADIUS = 3;
const QUEST_ID = 'diag-to-kinesiology';
const REWARD = 100;
const BOOKS = {
  id: 'books-for-class', name: 'Books for Class', reward: 125,
  pickup: { x: 646.8, z: -143.9, name: 'North Quad · Course books' },
  delivery: { x: 770, z: 330.8, name: 'Mason Hall · Room 1437' }
};

function insideEntrance({ x, z }) {
  return Math.hypot(x - DESTINATION.x, z - DESTINATION.z) <= ARRIVAL_RADIUS;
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
    this.trackedId = progress?.trackedId === BOOKS.id ? BOOKS.id : QUEST_ID;
    this.booksStage = ['pickup', 'delivery', 'complete'].includes(progress?.booksStage) ? progress.booksStage : 'available';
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
    if (id !== QUEST_ID && id !== BOOKS.id) return false;
    let booksStage = this.booksStage;
    if (id === BOOKS.id && (booksStage === 'available' || replay)) booksStage = 'pickup';
    if (!this.saveProgress({ trackedId: id, booksStage })) {
      this.notice('Could not save quest selection. Try again.', 3, 'quest');
      return false;
    }
    if (id === QUEST_ID && replay) this.status = 'available';
    this.trackedId = id;
    this.booksStage = booksStage;
    this.approach = null;
    this.updateDisplay();
    return true;
  }

  get booksPin() {
    if (this.booksStage === 'complete') return null;
    return this.booksStage === 'delivery' ? BOOKS.delivery : BOOKS.pickup;
  }

  insideBooksPoint({ x, z }) {
    const pin = this.booksPin;
    return pin && Math.hypot(x - pin.x, z - pin.z) <= 2.5;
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
    const progress = { trackedId: this.trackedId, booksStage };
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
    return this.status === 'active' && !mapOpen && this.isWalking(p) && !insideEntrance(p.position);
  }

  afterMovement(wasOutside) {
    if (this.trackedId === BOOKS.id) {
      const p = this.controller.entities.person;
      if (wasOutside && this.isWalking(p) && p.speed && this.insideBooksPoint(p.position)
        && this.atGroundLevel(p)) this.approach = { revision: this.controller.teleportRevision };
      return;
    }
    if (!wasOutside || this.status !== 'active') return;
    const p = this.controller.entities.person;
    if (!this.isWalking(p) || !p.speed || !insideEntrance(p.position)) return;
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

  atGroundLevel(p) {
    const { x, y, z } = p.position;
    return Math.abs(y - this.controller.getGroundHeight(x, z, 'person')) <= 0.75;
  }

  updateDisplay() {
    const books = this.trackedId === BOOKS.id;
    const active = books ? this.booksStage !== 'complete' : this.status === 'active';
    const pin = books ? this.booksPin : this.status === 'complete' ? null : active ? DESTINATION : this.startPin;
    const objective = !books ? 'Walk to the School of Kinesiology' : this.booksStage === 'delivery'
      ? 'Books collected · Deliver to Mason Hall · Room 1437' : 'Pick up the course books at North Quad';
    this.marker.visible = Boolean(pin);
    if (pin) this.marker.position.set(pin.x, this.markerHeight(pin.x, pin.z), pin.z);
    this.onChange(pin, active, {
      trackedId: this.trackedId, objective,
      booksPickup: books && this.booksStage === 'pickup' ? BOOKS.pickup : null,
      starts: books ? (this.status === 'available' ? [this.startPin] : []) : this.booksStage === 'available' ? [BOOKS.pickup] : [],
      entries: [
        { id: QUEST_ID, name: 'Diag to Kinesiology', reward: REWARD, status: this.status },
        { id: BOOKS.id, name: BOOKS.name, reward: BOOKS.reward, status: this.booksStage }
      ]
    });
  }

  dispose() {
    this.marker.removeFromParent();
    this.marker.geometry.dispose();
    this.marker.material.dispose();
  }
}
