import { Simulation } from "../../game_common/gameplay/Simulation";
import { Queue } from "../../game_common/utility/Queue";
import EventEmitter from "eventemitter3";
import { ManagerEvents, PlayerInput } from "@/game_common/network/Interfaces";
import { GameConstructData, GameMap } from "../../game_common/utility/SharedConfig";
import { GameObjectType } from "@/game_common/gameobjects/GameObject";
import path from 'path';
import { Player } from "@/game_common/gameobjects/Player";


export const PUBLIC_FOLDER = path.resolve("./public");

export class ServerSimulation extends Simulation
{
  // private queue: Queue<TickEvents>;
  private players: Set<Player>;
  readonly id: string;
  events: EventEmitter<ManagerEvents>;

  constructor(id: string, mapConfig: GameMap, config: GameConstructData, events: EventEmitter<ManagerEvents>)
  {
    super(mapConfig, config);
    this.events = events;
    this.id = id;
    this.players = new Set<Player>();
  }

  override onConstructed(): void {
    this.events.emit("worldConstructed", this.id);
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

  countReadyPlayers()
  {
    let result = 0;
    this.players.forEach((player: Player) => {
      if (player.state.isReady)
        result++;
    });
    return result;
  }

}
