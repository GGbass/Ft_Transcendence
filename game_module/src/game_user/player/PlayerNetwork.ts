import type * as Phaser from "phaser";
import { PlayerSocket } from "../../game_common/network/Interfaces";
import { io } from "socket.io-client";

function resolveSocketOrigin(port: number) {
  return `${window.location.protocol}//${window.location.hostname}:${port}`;
}

export class PlayerNetwork {
  sock: PlayerSocket;
  private events: Phaser.Events.EventEmitter;

  constructor(events: Phaser.Events.EventEmitter, serverPort = 3000) {
    this.events = events;
    if (!this.sock) this.sock = io(resolveSocketOrigin(serverPort));
    this.setUpListen();
  }

  connect(address: string) {
    if (this.sock) this.sock.disconnect();
    this.sock = io(address);
  }

  setEvents(events: Phaser.Events.EventEmitter) {
    this.events = events;
  }

  private setUpListen() {
    this.sock.on("gameReady", () => {
      console.log("Starting game");
    });
  }
}
