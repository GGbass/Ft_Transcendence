import { Simulation } from "../../game_common/gameplay/Simulation";
import { Queue } from "../../game_common/utility/Queue";
import EventEmitter from "eventemitter3";
import { ManagerEvents, PlayerInput } from "@/game_common/network/Interfaces";
import { DF_LOOKAHEAD, GameConstructData, GameMap } from "../../game_common/utility/SharedConfig";
import { Engine } from "matter-js";
import { GameObject, GameObjectType } from "@/game_common/gameplay/GameObject";
import { Player } from "@/game_common/gameplay/Player";
import path from 'path';


export const PUBLIC_FOLDER = path.resolve("./public");

type EventInput =
{
  type: "input",
  input: PlayerInput
};

type EventJoin =
{
  type: "join",
  id: number
}

type EventLeave =
{
  type: "leave",
  id: number
}

type TickEvents = EventInput | EventJoin | EventLeave;

export class ServerSimulation extends Simulation
{
  private queue: Queue<TickEvents>;
  private players: Set<Player>;
  readonly id: string;
  events: EventEmitter<ManagerEvents>;

  constructor(id: string, mapConfig: GameMap, config: GameConstructData, events: EventEmitter<ManagerEvents>)
  {
    super(mapConfig, config);
    this.events = events;
    this.id = id;
    this.players = new Set<Player>();
    this.queue = new Queue<TickEvents>(2 * config.server.lookahead);
  }

  override onConstructed(): void {
    this.events.emit("worldConstructed", this.id);
    this.queue.pop();
  }

  addPlayer(label: string): number
  {
    const player = this.factory.create(GameObjectType.player, label);
    if (!player)
      return -1;
    this.players.add(player as Player);
    return player.id;
  }

  removePlayer(id: number)
  {
    const player = this.matter.dynamics.get(id);
    if (!player)
      return ;
    this.players.delete(player as Player);
    this.factory.remove(id);
  }

  addEvent(tick: number, event: TickEvents)
  {
    this.queue.push(tick, event);
  }

  update(): boolean
  {
    let isUpdated = false;
    this.matter.timer.updateDeltaTime();
    while (this.matter.timer.checkTick())
    {
      const events = this.queue.pop();
      events.forEach((event: TickEvents) => {
        this.executeEvent(event);
        // console.log("executing event", this.matter.tick, event);
      });
      this.step();
      isUpdated = true;
    }
    return isUpdated;
  }

  countReadyPlayers()
  {
    let result = 0;
    this.players.forEach((player: Player) => {
      if (player.stats.isReady)
        result++;
    });
    return result;
  }

  private executeEvent(event: TickEvents)
  {
    switch (event.type)
    {
      case "input":
        this.applyInput(event.input);
        break ;
      case "join":
        this.spawnPlayer(event.id);
        break ;
      case "leave":
        this.despawnPlayer(event.id);
        break ;
    }
  }
}
