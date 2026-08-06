import { GameConstructData, GameMap } from "../utility/SharedConfig";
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
  protected isConstructed: boolean;
  readonly config: GameConstructData;
  readonly mapConfig: GameMap;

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
      return ({
        id: obj.id,
        type: obj.type,
        label: obj.label,
        x: obj.body?.position.x,
        y: obj.body?.position.y,
        velX: obj.body?.velocity.x,
        velY: obj.body?.velocity.y,
        angle: obj.body?.angle,
        stats: obj.stats
      } as SnapObject)
    })
  }
}
