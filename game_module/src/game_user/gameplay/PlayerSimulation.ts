import { Simulation, SnapObject, Snapshot } from "@/game_common/gameplay/Simulation";
import { PlayerInput } from "@/game_common/network/Interfaces";
import { GameObject } from "@/game_common/gameobjects/GameObject";
import { GameConstructData, GameMap } from "../../game_common/utility/SharedConfig";
import { Body} from "matter-js";
import { RetroQueue } from "@/game_common/utility/RetroQueue";
import { Animator } from "@/game_common/animation/Animator";

interface SnapState
{
  snapTick: number,
  lookahead: number,
  lastCorrected: number,
  speedFactor: number,
  isApplied: boolean,
  snap: Snapshot,
  tickTimes: RetroQueue<number>
}

const DF_CORRECTION_FRAMES = 10;
const DF_CORRECTION_FACTOR = 0.1 / DF_CORRECTION_FRAMES;

export class PlayerSimulation extends Simulation
{
  private input: RetroQueue<PlayerInput>;
  private events?: Phaser.Events.EventEmitter;
  private snaps: SnapState;

  constructor(mapConfig: GameMap, config: GameConstructData, events?: Phaser.Events.EventEmitter)
  {
    super(mapConfig, config);
    this.events = events;
    const size = config.server.lookback;
    this.input = new RetroQueue<PlayerInput>(size);
    this.snaps = {isApplied: true, lookahead: this.config.server.lookahead / 2, snapTick: 0, snap: [], tickTimes: new RetroQueue<number>(size), lastCorrected: 0, speedFactor: 1};
  }

  override onConstructed(): void {
    this.events?.emit("worldConstructed");
  }

  update()
  {
    if (!this.isConstructed || !this.matter.isActive)
      return ;
    this.matter.timer.updateDeltaTime();
    while (this.matter.timer.checkTick())
    {
      const currentInput = this.input.get(this.matter.tick);
      if (currentInput)
        this.applyInput(currentInput);
      this.step();
    }
  }

  saveInput(tick: number, input: PlayerInput)
  {
    const oldInput = this.input.get(tick);
    if (oldInput === undefined)
    {
      this.input.push(tick, input);
      return ;
    }
    if (input.x !== undefined)
      oldInput.x = input.x;
    if (input.jump !== undefined)
      oldInput.jump = input.jump;
    if (input.action !== undefined)
      oldInput.action = input.action;
    this.input.push(tick, oldInput);
  }

  setLastSnap(tick: number, snapshot: Snapshot)
  {
    this.snaps.tickTimes.push(tick, performance.now());
    if (this.snaps.snapTick > tick)
      return ;
    this.snaps.snapTick = tick;
    this.snaps.snap = snapshot;
    this.snaps.isApplied = false;
  }

  reconcile()
  {
    if (!this.matter.isActive || this.snaps.isApplied)
      return ;
    let currentTick = this.matter.tick;
    this.importSnapshot(this.snaps.snapTick, this.snaps.snap);
    for (let tick = this.snaps.snapTick + 1; tick < currentTick; tick++)
    {
      const input = this.input.get(tick);
      if (input !== undefined)
        this.applyInput(input);
      this.step();
    }
    this.snaps.isApplied = true;
    this.matter.tick = currentTick;
    this.updateDelta(this.snaps.snapTick + this.snaps.lookahead);
  }

  importSnapshot(tick: number, snapshot: Snapshot)
  {
    for (const item of snapshot)
    {
      let gameObject = this.matter.dynamics.get(item.id);
      if (!gameObject)
        gameObject = this.factory.insert(item.id, item.type, item.label);
      if (!gameObject)
        continue ;
      this.applySnap(gameObject, item);
      gameObject.lastTick = tick;
    }

    for (const obj of this.matter.dynamics.values())
    {
      if (obj.lastTick !== tick)
        this.factory.remove(obj);
    }
  }

  private applySnap(obj: GameObject, snap: SnapObject)
  {
    if (obj.body)
    {
      Body.setPosition(obj.body, {x: snap.x!, y: snap.y!});
      Body.setVelocity(obj.body, {x: snap.velX!, y: snap.velY!});
      Body.setAngle(obj.body, snap.angle!);
    }
    Object.assign(obj.state, snap.state);
    if (snap.anim)
      (obj.animator as Animator).setAnim(snap.anim.type, snap.anim.now);
  }

  private updateDelta(targetTick: number)
  {
    let delta = this.matter.timer.delta;
    if (this.snaps.lastCorrected + DF_CORRECTION_FRAMES < targetTick)
    {
      const front = this.snaps.tickTimes.front();
      const back  = this.snaps.tickTimes.back();
      delta = (front![1] - back![1]) / (front![0] - back![0]);
      const error = this.matter.tick - targetTick;
      this.snaps.speedFactor = 1 + Math.max(-0.02, Math.min(0.02, error * DF_CORRECTION_FACTOR));
      this.snaps.lastCorrected = this.matter.tick;
    }
    this.matter.timer.setDelay(delta * this.snaps.speedFactor);
  }

  getObjectMap(): Map<number, GameObject>
  {
    return this.matter.dynamics;
  }

  setTick(tick: number)
  {
    this.matter.tick = tick;
    this.snaps.lastCorrected = tick;
  }

  debugMatter()
  {
    return this.matter;
  }

  // getInputCurrent(): PlayerInput | undefined
  // {
  //   return this.input.get(this.matter.tick);
  // }
}
