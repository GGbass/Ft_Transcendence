import { Body, Composite, Engine, Render } from "matter-js";
import { addStaticObject, constructWorld, initializeMatter, MatterData } from "../utils/WorldConstructor";
import { io, Socket } from "socket.io-client";
import { ObjectConstructData } from "@/game_common/utility/Constructors";

export class DebugRender
{
  render: Render;
  matter: MatterData;
  sock: Socket;
  config: any;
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
      console.error("DebugRender initialization failed:", error);
    });
    return debug;
  }

  private async init(container: HTMLElement)
  {
    await this.readConfig();

    this.matter = initializeMatter(this.config.maps[0].worldConfig, this.config);
    this.sock = io("http://localhost:3000");
    this.sock.once("requestHero", () => {
      this.sock.emit("selectHero", "wizard"); //placeholder
      this.sock.emit("playerReady");
    });
    this.sock.on("gameReady", () => {
      console.log("Starting game");
    })

    this.render = Render.create({
      element: container,
      engine: this.matter.engine,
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

    this.sock.on("snapShot", (_tick: number, snap: any[]) =>{
      if (this.busy)
      {
        console.log("busy");
        return ;
      }
      this.busy = true;
      var added = false;
      snap.forEach((obj: any) => {
        if (!this.matter.idObjectMap.has(obj.id))
        {
          const newObject =  addStaticObject(obj as ObjectConstructData, obj.id);
          if (newObject.body)
            Composite.add(this.matter.world, newObject.body);
          this.matter.idObjectMap.set(obj.id, newObject);
          added = true;
        }
        else
          Body.setPosition(this.matter.idObjectMap.get(obj.id)?.body, {x: obj.x, y:obj.y});
        if (added)
          console.log(this.matter.world.bodies);
      });
      this.busy = false;
    });
  }

  private async readConfig()
  {
    const response = await fetch("/config/config.json");
    if (!response.ok)
      throw new Error("Failed to load /config/config.json");

    this.config = await response.json();

    await Promise.all(this.config.maps.map(async (value: any) => {
      const mapResponse = await fetch(value.fileName);
      if (!mapResponse.ok)
        throw new Error(`Failed to load map config: ${value.fileName}`);
      value.worldConfig = await mapResponse.json();
    }));

    await Promise.all(this.config.characters.map(async (value: any) => {
      const charResponse = await fetch(value.fileName);
      if (!charResponse.ok)
        throw new Error(`Failed to load character config: ${value.fileName}`);
      const result = await charResponse.json();
      value.frames = result.frames;
      value.hitbox = result.gameplay?.hitbox;
    }));
  }

  destroy()
  {
    this.sock.removeAllListeners();
    this.sock.disconnect();
    Render.stop(this.render);
    this.render.canvas.remove();
    Composite.clear(this.matter.world, false);
    Engine.clear(this.matter.engine);
    console.log("destructor called");
  }

}
