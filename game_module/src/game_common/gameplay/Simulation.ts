import { GameConstructData, GameMap } from "../utility/SharedConfig";
import { constructWorld, MatterData } from "@/game_server/utils/WorldConstructor";
import { PlayerInput } from "../network/Interfaces";
import { Body, Engine} from "matter-js";
import { GameObject, GameObjectType, IObjectState } from "../gameobjects/GameObject";
import { GameObjectFactory } from "./Factory";
import { Player } from "../gameobjects/Player";
import { IAnimationModes } from "../animation/Animator";

export interface SnapObject
{
  id: number,
  type: GameObjectType,
  label: string,
  x?: number,
  y?: number,
  velX?: number,
  velY?: number,
  angle?: number,
  state?: IObjectState,
  anim?: {type: keyof IAnimationModes, now: number}
}

export type Snapshot = SnapObject[];

export class Simulation
{
  protected matter: MatterData;
  protected factory: GameObjectFactory;
  protected isConstructed: boolean;
  readonly config: GameConstructData;
  readonly mapConfig: GameMap;
  debugTimer: number;

  constructor (mapConfig: GameMap, config: GameConstructData)
  {
    this.isConstructed = false;
    this.mapConfig = mapConfig;
    this.config = config;
    constructWorld(mapConfig.worldConfig, config).then((value: MatterData) => {
      this.matter = value;
      this.factory = new GameObjectFactory(this.matter, config);
      this.isConstructed = true;
      this.onConstructed();
    }).catch((reason: any) => console.log("failed to create match:", reason));
  }

  onConstructed(){};

  protected step()
  {
    this.matter.dynamics.forEach((obj: GameObject) => {if (obj.update) obj.update();})
    //console.log("on tick, position", this.matter.tick, this.matter.dynamics.get(6)!.body.position);
    Engine.update(this.matter.engine, this.matter.timer.fixedDelta);
    this.matter.tick++;
  }

  spawnPlayer(id: number)
  {
    const player = this.matter.dynamics.get(id) as Player;
    if (!player)
      return ;
    //some game logic here
    Body.setPosition(player.body, {x: 300, y: 400});
    player.state.isReady = true;
  }

  despawnPlayer(id: number)
  {
    const player = this.matter.dynamics.get(id) as Player;
    if (!player)
      return ;
    this.factory.remove(player);
    player.state.isReady = false;
  }

  applyInput(input: PlayerInput){
    const player = this.matter.dynamics.get(input.id) as Player;
    if (!player)
      return ;
    player.applyInput(input);
  }

  start()
  {
    this.debugTimer = performance.now();
    this.unpause();
    console.log("sim started");
  }

  pause()
  {
    this.matter.isActive = false;
  }

  unpause()
  {
    this.matter.isActive = true;
    this.matter.timer.refresh();
  }

  getTick(): number{
    return this.matter.tick;
  }

  isActive(): boolean
  {
    return this.isConstructed && this.matter.isActive;
  }

  exportState(): SnapObject[]
  {
    return Array.from(this.matter.dynamics, (pair:[number, GameObject]) =>
    {
      const obj = pair[1];
      const body: Body | undefined = obj.body;
      const anim: {type: keyof IAnimationModes, now: number} | undefined = obj.animator ? obj.animator.getSnap() : undefined;
      return ({
        id: obj.id,
        type: obj.type,
        label: obj.label,
        x: body?.position.x,
        y: body?.position.y,
        velX: body?.velocity.x,
        velY: body?.velocity.y,
        angle: body?.angle,
        state: obj.state,
        anim: anim
      } as SnapObject)
    })
  }

  async debugData(){ //debug
    const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
    while (true){
      await sleep(1000);
      console.log(
        "tick", this.matter.tick,
        "elapsed", performance.now() - this.debugTimer
      );
    }
  }

  debugPlayerState()
  {
    const player = this.matter.dynamics.get(6) as Player;
    // if (!player.stats.isOnGround)
    // console.log("state at tick, pos, vel:", this.matter.tick, player.body.position, player.body.velocity);
    console.log("player", player.state, player.body.position, player.body.velocity);
  }

  debugJump()
  {
    const player = this.matter.dynamics.get(6) as Player;
    if (player.body.velocity.y === -20)
    {
      this.debugPlayerState();
    }
  }

  debugAnimator(id: number)
  {
    const player = this.matter.dynamics.get(id) as Player;
    console.log("anim", player.animator.debugGetState());
  }
}

