import { randomUUID } from 'crypto';
import { Match } from '../gameplay/Match';
import { EPlayerActionTypes, G_AnimActionMap, IPlayerParams, PlayerConfig } from '@/game_common/gameobjects/Player';
import { existsSync, readFileSync } from 'fs';
import { GameNetwork } from './Network';
import EventEmitter from 'eventemitter3';
import { EPlayerGameStatus, IPlayerGameParams, ManagerEvents, ServerSocket } from '../../game_common/network/Interfaces';
import { Hitbox, ObjectConstructData} from '@/game_common/utility/Constructors';
import { DF_PORT, GameConstructData, GameMap } from '../../game_common/utility/SharedConfig';
import { GameResult, PUBLIC_FOLDER } from '../gameplay/ServerSimulation';
import { IAnimationData, IFrameData } from '@/game_common/animation/Animator';
import { IAttackProfile } from '@/game_common/gameobjects/PlayerActions';

export class MatchManager{
  private network: GameNetwork;
  private matches: Map<string, Match>;
  private matchesPending: Map<string, Match>;
  private playerMatch: Map<string, string>;
  private playerSocket: Map<string, string>;
  private disconnectTimers: Map<string, ReturnType<typeof setTimeout>>;
  private config: GameConstructData;
  private queueJoin: Map<string, Map<string, string>>;
  private mapLabelList: string[];
  events: EventEmitter<ManagerEvents>;

  constructor ()
  {
    this.config = {maps: [], characters: [], gameObjects:[], server: {}};
    this.readConfig();
    this.network = new GameNetwork(this.config.server.port ?? DF_PORT);
    this.matches = new Map<string, Match>();
    this.matchesPending = new Map<string, Match>();
    this.playerMatch = new Map<string, string>();
    this.playerSocket = new Map<string, string>();
    this.disconnectTimers = new Map<string, ReturnType<typeof setTimeout>>();
    this.events = new EventEmitter<ManagerEvents>();
    this.queueJoin = new Map<string, Map<string, string>>();
    this.mapLabelList = this.config.maps.map((map: GameMap) => map.label);
    this.config.maps.forEach((map: GameMap) => this.queueJoin.set(map.label, new Map<string, string>()));
    this.updateAvailableMatches();
    this.addListeners();
  }

  createMatch(mapConfig: GameMap): Match
  {
    const matchId: string = randomUUID();
    const match = new Match(matchId, mapConfig, this.config, this.network, this.events);
    this.matches.set(matchId, match);
    return match;
  }

  destroyMatch(matchId: string)
  {
    const match = this.matches.get(matchId);
    if (!match)
      return ;
    match.playersMap.forEach((player, key: string) => this.playerMatch.delete(key));
    match.destroy();
    this.matches.delete(matchId);
  }

  update()
  {
    this.updateAvailableMatches();
    this.matches.forEach((value: Match) => {value.update()});
  }

  joinMatch(playerId: string, socket: ServerSocket, matchLabel: string, heroLabel: string): boolean
  {
    if (this.tryReconnect(playerId, socket))
      return true;
    const findHero = this.config.characters.find((config) => config.label === heroLabel);
    const queue = this.queueJoin.get(matchLabel);
    if (!queue || !findHero)
      return false;
    const match = this.matchesPending.get(matchLabel);
    if (!match || !match.state.isConstructed || !match.hasSlots())
    {
      if (!queue.has(playerId))
      {
        queue!.set(playerId, heroLabel);
        socket.emit("playerStatus", {state: EPlayerGameStatus.queue, hero: heroLabel, map: matchLabel});
      }
      return false;
    }
    this.addPlayerToMatch(playerId, socket.id, match, heroLabel);
    console.log("emitting queue", playerId);
    socket.emit("playerStatus", {state: EPlayerGameStatus.queue, hero: heroLabel, map: matchLabel});
    return true;
  }

