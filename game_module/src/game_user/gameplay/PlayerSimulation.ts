import { Simulation, SnapObject, Snapshot } from "@/game_common/gameplay/Simulation";
import { PlayerInput } from "@/game_common/network/Interfaces";
import { Queue } from "@/game_common/utility/Queue";
import { GameObject } from "@/game_common/gameplay/GameObject";
import {  DF_LOOKBACK, GameConstructData } from "../../game_common/utility/SharedConfig";
import Matter, { Body, Engine } from "matter-js";


export class PlayerSimulation extends Simulation
{
  private queue: Queue<PlayerInput>;
  private events: Phaser.Events.EventEmitter;
  lastReconciled: number;

  constructor(mapConfig: any, config: GameConstructData, events: Phaser.Events.EventEmitter)
  {
    super(mapConfig, config);
    this.events = events;
    const size = config.server.lookback ?? DF_LOOKBACK + 1;
    this.queue = new Queue(size);
    this.lastReconciled = 0;
  }

  override onConstructed(): void {
    this.events.emit("worldConstructed");
  }

  update()
  {
    if (!this.isConstructed || !this.matter.isActive)
      return ;
    this.matter.timer.updateDeltaTime();
    while (this.matter.timer.checkTick())
    {
      this.matter.dynamics.forEach((obj: GameObject) => { if (obj.update) obj.update(); })
      Engine.update(this.matter.engine, this.matter.timer.fixedDelta);
      this.matter.tick++;
    }
  }

  saveInput(tick: number, input: PlayerInput)
  {
    this.queue.setReverse(tick, [input]);
  }

  reconcile(tick: number, snapshot: Snapshot)
  {
    if (this.lastReconciled >= tick || !this.matter.isActive)
      return ;
    this.matter.isActive = false;
    this.lastReconciled = tick;
    this.importSnapshot(tick, snapshot);
    while (tick < this.matter.tick)
    {
      // const input = this.queue.getReverse(tick);
      // if (input.length > 0)
      //   this.applyInput(input[0]);
      this.matter.dynamics.forEach((obj: GameObject) => { if (obj.update) obj.update(); })
      Engine.update(this.matter.engine, this.matter.timer.fixedDelta);
      tick++;
    }
    this.matter.isActive = true;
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

  getObjectMap(): Map<number, GameObject>
  {
    return this.matter.dynamics;
  }

  setTick(tick: number)
  {
    this.matter.tick = tick;
  }
}
