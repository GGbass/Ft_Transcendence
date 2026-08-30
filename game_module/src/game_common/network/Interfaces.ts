import { Server, Socket } from "socket.io";
import { Socket as ClientSocket } from "socket.io-client";
import { Snapshot } from "../gameplay/Simulation";
import { EPlayerActionTypes } from "../gameobjects/Player";
import { GameResult } from "@/game_server/gameplay/ServerSimulation";

export interface PlayerInput
{
  id: number,
  x?: number,
  jump?: boolean,
  action?: EPlayerActionTypes
}

export interface ObjectState {
  id: number,
  x: number,
  y: number,
  [key: string]: any
}

export interface MatchData {
  id: string,
  plCur: number,
  plMax: number,
  isReady: boolean
}

export interface GameServerEvents
{
  gameReady: (tick: number) => void,
  joinStatus: (status: number) => void,
  playerReady: (snap: Snapshot, id: number) => void,
  playerDied: (playerId: string) => void,
  playerSpawn: (playerId: string, data: any) => void,
  snapShot: (snapshot: Snapshot) => void,
  matchList: (matches: MatchData[]) => void,
  gamePause: (tick: number, isPaused: boolean) => void
}

export interface GameClientEvents
{
  selectHero: (label: string) => void,
  input: (tick: number, data: PlayerInput) => void,
  playerReady: () => void,
  requestMatches: () => void,
  joinMatch: (matchId: string) => void,
  leaveMatch: () => void
}

export interface ManagerEvents
{
  worldConstructed: (id: string) => void,
  matchReady: (id: string) => void,
  matchEnded: (id: string, result: GameResult) => void
}

export type GameServer = Server<GameClientEvents, GameServerEvents>;
export type ServerSocket = Socket<GameClientEvents, GameServerEvents>;
export type PlayerSocket = ClientSocket<GameServerEvents, GameClientEvents>;
