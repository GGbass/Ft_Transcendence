import { GameNetwork } from "../network/Network";
import { ManagerEvents, PlayerInput, ServerSocket } from "../../game_common/network/Interfaces";
import EventEmitter from "eventemitter3";
import { GameConstructData, GameMap } from "@/game_common/utility/SharedConfig";
import { ServerSimulation } from "./ServerSimulation";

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
  mapConfig: GameMap;

  constructor(id: string, mapConfig: GameMap, config: GameConstructData, network: GameNetwork, events: EventEmitter<ManagerEvents>) {
    this.id = id;
    this.config = config;
    this.mapConfig = mapConfig;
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
    console.log("match started", this.id);
    this.network.ioSock.to(this.id).emit("gameReady", this.game.getTick() + this.config.server.lookahead - 1);
    this.network.ioSock.to(this.id).emit("announce", "Game started");
    this.events.on("frag", (id: number, author: number) => {
      const line: string = `${id}'s head was pwnder by ${author}`;
      console.log(line);
      this.network.ioSock.to(this.id).emit("announce", line);
    })
  }

  update(){
    if (!this.state.isConstructed || !this.game.isActive())
      return ;
    let isUpdated = this.game.update();
    if (isUpdated && (this.game.getTick() % 3 === 0))
      this.network.ioSock.to(this.id).emit("snapShot", this.game.exportState());
  }

  addPlayer(playerId: string)
  {
    const socket = this.network.getSock(playerId);
    if (!socket)
      return ;
    socket.emit("joinStatus", 0);
    socket.once("selectHero", (label: string) =>
    {
      const localId = this.game.addPlayer(label, playerId);
      this.playersMap.set(playerId, localId);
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
      this.game.spawnPlayer(localId);
      socket.on("input", (tick: number, data: PlayerInput) => {
        data.id = localId;
        this.game.addEvent(tick, {type:"input", input: data});
      });
      //needs to leave a reconnect option
      socket.on("disconnect", () => {
        this.removePlayer(socket.id);
      })
      this.checkStartMatch(socket);
    })
  }

  private checkStartMatch(socket: ServerSocket)
  {
    //left for debug
    if (this.state.isStarted)
    {
      socket.emit("gameReady", this.game.getTick());
      return ;
    }
    //placeholder, should probably start on some command
    let numReady = this.game.countReadyPlayers();
    if (numReady >= this.game.mapConfig.worldConfig.numPlayers)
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

  hasSlots()
  {
    return this.playersMap.size < this.mapConfig.worldConfig.numPlayers;
  }

}
