import { Simulation, SnapObject, Snapshot } from "@/game_common/gameplay/Simulation";
import { PlayerInput } from "@/game_common/network/Interfaces";
import { GameObject, GameObjectType } from "@/game_common/gameobjects/GameObject";
import { GameConstructData, GameMap } from "../../game_common/utility/SharedConfig";
import { Body} from "matter-js";
import { RetroQueue } from "@/game_common/utility/RetroQueue";
import { Animator } from "@/game_common/animation/Animator";

interface SnapState
{
  snap: Snapshot,
  tickTimes: RetroQueue<number>
  lookahead: number,
  lastCorrected: number,
  speedFactor: number,
  isApplied: boolean,
}

const DF_CORRECTION_FRAMES = 10;
const DF_CORRECTION_FACTOR = 0.1 / DF_CORRECTION_FRAMES;

export class PlayerSimulation extends Simulation
{
  private lastInput: PlayerInput;
  private eventsScene?: Phaser.Events.EventEmitter;
  private snaps: SnapState;
  private nickList: Map<number, string>;

  constructor(mapConfig: GameMap, config: GameConstructData, events?: Phaser.Events.EventEmitter)
  {
    super(mapConfig, config);
    this.eventsScene = events;
    this.lastInput = {id:0};
    const size = config.server.lookback;
    this.snaps = {isApplied: true, lookahead: this.config.server.lookahead / 2, snap: {tick:0, snaps: [], idLast: 0}, tickTimes: new RetroQueue<number>(size), lastCorrected: 0, speedFactor: 1};
    this.nickList = new Map<number, string>();
  }

  override onConstructed(): void {
    this.eventsScene?.emit("worldConstructed");
  }

  addInput(input: PlayerInput)
  {
    this.lastInput.id = input.id;
    if (input.x !== undefined)
      this.lastInput.x = input.x;
    if (input.jump !== undefined)
      this.lastInput.jump = input.jump;
    if (input.action !== undefined)
      this.lastInput.action = input.action;
  }

  getInput(): PlayerInput | undefined
  {
    const input = this.lastInput;
    this.lastInput = {id:0};
    if (input.x !== undefined || input.jump !== undefined || input.action !== undefined)
      return input;
    return undefined;
  }

  setLastSnap(snapshot: Snapshot)
  {
    this.snaps.tickTimes.push(snapshot.tick, performance.now());
    if (this.snaps.snap.tick > snapshot.tick)
      return ;
    this.snaps.snap = snapshot;
    this.snaps.isApplied = false;
  }

  reconcile()
  {
    if (this.snaps.isApplied)
      return ;
    let currentTick = this.matter.tick;
    this.matter.tick = this.snaps.snap.tick;
    this.importSnapshot(this.snaps.snap);
    for (let tick = this.snaps.snap.tick + 1; tick < currentTick; tick++)
      this.step();
    this.snaps.isApplied = true;
    this.updateDelta(this.snaps.snap.tick + this.snaps.lookahead);
  }

  importSnapshot(snapshot: Snapshot)
  {
    for (const item of snapshot.snaps)
    {
      let gameObject = this.matter.dynamics.get(item.id);
      if (gameObject && (gameObject.type !== item.type || gameObject.label !== item.label))
      {
        this.factory.remove(item.id);
        gameObject = undefined;
      }
      if (!gameObject)
        gameObject = this.factory.insert(item.id, item.type, item.label);
      if (!gameObject)
        continue ;
      this.applySnap(gameObject, item);
      gameObject.lastTick = snapshot.tick;
    }

    for (const obj of this.matter.dynamics.values())
    {
      if (obj.lastTick !== snapshot.tick)
        this.factory.remove(obj);
    }
    this.matter.idLast = snapshot.idLast;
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
    if (snap.proj)
      Object.assign(obj.params, snap.proj);
  }

  private updateDelta(targetTick: number)
  {
    let delta = this.matter.timer.delta;
    if (this.snaps.lastCorrected + DF_CORRECTION_FRAMES < targetTick)
    {
      this.snaps.lastCorrected = this.matter.tick;
      const front = this.snaps.tickTimes.front();
      const back  = this.snaps.tickTimes.back();
      if (front![0] <= back![0])
        return ;
      delta = (front![1] - back![1]) / (front![0] - back![0]);
      const error = this.matter.tick - targetTick;
      this.snaps.speedFactor = 1 + Math.max(-0.02, Math.min(0.02, error * DF_CORRECTION_FACTOR));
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

  getTimeRemaining(): number
  {
    return Math.ceil((this.params.duration - this.matter.tick) * this.params.inverseFPS);
  }

  refreshTimer()
  {
    this.matter.timer.refresh();
  }
  debugMatter()
  {
    return this.matter;
  }

  offlineAddPlayer(label: string): GameObject | undefined
  {
    return this.factory.create(GameObjectType.player, label);
  }

  override endGame()
  {
    this.matter.isActive = false;
    this.eventsScene?.emit("endGame");
  }

  // getInputCurrent(): PlayerInput | undefined
  // {
  //   return this.input.get(this.matter.tick);
  // }
}
