import { Body, Composite, Engine, Render } from "matter-js";
import { addStaticObject, constructWorld, initializeMatter, MatterData } from "../utils/WorldConstructor";
import { io, Socket } from "socket.io-client";
import { ObjectConstructData } from "@/game_common/utility/Constructors";
import { Snapshot } from "@/game_common/gameplay/Simulation";
import { PlayerSimulation } from "@/game_user/gameplay/PlayerSimulation";
import { GameConstructData } from "@/game_common/utility/SharedConfig";

export class DebugRender
{
  render: Render;
  sim: PlayerSimulation;
  sock: Socket;
  config: GameConstructData;
  busy: boolean;

  constructor(container: HTMLElement){
    this.busy = false;
  }

  static async create(container: HTMLElement)
  {
    if (typeof document === "undefined")
      return;
    const debug = new DebugRender(container);
    await debug.init(container).catch((error) => {
      console.error("Render initialization failed:", error);
    });
    return debug;
  }

  private async init(container: HTMLElement)
  {
    await this.readConfig();

    this.sim = new PlayerSimulation(this.config.maps[0], this.config);
    const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
    await sleep(1000);
    console.log("matter", this.sim.debugMatter());
    this.sock = io("http://localhost:3000");

    this.render = Render.create({
      element: container,
      engine: this.sim.debugMatter().engine,
      options: {
        width: 1024,
        height: 768,

        wireframes: false,
        background: "#2a2929",

        showBounds: true,
        showVelocity: true,
        showCollisions: true,
        showAxes: true,
        showAngleIndicator: true,
        showIds: true,
        showSleeping: true
      }
    });
    Render.run(this.render);
    this.sock.emit("requestMatches");
    this.sock.once("matchList", (data: any) => this.sock.emit("joinMatch", data[0].id));

    this.sock.on("snapShot", (tick: number, snap: Snapshot) => {
      this.sim.importSnapshot(tick, snap);
      });
  }

  private async readConfig()
  {
    const response = await fetch("/config/config.json");
    if (!response.ok)
      throw new Error("Failed to load /config/config.json");

    this.config = await response.json();

    await Promise.all(this.config.maps.map(async (value: any) => {
      const mapResponse = await fetch(value.tileMap.fileName);
      if (!mapResponse.ok)
        throw new Error(`Failed to load map config: ${value.fileName}`);
      value.worldConfig = await mapResponse.json();
    }));

    await Promise.all(this.config.characters.map(async (value: any) => {
      const charResponse = await fetch(value.data.fileName);
      if (!charResponse.ok)
        throw new Error(`Failed to load character config: ${value.data.fileName}`);
      const result = await charResponse.json();
      value.frames = result.frames;
      value.hitbox = result.gameplay?.hitbox;
    }));
    console.log("config", this.config);
  }

  destroy()
  {
    this.sock.removeAllListeners();
    this.sock.disconnect();
    Render.stop(this.render);
    this.render.canvas.remove();
    Composite.clear(this.sim.debugMatter().world, false);
    Engine.clear(this.sim.debugMatter().engine);
    console.log("destructor called");
  }

}
