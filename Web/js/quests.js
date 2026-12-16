const DESTINATION = { x: 808, z: 222.6, name: 'School of Kinesiology · Main Entrance' };
const ARRIVAL_RADIUS = 3;
const QUEST_ID = 'diag-to-kinesiology';
const REWARD = 100;

function insideEntrance({ x, z }) {
  return Math.hypot(x - DESTINATION.x, z - DESTINATION.z) <= ARRIVAL_RADIUS;
}

export class QuestPlay {
  constructor({ controller, start, marker, markerHeight, activityActive, onChange, notice, claimReward }) {
    this.controller = controller;
    this.startPin = { x: start.x, z: start.z, name: 'The Diag · Block M' };
    this.marker = marker;
    this.markerHeight = markerHeight;
    this.activityActive = activityActive;
    this.onChange = onChange;
    this.notice = notice;
    this.claimReward = claimReward;
    this.status = 'available';
    this.updateDisplay();
  }

  canStart() {
    const { activeMode, entities: { person: p } } = this.controller;
    return this.status === 'available' && activeMode === 'person'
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

  isWalking(p) {
    return this.controller.activeMode === 'person' && p.grounded && !p.riding
      && !p.sitting && !p.swing && !p.fallen && !p.chute && !p.onBus && !p.swimming
      && !this.activityActive();
  }

  // Sampling both sides of movement excludes teleports and vehicle exits that happen before movement.
  beforeMovement(mapOpen) {
    const p = this.controller.entities.person;
    return this.status === 'active' && !mapOpen && this.isWalking(p) && !insideEntrance(p.position);
  }

  afterMovement(wasOutside) {
    if (!wasOutside || this.status !== 'active') return;
    const p = this.controller.entities.person;
    if (!this.isWalking(p) || !p.speed || !insideEntrance(p.position)) return;
    const { x, y, z } = p.position;
    if (Math.abs(y - this.controller.getGroundHeight(x, z, 'person')) > 0.75) return;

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

  updateDisplay() {
    const active = this.status === 'active';
    const pin = this.status === 'complete' ? null : active ? DESTINATION : this.startPin;
    this.marker.visible = Boolean(pin);
    if (pin) this.marker.position.set(pin.x, this.markerHeight(pin.x, pin.z), pin.z);
    this.onChange(pin, active);
  }

  dispose() {
    this.marker.removeFromParent();
    this.marker.geometry.dispose();
    this.marker.material.dispose();
  }
}
