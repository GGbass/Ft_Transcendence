import type * as Phaser from "phaser";
import { PlayerSocket } from "../../game_common/network/Interfaces";
import { io } from "socket.io-client";

interface TransportEvents
{
  open: () => void;
  close: (reason: string) => void;
  error: (error: Error) => void;
  reconnect_attempt: (attempt: number) => void;
  reconnect_error: (error: Error) => void;
  reconnect_failed: () => void;
  reconnect: (attempt: number) => void;
}

interface CallbackItem
{
  event: keyof TransportEvents,
  callback: () => void,
  once: boolean
}


export class PlayerNetwork
{
  private static readonly playerTokenKey = "game-player-token";
  private readonly playerToken: string;
  private callbacks: CallbackItem[];
  sock: PlayerSocket;

  constructor ()
  {
    this.playerToken = this.getPlayerToken();
    this.callbacks = new Array<CallbackItem>();
  };

  connect(address: string)
  {
    this.disconnect();
    this.sock = io(address, {auth: {playerToken: this.playerToken}, reconnectionAttempts: 3});
    this.callbacks.forEach((item:CallbackItem) => this.applyCallback(item));
  }

  disconnect()
  {
    if (this.sock)
    {
      this.sock.removeAllListeners();
      this.sock.io.removeAllListeners();
      this.sock.disconnect();
      this.sock = undefined as any;
    }
  }

  setCallback(event: keyof TransportEvents, callback: () => void, context?: any, once?: boolean)
  {
    const item: CallbackItem = {event: event, callback: callback.bind(context), once: once ?? false};
    this.callbacks.push(item);
    if (this.sock)
      this.applyCallback(item);
  }

  removeCallback(event: keyof TransportEvents, callback: () => void)
  {
    this.sock.io.off(event as any, callback);
    this.callbacks = this.callbacks.filter((item: CallbackItem) => !(item.event === event && item.callback === callback));
  }

  private applyCallback(item: CallbackItem)
  {
    if (item.once)
      this.sock.io.once(item.event as any, item.callback);
    else
      this.sock.io.on(item.event as any, item.callback);
  }

  private getPlayerToken(): string
  {
    const storedToken = window.localStorage.getItem(PlayerNetwork.playerTokenKey);
    if (storedToken)
      return storedToken;
    console.log("unauthorized player, generating id");
    const token = crypto.randomUUID();
    window.localStorage.setItem(PlayerNetwork.playerTokenKey, token);
    return token;
  }
}
