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

export class MatchManager{
  private network: GameNetwork;
  private matches: Map<string, Match>;
  private playerMatch: Map<string, string>;
  private config: GameConstructData;
  events: EventEmitter<ManagerEvents>;

  constructor ()
  {
    this.config = {maps: [], characters: [], gameObjects:[], server: {}};
    this.readConfig();
    this.network = new GameNetwork(this.config.server.port ?? DF_PORT);
    this.matches = new Map<string, Match>();
    this.playerMatch = new Map<string, string>();
    this.events = new EventEmitter<ManagerEvents>;
    this.createMatch("cave"); // placeholder
    this.network.ioSock.on("connection", (socket: ServerSocket) =>{
      socket.on("requestMatches", () => this.sendMatchList(socket));
      socket.on("joinMatch", (matchId: string) => this.joinMatch(socket.id, matchId));
      socket.on("leaveMatch", () => this.leaveMatch(socket.id));
      socket.on("disconnect", () => this.leaveMatch(socket.id));
    })
    this.events.on("worldConstructed", (id: string) => {
      this.matches.get(id)!.state.isConstructed = true;
    })
    this.events.on("matchEnded", (id: string, result: GameResult) => {
      this.destroyMatch(id);
      console.log("match ended", id, "result", result);
    });
  }

  createMatch(label: string)
  {
    const mapConfig = this.config.maps.find((value) => value.label === label);
    if (!mapConfig)
      return false;
    const matchId: string = randomUUID();
    const match = new Match(matchId, mapConfig, this.config, this.network, this.events);
    this.matches.set(matchId, match);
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

  runMatches()
  {
    this.matches.forEach((value: Match) => {value.update()});
  }

  joinMatch(playerId: string, matchId: string): boolean
  {
    const match = this.matches.get(matchId);
    if (!match || !match.state.isConstructed)
    {
      console.log("join failed");
      return false;
    }
    if (this.playerMatch.get(playerId))
      return false;
    match.addPlayer(playerId);
    this.playerMatch.set(playerId, matchId);
    this.network.joinRoom(playerId, matchId);
    return true;
  }

  leaveMatch(playerId: string)
  {
    const matchId = this.playerMatch.get(playerId);
    if (!matchId)
      return ;
    const match = this.matches.get(matchId);
    if (match){
      match.removePlayer(playerId);
      this.network.leaveRoom(playerId, matchId);
    }
    this.playerMatch.delete(playerId);
  }

  sendMatchList(sock: ServerSocket)
  {
    function converter(match: Match): MatchData{
      return {
        id: match.id,
        plCur: match.playersMap.size,
        plMax: match.game.mapConfig.worldConfig.playerMax ?? 10,
        isReady: match.state.isConstructed
      }
    }
    const matches: MatchData[] = Array.from(this.matches.values(), (value: Match) => converter(value));
    sock.emit("matchList", matches);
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
