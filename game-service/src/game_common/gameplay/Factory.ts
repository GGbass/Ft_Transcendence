import { MatterData } from "@/game_server/utils/WorldConstructor";
import { ObjectConstructData } from "../utility/Constructors";
import { GameObject, GameObjectType } from "../gameobjects/GameObject";
import { GameConstructData } from "../utility/SharedConfig";
import { Player, PlayerConfig } from "../gameobjects/Player";
import { Composite } from "matter-js";
import { GameEvents } from "./Simulation";

export class GameObjectFactory
{
  private matter: MatterData;
  private events: GameEvents;
  private data: Map<GameObjectType, ObjectConstructData>;
  private constructorMap: Map<GameObjectType, (id:number, label: string) => GameObject | undefined>;
  private destructorMap: Map<GameObjectType, (obj: GameObject) => void>;
  readonly config: GameConstructData;

  constructor(matter: MatterData, config: GameConstructData, events: GameEvents)
  {
    this.matter = matter;
    this.config = config;
    this.events = events;
    this.data = new Map<GameObjectType, ObjectConstructData>;
    this.config.gameObjects.forEach((object: ObjectConstructData) =>{
      this.data.set(object.type, object);
    })
    this.defineMaps();
  }

  insert(id: number, type: GameObjectType, label: string): GameObject | undefined
  {
    if (this.matter.idObjectMap.get(id))
      return ;
    const constructorFunc = this.constructorMap.get(type)?.bind(this);
    if (!constructorFunc)
      return ;
    const gameObject = constructorFunc(id, label);
    if (gameObject)
    {
      this.matter.dynamics.set(id, gameObject);
      this.matter.idObjectMap.set(id, gameObject);
      this.addToWorld(gameObject);
    }
    return gameObject;
  };

  create(type: GameObjectType, label: string): GameObject | undefined
  {
    const constructorFunc = this.constructorMap.get(type)?.bind(this);
    if (!constructorFunc)
      return ;
    const gameObject = constructorFunc(this.matter.idLast, label);
    if (gameObject)
    {
      this.matter.dynamics.set(this.matter.idLast, gameObject);
      this.matter.idObjectMap.set(this.matter.idLast, gameObject);
      this.addToWorld(gameObject);
      this.matter.idLast++;
    }
    return gameObject;
  };

  private addToWorld(gameObject: GameObject)
  {
    if (!gameObject.body)
      return ;
    const bodies = Composite.allBodies(this.matter.world);
    if (!bodies.includes(gameObject.body))
      Composite.add(this.matter.world, gameObject.body);
  }

  remove(id: number | GameObject)
  {
    let gameObject: GameObject | undefined;
    if (typeof id === "number")
      gameObject = this.matter.dynamics.get(id);
    else
      gameObject = id;
    if (!gameObject)
      return ;
    const destroy = this.destructorMap.get(gameObject.type)?.bind(this);
    if (!destroy)
      return ;
    destroy(gameObject);
  }

  //maybe an object pool here for speed, probably unnecessary

  private defineMaps()
  {
    this.constructorMap = new Map<GameObjectType, (this: any, id:number, label: string) => GameObject>;
    this.constructorMap.set(GameObjectType.player, this.constructPlayer);
    //this.constructorMap.set(GameObjectType.projectile, this.constructPojectile);
    //this.constructorMap.set(GameObjectType.spawnPoint, this.constructSpawn);
    this.destructorMap = new Map<GameObjectType, (this: any, obj: GameObject) => void>;
    this.destructorMap.set(GameObjectType.player, this.destroyPlayer);
    //this.destructorMap.set(GameObjectType.projectile, this.destroyPojectile);
    //this.destructorMap.set(GameObjectType.spawnPoint, this.destroySpawn);
  }

  constructPlayer(id:number, label: string): GameObject | undefined
  {
    const playerConfig = this.config.characters.find((value: PlayerConfig) => value.label === label);
    if (!playerConfig)
      return ;
    const player = new Player(id, this.matter, playerConfig, this.events, this);
    return player;
  }

  destroyPlayer(obj: GameObject)
  {
    const player = obj as Player;
    player.destroy();
    Composite.remove(this.matter.world, player.body);
    this.matter.dynamics.delete(player.id);
    this.matter.idObjectMap.delete(player.id);
  }
}
