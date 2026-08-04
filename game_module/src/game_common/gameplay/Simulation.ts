import { GameConstructData } from "@/game_server/network/MatchManager";
import { constructWorld, MatterData } from "@/game_server/utils/WorldConstructor";
import { PlayerInput } from "../network/Interfaces";
import { Body, Composite} from "matter-js";
import { GameObject, GameObjectType } from "./GameObject";
import { GameObjectFactory } from "./Factory";
import { IEntityStats } from "@/game_user/player/PlayerClient";
import { Player } from "./Player";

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
  stats?: IEntityStats;
}


export type Snapshot = SnapObject[];

export class Simulation
{
  protected matter: MatterData;
  protected factory: GameObjectFactory;
  readonly config: GameConstructData;
  readonly mapConfig: any;

  constructor (mapConfig: any, config: GameConstructData)
  {
    this.mapConfig = mapConfig;
    this.config = config;
    constructWorld(mapConfig, config).then((value: MatterData) => {
      this.matter = value;
      this.factory = new GameObjectFactory(this.matter, config);
      this.onConstructed();
    }).catch((reason: any) => console.log("failed to create match:", reason));
  }

  onConstructed(){};

  spawnPlayer(id: number)
  {
    const player = this.matter.dynamics.get(id) as Player;
    if (!player)
      return ;
    //some game logic here
    Body.setPosition(player.body, {x: 300, y: 400});
    Composite.add(this.matter.world, player.body);
    player.stats.isReady = true;
  }

  despawnPlayer(id: number)
  {
    const player = this.matter.dynamics.get(id) as Player;
    if (!player)
      return ;
    Composite.remove(this.matter.world, player.body);
    player.stats.isReady = false;
  }

  applyInput(input: PlayerInput){
    const player = this.matter.dynamics.get(input.id) as Player;
    if (!player)
      return ;
    player.applyInput(input);
  }

  start()
  {
    this.unpause();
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
    return this.matter.isActive;
  }

  exportState(): SnapObject[]
  {
    return Array.from(this.matter.dynamics, (pair:[number, GameObject]) =>
    {
      const obj = pair[1];
      return ({
        id: obj.id,
        type: obj.type,
        label: obj.label,
        x: obj.body?.position.x,
        y: obj.body?.position.y,
        velX: obj.body?.velocity.x,
        velY: obj.body?.velocity.y,
        stats: obj.stats
      } as SnapObject)
    })
  }
}
