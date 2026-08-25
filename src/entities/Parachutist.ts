import type { Rect } from "../game/CollisionManager";
import { DROP_PATHS, pathStepMs } from "../game/DropPaths";
import {
  WATER_Y,
  type Lane,
  type ParachutistState,
} from "../game/GameConfig";
import { hasPathHires, type SpriteId, type SpriteManager } from "../game/SpriteManager";

const HANG_SWING_FRAMES: SpriteId[] = ["hang_swing_0", "hang_swing_1"];
/** Canopy apex in each swing sprite — both poses pivot from this pixel. */
const HANG_SWING_APEX = [
  { x: 13, y: 0 },
  { x: 1, y: 0 },
] as const;
const HANG_SWING_MS_DEFAULT = 340;
/** Time to hold the final path pose before the catch window opens. */
const FINAL_STEP_HOLD_RATIO = 0.6;
/** Rescue window after the final pose (then splash on miss). */
const CATCH_WINDOW_MS = 420;
/** Right-lane Game B: resume the drop path here after a palm release. */
const PALM_RELEASE_PATH_STEP = 3;

let nextId = 1;

export class Parachutist {
  id = nextId++;
  readonly lane: Lane;
  state: ParachutistState = "FALLING";
  remove = false;

  private cx: number;
  private y: number;
  private sprite: SpriteId;
  private pathStep = 0;
  private stepTimer = 0;
  private stepDuration: number;
  private vy: number;
  private atCatch = false;
  private catchHoldMs = 0;

  private stuckTimer = 0;
  private hangFrame = 0;
  private hangAnimTimer = 0;
  private hangSwingMs = HANG_SWING_MS_DEFAULT;
  private hangAnchorX = 0;
  private palmSnagChecked = false;
  private missedCatch = false;
  private ghost = false;

  /** Right-lane Game B: one snag roll when passing the palm (path step 2). */
  shouldRollPalmSnag(): boolean {
    if (this.lane !== 2 || !this.isOnPath() || this.palmSnagChecked) return false;
    if (this.pathStep < 2) return false;
    this.palmSnagChecked = true;
    return true;
  }

  constructor(lane: Lane, fallSpeed: number) {
    this.lane = lane;
    this.stepDuration = pathStepMs(fallSpeed);
    this.vy = fallSpeed;

    const first = DROP_PATHS[lane][0];
    this.cx = first.cx;
    this.y = first.y;
    this.sprite = first.sprite;
    this.stepTimer = this.stepDuration;
  }

  /** Dev capture — freeze on a specific LCD path step. */
  static atPathStep(
    lane: Lane,
    stepIndex: number,
    fallSpeed = 20,
    ghost = false,
  ): Parachutist {
    const p = new Parachutist(lane, fallSpeed);
    p.ghost = ghost;
    p.freezeAtPathStep(stepIndex);
    return p;
  }

  freezeAtPathStep(stepIndex: number): void {
    const path = DROP_PATHS[this.lane];
    const idx = Math.max(0, Math.min(path.length - 1, stepIndex));
    const step = path[idx]!;
    this.pathStep = idx;
    this.cx = step.cx;
    this.y = step.y;
    this.sprite = step.sprite;
    this.stepTimer = this.stepDuration;
    this.atCatch = false;
    this.catchHoldMs = 0;
    this.missedCatch = false;
  }

  get pathStepIndex(): number {
    return this.pathStep;
  }

  get isFinalPathStep(): boolean {
    return this.pathStep >= DROP_PATHS[this.lane].length - 1;
  }

  getCatchBounds(): Rect {
    const w = 18;
    const h = 12;
    return {
      x: this.cx - w / 2 + 3,
      y: this.y + 14,
      w: w - 6,
      h,
    };
  }

  getPalmBounds(): Rect {
    const w = 18;
    const h = 22;
    return { x: this.cx - w / 2, y: this.y, w, h };
  }

  isLive(): boolean {
    return this.state === "FALLING";
  }

  isStuckOnPalm(): boolean {
    return this.state === "STUCK_ON_PALM";
  }

  /** True while stepping through the fixed LCD path (before catch / miss). */
  isOnPath(): boolean {
    return this.isLive() && !this.atCatch && this.isPathSprite();
  }

  private isPathSprite(): boolean {
    return /^path[CLR]_\d+$/.test(this.sprite);
  }

