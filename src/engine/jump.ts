/** One manual hop can be committed to a single downward strike. */
export class HeroJump {
  height = 0;
  private velocity = 0;
  private phase: 'ground' | 'auto' | 'hop' | 'plunge' = 'ground';
  private windup = 0;

  get airborne() { return this.phase !== 'ground'; }
  get plunging() { return this.phase === 'plunge'; }
  get diving() { return this.plunging && this.velocity < 0; }

  press(automatic = false): void {
    if (!this.airborne) {
      this.phase = automatic ? 'auto' : 'hop';
      this.velocity = 88;
    } else if (!automatic && this.phase === 'hop') {
      this.phase = 'plunge';
      // Even a double tap on the launch frame gets a visible rise. A late
      // press accelerates the existing descent without reversing direction.
      this.windup = this.velocity > 0 ? 0.14 : 0;
      this.velocity = this.windup ? 2 * (19 - this.height) / this.windup : -115;
    }
  }

  update(dt: number): 'impact' | 'land' | undefined {
    if (!this.airborne || dt <= 0) return;
    if (this.windup > 0) {
      const step = Math.min(this.windup, dt);
      const next = this.velocity * (1 - step / this.windup);
      this.height += (this.velocity + next) * step / 2;
      this.windup -= step;
      if (this.windup > 0) {
        this.velocity = next;
        return;
      }
      this.velocity = -115;
      dt -= step;
    }
    const acceleration = this.plunging ? 1050 : 340;
    this.height += (this.velocity - acceleration * dt / 2) * dt;
    this.velocity -= acceleration * dt;
    if (this.height > 0) return;
    const result = this.plunging ? 'impact' : 'land';
    this.reset();
    return result;
  }

  reset(): void {
    this.phase = 'ground';
    this.height = this.velocity = this.windup = 0;
  }
}
