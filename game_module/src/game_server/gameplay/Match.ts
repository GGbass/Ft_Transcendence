import { GameNetwork } from "../network/Network";
import { ManagerEvents, PlayerInput, ServerSocket } from "../../game_common/network/Interfaces";
import EventEmitter from "eventemitter3";
import { GameConstructData } from "../network/MatchManager";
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

  constructor(id: string, mapConfig: any, config: GameConstructData, network: GameNetwork, events: EventEmitter<ManagerEvents>) {
    this.id = id;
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
    this.network.ioSock.to(this.id).emit("gameReady", this.game.getTick());
  }

  update(){
    if (!this.state.isConstructed || !this.game.isActive())
      return ;
    this.game.update();
    const snapshot = this.game.exportState();
    this.network.ioSock.to(this.id).emit("snapShot", this.game.getTick(), snapshot);
  }

  addPlayer(playerId: string)
  {
    const socket = this.network.getSock(playerId);
    if (!socket)
      return ;
    socket.emit("requestHero");
    socket.once("selectHero", (label: string) =>
    {
      const localId = this.game.addPlayer(label);
      this.playersMap.set(playerId, localId);
      this.addPlayerListen(socket, localId);
      socket.emit("playerReady", localId);
      if (this.state.isStarted)
        socket.emit("gameReady", this.game.getTick());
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
    if (numReady >= this.game.mapConfig.minPlayers)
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
