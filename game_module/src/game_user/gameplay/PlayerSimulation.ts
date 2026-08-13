import { Simulation, SnapObject, Snapshot } from "@/game_common/gameplay/Simulation";
import { PlayerInput } from "@/game_common/network/Interfaces";
import { GameObject } from "@/game_common/gameplay/GameObject";
import { DF_FPS, GameConstructData, GameMap } from "../../game_common/utility/SharedConfig";
import { Body} from "matter-js";
import { RetroQueue } from "@/game_common/utility/RetroQueue";

interface SnapState
{
  snapTick: number,
  lookahead: number,
  isApplied: boolean,
  snap: Snapshot,
  tickTimes: RetroQueue<number>
}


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
    this.input = new RetroQueue(size);
    this.snaps = {isApplied: false, lookahead: this.config.server.lookahead / 2, snapTick: 0, snap: [], tickTimes: new RetroQueue<number>(size)};
  }

  override onConstructed(): void {
    this.events?.emit("worldConstructed");
  }

  update()
  {
    if (!this.isConstructed || !this.matter.isActive)
      return ;
    this.matter.isActive = false;
    this.matter.timer.updateDeltaTime();
    while (this.matter.timer.checkTick())
      this.step();
    this.matter.isActive = true;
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
    this.snaps.snapTick = tick;
    this.snaps.snap = snapshot;
    this.snaps.isApplied = false;
    this.snaps.tickTimes.push(tick, performance.now());
    this.updateDelta();
  }

  reconcile()
  {
    if (!this.matter.isActive || this.snaps.isApplied)
      return ;
    this.importSnapshot(this.snaps.snapTick, this.snaps.snap);
    let targetTick = this.snaps.snapTick + this.snaps.lookahead;
    for (let tick = this.snaps.snapTick; tick < targetTick; tick++)
    {
      const input = this.input.get(tick);
      if (input)
      {
        this.applyInput(input);
        console.log("recon input", tick, input); //debug
      }
      this.step();
    }
    this.input.clearBefore(this.snaps.snapTick);
    this.matter.timer.refresh();
    this.matter.tick = targetTick;
    this.snaps.isApplied = true;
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
    if (obj.stats)
      obj.stats = snap.stats;
  }

  updateDelta()
  {
    const front = this.snaps.tickTimes.front();
    const back = this.snaps.tickTimes.back();
    if (front && back && front[0] > back[0])
    {
      let averageDelta = (front[1] - back[1]) / (front[0] - back[0]);
      this.matter.timer.setDelay(averageDelta);
    }
  }

  getObjectMap(): Map<number, GameObject>
  {
    return this.matter.dynamics;
  }

  setTick(tick: number)
  {
    this.matter.tick = tick;
  }

  debugMatter()
  {
    return this.matter;
  }

  getInputCurrent(): PlayerInput | undefined
  {
    return this.input.get(this.matter.tick);
  }
}
