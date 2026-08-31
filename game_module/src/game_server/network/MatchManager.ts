import { randomUUID } from 'crypto';
import { Match } from '../gameplay/Match';
import { EPlayerActionTypes, G_AnimActionMap, IPlayerParams, PlayerConfig } from '@/game_common/gameobjects/Player';
import { existsSync, readFileSync } from 'fs';
import { GameNetwork } from './Network';
import EventEmitter from 'eventemitter3';
import { ManagerEvents, MatchData, ServerSocket } from '../../game_common/network/Interfaces';
import { Hitbox, ObjectConstructData} from '@/game_common/utility/Constructors';
import { DF_PORT, GameConstructData, GameMap } from '../../game_common/utility/SharedConfig';
import { GameResult, PUBLIC_FOLDER } from '../gameplay/ServerSimulation';
import { IAnimationData, IFrameData } from '@/game_common/animation/Animator';
import { IAttackProfile } from '@/game_common/gameobjects/PlayerActions';
import { ScoreMap } from '../gameplay/ScoreMap';

export class MatchManager{
  private network: GameNetwork;
  private matches: Map<string, Match>;
  private matchesPending: Map<string, Match>;
  private playerMatch: Map<string, string>;
  private config: GameConstructData;
  private queueJoin: Map<string, Set<string>>;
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
    this.events = new EventEmitter<ManagerEvents>;
    this.queueJoin = new Map<string, Set<string>>();
    this.mapLabelList = this.config.maps.map((map: GameMap) => map.label);
    this.config.maps.forEach((map: GameMap) => this.queueJoin.set(map.label, new Set<string>()));
    this.updateAvailableMatches();
    this.addListeners();
  }

  updateAvailableMatches()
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

  joinMatch(playerId: string, matchLabel: string): boolean
  {
    console.log("player", playerId, "joining match", matchLabel);
    if (this.playerMatch.get(playerId))
      return false;
    if (!this.queueJoin.has(matchLabel))
    {
      console.log("map not found");
      return false;
    }
    const match = this.matchesPending.get(matchLabel);
    if (!match || !match.state.isConstructed || !match.hasSlots())
    {
      this.queueJoin.get(matchLabel)?.add(playerId);
      return false;
    }
    this.addPlayerToMatch(playerId, match);
    return true;
  }

  addPlayerToMatch(playerId: string, match: Match)
  {
    match.addPlayer(playerId);
    this.playerMatch.set(playerId, match.id);
    this.network.joinRoom(playerId, match.id);
  }

  leave(playerId: string)
  {
    const matchId = this.playerMatch.get(playerId);
    this.queueJoin.forEach((map: Set<string>) => map.delete(playerId));
    if (!matchId)
      return ;
    const match = this.matches.get(matchId);
    if (match){
      match.removePlayer(playerId);
      this.network.leaveRoom(playerId, matchId);
    }
    this.playerMatch.delete(playerId);
  }

  private addListeners()
  {
    this.network.ioSock.on("connection", (socket: ServerSocket) =>{
      socket.on("requestMatches", () => socket.emit("matchList", this.mapLabelList));
      socket.on("joinMatch", (matchId: string) => this.joinMatch(socket.id, matchId));
      socket.on("leaveMatch", () => this.leave(socket.id));
      //disconnect should set on timeout, allow a window to rec
      socket.on("disconnect", () => this.leave(socket.id));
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
    const queue = this.queueJoin.get(match.mapConfig.label) as Set<string>;
    while (queue.size > 0 && match.hasSlots())
    {
      const playerId = queue.values().next().value as string;
      this.addPlayerToMatch(playerId, match);
      queue.delete(playerId);
    }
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
    config.animModes = {idle:{label: '', numFrames: 0, duration: 0, ticksPerFrame: 1, inverseTPF: 1}};
    config.frames.forEach((frame: IFrameData) => {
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
}