  leave(playerId: string)
  {
    console.log("removing plyaer", playerId);
    this.queueJoin.forEach((map) => map.delete(playerId));
    const match = this.getMatchByPlayerId(playerId);
    if (match)
    {
      match.removePlayer(playerId);
      const socketId = this.playerSocket.get(playerId);
      if (socketId)
        this.network.leaveRoom(socketId, match.id);
    }
    this.playerMatch.delete(playerId);
    this.playerSocket.delete(playerId);
    console.log("after leaving, id, match, socket:", playerId, this.playerMatch.get(playerId), this.playerSocket.get(playerId));
  }

  getPlayerStatus(playerId: string): IPlayerGameParams
  {
    let state: IPlayerGameParams = {state: EPlayerGameStatus.ready};
    const match = this.getMatchByPlayerId(playerId);
    if (match)
    {
      state.state = EPlayerGameStatus.game;
      state.hero = match.game.getPlayerHero(match.playersMap.get(playerId)!);
      state.map = match.mapConfig.label;
      if (!match.state.isStarted)
        state.state = EPlayerGameStatus.queue;
    }
    this.queueJoin.forEach((map, key: string) => {
      const playerHero = map.get(playerId);
      if (playerHero)
      {
        state.state = EPlayerGameStatus.queue;
        state.hero = playerHero;
        state.map = key;
      }
    });
    return state;
  }

  private addPlayerToMatch(playerId: string, socketId: string, match: Match, heroLabel: string)
  {
    console.log(`${playerId} joining match ${match.mapConfig.label, match.id}`)
    match.addPlayer(playerId, socketId, heroLabel);
    this.playerMatch.set(playerId, match.id);
    this.playerSocket.set(playerId, socketId);
    this.network.joinRoom(socketId, match.id);
  }

  private tryReconnect(playerId: string, socket: ServerSocket): boolean
  {
    const existingMatch = this.getMatchByPlayerId(playerId);
    if (existingMatch && existingMatch.reconnectPlayer(playerId, socket.id))
    {
      console.log("reconnected");
      this.clearDisconnectTimer(playerId);
      this.playerSocket.set(playerId, socket.id);
      this.network.joinRoom(socket.id, existingMatch.id);
      return true;
    }
    this.playerMatch.delete(playerId);
    return false;
  }

  private updateAvailableMatches()
  {
    this.matchesPending.forEach((match: Match) => {
      if (match.state.isStarted)
        this.matchesPending.delete(match.mapConfig.label);
    });
    this.config.maps.forEach((map: GameMap) =>
    {
      let match: Match;
      if (!this.matchesPending.has(map.label))
      {
        match = this.createMatch(map);
        this.matchesPending.set(map.label, match);
      }
    });
  }

  private addListeners()
  {
    this.network.ioSock.on("connection", (socket: ServerSocket) =>{
      const playerToken = socket.handshake.auth?.playerToken;
      if (typeof playerToken !== "string" || playerToken.length === 0)
        return socket.disconnect(true);
      socket.data.playerToken = playerToken;
      socket.on("requestMatches", () => socket.emit("matchList", this.mapLabelList));
      socket.on("requestStatus", () => socket.emit("playerStatus", this.getPlayerStatus(playerToken)));
      socket.on("joinMatch", (matchId: string, hero: string) => this.joinMatch(playerToken, socket, matchId, hero));
      socket.on("leaveMatch", () => this.leave(playerToken));
      socket.on("disconnect", () => this.scheduleDisconnect(playerToken, socket.id));
    })
    this.events.on("worldConstructed", (id: string) => {
      const match  = this.matches.get(id) as Match;
      match.state.isConstructed = true;
      this.fillMatchFromQueue(match);
    })
    this.events.on("matchEnded", (id: string, result: GameResult) => {
      this.destroyMatch(id);
      console.log("match ended", id, "result", result);
    });
  }

  private fillMatchFromQueue(match: Match)
  {
    const queue = this.queueJoin.get(match.mapConfig.label) as Map<string, string>;
    while (queue.size > 0 && match.hasSlots())
    {
      const hero = queue.values().next().value as string;
      const playerId = queue.keys().next().value as string;
      const socketId = this.playerSocket.get(playerId);
      if (socketId)
        this.addPlayerToMatch(playerId, socketId, match, hero);
      queue.delete(playerId);
    }
  }