  /** True once the catch window opens (after the final path pose is shown). */
  isInCatchWindow(): boolean {
    return this.isLive() && this.atCatch;
  }

  /** True once the catch window closes without a rescue (path end → splash). */
  missedCatchPending(): boolean {
    return this.missedCatch;
  }

  get dropY(): number {
    return this.y;
  }

  update(dt: number): void {
    if (this.state === "CAUGHT") {
      this.remove = true;
      return;
    }

    if (this.state === "STUCK_ON_PALM") {
      this.hangAnimTimer += dt;
      if (this.hangAnimTimer >= this.hangSwingMs) {
        this.hangAnimTimer -= this.hangSwingMs;
        this.hangFrame = (this.hangFrame + 1) % HANG_SWING_FRAMES.length;
      }

      this.stuckTimer -= dt;
      if (this.stuckTimer <= 0) {
        this.state = "FALLING";
        this.atCatch = false;
        this.catchHoldMs = 0;
        this.missedCatch = false;

        const path = DROP_PATHS[this.lane];
        const resumeStep = Math.min(PALM_RELEASE_PATH_STEP, path.length - 1);
        const step = path[resumeStep]!;
        this.pathStep = resumeStep;
        this.cx = step.cx;
        this.y = step.y;
        this.sprite = step.sprite;
        this.stepTimer = this.stepDuration;
      }
      return;
    }

    const path = DROP_PATHS[this.lane];
    const lastStep = path.length - 1;

    if (!this.atCatch && this.pathStep < lastStep) {
      this.stepTimer -= dt;
      if (this.stepTimer <= 0) {
        this.pathStep += 1;
        const step = path[this.pathStep];
        this.cx = step.cx;
        this.y = step.y;
        this.sprite = step.sprite;
        this.stepTimer =
          this.pathStep >= lastStep
            ? Math.round(this.stepDuration * FINAL_STEP_HOLD_RATIO)
            : this.stepDuration;
      }
      return;
    }

    // Hold the final path pose for one full segment before the catch window.
    if (!this.atCatch && this.pathStep >= lastStep && this.isPathSprite()) {
      this.stepTimer -= dt;
      if (this.stepTimer <= 0) {
        this.atCatch = true;
        this.catchHoldMs = CATCH_WINDOW_MS;
      }
      return;
    }

    if (this.atCatch) {
      this.catchHoldMs -= dt;
      if (this.catchHoldMs > 0) return;
      this.atCatch = false;
      if (this.isPathSprite()) {
        this.missedCatch = true;
        return;
      }
    }
  }

  hasReachedWater(): boolean {
    if (!this.isLive() || this.isOnPath() || this.isInCatchWindow()) return false;
    return this.y + 22 >= WATER_Y + 4;
  }

  markMissed(): void {
    this.remove = true;
  }

  stickOnPalm(hangMs: number, x: number, y: number, swingMs = HANG_SWING_MS_DEFAULT): void {
    this.state = "STUCK_ON_PALM";
    this.stuckTimer = hangMs;
    this.hangSwingMs = swingMs;
    this.hangAnchorX = x;
    this.cx = x;
    this.y = y;
    this.hangFrame = Math.floor(Math.random() * HANG_SWING_FRAMES.length);
    this.hangAnimTimer = Math.random() * swingMs;
    this.atCatch = false;
  }

  markCaught(): void {
    this.state = "CAUGHT";
  }

  render(ctx: CanvasRenderingContext2D, sprites: SpriteManager): void {
    if (this.state === "CAUGHT") return;

    if (this.state === "STUCK_ON_PALM") {
      const id = HANG_SWING_FRAMES[this.hangFrame]!;
      const apex = HANG_SWING_APEX[this.hangFrame]!;
      const { w, h } = sprites.size(id);
      sprites.drawHangSwing(
        ctx,
        this.hangFrame,
        Math.round(this.hangAnchorX - apex.x),
        Math.round(this.y - apex.y),
        w,
        h,
      );
      return;
    }

    const { w, h } = sprites.size(this.sprite);
    const x = Math.round(this.cx - w / 2);
    const y = Math.round(this.y);
    if (this.ghost) ctx.globalAlpha = 0.52;
    if (hasPathHires(this.sprite)) {
      sprites.drawPathSprite(ctx, this.sprite, x, y, w, h);
    } else {
      sprites.draw(ctx, this.sprite, x, y);
    }
    if (this.ghost) ctx.globalAlpha = 1;
  }
}
