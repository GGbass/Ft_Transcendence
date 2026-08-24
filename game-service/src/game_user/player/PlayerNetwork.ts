import type * as Phaser from "phaser";
import { PlayerSocket } from "../../game_common/network/Interfaces";
import { io } from "socket.io-client";


export class PlayerNetwork
{
  sock: PlayerSocket;
  private events: Phaser.Events.EventEmitter;

  constructor (events: Phaser.Events.EventEmitter)
  {
    this.events = events;
    if (!this.sock)
      this.sock = io("http://localhost:3000"); // placeholder
    this.setUpListen();
  };

  connect(address: string)
  {
    if (this.sock)
      this.sock.disconnect();
    this.sock = io(address);
  }

  setEvents(events: Phaser.Events.EventEmitter)
  {
    this.events = events;
  }

  private setUpListen()
  {
    this.sock.on("gameReady", () => {
      console.log("Starting game");
    })
  }
}