  private scheduleDisconnect(playerId: string, socketId: string)
  {
    if (this.playerSocket.get(playerId) !== socketId)
      return;
    this.clearDisconnectTimer(playerId);
    this.disconnectTimers.set(playerId, setTimeout(() => {
      if (this.playerSocket.get(playerId) === socketId)
        this.leave(playerId);
      this.disconnectTimers.delete(playerId);
    }, this.config.server.timeout));
  }

  private clearDisconnectTimer(playerId: string)
  {
    const timer = this.disconnectTimers.get(playerId);
    if (timer)
      clearTimeout(timer);
    this.disconnectTimers.delete(playerId);
  }

  private readConfig()
  {
    const configFileName = PUBLIC_FOLDER + "/config/config.json";
    if (!existsSync(configFileName))
      throw new Error("Couldn't read game config file.")
    var confString = readFileSync(configFileName, "utf-8");
    this.config = JSON.parse(confString) as GameConstructData;
    this.config.maps.forEach((map: GameMap) =>
    {
      confString = readFileSync(PUBLIC_FOLDER + map.tileMap.fileName, "utf-8");
      map.worldConfig = JSON.parse(confString);
    })
    this.config.characters.forEach((char: PlayerConfig) =>
    {
      confString = readFileSync(PUBLIC_FOLDER + char.data.fileName, "utf-8");
      this.parseCharacter(char, confString);
    })
    this.config.gameObjects.forEach((obj: ObjectConstructData) =>
    {
      confString = readFileSync(PUBLIC_FOLDER + obj.data.fileName, "utf-8");
      this.parseGameObject(obj, confString);
    });
    this.config.server.frameTime = 1000 / (this.config.server.fps ?? 60);
  }

  private parseCharacter(config: PlayerConfig, confString: string)
  {
      const charConf = JSON.parse(confString);
      config.frames = charConf.frames;
      config.hitbox = charConf.gameplay.hitbox as Hitbox;
      config.params = charConf.gameplay.params as IPlayerParams;
      config.animModes = {idle:{label: '', numFrames: 0, duration: 0, ticksPerFrame: 1, inverseTPF: 1}};
      config.frames.forEach((frame: IFrameData) => {
        config.animModes[frame.type] = this.createAnimData(frame);
      })
      config.moves = charConf.gameplay.moves as IAttackProfile[];
      config.durations = new Array<number>(EPlayerActionTypes.dead + 1);
      config.frames.forEach((frame: IFrameData) => {
        const action = G_AnimActionMap.get(frame.type) as EPlayerActionTypes;
        config.durations[action] = frame.duration;
        if (action === EPlayerActionTypes.ranged)
          config.durations[EPlayerActionTypes.block] = frame.duration;
      })
  }

  private parseGameObject(config: ObjectConstructData, confString: string)
  {
    const objConf = JSON.parse(confString);
    config.frames = objConf.frames;
    config.hitbox = objConf.hitbox as Hitbox;
    config.speed = objConf.speed;
    config.typePickup = objConf.typePickup;
    config.effect = objConf.effect;
    config.animModes = {idle:{label: '', numFrames: 0, duration: 0, ticksPerFrame: 1, inverseTPF: 1}};
    config.frames?.forEach((frame: IFrameData) => {
      config.animModes[frame.type] = this.createAnimData(frame);
    })
  }

  private createAnimData(frame: IFrameData): IAnimationData
  {
    return {
      label: frame.label,
      numFrames: frame.numberFrames,
      duration: frame.duration,
      ticksPerFrame: frame.duration / frame.numberFrames,
      inverseTPF: frame.numberFrames / frame.duration
    }
  }

  private getMatchByPlayerId(playerId: string): Match | undefined
  {
    const matchId = this.playerMatch.get(playerId);
    if (matchId === undefined)
      return undefined;
    const match = this.matches.get(matchId);
    console.log("got match", match?.id, "from", playerId);
    return match;
  }
}
