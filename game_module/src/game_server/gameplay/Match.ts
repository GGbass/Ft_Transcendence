import { GameNetwork } from "../network/Network";
import { ManagerEvents, PlayerInput, ServerSocket } from "../../game_common/network/Interfaces";
import EventEmitter from "eventemitter3";
import { GameConstructData } from "../network/MatchManager";
import { ServerSimulation } from "./ServerSimulation";
import { GameMap } from "@/game_common/utility/SharedConfig";

interface MatchStatus
{
  readyPlayers: number,
  isConstructed: boolean,
  isStarted: boolean
}

export class Match {
  readonly id: string;
  game: ServerSimulation;
  network: GameNetwork;
  events: EventEmitter<ManagerEvents>;
  state: MatchStatus;
  playersMap: Map<string, number>;
  config: GameConstructData;

  constructor(id: string, mapConfig: GameMap, config: GameConstructData, network: GameNetwork, events: EventEmitter<ManagerEvents>) {
    this.id = id;
    this.config = config;
    this.state = {readyPlayers: 0, isConstructed: false, isStarted: false} as MatchStatus;
    this.network = network;
    this.events = events;
    this.playersMap = new Map<string, number>();
    this.game = new ServerSimulation(id, mapConfig, config, events);
  }

  startMatch()
  {
    this.state.isStarted = true;
    this.game.start();
    console.log("match started");
    this.network.ioSock.to(this.id).emit("gameReady", this.game.getTick() + this.config.server.lookahead - 1);
  }

  update(){
    if (!this.state.isConstructed || !this.game.isActive())
      return ;
    this.game.update();
    if (this.game.getTick() % 1 === 0)
    {
      const snapshot = this.game.exportState();
      this.network.ioSock.to(this.id).emit("snapShot", this.game.getTick(), snapshot, performance.now() - this.game.debugTimer);
    }
  }

  addPlayer(playerId: string)
  {
    const socket = this.network.getSock(playerId);
    if (!socket)
      return ;
    socket.emit("joinStatus", 0);
    socket.once("selectHero", (label: string) =>
    {
      const localId = this.game.addPlayer(label);
      this.playersMap.set(playerId, localId);
      this.game.spawnPlayer(localId);
      this.addPlayerListen(socket, localId);
      socket.emit("playerReady", this.game.exportState(), localId);
    })
  };

  removePlayer(playerId: string)
  {
    const player = this.playersMap.get(playerId);
    if (!player)
      return ;
    this.game.removePlayer(player);
    this.playersMap.delete(playerId);
  };

  private addPlayerListen(socket: ServerSocket, localId: number)
  {
    socket.once("playerReady", () => {
      console.log("player ready recieved"); //debug
      this.game.spawnPlayer(localId);
      socket.on("input", (tick: number, data: PlayerInput) => {
        data.id = localId;
        console.log("input received on tick", this.game.getTick(), tick, data);
        this.game.addEvent(tick, {type:"input", input: data});
      });
      socket.on("disconnect", () => {
        this.removePlayer(socket.id);
      })
      this.checkStartMatch();
    })
  }

  private checkStartMatch()
  {
    if (this.state.isStarted)
      return ;
    //placeholder, should probably start on some command
    let numReady = this.game.countReadyPlayers();
    if (numReady >= this.game.mapConfig.worldConfig.minPlayers)
      this.startMatch();
  }

  pauseMatch()
  {
    this.game.pause();
    this.network.ioSock.to(this.id).emit("gamePause", this.game.getTick(), true);
  }

  unpauseMatch()
  {
    this.game.unpause();
    this.network.ioSock.to(this.id).emit("gamePause", this.game.getTick(), false);
  }

  destroy(){};

}
