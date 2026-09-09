import { GameConstructData, GameMap } from "../utility/SharedConfig";
import { constructWorld, MatterData } from "@/game_server/utils/WorldConstructor";
import { PlayerInput } from "../network/Interfaces";
import { Body, Composite, Engine} from "matter-js";
import { GameObject, GameObjectType, IObjectState } from "../gameobjects/GameObject";
import { GameObjectFactory } from "./Factory";
import { Player } from "../gameobjects/Player";
import { IAnimationModes } from "../animation/Animator";
import { EventQueue } from "../utility/EventQueue";
import EventEmitter from "eventemitter3";
import { World } from "matter";
import { IProjectileParams } from "../gameobjects/Projectile";
import { Pickup } from "../gameobjects/Pickup";
import { MovingPlatform } from "../gameobjects/Platform";

type EventInput = { type: "input", input: PlayerInput };
type EventSpawn = { type: "spawn", id: number };
type EventDespawn = { type: "despawn", id: number };
type EventGameEnd = { type: "gameEnd" };

type TickEvents = EventInput | EventSpawn | EventDespawn | EventGameEnd;

export interface IGameEventTypes
{
  frag: (id: number, author: number) => void,
  dead: (id: number) => void,
  destroy: (id: number) => void
}

export class GameEvents extends EventEmitter<IGameEventTypes> {}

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
  anim?: {type: keyof IAnimationModes, now: number},
  proj?: IProjectileParams
}

export type Snapshot =
{
  tick: number;
  snaps: SnapObject[];
  idLast: number;
}

export enum GameModes
{
  ffa = "ffa",
  teams = "teams"
}

export interface GameParams
{
  duration: number,
  inverseFPS: number,
  numPlayers: number,
  respTime: number,
  mode: GameModes,
  numPlayerTeam?: number,
  teams?: Set<number>[],
  teamScores?: number[],
}

export class Simulation
{
  protected matter: MatterData;
  protected factory: GameObjectFactory;
  protected eventQueue: EventQueue<TickEvents>;
  protected params: GameParams;
  protected eventsGame: GameEvents;
  protected isConstructed: boolean;
  readonly config: GameConstructData;
  readonly mapConfig: GameMap;

  constructor (mapConfig: GameMap, config: GameConstructData)
  {
    this.isConstructed = false;
    this.mapConfig = mapConfig;
    this.config = config;
    this.eventQueue = new EventQueue<TickEvents>(config.server.lookback);
    this.eventsGame = new GameEvents();
    this.initializeParams(mapConfig.worldConfig);
    constructWorld(mapConfig.worldConfig, config).then((value: MatterData) => {
      this.matter = value;
      this.factory = new GameObjectFactory(this.matter, config, this.eventsGame);
      this.isConstructed = true;
      this.addListeners();
      this.onConstructed();
    }).catch((reason: any) => console.log("failed to create match:", reason));
  }

  onConstructed(){};

  update(): boolean
  {
    if (!this.isActive())
      return false;
    this.matter.timer.updateDeltaTime();
    let isReady = this.matter.timer.checkTick();
    let isUpdated = isReady;
    while (isReady)
    {
      this.step();
      isReady = this.matter.timer.checkTick();
    }
    if (this.matter.tick % 30 === 0)
      this.cleanQueue();
    return isUpdated;
  }

  protected step()
  {
    const events = this.eventQueue.get(this.matter.tick);
    events?.forEach((event: TickEvents) => this.executeEvent(event));
    this.matter.dynamics.forEach((obj: GameObject) => {if (obj.update) obj.update();})
    Engine.update(this.matter.engine, this.matter.timer.fixedDelta);
    this.matter.tick++;
  }

  addEvent(tick: number, event: TickEvents)
  {
    this.eventQueue.add(tick, event);
  }

  cleanQueue()
  {
    this.eventQueue.clean(this.matter.tick);
  }

  spawnPlayer(id: number, reset: boolean)
  {
    const player = this.matter.dynamics.get(id) as Player;
    if (!player)
      return ;
    //some game logic here
    Body.setPosition(player.body, {x: 300, y: 400});
    if (reset)
      player.reset();
  }

  despawnPlayer(id: number)
  {
    const player = this.matter.dynamics.get(id) as Player;
    if (!player)
      return ;
    console.log("despawning", player.id);
    Body.setPosition(player.body, {x: -100, y: -100});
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
    this.unpause();
    this.eventQueue.add(this.params.duration, {type:"gameEnd"});
    //debug
    const platform  = this.factory.create(GameObjectType.movingObstacle, "platform_1") as MovingPlatform;
    platform.launch([{x: 400, y: 600}, {x: 800, y: 600}], 120, true);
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

  exportState(): Snapshot
  {
    const snaps = Array.from(this.matter.dynamics, (pair:[number, GameObject]) =>
    {
      const obj = pair[1];
      const body: Body | undefined = obj.body;
      const anim: {type: keyof IAnimationModes, now: number} | undefined = obj.animator ? obj.animator.getSnap() : undefined;
      let snap: SnapObject = {id: obj.id, type: obj.type, label: obj.label, state: obj.state, anim: anim};
      if (body)
      {
        snap.x = body.position.x,
        snap.y = body.position.y,
        snap.velX = body.velocity.x,
        snap.velY = body.velocity.y,
        snap.angle = body.angle
      }
      if (obj.type === GameObjectType.projectile)
        snap.proj = obj.params;
      return snap;
    })
    return {tick:this.matter.tick, snaps: snaps, idLast: this.matter.idLast};
  }

  protected endGame()
  {
    this.matter.isActive = false;
  }

  destroy()
  {
    Composite.clear(this.matter.world, false, true);
    this.eventsGame.removeAllListeners();
  }

  private initializeParams(worldConfig: any)
  {
    const params: Partial<GameParams> = {};
    params.duration = this.config.server.fps * worldConfig.duration;
    params.mode = worldConfig.mode;
    params.numPlayers = worldConfig.numPlayers;
    params.inverseFPS = 1 / this.config.server.fps;
    if (worldConfig.mode === GameModes.teams)
    {
      params.teams = new Array<Set<number>>(2);
      params.teams[0] = new Set<number>();
      params.teams[1] = new Set<number>();
      params.teamScores = new Array<number>(2);
    }
    this.params = params as GameParams;
  }

  private addListeners()
  {
    this.eventsGame.on("dead", (id: number) =>
    {
      this.eventQueue.add(this.matter.tick + 120, {type:"spawn", id: id}); //time should be in config
      const heal = this.factory.create(GameObjectType.pickup, "potion_hp") as Pickup;
      const player = this.matter.dynamics.get(id) as Player;
      heal.spawn(player.body.position);
      heal.jump(5);
      this.despawnPlayer(id);
    });
    this.eventsGame.on("destroy", (id: number) => this.factory.remove(id));
  };

  private executeEvent(event: TickEvents)
  {
    switch (event.type)
    {
      case "input":
        this.applyInput(event.input);
        break ;
      case "spawn":
        this.spawnPlayer(event.id, true);
        break ;
      case "despawn":
        this.despawnPlayer(event.id);
        break ;
      case "gameEnd":
        this.endGame();
        break ;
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

  getLastId()
  {
    return this.matter.idLast;
  }
}

